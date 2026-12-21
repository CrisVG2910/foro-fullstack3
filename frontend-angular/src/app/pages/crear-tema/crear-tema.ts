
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

import {
  CategoriasApiService,
  CategoriaApi
} from '../../core/services/categorias-api.service';

import { TemasApiService } from '../../core/services/temas-api.service';
import { SesionService } from '../../core/services/sesion.service';

@Component({
  selector: 'app-crear-tema',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './crear-tema.html',
  styleUrl: './crear-tema.scss'
})
export class CrearTema {
  private readonly categoriasApi = inject(CategoriasApiService);
  private readonly temasApi = inject(TemasApiService);
  private readonly sesion = inject(SesionService);
  private readonly router = inject(Router);

  readonly categorias = signal<CategoriaApi[]>([]);
  readonly error = signal('');
  readonly guardando = signal(false);

  // Por ahora conectaremos solo la creación.
  readonly editando = false;

  readonly form = new FormGroup({
    titulo: new FormControl('', {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.minLength(5),
        Validators.maxLength(120)
      ]
    }),

    categoriaId: new FormControl(0, {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.min(1)
      ]
    }),

    contenido: new FormControl('', {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.minLength(15),
        Validators.maxLength(5000)
      ]
    })
  });

  constructor() {
    this.categoriasApi.listar().subscribe({
      next: categorias => this.categorias.set(categorias),
      error: () => this.error.set(
        'No se pudieron cargar las categorías.'
      )
    });
  }

  guardar(): void {
    this.error.set('');

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    if (this.guardando()) return;

    const usuario = this.sesion.usuarioActual();
    const token = this.sesion.obtenerToken();

    if (!usuario || !token) {
      this.error.set('Debes iniciar sesión para publicar.');
      return;
    }

    const datos = this.form.getRawValue();

    this.guardando.set(true);

    this.temasApi.crear({
      titulo: datos.titulo,
      contenido: datos.contenido,
      categoriaId: datos.categoriaId,
      usuarioId: usuario.id
    }, token)
    .pipe(finalize(() => this.guardando.set(false)))
    .subscribe({
      next: tema => {
        void this.router.navigate(['/temas', tema.id]);
      },
      error: (error: HttpErrorResponse) => {
        if (error.status === 401 || error.status === 403) {
          this.error.set(
            'No tienes autorización para crear publicaciones.'
          );
        } else {
          this.error.set(
            'No se pudo guardar la publicación en Oracle.'
          );
        }
      }
    });
  }
}
