
import { Component, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';

import { AuthApiService } from '../../core/services/auth-api.service';
import { SesionService } from '../../core/services/sesion.service';

@Component({
  selector: 'app-perfil',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './perfil.html',
  styleUrl: './perfil.scss'
})
export class Perfil {
  private readonly api = inject(AuthApiService);
  private readonly sesion = inject(SesionService);
  private readonly router = inject(Router);

  readonly usuario = this.sesion.usuarioActual;
  readonly error = signal('');
  readonly guardando = signal(false);

  readonly form = new FormGroup({
    nombre: new FormControl('', {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.minLength(3),
        Validators.maxLength(100)
      ]
    }),
    email: new FormControl('', {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.email,
        Validators.maxLength(150)
      ]
    })
  });

  constructor() {
    const actual = this.usuario();

    if (actual) {
      this.form.patchValue({
        nombre: actual.nombre,
        email: actual.email
      });
    }
  }

  guardar(): void {
    this.error.set('');

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    if (this.guardando()) return;

    const token = this.sesion.obtenerToken();

    if (!token) {
      this.error.set('Debes iniciar sesión nuevamente.');
      return;
    }

    const { nombre, email } = this.form.getRawValue();

    this.guardando.set(true);

    this.api.actualizarCuenta(token, nombre, email)
      .pipe(finalize(() => this.guardando.set(false)))
      .subscribe({
        next: () => {
          this.sesion.cerrarSesion();

          void this.router.navigate(
            ['/login'],
            { queryParams: { perfilActualizado: '1' } }
          );
        },
        error: (error: HttpErrorResponse) => {
          if (error.status === 409) {
            this.error.set('El correo ya está registrado.');
          } else if (error.status === 401) {
            this.error.set('La sesión expiró. Inicia sesión nuevamente.');
          } else {
            this.error.set('No se pudo actualizar el perfil.');
          }
        }
      });
  }
}
