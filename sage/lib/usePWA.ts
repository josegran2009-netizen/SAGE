"use client";

import { useCallback, useEffect, useState } from "react";

/** Evento que Chrome/Edge/Android lanzan cuando la página se puede instalar. */
interface EventoInstalacion extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

/**
 * - Registra el service worker (public/sw.js) para que la app funcione sin internet.
 * - Detecta si se puede instalar y ofrece el botón "Instalar".
 */
export function usePWA() {
  const [evento, setEvento] = useState<EventoInstalacion | null>(null);
  const [instalada, setInstalada] = useState(false);

  useEffect(() => {
    // En modo desarrollo (npm run dev) no registramos el service worker para no
    // quedarnos con archivos viejos en caché mientras programas.
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js").catch((err) => console.warn("SAGE: no se pudo registrar el service worker", err));
    }

    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
    setInstalada(standalone);

    const antesDeInstalar = (e: Event) => {
      e.preventDefault();
      setEvento(e as EventoInstalacion);
    };
    const alInstalar = () => {
      setInstalada(true);
      setEvento(null);
    };
    window.addEventListener("beforeinstallprompt", antesDeInstalar);
    window.addEventListener("appinstalled", alInstalar);
    return () => {
      window.removeEventListener("beforeinstallprompt", antesDeInstalar);
      window.removeEventListener("appinstalled", alInstalar);
    };
  }, []);

  const instalar = useCallback(async (): Promise<"aceptada" | "rechazada" | "no-disponible"> => {
    if (!evento) return "no-disponible";
    await evento.prompt();
    const { outcome } = await evento.userChoice;
    setEvento(null);
    return outcome === "accepted" ? "aceptada" : "rechazada";
  }, [evento]);

  return { puedeInstalar: Boolean(evento) && !instalada, instalada, instalar };
}
