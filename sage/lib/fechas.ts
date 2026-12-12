import type { Dia } from "./tipos";

export const NOMBRES_DIA: Record<Dia, string> = {
  1: "Lunes",
  2: "Martes",
  3: "Miércoles",
  4: "Jueves",
  5: "Viernes",
  6: "Sábado",
};

export const CORTOS_DIA: Record<Dia, string> = {
  1: "Lun",
  2: "Mar",
  3: "Mié",
  4: "Jue",
  5: "Vie",
  6: "Sáb",
};

const MESES_CORTOS = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

/** "07:50" → 470 */
export function aMinutos(h: string): number {
  const [hh, mm] = h.split(":").map(Number);
  return (hh || 0) * 60 + (mm || 0);
}

/** 470 → "07:50" (para inputs type="time") */
export function aTexto(min: number): string {
  const m = Math.max(0, Math.min(23 * 60 + 59, min));
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
}

/** Hora legible: "7:50", "13:20" */
export function hora(h: string | number): string {
  const m = typeof h === "number" ? h : aMinutos(h);
  return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;
}

/** 50 → "50 min", 100 → "1 h 40 min" */
export function duracion(min: number): string {
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m ? `${h} h ${m} min` : `${h} h`;
}

export function inicioDelDia(d: Date): Date {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

export function sumarDias(d: Date, n: number): Date {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}

/** Lunes (00:00) de la semana a la que pertenece la fecha. */
export function lunesDe(d: Date): Date {
  const x = inicioDelDia(d);
  const js = x.getDay();
  return sumarDias(x, js === 0 ? -6 : 1 - js);
}

export function mismoDia(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

/** Día de la semana de SAGE (domingo → null). */
export function diaDe(d: Date): Dia | null {
  const js = d.getDay();
  return js === 0 ? null : (js as Dia);
}

export function fechaDeDia(lunes: Date, dia: Dia): Date {
  return sumarDias(lunes, dia - 1);
}

export function minutosDe(d: Date): number {
  return d.getHours() * 60 + d.getMinutes();
}

export function capitalizar(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** "Sábado, 12 de diciembre" */
export function fechaLarga(d: Date): string {
  return capitalizar(
    new Intl.DateTimeFormat("es-MX", { weekday: "long", day: "numeric", month: "long" }).format(d),
  );
}

/** "7 – 11 dic 2026" o "30 nov – 4 dic 2026" */
export function rangoSemana(lunes: Date, ultimoDia: Dia): string {
  const fin = sumarDias(lunes, ultimoDia - 1);
  const anio = fin.getFullYear();
  if (lunes.getMonth() === fin.getMonth()) {
    return `${lunes.getDate()} – ${fin.getDate()} ${MESES_CORTOS[fin.getMonth()]} ${anio}`;
  }
  return `${lunes.getDate()} ${MESES_CORTOS[lunes.getMonth()]} – ${fin.getDate()} ${MESES_CORTOS[fin.getMonth()]} ${anio}`;
}

export function etiquetaSemana(lunes: Date, hoy: Date): string {
  const diff = Math.round((lunes.getTime() - lunesDe(hoy).getTime()) / (7 * 864e5));
  if (diff === 0) return "Esta semana";
  if (diff === 1) return "Próxima semana";
  if (diff === -1) return "Semana pasada";
  return diff > 1 ? `En ${diff} semanas` : `Hace ${-diff} semanas`;
}

export function saludo(d: Date): string {
  const h = d.getHours();
  if (h < 12) return "Buenos días";
  if (h < 19) return "Buenas tardes";
  return "Buenas noches";
}
