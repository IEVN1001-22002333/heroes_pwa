import { Component, ElementRef, OnInit, computed, inject, signal, viewChild } from '@angular/core';
import { Subscription } from 'rxjs';
import { IHeroes, IHeroeDetalle } from '../heroes';
import { HeroesService } from '../heroes.service';

@Component({
  selector: 'app-heroes-list',
  standalone: false,
  templateUrl: './heroes-list.html',
})
export class HeroesList implements OnInit {
  private servicio = inject(HeroesService);

  // filtros (igual que en el proyecto de heroes anterior: ngModel + pipe)
  listFilter: string = '';
  raza: string = '';
  afiliacion: string = '';
  muestraImage: boolean = true;

  // datos y estados
  heroes = signal<IHeroes[]>([]);
  cargando = signal(true);
  error = signal(false);
  razas = computed(() => this.unicos(this.heroes().map((h) => h.race)));
  afiliaciones = computed(() => this.unicos(this.heroes().map((h) => h.affiliation)));
  fallaron = signal<ReadonlySet<number>>(new Set()); // imágenes que no cargaron

  // ficha de detalle (diálogo)
  seleccionado = signal<IHeroes | null>(null);
  detalle = signal<IHeroeDetalle | null>(null);
  cargandoDetalle = signal(false);
  errorDetalle = signal(false);
  private dialogo = viewChild<ElementRef<HTMLDialogElement>>('dialogo');
  private peticionDetalle?: Subscription;

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.cargando.set(true);
    this.error.set(false);
    this.servicio.getHeroes().subscribe({
      next: (lista) => {
        this.heroes.set(lista);
        this.cargando.set(false);
      },
      error: (e) => {
        console.error('No se pudo cargar la lista de héroes:', e);
        this.error.set(true);
        this.cargando.set(false);
      },
    });
  }

  showImage(): void {
    this.muestraImage = !this.muestraImage;
  }

  get hayFiltros(): boolean {
    return !!(this.listFilter || this.raza || this.afiliacion);
  }

  limpiar(): void {
    this.listFilter = '';
    this.raza = '';
    this.afiliacion = '';
  }

  falla(id: number): void {
    this.fallaron.update((s) => new Set(s).add(id));
  }

  abrir(h: IHeroes): void {
    this.seleccionado.set(h);
    this.dialogo()?.nativeElement.showModal();
    this.cargarDetalle(h.id);
  }

  cargarDetalle(id: number): void {
    this.peticionDetalle?.unsubscribe();
    this.detalle.set(null);
    this.errorDetalle.set(false);
    this.cargandoDetalle.set(true);
    this.peticionDetalle = this.servicio.getDetalle(id).subscribe({
      next: (d) => {
        this.detalle.set(d);
        this.cargandoDetalle.set(false);
      },
      error: (e) => {
        console.error('No se pudo cargar el detalle:', e);
        this.errorDetalle.set(true);
        this.cargandoDetalle.set(false);
      },
    });
  }

  cerrar(): void {
    this.dialogo()?.nativeElement.close();
  }

  /** Se dispara con Esc, con el botón Cerrar o al hacer clic fuera. */
  cerrado(): void {
    this.peticionDetalle?.unsubscribe();
    this.seleccionado.set(null);
    this.detalle.set(null);
  }

  clicEnDialogo(e: MouseEvent): void {
    // el clic en el fondo oscuro llega al <dialog> mismo; dentro llega a sus hijos
    if (e.target === e.currentTarget) {
      this.cerrar();
    }
  }

  private unicos(valores: string[]): string[] {
    return [...new Set(valores.filter(Boolean))].sort((a, b) => a.localeCompare(b, 'es'));
  }
}
