import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, forkJoin, map, of, switchMap } from 'rxjs';
import { IHeroes, IHeroeDetalle } from './heroes';

const API = 'https://dragonball-api.com/api';

// Forma cruda de lo que responde dragonball-api.com (solo lo que usamos).
interface ApiPersonaje {
  id: number;
  name?: string;
  description?: string;
  race?: string;
  gender?: string;
  affiliation?: string;
  ki?: string;
  maxKi?: string;
  image?: string;
  originPlanet?: { name?: string; image?: string; description?: string; isDestroyed?: boolean } | null;
  transformations?: { id: number; name?: string; image?: string; ki?: string }[];
}
interface ApiPagina {
  items?: ApiPersonaje[];
  meta?: { totalPages?: number };
}

const texto = (v: unknown): string => (v == null ? '' : String(v).trim());

function aHeroe(p: ApiPersonaje): IHeroes {
  return {
    id: p.id,
    imagen: texto(p.image),
    nombre: texto(p.name),
    description: texto(p.description),
    race: texto(p.race),
    gender: texto(p.gender),
    affiliation: texto(p.affiliation),
    ki: texto(p.ki),
    maxKi: texto(p.maxKi),
  };
}

@Injectable({ providedIn: 'root' })
export class HeroesService {
  private http = inject(HttpClient);

  /** Todos los personajes. La API tiene unos 58, así que con limit=100 cae en una sola página. */
  getHeroes(): Observable<IHeroes[]> {
    return this.pagina(1).pipe(
      switchMap((primera) => {
        const resto = Array.from({ length: Math.max(0, primera.paginas - 1) }, (_, i) =>
          this.pagina(i + 2),
        );
        return resto.length ? forkJoin(resto).pipe(map((r) => [primera, ...r])) : of([primera]);
      }),
      map((paginas) => paginas.flatMap((p) => p.items).sort((a, b) => a.id - b.id)),
    );
  }

  /** Planeta de origen y transformaciones de un personaje. */
  getDetalle(id: number): Observable<IHeroeDetalle> {
    return this.http.get<ApiPersonaje>(`${API}/characters/${id}`).pipe(
      map((p) => ({
        planeta: p.originPlanet
          ? {
              nombre: texto(p.originPlanet.name),
              imagen: texto(p.originPlanet.image),
              descripcion: texto(p.originPlanet.description),
              destruido: !!p.originPlanet.isDestroyed,
            }
          : null,
        transformaciones: (p.transformations ?? []).map((t) => ({
          id: t.id,
          nombre: texto(t.name),
          imagen: texto(t.image),
          ki: texto(t.ki),
        })),
      })),
    );
  }

  private pagina(n: number): Observable<{ items: IHeroes[]; paginas: number }> {
    return this.http
      .get<ApiPagina | ApiPersonaje[]>(`${API}/characters`, { params: { page: n, limit: 100 } })
      .pipe(
        map((r) =>
          // con filtros la API responde un arreglo plano; sin filtros, { items, meta }
          Array.isArray(r)
            ? { items: r.map(aHeroe), paginas: 1 }
            : { items: (r.items ?? []).map(aHeroe), paginas: r.meta?.totalPages ?? 1 },
        ),
      );
  }
}
