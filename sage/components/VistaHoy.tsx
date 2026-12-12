"use client";

import { useMemo } from "react";
import type { Clase, Dia } from "@/lib/tipos";
import { NOMBRES_DIA, aMinutos, diaDe, duracion, fechaLarga, hora, minutosDe, mismoDia, saludo } from "@/lib/fechas";
import { avance, clasesDelDia, cuandoEmpieza, estadoAhora, minutosDeClase, type EstadoAhora } from "@/lib/horario";
import { tonoDe } from "@/lib/colores";
import { NavegadorSemana, Pildora, SelectorDias } from "./Navegacion";
import { IconoCafe, IconoGrupo, IconoMas, IconoReloj, IconoSalon } from "./Iconos";

interface Props {
  clases: Clase[];
  ahora: Date;
  fecha: Date;
  dias: Dia[];
  nombre: string;
  onCambiarFecha: (f: Date) => void;
  onHoy: () => void;
  onAbrir: (c: Clase) => void;
  onAgregar: (dia: Dia) => void;
}

export default function VistaHoy({ clases, ahora, fecha, dias, nombre, onCambiarFecha, onHoy, onAbrir, onAgregar }: Props) {
  const estado = useMemo(() => estadoAhora(clases, ahora), [clases, ahora]);
  const diaSel = diaDe(fecha) as Dia;
  const lista = clasesDelDia(clases, diaSel);
  const esHoy = mismoDia(fecha, ahora);

  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:items-start lg:gap-10">
      {/* Columna izquierda: saludo + ahora + sigue */}
      <div className="space-y-5 lg:sticky lg:top-24">
        <header>
          <p className="text-sm text-slate-500">{fechaLarga(ahora)}</p>
          <h1 className="mt-0.5 text-2xl font-semibold tracking-tight text-slate-900">
            {saludo(ahora)}
            {nombre.trim() ? `, ${nombre.trim()}` : ""}
          </h1>
        </header>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
          <TarjetaAhora estado={estado} clases={clases} ahora={ahora} onAbrir={onAbrir} />
          <TarjetaSigue estado={estado} ahora={ahora} onAbrir={onAbrir} />
        </div>
      </div>

      {/* Columna derecha: horario del día */}
      <section className="mt-8 lg:mt-0" aria-labelledby="titulo-dia">
        <div className="mb-4 flex items-end justify-between gap-3">
          <h2 id="titulo-dia" className="text-base font-semibold text-slate-900">
            {esHoy ? "Tu día" : NOMBRES_DIA[diaSel]}
            <span className="ml-2 text-sm font-normal text-slate-400">
              {lista.length === 0 ? "sin clases" : `${lista.length} ${lista.length === 1 ? "clase" : "clases"}`}
            </span>
          </h2>
        </div>

        <div className="space-y-3 rounded-3xl border border-slate-100 bg-slate-50/60 p-3 sm:p-4">
          <NavegadorSemana fecha={fecha} ahora={ahora} dias={dias} onCambiar={onCambiarFecha} onHoy={onHoy} compararDia />
          <SelectorDias fecha={fecha} ahora={ahora} dias={dias} clases={clases} onCambiar={onCambiarFecha} />
        </div>

        <div className="mt-5">
          {lista.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 px-6 py-10 text-center">
              <p className="font-medium text-slate-700">No hay clases el {NOMBRES_DIA[diaSel].toLowerCase()}</p>
              <p className="mt-1 text-sm text-slate-500">Agrega una clase para verla aquí.</p>
              <button
                type="button"
                onClick={() => onAgregar(diaSel)}
                className="mt-4 inline-flex h-10 items-center gap-1.5 rounded-full bg-acento-600 px-4 text-sm font-medium text-white shadow-sm shadow-acento-600/20 transition hover:bg-acento-700"
              >
                <IconoMas width={18} height={18} /> Agregar clase
              </button>
            </div>
          ) : (
            <ListaDia lista={lista} ahora={ahora} esHoy={esHoy} estado={estado} onAbrir={onAbrir} />
          )}
        </div>
      </section>
    </div>
  );
}

