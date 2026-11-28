export interface IHeroes {
  id: number;
  imagen: string;
  nombre: string;
  description: string;
  race: string;
  gender: string;
  affiliation: string;
  ki: string;
  maxKi: string;
}

export interface ITransformacion {
  id: number;
  nombre: string;
  imagen: string;
  ki: string;
}

export interface IPlaneta {
  nombre: string;
  imagen: string;
  descripcion: string;
  destruido: boolean;
}

/** Lo que solo trae /characters/{id}: planeta de origen y transformaciones. */
export interface IHeroeDetalle {
  planeta: IPlaneta | null;
  transformaciones: ITransformacion[];
}
