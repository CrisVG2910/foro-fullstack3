
import { TestBed } from '@angular/core/testing';
import { HttpErrorResponse, provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';

import { SesionService } from './sesion.service';

describe('SesionService', () => {
  let sesion: SesionService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    sesion = TestBed.inject(SesionService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  function completarLogin(rol: 'USER' | 'ADMIN' = 'USER'): void {
    const login = httpMock.expectOne('/api/auth/login');

    expect(login.request.method).toBe('POST');

    login.flush({
      accessToken: 'jwt-de-prueba',
      tokenType: 'Bearer',
      expiresIn: 3600,
      rol
    });

    const perfil = httpMock.expectOne('/api/usuarios/me');

    expect(perfil.request.method).toBe('GET');
    expect(perfil.request.headers.get('Authorization'))
      .toBe('Bearer jwt-de-prueba');

    perfil.flush({
      id: 1,
      nombre: 'Usuario de prueba',
      email: 'usuario@ejemplo.cl',
      rol
    });
  }

  it('debe iniciar sesión y almacenar el usuario autenticado', () => {
    sesion.iniciarSesion('usuario@ejemplo.cl', 'Password123!')
      .subscribe();

    completarLogin();

    expect(sesion.usuarioActual()?.email)
      .toBe('usuario@ejemplo.cl');

    expect(sesion.obtenerToken())
      .toBe('jwt-de-prueba');

    expect(sesion.esAdmin()).toBeFalse();
  });

  it('debe reconocer el rol ADMIN', () => {
    sesion.iniciarSesion('admin@ejemplo.cl', 'Password123!')
      .subscribe();

    completarLogin('ADMIN');

    expect(sesion.esAdmin()).toBeTrue();
  });

  it('debe eliminar el token y el usuario al cerrar sesión', () => {
    sesion.iniciarSesion('usuario@ejemplo.cl', 'Password123!')
      .subscribe();

    completarLogin();

    sesion.cerrarSesion();

    expect(sesion.obtenerToken()).toBeNull();
    expect(sesion.usuarioActual()).toBeNull();
    expect(sesion.esAdmin()).toBeFalse();
  });

  it('debe mantener la sesión cerrada cuando falla el login', () => {
    let estadoError = 0;

    sesion.iniciarSesion('usuario@ejemplo.cl', 'incorrecta')
      .subscribe({
        error: (error: HttpErrorResponse) => {
          estadoError = error.status;
        }
      });

    const login = httpMock.expectOne('/api/auth/login');

    login.flush(
      { mensaje: 'Credenciales incorrectas' },
      { status: 401, statusText: 'Unauthorized' }
    );

    expect(estadoError).toBe(401);
    expect(sesion.obtenerToken()).toBeNull();
    expect(sesion.usuarioActual()).toBeNull();
  });
});
