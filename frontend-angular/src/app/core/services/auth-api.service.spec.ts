
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';

import { AuthApiService } from './auth-api.service';

describe('AuthApiService', () => {
  let service: AuthApiService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(AuthApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('debe enviar credenciales al endpoint de login', () => {
    service.iniciarSesion('TEST@CORREO.CL', 'Password123!')
      .subscribe(respuesta => {
        expect(respuesta.rol).toBe('USER');
        expect(respuesta.accessToken).toBe('token-de-prueba');
      });

    const request = httpMock.expectOne('/api/auth/login');

    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({
      email: 'test@correo.cl',
      password: 'Password123!'
    });

    request.flush({
      accessToken: 'token-de-prueba',
      tokenType: 'Bearer',
      expiresIn: 3600,
      rol: 'USER'
    });
  });

  it('debe registrar un usuario mediante POST', () => {
    service.registrar(
      'Usuario Prueba',
      'TEST@CORREO.CL',
      'Password123!'
    ).subscribe(usuario => {
      expect(usuario.id).toBe(10);
      expect(usuario.rol).toBe('USER');
    });

    const request = httpMock.expectOne('/api/usuarios');

    expect(request.request.method).toBe('POST');
    expect(request.request.body.email).toBe('test@correo.cl');

    request.flush({
      id: 10,
      nombre: 'Usuario Prueba',
      email: 'test@correo.cl',
      rol: 'USER'
    });
  });

  it('debe enviar JWT para consultar el perfil', () => {
    service.obtenerPerfil('jwt-prueba').subscribe(perfil => {
      expect(perfil.email).toBe('test@correo.cl');
      expect(perfil.rol).toBe('USER');
    });

    const request = httpMock.expectOne('/api/auth/me');

    expect(request.request.method).toBe('GET');
    expect(request.request.headers.get('Authorization'))
      .toBe('Bearer jwt-prueba');

    request.flush({
      email: 'test@correo.cl',
      rol: 'USER'
    });
  });

  it('debe informar un error 401 cuando las credenciales fallan', () => {
    let codigoError = 0;

    service.iniciarSesion('test@correo.cl', 'incorrecta')
      .subscribe({
        error: error => codigoError = error.status
      });

    const request = httpMock.expectOne('/api/auth/login');

    request.flush(
      { mensaje: 'Credenciales incorrectas' },
      { status: 401, statusText: 'Unauthorized' }
    );

    expect(codigoError).toBe(401);
  });
});
