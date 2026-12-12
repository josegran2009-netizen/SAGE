"use client";

import type { Clase, Dia } from "@/lib/tipos";
import { NOMBRES_DIA, duracion, hora } from "@/lib/fechas";
import { clasesDelDia, minutosDeClase, valoresUnicos } from "@/lib/horario";
import { tonoDe } from "@/lib/colores";
import { IconoBorrar, IconoEditar, IconoMas } from "./Iconos";

interface Props {
  clases: Clase[];
  dias: Dia[];
  onAgregar: () => void;
  onEditar: (c: Clase) => void;
  onEliminar: (c: Clase) => void;
  onCargarEjemplo: () => void;
}

export default function VistaClases({ clases, dias, onAgregar, onEditar, onEliminar, onCargarEjemplo }: Props) {
  const totalMin = clases.reduce((s, c) => s + minutosDeClase(c), 0);
  const grupos = valoresUnicos(clases, "grupo");
  const materias = valoresUnicos(clases, "materia");

  return (
    <div className="mx-auto max-w-3xl">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Mis clases</h1>
          <p className="mt-0.5 text-sm text-slate-500">
            {clases.length} {clases.length === 1 ? "clase" : "clases"} · {duracion(totalMin)} a la semana
          </p>
        </div>
        <button
          type="button"
          onClick={onAgregar}
          className="inline-flex h-10 items-center gap-1.5 rounded-full bg-acento-600 px-4 text-sm font-medium text-white shadow-sm shadow-acento-600/20 transition hover:bg-acento-700"
        >
          <IconoMas width={18} height={18} /> Agregar clase
        </button>
      </header>

      {clases.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-200 px-6 py-12 text-center">
          <p className="font-medium text-slate-700">Aún no hay clases</p>
          <p className="mt-1 text-sm text-slate-500">Agrega tu primera clase o carga el horario de ejemplo para explorar.</p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <button type="button" onClick={onAgregar} className="h-10 rounded-full bg-acento-600 px-4 text-sm font-medium text-white transition hover:bg-acento-700">
              Agregar clase
            </button>
            <button type="button" onClick={onCargarEjemplo} className="h-10 rounded-full border border-slate-200 px-4 text-sm font-medium text-slate-600 transition hover:bg-slate-50">
              Cargar ejemplo
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="mb-6 grid grid-cols-2 gap-3">
            <Resumen titulo="Materias" valores={materias} />
            <Resumen titulo="Grupos" valores={grupos} />
          </div>

          <div className="space-y-6">
            {dias.map((d) => {
              const lista = clasesDelDia(clases, d);
              if (lista.length === 0) return null;
              return (
                <section key={d}>
                  <h2 className="mb-2 px-1 text-xs font-semibold uppercase tracking-wider text-slate-400">{NOMBRES_DIA[d]}</h2>
                  <ul className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200/80 bg-white">
                    {lista.map((c) => (
                      <li key={c.id} className="flex items-center gap-3 py-3 pl-4 pr-2">
                        <span className="size-2.5 shrink-0 rounded-full" style={{ background: tonoDe(c.materia).punto }} />
                        <button type="button" onClick={() => onEditar(c)} className="min-w-0 flex-1 text-left">
                          <p className="truncate font-medium text-slate-800">{c.materia}</p>
                          <p className="truncate text-sm text-slate-500">
                            <span className="tabular-nums">
                              {hora(c.inicio)} – {hora(c.fin)}
                            </span>{" "}
                            · {c.grupo} · {c.salon}
                          </p>
                        </button>
                        <button
                          type="button"
                          onClick={() => onEditar(c)}
                          className="grid size-9 place-items-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                          aria-label={`Editar ${c.materia} ${c.grupo}`}
                        >
                          <IconoEditar width={18} height={18} />
                        </button>
                        <button
                          type="button"
                          onClick={() => onEliminar(c)}
                          className="grid size-9 place-items-center rounded-full text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                          aria-label={`Eliminar ${c.materia} ${c.grupo}`}
                        >
                          <IconoBorrar width={18} height={18} />
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

function Resumen({ titulo, valores }: { titulo: string; valores: string[] }) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4">
      <p className="text-xs font-medium text-slate-500">{titulo}</p>
      <p className="mt-0.5 text-2xl font-semibold tabular-nums text-slate-900">{valores.length}</p>
      <p className="mt-1 line-clamp-2 text-xs text-slate-500">{valores.join(" · ")}</p>
    </div>
  );
}
