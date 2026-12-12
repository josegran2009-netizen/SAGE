"use client";

import { useCallback, useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import type { Maestro } from "./tipos";
import { supabase, supabaseConfigurado } from "./supabase";

/**
 * Maneja la sesión del maestro:
 *  - ¿Inició sesión?  → sesion
 *  - ¿Qué maestro es? → maestro (null si todavía no elige su nombre)
 * Guarda una copia para poder abrir la app sin internet.
 */
const CLAVE_ULTIMA = "sage.ultimaSesion.v1";

interface Guardado {
  usuarioId: string;
  correo: string;
  maestro: Maestro | null;
}

function leerGuardado(): Guardado | null {
  try {
    const raw = localStorage.getItem(CLAVE_ULTIMA);
    return raw ? (JSON.parse(raw) as Guardado) : null;
  } catch {
    return null;
  }
}

function escribirGuardado(g: Guardado | null) {
  try {
    if (g) localStorage.setItem(CLAVE_ULTIMA, JSON.stringify(g));
    else localStorage.removeItem(CLAVE_ULTIMA);
  } catch {
    /* ignorar */
  }
}

export type EstadoSesion = "cargando" | "sin-sesion" | "elegir-maestro" | "lista";

export function useSesion() {
  const [sesion, setSesion] = useState<Session | null>(null);
  const [sesionLista, setSesionLista] = useState(false);
  const [maestro, setMaestro] = useState<Maestro | null>(null);
  const [maestroListo, setMaestroListo] = useState(false);
  /** Sin internet y sin sesión válida, pero con una copia guardada: modo solo lectura */
  const [respaldo, setRespaldo] = useState<Guardado | null>(null);

  // 1) Sesión
  useEffect(() => {
    if (!supabaseConfigurado) {
      setSesionLista(true);
      return;
    }
    let activo = true;
    let resuelto = false;
    const guardado = leerGuardado();
    // Sin internet, Supabase puede tardar en responder: mostramos la copia guardada mientras tanto
    if (!navigator.onLine && guardado?.maestro) setRespaldo(guardado);
    const espera = window.setTimeout(() => {
      if (!resuelto && guardado?.maestro) setRespaldo(guardado);
    }, 3500);
    supabase.auth.getSession().then(({ data }) => {
      resuelto = true;
      window.clearTimeout(espera);
      if (!activo) return;
      setSesion(data.session);
      if (data.session) setRespaldo(null);
      else if (!navigator.onLine) setRespaldo(guardado);
      else setRespaldo(null);
      setSesionLista(true);
    });
    const { data } = supabase.auth.onAuthStateChange((evento, s) => {
      setSesion(s);
      if (s) setRespaldo(null);
      if (evento === "SIGNED_OUT") {
        setMaestro(null);
        escribirGuardado(null);
      }
    });
    return () => {
      activo = false;
      window.clearTimeout(espera);
      data.subscription.unsubscribe();
    };
  }, []);

  const usuarioId = sesion?.user.id ?? null;
  const correo = sesion?.user.email ?? "";

  // 2) Maestro ligado a la cuenta
  const cargarMaestro = useCallback(async () => {
    if (!usuarioId) {
      setMaestro(null);
      setMaestroListo(true);
      return;
    }
    const guardado = leerGuardado();
    if (guardado?.usuarioId === usuarioId && guardado.maestro) {
      setMaestro(guardado.maestro); // mostrar rápido lo que ya teníamos
      setMaestroListo(true);
    }
    const { data, error } = await supabase.from("maestros").select("id, nombre, usuario_id").eq("usuario_id", usuarioId).maybeSingle();
    if (error) {
      setMaestroListo(true); // sin internet: nos quedamos con la copia
      return;
    }
    const m: Maestro | null = data ? { id: data.id, nombre: data.nombre, usuarioId: data.usuario_id } : null;
    setMaestro(m);
    escribirGuardado({ usuarioId, correo, maestro: m });
    setMaestroListo(true);
  }, [usuarioId, correo]);

  useEffect(() => {
    if (!sesionLista) return;
    setMaestroListo(false);
    cargarMaestro();
  }, [sesionLista, cargarMaestro]);

  const cerrarSesion = useCallback(async () => {
    escribirGuardado(null);
    setRespaldo(null);
    await supabase.auth.signOut();
    setMaestro(null);
  }, []);

  /** Después de elegir nombre o de "No soy este maestro" */
  const actualizarMaestro = useCallback(
    (m: Maestro | null) => {
      setMaestro(m);
      if (usuarioId) escribirGuardado({ usuarioId, correo, maestro: m });
    },
    [usuarioId, correo],
  );

  let estado: EstadoSesion = "cargando";
  if (respaldo?.maestro) estado = "lista";
  else if (!sesionLista) estado = "cargando";
  else if (!sesion) estado = "sin-sesion";
  else if (!maestroListo) estado = "cargando";
  else estado = maestro ? "lista" : "elegir-maestro";

  return {
    estado,
    sesion,
    correo: respaldo?.correo ?? correo,
    maestro: respaldo?.maestro ?? maestro,
    soloLectura: Boolean(respaldo),
    cerrarSesion,
    actualizarMaestro,
  };
}