function Detalles({ clase, claro }: { clase: Clase; claro?: boolean }) {
  const color = claro ? "text-acento-700/80" : "text-slate-500";
  return (
    <div className={`mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm ${color}`}>
      <span className="inline-flex items-center gap-1.5">
        <IconoGrupo width={16} height={16} /> {clase.grupo}
      </span>
      <span className="inline-flex items-center gap-1.5">
        <IconoSalon width={16} height={16} /> {clase.salon}
      </span>
    </div>
  );
}

function TarjetaAhora({ estado, clases, ahora, onAbrir }: { estado: EstadoAhora; clases: Clase[]; ahora: Date; onAbrir: (c: Clase) => void }) {
  const c = estado.actual;

  if (c) {
    const { porcentaje, restantes } = avance(c, ahora);
    return (
      <button
        type="button"
        onClick={() => onAbrir(c)}
        className="group w-full rounded-3xl border border-acento-200 bg-acento-50 p-5 text-left transition hover:border-acento-300"
      >
        <div className="flex items-center justify-between gap-2">
          <Pildora tipo="ahora">Ahora</Pildora>
          <span className="text-sm tabular-nums text-acento-700">
            {hora(c.inicio)} – {hora(c.fin)}
          </span>
        </div>
        <p className="mt-3 text-xl font-semibold tracking-tight text-slate-900">{c.materia}</p>
        <Detalles clase={c} claro />
        <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-acento-100" role="progressbar" aria-valuenow={Math.round(porcentaje * 100)} aria-valuemin={0} aria-valuemax={100} aria-label="Avance de la clase">
          <div className="h-full rounded-full bg-acento-500 transition-[width] duration-700" style={{ width: `${porcentaje * 100}%` }} />
        </div>
        <p className="mt-2 text-xs font-medium text-acento-700">Faltan {duracion(restantes)}</p>
      </button>
    );
  }

  // Sin clase en este momento
  const hoy = diaDe(ahora);
  const sig = estado.siguiente;
  const clasesHoy = clasesDelDia(clases, hoy);
  let detalle = "No tienes clases hoy.";
  if (clases.length === 0) detalle = "Agrega tu primera clase para empezar.";
  else if (sig && mismoDia(sig.inicio, ahora)) detalle = `Tiempo libre hasta las ${hora(sig.clase.inicio)}.`;
  else if (clasesHoy.length > 0) detalle = "Terminaste tus clases de hoy.";
  else if (!hoy || hoy === 6) detalle = "Disfruta el fin de semana.";

  return (
    <div className="w-full rounded-3xl border border-slate-200/80 bg-white p-5">
      <Pildora tipo="neutra">Ahora</Pildora>
      <div className="mt-3 flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-slate-100 text-slate-400">
          <IconoCafe />
        </span>
        <div>
          <p className="font-semibold text-slate-800">Sin clase en este momento</p>
          <p className="mt-0.5 text-sm text-slate-500">{detalle}</p>
        </div>
      </div>
    </div>
  );
}

function TarjetaSigue({ estado, ahora, onAbrir }: { estado: EstadoAhora; ahora: Date; onAbrir: (c: Clase) => void }) {
  const sig = estado.siguiente;
  if (!sig) {
    return (
      <div className="w-full rounded-3xl border border-slate-200/80 bg-white p-5">
        <Pildora tipo="sigue">Sigue</Pildora>
        <p className="mt-3 text-sm text-slate-500">No hay más clases programadas.</p>
      </div>
    );
  }
  const c = sig.clase;
  return (
    <button
      type="button"
      onClick={() => onAbrir(c)}
      className="w-full rounded-3xl border border-slate-200/80 bg-white p-5 text-left shadow-sm shadow-slate-200/40 transition hover:border-acento-200"
    >
      <div className="flex items-center justify-between gap-2">
        <Pildora tipo="sigue">Sigue</Pildora>
        <span className="text-sm font-medium text-acento-700">{cuandoEmpieza(sig.inicio, ahora)}</span>
      </div>
      <p className="mt-3 text-lg font-semibold tracking-tight text-slate-900">{c.materia}</p>
      <Detalles clase={c} />
      <p className="mt-2 inline-flex items-center gap-1.5 text-sm tabular-nums text-slate-500">
        <IconoReloj width={16} height={16} /> {hora(c.inicio)} – {hora(c.fin)}
      </p>
    </button>
  );
}

