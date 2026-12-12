/** Tonos suaves para distinguir materias (un punto de color y un fondo muy claro). */
export interface Tono {
  punto: string;
  fondo: string;
  texto: string;
}

const TONOS: Tono[] = [
  { punto: "#5b6ef2", fondo: "#f1f3ff", texto: "#3942c9" },
  { punto: "#14b8a6", fondo: "#ebfbf8", texto: "#0f766e" },
  { punto: "#f59e0b", fondo: "#fff8eb", texto: "#a65f05" },
  { punto: "#ec4899", fondo: "#fdf1f7", texto: "#b8195a" },
  { punto: "#8b5cf6", fondo: "#f6f2ff", texto: "#6d28d9" },
  { punto: "#22c55e", fondo: "#effbf3", texto: "#15803d" },
  { punto: "#0ea5e9", fondo: "#eef8fe", texto: "#0369a1" },
  { punto: "#f97316", fondo: "#fff4ec", texto: "#c2410c" },
];

function normalizar(materia: string): string {
  return materia
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");
}

function hash(texto: string): number {
  let h = 0;
  for (let i = 0; i < texto.length; i++) h = (h * 31 + texto.charCodeAt(i)) >>> 0;
  return h;
}

let asignados = new Map<string, Tono>();

/**
 * Reparte los colores entre las materias para que dos materias distintas
 * no compartan color (mientras haya 8 o menos). Se llama cada vez que cambian las clases.
 */
export function asignarTonos(materias: string[]): void {
  const usados = new Set<number>();
  const mapa = new Map<string, Tono>();
  for (const m of Array.from(new Set(materias.map(normalizar))).sort()) {
    let i = hash(m) % TONOS.length;
    for (let intentos = 0; usados.has(i) && intentos < TONOS.length; intentos++) i = (i + 1) % TONOS.length;
    usados.add(i);
    mapa.set(m, TONOS[i]);
  }
  asignados = mapa;
}

/** Color de una materia: la misma materia siempre se ve del mismo color. */
export function tonoDe(materia: string): Tono {
  const clave = normalizar(materia);
  return asignados.get(clave) ?? TONOS[hash(clave) % TONOS.length];
}
