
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

import { SesionService } from '../../core/services/sesion.service';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.scss'
})
export class Login {
  private readonly sesion = inject(SesionService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly error = signal('');
  readonly mostrarPassword = signal(false);
  readonly procesando = signal(false);

  readonly form = new FormGroup({
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email]
    }),
    password: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required]
    })
  });

  readonly perfilActualizado =
    this.route.snapshot.queryParamMap.get('perfilActualizado') === '1';

  ingresar(): void {
    this.error.set('');

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    if (this.procesando()) return;

    const { email, password } = this.form.getRawValue();
    this.procesando.set(true);

    this.sesion.iniciarSesion(email, password)
      .pipe(finalize(() => this.procesando.set(false)))
      .subscribe({
        next: () => {
          void this.router.navigateByUrl('/temas');
        },
        error: (error: HttpErrorResponse) => {
          this.error.set(
            error.status === 401
              ? 'Correo o contraseña incorrectos.'
              : 'No fue posible iniciar sesión. Comprueba el servidor.'
          );
        }
      });
  }
}
