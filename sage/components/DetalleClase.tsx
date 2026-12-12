"use client";

import { useState } from "react";
import type { Clase } from "@/lib/tipos";
import { NOMBRES_DIA, duracion, hora } from "@/lib/fechas";
import { minutosDeClase } from "@/lib/horario";
import { tonoDe } from "@/lib/colores";
import { IconoBorrar, IconoEditar, IconoGrupo, IconoReloj, IconoSalon } from "./Iconos";

interface Props {
  clase: Clase;
  onEditar: () => void;
  onEliminar: () => void;
}

export default function DetalleClase({ clase, onEditar, onEliminar }: Props) {
  const [confirmar, setConfirmar] = useState(false);
  const tono = tonoDe(clase.materia);

  return (
    <div className="pb-1">
      <div className="rounded-2xl p-4" style={{ background: tono.fondo }}>
        <div className="flex items-center gap-2.5">
          <span className="size-3 rounded-full" style={{ background: tono.punto }} />
          <p className="text-lg font-semibold tracking-tight" style={{ color: tono.texto }}>
            {clase.materia}
          </p>
        </div>
      </div>

      <dl className="mt-3 divide-y divide-slate-100">
        <Fila icono={<IconoReloj />} titulo="Horario">
          {NOMBRES_DIA[clase.dia]} · <span className="tabular-nums">{hora(clase.inicio)} – {hora(clase.fin)}</span>
          <span className="text-slate-400"> ({duracion(minutosDeClase(clase))})</span>
        </Fila>
        <Fila icono={<IconoGrupo />} titulo="Grupo">
          {clase.grupo}
        </Fila>
        <Fila icono={<IconoSalon />} titulo="Salón">
          {clase.salon}
        </Fila>
      </dl>

      {confirmar ? (
        <div className="mt-4 rounded-2xl border border-rose-100 bg-rose-50/70 p-4">
          <p className="text-sm font-medium text-rose-800">¿Eliminar esta clase de tu horario?</p>
          <div className="mt-3 flex gap-2">
            <button type="button" onClick={() => setConfirmar(false)} className="h-10 flex-1 rounded-full border border-slate-200 bg-white text-sm font-medium text-slate-600 transition hover:bg-slate-50">
              No, conservar
            </button>
            <button type="button" onClick={onEliminar} className="h-10 flex-1 rounded-full bg-rose-600 text-sm font-medium text-white transition hover:bg-rose-700">
              Sí, eliminar
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-4 flex gap-2">
          <button
            type="button"
            onClick={() => setConfirmar(true)}
            className="inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-full border border-slate-200 text-sm font-medium text-rose-600 transition hover:border-rose-200 hover:bg-rose-50"
          >
            <IconoBorrar width={18} height={18} /> Eliminar
          </button>
          <button
            type="button"
            onClick={onEditar}
            className="inline-flex h-11 flex-[1.4] items-center justify-center gap-1.5 rounded-full bg-acento-600 text-sm font-medium text-white shadow-sm shadow-acento-600/25 transition hover:bg-acento-700"
          >
            <IconoEditar width={18} height={18} /> Editar
          </button>
        </div>
      )}
    </div>
  );
}

function Fila({ icono, titulo, children }: { icono: React.ReactNode; titulo: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 py-3">
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-slate-100 text-slate-500">{icono}</span>
      <div className="min-w-0">
        <dt className="text-xs text-slate-500">{titulo}</dt>
        <dd className="text-[15px] font-medium text-slate-800">{children}</dd>
      </div>
    </div>
  );
}
