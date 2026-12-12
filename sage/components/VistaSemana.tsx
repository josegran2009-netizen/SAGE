"use client";

import { useMemo } from "react";
import type { Clase, Dia } from "@/lib/tipos";
import { CORTOS_DIA, NOMBRES_DIA, aMinutos, duracion, fechaDeDia, hora, lunesDe, minutosDe, mismoDia } from "@/lib/fechas";
import { clasesDelDia, estadoAhora, minutosDeClase } from "@/lib/horario";
import { tonoDe } from "@/lib/colores";
import { NavegadorSemana, Pildora } from "./Navegacion";

interface Props {
  clases: Clase[];
  ahora: Date;
  fecha: Date;
  dias: Dia[];
  onCambiarFecha: (f: Date) => void;
  onHoy: () => void;
  onAbrir: (c: Clase) => void;
  onElegirDia: (f: Date) => void;
}

const PX_POR_MIN = 1.15;

export default function VistaSemana({ clases, ahora, fecha, dias, onCambiarFecha, onHoy, onAbrir, onElegirDia }: Props) {
  const lunes = lunesDe(fecha);
  const actualId = useMemo(() => estadoAhora(clases, ahora).actual?.id, [clases, ahora]);
  const enSemanaActual = mismoDia(lunes, lunesDe(ahora));
  const visibles = clases.filter((c) => dias.includes(c.dia));
  const totalMin = visibles.reduce((s, c) => s + minutosDeClase(c), 0);

  return (
    <div>
      <header className="mb-5 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Semana</h1>
          <p className="mt-0.5 text-sm text-slate-500">
            {visibles.length} {visibles.length === 1 ? "clase" : "clases"} · {duracion(totalMin)} frente a grupo
          </p>
        </div>
      </header>

      <div className="mb-5 rounded-3xl border border-slate-100 bg-slate-50/60 p-3 sm:p-4">
        <NavegadorSemana fecha={fecha} ahora={ahora} dias={dias} onCambiar={onCambiarFecha} onHoy={onHoy} />
      </div>

      {/* Computadora / tableta: cuadrícula */}
      <div className="hidden md:block">
        <Cuadricula
          clases={visibles}
          dias={dias}
          lunes={lunes}
          ahora={ahora}
          actualId={enSemanaActual ? actualId : undefined}
          onAbrir={onAbrir}
          onElegirDia={onElegirDia}
        />
      </div>

      {/* Celular: agenda por día */}
      <div className="space-y-3 md:hidden">
        {dias.map((d) => {
          const f = fechaDeDia(lunes, d);
          const esHoy = mismoDia(f, ahora);
          const lista = clasesDelDia(clases, d);
          return (
            <section key={d} className={`rounded-2xl border bg-white ${esHoy ? "border-acento-200" : "border-slate-200/80"}`}>
              <button
                type="button"
                onClick={() => onElegirDia(f)}
                className="flex w-full items-center justify-between px-4 pb-2 pt-3 text-left"
              >
                <span className={`font-semibold ${esHoy ? "text-acento-700" : "text-slate-800"}`}>
                  {NOMBRES_DIA[d]} <span className="font-normal text-slate-400">{f.getDate()}</span>
                </span>
                {esHoy ? <Pildora tipo="sigue">Hoy</Pildora> : <span className="text-xs text-slate-400">{lista.length || "Sin"} {lista.length === 1 ? "clase" : "clases"}</span>}
              </button>
              {lista.length > 0 && (
                <ul className="divide-y divide-slate-100 px-4 pb-1">
                  {lista.map((c) => {
                    const tono = tonoDe(c.materia);
                    const esActual = esHoy && c.id === actualId;
                    return (
                      <li key={c.id}>
                        <button type="button" onClick={() => onAbrir(c)} className="flex w-full items-center gap-3 py-2.5 text-left">
                          <span className={`w-[5.9rem] shrink-0 whitespace-nowrap text-xs tabular-nums ${esActual ? "font-semibold text-acento-700" : "text-slate-500"}`}>
                            {hora(c.inicio)}–{hora(c.fin)}
                          </span>
                          <span className="size-2 shrink-0 rounded-full" style={{ background: tono.punto }} />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-medium text-slate-800">{c.materia}</span>
                            <span className="block truncate text-xs text-slate-500">
                              {c.grupo} · {c.salon}
                            </span>
                          </span>
                          {esActual && <Pildora tipo="ahora">Ahora</Pildora>}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}

function Cuadricula({
  clases,
  dias,
  lunes,
  ahora,
  actualId,
  onAbrir,
  onElegirDia,
}: {
  clases: Clase[];
  dias: Dia[];
  lunes: Date;
  ahora: Date;
  actualId?: string;
  onAbrir: (c: Clase) => void;
  onElegirDia: (f: Date) => void;
}) {
  const inicioMin = Math.floor(Math.min(7 * 60, ...clases.map((c) => aMinutos(c.inicio))) / 60) * 60;
  const finMin = Math.ceil(Math.max(14 * 60, ...clases.map((c) => aMinutos(c.fin))) / 60) * 60;
  const alto = (finMin - inicioMin) * PX_POR_MIN;
  const horas: number[] = [];
  for (let h = inicioMin; h <= finMin; h += 60) horas.push(h);
  const columnas = `3.5rem repeat(${dias.length}, minmax(0, 1fr))`;
  const mAhora = minutosDe(ahora);

  return (
    <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white">
      {/* Encabezado de días */}
      <div className="grid border-b border-slate-100" style={{ gridTemplateColumns: columnas }}>
        <div />
        {dias.map((d) => {
          const f = fechaDeDia(lunes, d);
          const esHoy = mismoDia(f, ahora);
          return (
            <button
              key={d}
              type="button"
              onClick={() => onElegirDia(f)}
              className={`flex flex-col items-center py-3 transition hover:bg-slate-50 ${esHoy ? "text-acento-700" : "text-slate-500"}`}
              title={`Ver ${NOMBRES_DIA[d].toLowerCase()}`}
            >
              <span className="text-[11px] font-medium uppercase tracking-wide">{CORTOS_DIA[d]}</span>
              <span
                className={`mt-0.5 grid size-8 place-items-center rounded-full text-base font-semibold tabular-nums ${
                  esHoy ? "bg-acento-600 text-white" : "text-slate-800"
                }`}
              >
                {f.getDate()}
              </span>
            </button>
          );
        })}
      </div>

      {/* Cuerpo */}
      <div className="grid py-3" style={{ gridTemplateColumns: columnas }}>
        <div className="relative" style={{ height: alto }}>
          {horas.map((h) => (
            <span
              key={h}
              className="absolute right-2 -translate-y-1/2 text-[11px] tabular-nums text-slate-400"
              style={{ top: (h - inicioMin) * PX_POR_MIN }}
            >
              {hora(h)}
            </span>
          ))}
        </div>

        {dias.map((d) => {
          const f = fechaDeDia(lunes, d);
          const esHoy = mismoDia(f, ahora);
          const lista = clasesDelDia(clases, d);
          const mostrarLinea = esHoy && mAhora >= inicioMin && mAhora <= finMin;
          return (
            <div key={d} className={`relative border-l border-slate-100 ${esHoy ? "bg-acento-50/40" : ""}`} style={{ height: alto }}>
              {horas.map((h) => (
                <div key={h} className="absolute inset-x-0 border-t border-slate-100" style={{ top: (h - inicioMin) * PX_POR_MIN }} />
              ))}

              {lista.map((c) => {
                const top = (aMinutos(c.inicio) - inicioMin) * PX_POR_MIN;
                const h = minutosDeClase(c) * PX_POR_MIN - 3;
                const tono = tonoDe(c.materia);
                const esActual = c.id === actualId;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => onAbrir(c)}
                    className={`absolute inset-x-1 z-10 overflow-hidden rounded-xl border-l-[3px] px-2 py-1 text-left transition hover:brightness-[0.98] hover:shadow-sm ${
                      esActual ? "ring-2 ring-acento-400 ring-offset-1" : ""
                    }`}
                    style={{ top: top + 1.5, height: h, background: tono.fondo, borderColor: tono.punto }}
                    title={`${c.materia} · ${c.grupo} · ${c.salon} · ${hora(c.inicio)}–${hora(c.fin)}`}
                  >
                    <p className="truncate text-[13px] font-semibold leading-snug" style={{ color: tono.texto }}>
                      {c.materia}
                    </p>
                    {h > 34 && (
                      <p className="truncate text-xs leading-snug text-slate-600">
                        {c.grupo} · {c.salon}
                      </p>
                    )}
                    {h > 54 && <p className="truncate text-[11px] tabular-nums leading-snug text-slate-500">{hora(c.inicio)} – {hora(c.fin)}</p>}
                  </button>
                );
              })}

              {mostrarLinea && (
                <div className="pointer-events-none absolute inset-x-0 z-[5] flex items-center" style={{ top: (mAhora - inicioMin) * PX_POR_MIN }}>
                  <span className="-ml-1 size-2 shrink-0 rounded-full bg-acento-600" />
                  <span className="h-[1.5px] flex-1 bg-acento-600" />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
