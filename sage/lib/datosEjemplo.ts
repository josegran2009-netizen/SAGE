import type { Clase, Dia } from "./tipos";

type Fila = [Dia, string, string, string, string, string];

// [día, inicio, fin, materia, grupo, salón]
const FILAS: Fila[] = [
  [1, "07:00", "07:50", "Matemáticas III", "3° A", "Aula 12"],
  [1, "07:50", "08:40", "Matemáticas III", "3° B", "Aula 14"],
  [1, "09:30", "10:20", "Física I", "1° C", "Lab. de Física"],
  [1, "10:50", "11:40", "Matemáticas III", "3° C", "Aula 9"],
  [1, "12:30", "13:20", "Asesoría académica", "3° A y 3° B", "Cubículo 3"],

  [2, "07:00", "08:40", "Física I", "1° C", "Lab. de Física"],
  [2, "09:30", "10:20", "Matemáticas III", "3° A", "Aula 12"],
  [2, "10:20", "11:10", "Matemáticas III", "3° B", "Aula 14"],

  [3, "07:00", "07:50", "Matemáticas III", "3° C", "Aula 9"],
  [3, "07:50", "08:40", "Matemáticas III", "3° A", "Aula 12"],
  [3, "09:30", "10:20", "Física I", "1° A", "Lab. de Física"],
  [3, "12:00", "13:30", "Academia de Matemáticas", "Docentes", "Sala de maestros"],

  [4, "07:00", "07:50", "Matemáticas III", "3° B", "Aula 14"],
  [4, "07:50", "08:40", "Física I", "1° A", "Lab. de Física"],
  [4, "09:30", "10:20", "Matemáticas III", "3° C", "Aula 9"],
  [4, "10:50", "11:40", "Física I", "1° C", "Lab. de Física"],

  [5, "07:00", "07:50", "Matemáticas III", "3° A", "Aula 12"],
  [5, "07:50", "08:40", "Matemáticas III", "3° B", "Aula 14"],
  [5, "09:30", "10:20", "Matemáticas III", "3° C", "Aula 9"],
  [5, "10:20", "11:10", "Física I", "1° A", "Lab. de Física"],
  [5, "12:30", "13:20", "Asesoría académica", "1° A y 1° C", "Cubículo 3"],
];

export function crearDatosEjemplo(): Clase[] {
  return FILAS.map(([dia, inicio, fin, materia, grupo, salon], i) => ({
    id: `ejemplo-${i + 1}`,
    dia,
    inicio,
    fin,
    materia,
    grupo,
    salon,
  }));
}
