
import { Component, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';

import { AuthApiService } from '../../core/services/auth-api.service';

import {
  coincidenPasswords,
  contieneEspecial,
  contieneMayuscula,
  contieneMinuscula,
  contieneNumero
} from '../../shared/validators/password.validators';

@Component({
  selector: 'app-registro',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './registro.html',
  styleUrl: './registro.scss'
})
export class Registro {
  private readonly api = inject(AuthApiService);

  readonly error = signal('');
  readonly cuentaCreada = signal(false);
  readonly procesando = signal(false);
  readonly mostrarPassword = signal(false);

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
    }),
    password: new FormControl('', {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.minLength(8),
        Validators.maxLength(32),
        contieneMayuscula,
        contieneMinuscula,
        contieneNumero,
        contieneEspecial
      ]
    }),
    confirmarPassword: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required]
    }),
    aceptaTerminos: new FormControl(false, {
      nonNullable: true,
      validators: [Validators.requiredTrue]
    })
  }, {
    validators: [coincidenPasswords]
  });

  registrar(): void {
    this.error.set('');

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    if (this.procesando() || this.cuentaCreada()) return;

    const { nombre, email, password } = this.form.getRawValue();

    this.procesando.set(true);

    this.api.registrar(nombre, email, password)
      .pipe(finalize(() => this.procesando.set(false)))
      .subscribe({
        next: () => {
          this.cuentaCreada.set(true);
          this.form.controls.password.reset();
          this.form.controls.confirmarPassword.reset();
        },
        error: (error: HttpErrorResponse) => {
          this.error.set(
            error.status === 409
              ? 'El correo electrónico ya está registrado.'
              : 'No fue posible crear la cuenta. Inténtalo nuevamente.'
          );
        }
      });
  }
}
