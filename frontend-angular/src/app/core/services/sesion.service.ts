
import { computed, inject, Injectable, signal } from '@angular/core';
import { Observable, switchMap, tap } from 'rxjs';

import {
  AuthApiService,
  UsuarioApi
} from './auth-api.service';

@Injectable({
  providedIn: 'root'
})
export class SesionService {
  private readonly api = inject(AuthApiService);

  private readonly _usuarioActual = signal<UsuarioApi | null>(null);
  readonly usuarioActual = this._usuarioActual.asReadonly();

  readonly esAdmin = computed(
    () => this._usuarioActual()?.rol === 'ADMIN'
  );

  private token: string | null = null;

  iniciarSesion(
    email: string,
    password: string
  ): Observable<UsuarioApi> {
    this.cerrarSesion();

    return this.api.iniciarSesion(email, password).pipe(
      switchMap(respuesta =>
        this.api.obtenerCuenta(respuesta.accessToken).pipe(
          tap(usuario => {
            this.token = respuesta.accessToken;
            this._usuarioActual.set(usuario);
          })
        )
      )
    );
  }

  obtenerToken(): string | null {
    return this.token;
  }

  cerrarSesion(): void {
    this.token = null;
    this._usuarioActual.set(null);
  }
}
