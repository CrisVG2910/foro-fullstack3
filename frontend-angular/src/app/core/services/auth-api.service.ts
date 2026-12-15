
import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

export type RolApi = 'USER' | 'ADMIN';

export interface LoginResponse {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
  rol: RolApi;
}

export interface UsuarioApi {
  id: number;
  nombre: string;
  email: string;
  rol: RolApi;
}

export interface PerfilAutenticado {
  email: string;
  rol: RolApi;
}

@Injectable({
  providedIn: 'root'
})
export class AuthApiService {
  private readonly http = inject(HttpClient);

  iniciarSesion(
    email: string,
    password: string
  ): Observable<LoginResponse> {
    return this.http.post<LoginResponse>('/api/auth/login', {
      email: email.trim().toLowerCase(),
      password
    });
  }

  registrar(
    nombre: string,
    email: string,
    password: string
  ): Observable<UsuarioApi> {
    return this.http.post<UsuarioApi>('/api/usuarios', {
      nombre: nombre.trim(),
      email: email.trim().toLowerCase(),
      password
    });
  }

  obtenerPerfil(token: string): Observable<PerfilAutenticado> {
    return this.http.get<PerfilAutenticado>('/api/auth/me', {
      headers: new HttpHeaders({
        Authorization: `Bearer ${token}`
      })
    });
  }


  obtenerCuenta(token: string): Observable<UsuarioApi> {
    return this.http.get<UsuarioApi>('/api/usuarios/me', {
      headers: new HttpHeaders({
        Authorization: `Bearer ${token}`
      })
    });
  }

  actualizarCuenta(
    token: string,
    nombre: string,
    email: string
  ): Observable<UsuarioApi> {
    return this.http.put<UsuarioApi>(
      '/api/usuarios/me',
      {
        nombre: nombre.trim(),
        email: email.trim().toLowerCase()
      },
      {
        headers: new HttpHeaders({
          Authorization: `Bearer ${token}`
        })
      }
    );
  }

}
