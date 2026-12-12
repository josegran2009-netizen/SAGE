"use client";

import { useEffect, useMemo, useState } from "react";
import type { Maestro } from "@/lib/tipos";
import { mensajeDeError, supabase } from "@/lib/supabase";
import { Logo } from "./Iconos";

interface Props {
  correo: string;
  onListo: (m: Maestro) => void;
  onCerrarSesion: () => void;
}

interface Fila {
  id: string;
  nombre: string;
  usuario_id: string | null;
}

const sinAcentos = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");

/** Después de iniciar sesión por primera vez: "¿Qué maestro eres?" */
export default function ElegirMaestro({ correo, onListo, onCerrarSesion }: Props) {
  const [lista, setLista] = useState<Fila[] | null>(null);
  const [busqueda, setBusqueda] = useState("");
  const [elegido, setElegido] = useState<Fila | null>(null);
  const [nuevo, setNuevo] = useState(false);
  const [nombreNuevo, setNombreNuevo] = useState("");
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    supabase
      .from("maestros")
      .select("id, nombre, usuario_id")
      .order("nombre")
      .then(({ data, error }) => {
        if (error) setError(mensajeDeError(error));
        setLista((data as Fila[]) ?? []);
      });
  }, []);

  const filtrada = useMemo(() => {
    const q = sinAcentos(busqueda.trim());
    return (lista ?? []).filter((m) => !q || sinAcentos(m.nombre).includes(q));
  }, [lista, busqueda]);

  async function confirmar() {
    if (!elegido) return;
    setEnviando(true);
    setError("");
    const { data, error } = await supabase.rpc("reclamar_maestro", { p_maestro_id: elegido.id });
    setEnviando(false);
    if (error) return setError(mensajeDeError(error));
    const m = data as Fila;
    onListo({ id: m.id, nombre: m.nombre, usuarioId: m.usuario_id });
  }

  async function crear(e: React.FormEvent) {
    e.preventDefault();
    if (nombreNuevo.trim().length < 3) return setError("Escribe tu nombre completo.");
    setEnviando(true);
    setError("");
    const { data, error } = await supabase.rpc("crear_mi_maestro", { p_nombre: nombreNuevo.trim() });
    setEnviando(false);
    if (error) return setError(mensajeDeError(error));
    const m = data as Fila;
    onListo({ id: m.id, nombre: m.nombre, usuarioId: m.usuario_id });
  }

  return (
    <div className="min-h-dvh bg-white px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[max(2rem,env(safe-area-inset-top))]">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-6 flex items-center gap-3">
          <Logo size={36} />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-900">SAGE</p>
            <p className="truncate text-xs text-slate-500">{correo}</p>
          </div>
        </div>

        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{nuevo ? "Agrega tu nombre" : "¿Qué maestro eres?"}</h1>
        <p className="mt-1 text-sm text-slate-500">
          {nuevo ? "Escríbelo como aparece en la escuela." : "Elige tu nombre para ver tu horario. Solo lo haces una vez."}
        </p>

        {error && (
          <p role="alert" className="mt-4 rounded-xl bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
            {error}
          </p>
        )}

        {nuevo ? (
          <form onSubmit={crear} className="mt-5 space-y-4">
            <input
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-3 text-base outline-none transition placeholder:text-slate-400 focus:border-acento-300 focus:bg-white focus:ring-4 focus:ring-acento-100"
              value={nombreNuevo}
              onChange={(e) => setNombreNuevo(e.target.value)}
              placeholder="Nombre y apellidos"
              autoComplete="name"
              autoFocus
            />
            <div className="flex gap-2">
              <button type="button" onClick={() => setNuevo(false)} className="h-11 flex-1 rounded-full border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50">
                Regresar
              </button>
              <button type="submit" disabled={enviando} className="h-11 flex-[1.4] rounded-full bg-acento-600 text-sm font-medium text-white hover:bg-acento-700 disabled:opacity-60">
                {enviando ? "Guardando…" : "Continuar"}
              </button>
            </div>
          </form>
        ) : (
          <>
            <input
              type="search"
              className="mt-5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-3 text-base outline-none transition placeholder:text-slate-400 focus:border-acento-300 focus:bg-white focus:ring-4 focus:ring-acento-100"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar tu nombre…"
            />

            <ul className="mt-3 divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200/80">
              {lista === null && <li className="px-4 py-6 text-center text-sm text-slate-400">Cargando maestros…</li>}
              {lista !== null && filtrada.length === 0 && (
                <li className="px-4 py-6 text-center text-sm text-slate-400">No se encontró ningún maestro con ese nombre.</li>
              )}
              {filtrada.map((m) => {
                const ocupado = Boolean(m.usuario_id);
                const activo = elegido?.id === m.id;
                return (
                  <li key={m.id}>
                    <button
                      type="button"
                      disabled={ocupado}
                      onClick={() => setElegido(m)}
                      className={`flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition ${
                        activo ? "bg-acento-50" : ocupado ? "cursor-not-allowed" : "hover:bg-slate-50"
                      }`}
                    >
                      <span className={`font-medium ${ocupado ? "text-slate-300" : activo ? "text-acento-700" : "text-slate-800"}`}>{m.nombre}</span>
                      {ocupado ? (
                        <span className="text-xs text-slate-300">Ya tiene cuenta</span>
                      ) : (
                        <span className={`size-5 rounded-full border-2 ${activo ? "border-acento-600 bg-acento-600 shadow-[inset_0_0_0_3px_white]" : "border-slate-300"}`} />
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>

            <button
              type="button"
              disabled={!elegido || enviando}
              onClick={confirmar}
              className="mt-5 h-12 w-full rounded-full bg-acento-600 text-[15px] font-medium text-white shadow-sm shadow-acento-600/25 transition hover:bg-acento-700 disabled:opacity-40"
            >
              {enviando ? "Guardando…" : elegido ? `Sí, soy ${elegido.nombre}` : "Elige tu nombre"}
            </button>

            <button type="button" onClick={() => setNuevo(true)} className="mt-3 w-full py-2 text-sm font-medium text-acento-600 hover:text-acento-700">
              No aparezco en la lista
            </button>
          </>
        )}

        <button type="button" onClick={onCerrarSesion} className="mt-6 w-full py-2 text-xs text-slate-400 hover:text-slate-600">
          Usar otra cuenta
        </button>
      </div>
    </div>
  );
}
