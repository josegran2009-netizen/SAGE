"use client";

import type { Clase, Dia } from "@/lib/tipos";
import { CORTOS_DIA, diaDe, etiquetaSemana, fechaDeDia, lunesDe, mismoDia, rangoSemana, sumarDias } from "@/lib/fechas";
import { IconoDerecha, IconoIzquierda } from "./Iconos";

interface NavegadorProps {
  fecha: Date;
  ahora: Date;
  dias: Dia[];
  onCambiar: (f: Date) => void;
  onHoy: () => void;
  /** Mostrar el botón "Hoy" aunque se esté en la semana actual pero en otro día */
  compararDia?: boolean;
}

/** Controles para avanzar o regresar entre semanas. */
export function NavegadorSemana({ fecha, ahora, dias, onCambiar, onHoy, compararDia }: NavegadorProps) {
  const lunes = lunesDe(fecha);
  const fueraDeHoy = compararDia
    ? !mismoDia(fecha, ahora)
    : !mismoDia(lunes, lunesDe(ahora));

  return (
    <div className="flex items-center justify-between gap-3">
      <div className="min-w-0">
        <p className="text-sm font-semibold text-slate-800">{etiquetaSemana(lunes, ahora)}</p>
        <p className="text-xs tabular-nums text-slate-500">{rangoSemana(lunes, dias[dias.length - 1])}</p>
      </div>
      <div className="flex items-center gap-1.5">
        {fueraDeHoy && (
          <button
            type="button"
            onClick={onHoy}
            className="h-9 rounded-full border border-acento-200 bg-acento-50 px-3.5 text-sm font-medium text-acento-700 transition hover:bg-acento-100"
          >
            Hoy
          </button>
        )}
        <button
          type="button"
          onClick={() => onCambiar(sumarDias(fecha, -7))}
          className="grid size-9 place-items-center rounded-full border border-slate-200 text-slate-500 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-700"
          aria-label="Semana anterior"
        >
          <IconoIzquierda />
        </button>
        <button
          type="button"
          onClick={() => onCambiar(sumarDias(fecha, 7))}
          className="grid size-9 place-items-center rounded-full border border-slate-200 text-slate-500 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-700"
          aria-label="Semana siguiente"
        >
          <IconoDerecha />
        </button>
      </div>
    </div>
  );
}

interface SelectorProps {
  fecha: Date;
  ahora: Date;
  dias: Dia[];
  clases: Clase[];
  onCambiar: (f: Date) => void;
}

/** Botones de Lun–Vie (o Lun–Sáb) para cambiar de día. */
export function SelectorDias({ fecha, ahora, dias, clases, onCambiar }: SelectorProps) {
  const lunes = lunesDe(fecha);
  const diaSel = diaDe(fecha);

  return (
    <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${dias.length}, minmax(0, 1fr))` }} role="tablist" aria-label="Día">
      {dias.map((d) => {
        const f = fechaDeDia(lunes, d);
        const activo = d === diaSel;
        const esHoy = mismoDia(f, ahora);
        const tieneClases = clases.some((c) => c.dia === d);
        return (
          <button
            key={d}
            type="button"
            role="tab"
            aria-selected={activo}
            onClick={() => onCambiar(f)}
            className={`relative flex flex-col items-center rounded-2xl py-2 transition ${
              activo
                ? "bg-acento-600 text-white shadow-sm shadow-acento-600/25"
                : esHoy
                  ? "bg-acento-50 text-acento-700 hover:bg-acento-100"
                  : "text-slate-500 hover:bg-slate-100"
            }`}
          >
            <span className={`text-[11px] font-medium uppercase tracking-wide ${activo ? "text-white/80" : ""}`}>
              {CORTOS_DIA[d]}
            </span>
            <span className={`text-lg font-semibold tabular-nums leading-tight ${activo ? "" : esHoy ? "" : "text-slate-800"}`}>
              {f.getDate()}
            </span>
            <span
              className={`mt-0.5 size-1 rounded-full ${tieneClases ? (activo ? "bg-white/70" : "bg-slate-300") : "bg-transparent"}`}
            />
          </button>
        );
      })}
    </div>
  );
}

/** Etiqueta pequeña tipo "píldora". */
export function Pildora({ tipo, children }: { tipo: "ahora" | "sigue" | "neutra"; children: React.ReactNode }) {
  const estilos = {
    ahora: "bg-acento-600 text-white",
    sigue: "bg-acento-50 text-acento-700 ring-1 ring-inset ring-acento-200",
    neutra: "bg-slate-100 text-slate-500",
  }[tipo];
  return (
    <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${estilos}`}>
      {tipo === "ahora" && <span className="size-1.5 animate-latido rounded-full bg-white" />}
      {children}
    </span>
  );
}
