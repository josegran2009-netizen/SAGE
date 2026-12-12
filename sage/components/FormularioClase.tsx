"use client";

import { useState } from "react";
import type { Clase, DatosClase, Dia } from "@/lib/tipos";
import { CORTOS_DIA, aMinutos, aTexto, duracion, hora } from "@/lib/fechas";
import { buscarEmpalme, valoresUnicos } from "@/lib/horario";

interface Props {
  inicial?: Clase;
  diaInicial?: Dia;
  clases: Clase[];
  dias: Dia[];
  /** Devuelve null si se guardó, o el mensaje de error */
  onGuardar: (datos: DatosClase) => Promise<string | null>;
  onCancelar: () => void;
}

const DURACION_SUGERIDA = 50;

export default function FormularioClase({ inicial, diaInicial, clases, dias, onGuardar, onCancelar }: Props) {
  const [materia, setMateria] = useState(inicial?.materia ?? "");
  const [grupo, setGrupo] = useState(inicial?.grupo ?? "");
  const [salon, setSalon] = useState(inicial?.salon ?? "");
  const [dia, setDia] = useState<Dia>(inicial?.dia ?? diaInicial ?? 1);
  const [inicio, setInicio] = useState(inicial?.inicio ?? "07:00");
  const [fin, setFin] = useState(inicial?.fin ?? aTexto(7 * 60 + DURACION_SUGERIDA));
  const [finTocado, setFinTocado] = useState(Boolean(inicial));
  const [error, setError] = useState("");
  const [guardando, setGuardando] = useState(false);

  // Si el día de la clase es sábado pero está oculto, igual lo mostramos para no perderlo
  const opcionesDia: Dia[] = dias.includes(dia) ? dias : [...dias, dia];
  const minutos = aMinutos(fin) - aMinutos(inicio);

  function cambiarInicio(v: string) {
    setInicio(v);
    // Ajusta la hora de fin automáticamente mientras no la hayas cambiado a mano
    if (v && (!finTocado || aMinutos(fin) <= aMinutos(v))) {
      setFin(aTexto(aMinutos(v) + DURACION_SUGERIDA));
    }
  }

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    const datos: DatosClase = { materia: materia.trim(), grupo: grupo.trim(), salon: salon.trim(), dia, inicio, fin };
    if (!datos.materia || !datos.grupo || !datos.salon || !inicio || !fin) {
      setError("Completa materia, grupo, salón y horario.");
      return;
    }
    if (aMinutos(fin) <= aMinutos(inicio)) {
      setError("La hora de fin debe ser después de la hora de inicio.");
      return;
    }
    const choque = buscarEmpalme(clases, datos, inicial?.id);
    if (choque) {
      setError(`Se empalma con ${choque.materia} (${choque.grupo}) de ${hora(choque.inicio)} a ${hora(choque.fin)}.`);
      return;
    }
    setError("");
    setGuardando(true);
    const problema = await onGuardar(datos);
    setGuardando(false);
    if (problema) setError(problema);
  }

  return (
    <form onSubmit={enviar} className="space-y-4 pb-1" noValidate>
      <Campo etiqueta="Materia">
        <input
          className={claseInput}
          value={materia}
          onChange={(e) => setMateria(e.target.value)}
          placeholder="Ej. Matemáticas III"
          list="lista-materias"
          autoComplete="off"
          autoFocus={!inicial}
          required
        />
        <datalist id="lista-materias">
          {valoresUnicos(clases, "materia").map((v) => (
            <option key={v} value={v} />
          ))}
        </datalist>
      </Campo>

      <div className="grid grid-cols-2 gap-3">
        <Campo etiqueta="Grupo">
          <input className={claseInput} value={grupo} onChange={(e) => setGrupo(e.target.value)} placeholder="Ej. 3° A" list="lista-grupos" autoComplete="off" required />
          <datalist id="lista-grupos">
            {valoresUnicos(clases, "grupo").map((v) => (
              <option key={v} value={v} />
            ))}
          </datalist>
        </Campo>
        <Campo etiqueta="Salón">
          <input className={claseInput} value={salon} onChange={(e) => setSalon(e.target.value)} placeholder="Ej. Aula 12" list="lista-salones" autoComplete="off" required />
          <datalist id="lista-salones">
            {valoresUnicos(clases, "salon").map((v) => (
              <option key={v} value={v} />
            ))}
          </datalist>
        </Campo>
      </div>

      <fieldset>
        <legend className="mb-1.5 text-sm font-medium text-slate-600">Día</legend>
        <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${opcionesDia.length}, minmax(0, 1fr))` }}>
          {opcionesDia.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDia(d)}
              aria-pressed={dia === d}
              className={`h-10 rounded-xl text-sm font-medium transition ${
                dia === d ? "bg-acento-600 text-white shadow-sm shadow-acento-600/20" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {CORTOS_DIA[d]}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="grid grid-cols-2 gap-3">
        <Campo etiqueta="Inicia">
          <input type="time" className={`${claseInput} tabular-nums`} value={inicio} onChange={(e) => cambiarInicio(e.target.value)} step={300} required />
        </Campo>
        <Campo etiqueta="Termina">
          <input
            type="time"
            className={`${claseInput} tabular-nums`}
            value={fin}
            onChange={(e) => {
              setFin(e.target.value);
              setFinTocado(true);
            }}
            step={300}
            required
          />
        </Campo>
      </div>
      <p className="-mt-2 text-xs text-slate-500">{minutos > 0 ? `Duración: ${duracion(minutos)}` : " "}</p>

      {error && (
        <p role="alert" className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
          {error}
        </p>
      )}

      <div className="flex gap-2 pt-1">
        <button type="button" onClick={onCancelar} className="h-11 flex-1 rounded-full border border-slate-200 text-sm font-medium text-slate-600 transition hover:bg-slate-50">
          Cancelar
        </button>
        <button
          type="submit"
          disabled={guardando}
          className="h-11 flex-[1.4] rounded-full bg-acento-600 text-sm font-medium text-white shadow-sm shadow-acento-600/25 transition hover:bg-acento-700 disabled:opacity-60"
        >
          {guardando ? "Guardando…" : inicial ? "Guardar cambios" : "Agregar clase"}
        </button>
      </div>
    </form>
  );
}

const claseInput =
  "w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-base text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-acento-300 focus:bg-white focus:ring-4 focus:ring-acento-100";

function Campo({ etiqueta, children }: { etiqueta: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-slate-600">{etiqueta}</span>
      {children}
    </label>
  );
}
