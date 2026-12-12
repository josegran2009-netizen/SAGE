import type { Clase, DatosClase, Dia } from "./tipos";
import {
  NOMBRES_DIA,
  aMinutos,
  diaDe,
  duracion,
  hora,
  inicioDelDia,
  minutosDe,
  mismoDia,
  sumarDias,
} from "./fechas";

export function ordenar(clases: Clase[]): Clase[] {
  return [...clases].sort((a, b) => a.dia - b.dia || aMinutos(a.inicio) - aMinutos(b.inicio));
}

export function clasesDelDia(clases: Clase[], dia: Dia | null): Clase[] {
  if (!dia) return [];
  return ordenar(clases.filter((c) => c.dia === dia));
}

export function minutosDeClase(c: Clase): number {
  return aMinutos(c.fin) - aMinutos(c.inicio);
}

export interface Siguiente {
  clase: Clase;
  /** Fecha y hora real en que empieza */
  inicio: Date;
}

export interface EstadoAhora {
  actual?: Clase;
  siguiente?: Siguiente;
}

/** Calcula la clase que se está dando ahora y la próxima (buscando hasta 7 días adelante). */
export function estadoAhora(clases: Clase[], ahora: Date): EstadoAhora {
  const m = minutosDe(ahora);
  const hoy = diaDe(ahora);
  const actual = clasesDelDia(clases, hoy).find((c) => aMinutos(c.inicio) <= m && m < aMinutos(c.fin));

  let siguiente: Siguiente | undefined;
  for (let i = 0; i <= 7 && !siguiente; i++) {
    const fecha = sumarDias(inicioDelDia(ahora), i);
    const lista = clasesDelDia(clases, diaDe(fecha));
    const c = i === 0 ? lista.find((x) => aMinutos(x.inicio) > m) : lista[0];
    if (c) {
      const inicio = new Date(fecha);
      inicio.setMinutes(aMinutos(c.inicio));
      siguiente = { clase: c, inicio };
    }
  }
  return { actual, siguiente };
}

/** "en 25 min", "mañana a las 7:00", "el lunes a las 7:00" */
export function cuandoEmpieza(inicio: Date, ahora: Date): string {
  if (mismoDia(inicio, ahora)) {
    const diff = Math.max(0, Math.round((inicio.getTime() - ahora.getTime()) / 60000));
    return diff < 1 ? "en un momento" : `en ${duracion(diff)}`;
  }
  const h = hora(minutosDe(inicio));
  if (mismoDia(inicio, sumarDias(ahora, 1))) return `mañana a las ${h}`;
  const dia = diaDe(inicio);
  return `el ${dia ? NOMBRES_DIA[dia].toLowerCase() : "domingo"} a las ${h}`;
}

/** Porcentaje transcurrido (0–1) y minutos restantes de una clase en curso. */
export function avance(c: Clase, ahora: Date): { porcentaje: number; restantes: number } {
  const ini = aMinutos(c.inicio);
  const fin = aMinutos(c.fin);
  const seg = ahora.getHours() * 3600 + ahora.getMinutes() * 60 + ahora.getSeconds();
  const porcentaje = Math.min(1, Math.max(0, (seg / 60 - ini) / (fin - ini)));
  return { porcentaje, restantes: Math.max(1, Math.ceil(fin - seg / 60)) };
}

/** Devuelve la clase con la que se empalma el candidato (mismo día y horas cruzadas). */
export function buscarEmpalme(clases: Clase[], cand: DatosClase, ignorarId?: string): Clase | undefined {
  const a = aMinutos(cand.inicio);
  const b = aMinutos(cand.fin);
  return clases.find(
    (c) => c.id !== ignorarId && c.dia === cand.dia && aMinutos(c.inicio) < b && a < aMinutos(c.fin),
  );
}

export function valoresUnicos(clases: Clase[], campo: "materia" | "grupo" | "salon"): string[] {
  return Array.from(new Set(clases.map((c) => c[campo].trim()).filter(Boolean))).sort((x, y) => x.localeCompare(y, "es"));
}
