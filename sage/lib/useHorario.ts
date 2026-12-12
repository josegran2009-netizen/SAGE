"use client";

import { useCallback, useEffect, useState } from "react";
import type { Ajustes, Clase } from "./tipos";
import { crearDatosEjemplo } from "./datosEjemplo";

/**
 * Guarda el horario en el navegador (localStorage), así funciona sin internet.
 * Más adelante se puede cambiar por una base de datos (por ejemplo Supabase)
 * sin tocar las pantallas: solo este archivo.
 */
const CLAVE_CLASES = "sage.clases.v1";
const CLAVE_AJUSTES = "sage.ajustes.v1";

const AJUSTES_INICIALES: Ajustes = { nombre: "", mostrarSabado: false };

export function nuevoId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    try {
      return crypto.randomUUID();
    } catch {
      /* contexto no seguro (http en red local): usamos el plan B */
    }
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}

function esClase(x: unknown): x is Clase {
  if (!x || typeof x !== "object") return false;
  const c = x as Record<string, unknown>;
  return (
    typeof c.id === "string" &&
    typeof c.materia === "string" &&
    typeof c.grupo === "string" &&
    typeof c.salon === "string" &&
    typeof c.inicio === "string" &&
    typeof c.fin === "string" &&
    typeof c.dia === "number" &&
    c.dia >= 1 &&
    c.dia <= 6
  );
}

function leerClases(): Clase[] {
  const raw = localStorage.getItem(CLAVE_CLASES);
  if (raw === null) return crearDatosEjemplo(); // primera vez: datos de ejemplo
  const datos: unknown = JSON.parse(raw);
  return Array.isArray(datos) ? datos.filter(esClase) : [];
}

function leerAjustes(): Ajustes {
  const raw = localStorage.getItem(CLAVE_AJUSTES);
  return raw ? { ...AJUSTES_INICIALES, ...JSON.parse(raw) } : AJUSTES_INICIALES;
}

export function useHorario() {
  const [clases, setClases] = useState<Clase[]>([]);
  const [ajustes, setAjustesEstado] = useState<Ajustes>(AJUSTES_INICIALES);
  const [listo, setListo] = useState(false);

  // Cargar al abrir
  useEffect(() => {
    try {
      setClases(leerClases());
      setAjustesEstado(leerAjustes());
    } catch {
      setClases(crearDatosEjemplo());
    }
    setListo(true);

    // Si la app está abierta en dos pestañas, mantenerlas sincronizadas
    const alCambiar = (e: StorageEvent) => {
      try {
        if (e.key === CLAVE_CLASES) setClases(leerClases());
        if (e.key === CLAVE_AJUSTES) setAjustesEstado(leerAjustes());
      } catch {
        /* ignorar */
      }
    };
    window.addEventListener("storage", alCambiar);
    return () => window.removeEventListener("storage", alCambiar);
  }, []);

  // Guardar cada cambio
  useEffect(() => {
    if (!listo) return;
    try {
      localStorage.setItem(CLAVE_CLASES, JSON.stringify(clases));
    } catch {
      /* almacenamiento lleno o bloqueado */
    }
  }, [clases, listo]);

  useEffect(() => {
    if (!listo) return;
    try {
      localStorage.setItem(CLAVE_AJUSTES, JSON.stringify(ajustes));
    } catch {
      /* ignorar */
    }
  }, [ajustes, listo]);

  /** Agrega una clase nueva o reemplaza la que tenga el mismo id. */
  const guardar = useCallback((clase: Clase) => {
    setClases((prev) => (prev.some((c) => c.id === clase.id) ? prev.map((c) => (c.id === clase.id ? clase : c)) : [...prev, clase]));
  }, []);

  const eliminar = useCallback((id: string) => {
    setClases((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const setAjustes = useCallback((cambios: Partial<Ajustes>) => {
    setAjustesEstado((prev) => ({ ...prev, ...cambios }));
  }, []);

  const restablecerEjemplo = useCallback(() => setClases(crearDatosEjemplo()), []);
  const borrarTodo = useCallback(() => setClases([]), []);

  return { clases, ajustes, listo, guardar, eliminar, setAjustes, restablecerEjemplo, borrarTodo };
}
