
import { Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import {
  CategoriaApi,
  CategoriasApiService
} from '../../core/services/categorias-api.service';

import {
  TemaApi,
  TemasApiService
} from '../../core/services/temas-api.service';

@Component({
  selector: 'app-temas',
  imports: [RouterLink, DatePipe],
  templateUrl: './temas.html',
  styleUrl: './temas.scss'
})
export class Temas {
  private readonly api = inject(TemasApiService);
  private readonly categoriasApi = inject(CategoriasApiService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly temas = signal<TemaApi[]>([]);
  readonly categorias = signal<CategoriaApi[]>([]);
  readonly busqueda = signal('');
  readonly cargando = signal(true);
  readonly error = signal('');

  private readonly params = toSignal(this.route.queryParamMap, {
    initialValue: this.route.snapshot.queryParamMap
  });

  readonly categoriaSeleccionada = computed(
    () => Number(this.params().get('categoria')) || 0
  );

  readonly filtrados = computed(() => {
    const texto = this.busqueda().trim().toLocaleLowerCase('es');
    const categoriaId = this.categoriaSeleccionada();

    return this.temas()
      .filter(t => !categoriaId || t.categoriaId === categoriaId)
      .filter(t => {
        if (!texto) return true;

        return `${t.titulo} ${t.contenido}`
          .toLocaleLowerCase('es')
          .includes(texto);
      })
      .sort((a, b) =>
        b.fechaCreacion.localeCompare(a.fechaCreacion)
      );
  });

  constructor() {
    this.cargarTemas();
    this.cargarCategorias();
  }

  cargarTemas(): void {
    this.cargando.set(true);
    this.error.set('');

    this.api.listar().subscribe({
      next: temas => {
        this.temas.set(temas);
        this.cargando.set(false);
      },
      error: () => {
        this.error.set(
          'No se pudieron cargar los temas desde Oracle.'
        );
        this.cargando.set(false);
      }
    });
  }

  cargarCategorias(): void {
    this.categoriasApi.listar().subscribe({
      next: categorias => this.categorias.set(categorias),
      error: () => this.error.set(
        'No se pudieron cargar las categorías.'
      )
    });
  }

  nombreCategoria(id: number): string {
    return this.categorias()
      .find(c => c.id === id)?.nombre ?? `Categoría #${id}`;
  }

  cambiarCategoria(valor: string): void {
    const id = Number(valor);

    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { categoria: id || null },
      queryParamsHandling: 'merge'
    });
  }
}
