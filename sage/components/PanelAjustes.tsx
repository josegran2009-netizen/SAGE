"use client";

import { useState } from "react";
import type { Ajustes } from "@/lib/tipos";
import { IconoCompartir, IconoInstalar } from "./Iconos";

interface Props {
  nombre: string;
  correo: string;
  ajustes: Ajustes;
  onCambiar: (a: Partial<Ajustes>) => void;
  puedeInstalar: boolean;
  instalada: boolean;
  onInstalar: () => void;
  onCerrarSesion: () => void;
  onNoSoyYo: () => void;
  soloLectura: boolean;
}

export default function PanelAjustes(props: Props) {
  const { nombre, correo, ajustes, onCambiar, puedeInstalar, instalada, onInstalar, onCerrarSesion, onNoSoyYo, soloLectura } = props;
  const [confirmar, setConfirmar] = useState<"salir" | "noSoyYo" | null>(null);
  const esIOS = typeof navigator !== "undefined" && /iphone|ipad|ipod/i.test(navigator.userAgent);
  const iniciales = nombre
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");

  return (
    <div className="space-y-6 pb-1">
      <section className="flex items-center gap-3 rounded-2xl bg-slate-50 p-4">
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-acento-100 text-sm font-semibold text-acento-700">{iniciales || "?"}</span>
        <div className="min-w-0">
          <p className="truncate font-semibold text-slate-900">{nombre}</p>
          <p className="truncate text-sm text-slate-500">{correo}</p>
        </div>
      </section>

      <label className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl border border-slate-200/80 px-4 py-3">
        <span>
          <span className="block text-[15px] font-medium text-slate-800">Mostrar sábado</span>
          <span className="block text-xs text-slate-500">Útil si das clases en fin de semana.</span>
        </span>
        <input type="checkbox" className="peer sr-only" checked={ajustes.mostrarSabado} onChange={(e) => onCambiar({ mostrarSabado: e.target.checked })} />
        <span className="relative h-6 w-11 shrink-0 rounded-full bg-slate-200 transition peer-checked:bg-acento-600 peer-focus-visible:ring-4 peer-focus-visible:ring-acento-100 after:absolute after:left-0.5 after:top-0.5 after:size-5 after:rounded-full after:bg-white after:shadow after:transition peer-checked:after:translate-x-5" />
      </label>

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
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">Cuenta</h3>
        <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200/80">
          <Accion
            titulo="No soy este maestro"
            texto={confirmar === "noSoyYo" ? "Tu cuenta dejará de estar ligada a este nombre. ¿Continuar?" : "Elige otro nombre de la lista."}
            boton="Cambiar"
            deshabilitado={soloLectura}
            confirmando={confirmar === "noSoyYo"}
            onPedir={() => setConfirmar("noSoyYo")}
            onCancelar={() => setConfirmar(null)}
            onConfirmar={onNoSoyYo}
          />
          <Accion
            titulo="Cerrar sesión"
            texto={confirmar === "salir" ? "Necesitarás internet para volver a entrar. ¿Salir?" : "Salir de tu cuenta en este dispositivo."}
            boton="Salir"
            peligro
            confirmando={confirmar === "salir"}
            onPedir={() => setConfirmar("salir")}
            onCancelar={() => setConfirmar(null)}
            onConfirmar={onCerrarSesion}
          />
        </div>
        <p className="mt-3 text-xs text-slate-400">SAGE v2.0 · Tus clases se guardan en la nube y en este dispositivo.</p>
      </section>
    </div>
  );
}

function Accion(props: {
  titulo: string;
  texto: string;
  boton: string;
  peligro?: boolean;
  deshabilitado?: boolean;
  confirmando: boolean;
  onPedir: () => void;
  onCancelar: () => void;
  onConfirmar: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3 px-4 py-3">
      <div className="min-w-0">
        <p className="text-[15px] font-medium text-slate-800">{props.titulo}</p>
        <p className="text-xs text-slate-500">{props.texto}</p>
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
          disabled={props.deshabilitado}
          className={`h-9 shrink-0 rounded-full border px-3.5 text-sm font-medium transition disabled:opacity-40 ${
            props.peligro ? "border-rose-200 text-rose-600 hover:bg-rose-50" : "border-slate-200 text-slate-600 hover:bg-slate-50"
          }`}
        >
          {props.boton}
        </button>
      )}
    </div>
  );
}
