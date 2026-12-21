
import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface TemaApi {
  id: number;
  titulo: string;
  contenido: string;
  usuarioId: number;
  categoriaId: number;
  fechaCreacion: string;
}

export interface ComentarioApi {
  id: number;
  contenido: string;
  usuarioId: number;
  temaId: number;
  fechaCreacion: string;
}

@Injectable({
  providedIn: 'root'
})
export class TemasApiService {
  private readonly http = inject(HttpClient);

  listar(): Observable<TemaApi[]> {
    return this.http.get<TemaApi[]>('/api/temas');
  }

  obtener(id: number): Observable<TemaApi> {
    return this.http.get<TemaApi>(`/api/temas/${id}`);
  }

  listarComentarios(temaId: number): Observable<ComentarioApi[]> {
    return this.http.get<ComentarioApi[]>(
      `/api/temas/${temaId}/comentarios`
    );
  }


  crear(
    datos: {
      titulo: string;
      contenido: string;
      categoriaId: number;
      usuarioId: number;
    },
    token: string
  ): Observable<TemaApi> {
    return this.http.post<TemaApi>(
      '/api/temas',
      datos,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );
  }

}
