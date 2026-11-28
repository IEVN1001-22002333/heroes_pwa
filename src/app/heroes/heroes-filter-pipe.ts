import { Pipe, PipeTransform } from '@angular/core';
import { IHeroes } from './heroes';

// "celula" encuentra "Célula": se comparan sin acentos ni mayúsculas
const normaliza = (s: string): string =>
  s.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase();

@Pipe({
  name: 'heroesFilter',
  standalone: false,
})
export class HeroesFilterPipe implements PipeTransform {
  transform(value: IHeroes[], nombre: string = '', race: string = '', affiliation: string = ''): IHeroes[] {
    if (!value) {
      return [];
    }
    const filtro = normaliza(nombre.trim());

    return value.filter(
      (h) =>
        (!filtro || normaliza(h.nombre).includes(filtro)) &&
        (!race || h.race === race) &&
        (!affiliation || h.affiliation === affiliation),
    );
  }
}
