
import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface CategoriaApi {
  id: number;
  nombre: string;
  descripcion: string;
}

@Injectable({
  providedIn: 'root'
})
export class CategoriasApiService {
  private readonly http = inject(HttpClient);

  listar(): Observable<CategoriaApi[]> {
    return this.http.get<CategoriaApi[]>('/api/categorias');
  }
}
