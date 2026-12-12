"use client";

import { useCallback, useEffect, useState } from "react";
import type { Ajustes, Clase, DatosClase, Dia } from "./tipos";
import { mensajeDeError, supabase } from "./supabase";

/**
 * Horario del maestro que inició sesión.
 *  - Lee y guarda sus clases en Supabase (tabla `clases`).
 *  - Guarda una copia en el celular para consultarla sin internet.
 *  - Sin internet se puede consultar, pero no editar.
 */
const CLAVE_AJUSTES = "sage.ajustes.v1";
const claveCache = (maestroId: string) => `sage.clases.${maestroId}`;

const AJUSTES_INICIALES: Ajustes = { mostrarSabado: false };
const COLUMNAS = "id, maestro_id, materia, grupo, salon, dia, inicio, fin";

interface FilaClase {
  id: string;
  maestro_id: string;
  materia: string;
  grupo: string;
  salon: string;
  dia: number;
  inicio: string; // "07:00:00"
  fin: string;
}

export function deFila(f: FilaClase): Clase {
  return {
    id: f.id,
    maestroId: f.maestro_id,
    materia: f.materia,
    grupo: f.grupo,
    salon: f.salon,
    dia: f.dia as Dia,
    inicio: f.inicio.slice(0, 5),
    fin: f.fin.slice(0, 5),
  };
}

function leerCache(maestroId: string): Clase[] | null {
  try {
    const raw = localStorage.getItem(claveCache(maestroId));
    return raw ? (JSON.parse(raw) as Clase[]) : null;
  } catch {
    return null;
  }
}

function escribirCache(maestroId: string, clases: Clase[]) {
  try {
    localStorage.setItem(claveCache(maestroId), JSON.stringify(clases));
  } catch {
    /* ignorar */
  }
}

/** Resultado de guardar: null si salió bien, o el mensaje de error. */
export type Resultado = string | null;

export function useHorario(maestroId: string | null) {
  const [clases, setClases] = useState<Clase[]>([]);
  const [listo, setListo] = useState(false);
  const [sinConexion, setSinConexion] = useState(false);
  const [ajustes, setAjustesEstado] = useState<Ajustes>(AJUSTES_INICIALES);

  // Ajustes de este dispositivo
  useEffect(() => {
    try {
      const raw = localStorage.getItem(CLAVE_AJUSTES);
      if (raw) setAjustesEstado({ ...AJUSTES_INICIALES, ...JSON.parse(raw) });
    } catch {
      /* ignorar */
    }
  }, []);

  const setAjustes = useCallback((cambios: Partial<Ajustes>) => {
    setAjustesEstado((prev) => {
      const nuevo = { ...prev, ...cambios };
      try {
        localStorage.setItem(CLAVE_AJUSTES, JSON.stringify(nuevo));
      } catch {
        /* ignorar */
      }
      return nuevo;
    });
  }, []);

  const actualizar = useCallback(
    (fn: (prev: Clase[]) => Clase[]) => {
      setClases((prev) => {
        const nuevas = fn(prev);
        if (maestroId) escribirCache(maestroId, nuevas);
        return nuevas;
      });
    },
    [maestroId],
  );

  const recargar = useCallback(async () => {
    if (!maestroId) return;
    if (!navigator.onLine) {
      setSinConexion(true);
      setListo(true);
      return;
    }
    const { data, error } = await supabase.from("clases").select(COLUMNAS).eq("maestro_id", maestroId);
    if (error) {
      setSinConexion(true);
    } else {
      const nuevas = (data as FilaClase[]).map(deFila);
      setClases(nuevas);
      escribirCache(maestroId, nuevas);
      setSinConexion(false);
    }
    setListo(true);
  }, [maestroId]);

  // Cargar: primero la copia del celular (instantáneo), luego Supabase
  useEffect(() => {
    if (!maestroId) {
      setClases([]);
      setListo(false);
      return;
    }
    const cache = leerCache(maestroId);
    if (cache) {
      setClases(cache);
      setListo(true);
    } else {
      setListo(false);
    }
    recargar();

    const alConectar = () => recargar();
    const alDesconectar = () => setSinConexion(true);
    const alVolver = () => document.visibilityState === "visible" && recargar();
    window.addEventListener("online", alConectar);
    window.addEventListener("offline", alDesconectar);
    document.addEventListener("visibilitychange", alVolver);
    return () => {
      window.removeEventListener("online", alConectar);
      window.removeEventListener("offline", alDesconectar);
      document.removeEventListener("visibilitychange", alVolver);
    };
  }, [maestroId, recargar]);

  /** Agrega (sin id) o edita (con id) una clase propia. */
  const guardar = useCallback(
    async (datos: DatosClase, id?: string): Promise<Resultado> => {
      if (!maestroId) return "No hay un maestro seleccionado.";
      if (!navigator.onLine) return "Sin conexión. Para agregar o editar clases necesitas internet.";
      const fila = { materia: datos.materia, grupo: datos.grupo, salon: datos.salon, dia: datos.dia, inicio: datos.inicio, fin: datos.fin };
      const consulta = id
        ? supabase.from("clases").update(fila).eq("id", id).select(COLUMNAS).single()
        : supabase.from("clases").insert({ ...fila, maestro_id: maestroId }).select(COLUMNAS).single();
      const { data, error } = await consulta;
      if (error) return mensajeDeError(error);
      const clase = deFila(data as FilaClase);
      actualizar((prev) => (id ? prev.map((c) => (c.id === id ? clase : c)) : [...prev, clase]));
      return null;
    },
    [maestroId, actualizar],
  );

  const eliminar = useCallback(
    async (id: string): Promise<Resultado> => {
      if (!navigator.onLine) return "Sin conexión. Para eliminar clases necesitas internet.";
      const { error } = await supabase.from("clases").delete().eq("id", id);
      if (error) return mensajeDeError(error);
      actualizar((prev) => prev.filter((c) => c.id !== id));
      return null;
    },
    [actualizar],
  );

  /** Para "Deshacer" después de eliminar: vuelve a crear la clase con el mismo id. */
  const restaurar = useCallback(
    async (c: Clase): Promise<Resultado> => {
      const { data, error } = await supabase
        .from("clases")
        .insert({ id: c.id, maestro_id: c.maestroId, materia: c.materia, grupo: c.grupo, salon: c.salon, dia: c.dia, inicio: c.inicio, fin: c.fin })
        .select(COLUMNAS)
        .single();
      if (error) return mensajeDeError(error);
      const clase = deFila(data as FilaClase);
      actualizar((prev) => [...prev, clase]);
      return null;
    },
    [actualizar],
  );

  return { clases, listo, sinConexion, ajustes, setAjustes, guardar, eliminar, restaurar, recargar };
}
