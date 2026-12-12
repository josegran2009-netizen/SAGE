"use client";

import { useState } from "react";
import type { Ajustes } from "@/lib/tipos";
import { IconoCompartir, IconoInstalar } from "./Iconos";

interface Props {
  ajustes: Ajustes;
  onCambiar: (a: Partial<Ajustes>) => void;
  puedeInstalar: boolean;
  instalada: boolean;
  onInstalar: () => void;
  onRestablecer: () => void;
  onBorrarTodo: () => void;
}

export default function PanelAjustes({ ajustes, onCambiar, puedeInstalar, instalada, onInstalar, onRestablecer, onBorrarTodo }: Props) {
  const [confirmar, setConfirmar] = useState<"ejemplo" | "borrar" | null>(null);
  const esIOS = typeof navigator !== "undefined" && /iphone|ipad|ipod/i.test(navigator.userAgent);

  return (
    <div className="space-y-6 pb-1">
      <section>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-slate-600">Tu nombre</span>
          <input
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-base outline-none transition placeholder:text-slate-400 focus:border-acento-300 focus:bg-white focus:ring-4 focus:ring-acento-100"
            value={ajustes.nombre}
            onChange={(e) => onCambiar({ nombre: e.target.value })}
            placeholder="Ej. Mtra. Laura Méndez"
            autoComplete="name"
          />
          <span className="mt-1 block text-xs text-slate-500">Aparece en el saludo de la pantalla principal.</span>
        </label>

        <label className="mt-4 flex cursor-pointer items-center justify-between gap-4 rounded-2xl border border-slate-200/80 px-4 py-3">
          <span>
            <span className="block text-[15px] font-medium text-slate-800">Mostrar sábado</span>
            <span className="block text-xs text-slate-500">Útil si das clases en fin de semana.</span>
          </span>
          <input type="checkbox" className="peer sr-only" checked={ajustes.mostrarSabado} onChange={(e) => onCambiar({ mostrarSabado: e.target.checked })} />
          <span className="relative h-6 w-11 shrink-0 rounded-full bg-slate-200 transition peer-checked:bg-acento-600 peer-focus-visible:ring-4 peer-focus-visible:ring-acento-100 after:absolute after:left-0.5 after:top-0.5 after:size-5 after:rounded-full after:bg-white after:shadow after:transition peer-checked:after:translate-x-5" />
        </label>
      </section>

      <section>
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">Instalar en el celular</h3>
        <div className="rounded-2xl border border-slate-200/80 p-4">
          {instalada ? (
            <p className="text-sm text-slate-600">SAGE ya está instalada en este dispositivo. ✓</p>
          ) : puedeInstalar ? (
            <>
              <p className="text-sm text-slate-600">Agrega SAGE a tu pantalla de inicio y ábrela como una app, incluso sin internet.</p>
              <button
                type="button"
                onClick={onInstalar}
                className="mt-3 inline-flex h-10 items-center gap-1.5 rounded-full bg-acento-600 px-4 text-sm font-medium text-white transition hover:bg-acento-700"
              >
                <IconoInstalar width={18} height={18} /> Instalar SAGE
              </button>
            </>
          ) : esIOS ? (
            <p className="text-sm leading-relaxed text-slate-600">
              En Safari toca <IconoCompartir width={16} height={16} className="mx-0.5 inline -translate-y-px" /> <b>Compartir</b> y luego{" "}
              <b>Agregar a pantalla de inicio</b>.
            </p>
          ) : (
            <p className="text-sm leading-relaxed text-slate-600">
              Abre el menú del navegador (⋮) y elige <b>Instalar app</b> o <b>Agregar a la pantalla principal</b>.
            </p>
          )}
        </div>
      </section>

      <section>
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">Datos</h3>
        <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200/80">
          <AccionDatos
            titulo="Restablecer horario de ejemplo"
            texto="Reemplaza tus clases por las de ejemplo."
            confirmando={confirmar === "ejemplo"}
            onPedir={() => setConfirmar("ejemplo")}
            onCancelar={() => setConfirmar(null)}
            onConfirmar={() => {
              onRestablecer();
              setConfirmar(null);
            }}
          />
          <AccionDatos
            titulo="Borrar todas las clases"
            texto="Empieza con un horario vacío."
            peligro
            confirmando={confirmar === "borrar"}
            onPedir={() => setConfirmar("borrar")}
            onCancelar={() => setConfirmar(null)}
            onConfirmar={() => {
              onBorrarTodo();
              setConfirmar(null);
            }}
          />
        </div>
        <p className="mt-3 text-xs text-slate-400">Tu horario se guarda solo en este dispositivo. SAGE v1.0</p>
      </section>
    </div>
  );
}

function AccionDatos(props: {
  titulo: string;
  texto: string;
  peligro?: boolean;
  confirmando: boolean;
  onPedir: () => void;
  onCancelar: () => void;
  onConfirmar: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3 px-4 py-3">
      <div className="min-w-0">
        <p className="text-[15px] font-medium text-slate-800">{props.titulo}</p>
        <p className="text-xs text-slate-500">{props.confirmando ? "No se puede deshacer. ¿Continuar?" : props.texto}</p>
      </div>
      {props.confirmando ? (
        <div className="flex shrink-0 gap-1.5">
          <button type="button" onClick={props.onCancelar} className="h-9 rounded-full border border-slate-200 px-3 text-sm text-slate-600 hover:bg-slate-50">
            No
          </button>
          <button
            type="button"
            onClick={props.onConfirmar}
            className={`h-9 rounded-full px-3 text-sm font-medium text-white ${props.peligro ? "bg-rose-600 hover:bg-rose-700" : "bg-acento-600 hover:bg-acento-700"}`}
          >
            Sí
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={props.onPedir}
          className={`h-9 shrink-0 rounded-full border px-3.5 text-sm font-medium transition ${
            props.peligro ? "border-rose-200 text-rose-600 hover:bg-rose-50" : "border-slate-200 text-slate-600 hover:bg-slate-50"
          }`}
        >
          {props.peligro ? "Borrar" : "Restablecer"}
        </button>
      )}
    </div>
  );
}
