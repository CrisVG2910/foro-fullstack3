
import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';

import {
  TemaApi,
  ComentarioApi,
  TemasApiService
} from '../../core/services/temas-api.service';

@Component({
  selector: 'app-detalle-tema',
  imports: [RouterLink, DatePipe],
  templateUrl: './detalle-tema.html',
  styleUrl: './detalle-tema.scss'
})
export class DetalleTema {
  private readonly route = inject(ActivatedRoute);
  private readonly api = inject(TemasApiService);

  readonly id = Number(this.route.snapshot.paramMap.get('id'));
  readonly tema = signal<TemaApi | null>(null);
  readonly comentarios = signal<ComentarioApi[]>([]);
  readonly cargando = signal(true);
  readonly error = signal('');

  constructor() {
    this.cargar();
  }

  cargar(): void {
    if (!Number.isInteger(this.id) || this.id <= 0) {
      this.error.set('El identificador del tema no es válido.');
      this.cargando.set(false);
      return;
    }

    this.cargando.set(true);
    this.error.set('');

    forkJoin({
      tema: this.api.obtener(this.id),
      comentarios: this.api.listarComentarios(this.id)
    }).subscribe({
      next: ({ tema, comentarios }) => {
        this.tema.set(tema);
        this.comentarios.set(comentarios);
        this.cargando.set(false);
      },
      error: () => {
        this.error.set(
          'No fue posible consultar la publicación en Oracle.'
        );
        this.cargando.set(false);
      }
    });
  }
}
