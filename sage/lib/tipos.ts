/** 1 = lunes … 6 = sábado */
export type Dia = 1 | 2 | 3 | 4 | 5 | 6;

export interface Clase {
  id: string;
  materia: string;
  grupo: string;
  dia: Dia;
  /** Formato 24 h "HH:MM" */
  inicio: string;
  /** Formato 24 h "HH:MM" */
  fin: string;
  salon: string;
}

export interface Ajustes {
  nombre: string;
  mostrarSabado: boolean;
}

export type Vista = "hoy" | "semana" | "clases";

export const TODOS_LOS_DIAS: Dia[] = [1, 2, 3, 4, 5, 6];