function ListaDia({ lista, ahora, esHoy, estado, onAbrir }: { lista: Clase[]; ahora: Date; esHoy: boolean; estado: EstadoAhora; onAbrir: (c: Clase) => void }) {
  const m = minutosDe(ahora);
  const items: React.ReactNode[] = [];

  lista.forEach((c, i) => {
    const previa = lista[i - 1];
    if (previa) {
      const hueco = aMinutos(c.inicio) - aMinutos(previa.fin);
      if (hueco >= 10) {
        items.push(
          <li key={`hueco-${c.id}`} className="flex items-center gap-3 py-0.5" aria-label={`Libre ${duracion(hueco)}`}>
            <div className="w-12 shrink-0" />
            <div className="flex flex-1 items-center gap-2 text-xs text-slate-400">
              <span className="h-px flex-1 border-t border-dashed border-slate-200" />
              Libre · {duracion(hueco)}
              <span className="h-px flex-1 border-t border-dashed border-slate-200" />
            </div>
          </li>,
        );
      }
    }

    const esActual = esHoy && estado.actual?.id === c.id;
    const esSiguiente = esHoy && !esActual && estado.siguiente?.clase.id === c.id && mismoDia(estado.siguiente.inicio, ahora);
    const pasada = esHoy && aMinutos(c.fin) <= m;
    const tono = tonoDe(c.materia);

    items.push(
      <li key={c.id}>
        <button type="button" onClick={() => onAbrir(c)} className={`group flex w-full gap-3 text-left ${pasada ? "opacity-50" : ""}`}>
          <div className="w-12 shrink-0 pt-4 text-right tabular-nums">
            <p className={`text-sm font-semibold ${esActual ? "text-acento-700" : "text-slate-700"}`}>{hora(c.inicio)}</p>
            <p className="text-xs text-slate-400">{hora(c.fin)}</p>
          </div>
          <div
            className={`relative min-w-0 flex-1 overflow-hidden rounded-2xl border px-4 py-3.5 transition ${
              esActual
                ? "border-acento-300 bg-acento-50 shadow-sm shadow-acento-200/60"
                : esSiguiente
                  ? "border-acento-200 bg-white"
                  : "border-slate-200/80 bg-white group-hover:border-slate-300"
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="size-2.5 shrink-0 rounded-full" style={{ background: tono.punto }} />
                <p className="truncate font-medium text-slate-900">{c.materia}</p>
              </div>
              {esActual && <Pildora tipo="ahora">Ahora</Pildora>}
              {esSiguiente && <Pildora tipo="sigue">Sigue</Pildora>}
            </div>
            <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 pl-5 text-sm text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <IconoGrupo width={15} height={15} /> {c.grupo}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <IconoSalon width={15} height={15} /> {c.salon}
              </span>
              <span className="hidden items-center gap-1.5 sm:inline-flex">
                <IconoReloj width={15} height={15} /> {duracion(minutosDeClase(c))}
              </span>
            </div>
            {esActual && (
              <div className="absolute inset-x-0 bottom-0 h-1 bg-acento-100">
                <div className="h-full bg-acento-500" style={{ width: `${avance(c, ahora).porcentaje * 100}%` }} />
              </div>
            )}
          </div>
        </button>
      </li>,
    );
  });

  return <ol className="space-y-2.5">{items}</ol>;
}
