
import { Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';

import { DemoForoService } from '../../core/services/demo-foro.service';
import {
  CategoriaApi,
  CategoriasApiService
} from '../../core/services/categorias-api.service';

@Component({
  selector: 'app-inicio',
  imports: [RouterLink, DatePipe],
  templateUrl: './inicio.html',
  styleUrl: './inicio.scss'
})
export class Inicio {
  readonly foro = inject(DemoForoService);
  private readonly categoriasApi = inject(CategoriasApiService);

  readonly categorias = signal<CategoriaApi[]>([]);
  readonly cargandoCategorias = signal(true);
  readonly errorCategorias = signal('');

  readonly ultimosTemas = computed(() =>
    this.foro.temas()
      .filter(t => t.estado === 'VISIBLE')
      .sort((a, b) => b.fecha.localeCompare(a.fecha))
      .slice(0, 3)
  );

  constructor() {
    this.cargarCategorias();
  }

  cargarCategorias(): void {
    this.cargandoCategorias.set(true);
    this.errorCategorias.set('');

    this.categoriasApi.listar().subscribe({
      next: categorias => {
        this.categorias.set(categorias);
        this.cargandoCategorias.set(false);
      },
      error: () => {
        this.errorCategorias.set(
          'No se pudieron cargar las categorías desde Oracle.'
        );
        this.cargandoCategorias.set(false);
      }
    });
  }

  iconoCategoria(nombre: string): string {
    const iconos: Record<string, string> = {
      'Tecnología': '💻',
      'Videojuegos': '🎮',
      'Música': '🎵',
      'Cine': '🎬',
      'Consultas': '💬'
    };

    return iconos[nombre] ?? '📁';
  }
}
