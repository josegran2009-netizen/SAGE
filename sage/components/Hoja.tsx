"use client";

import { useEffect, useId, useRef } from "react";
import { IconoCerrar } from "./Iconos";

interface Props {
  titulo: string;
  onCerrar: () => void;
  children: React.ReactNode;
}

/** Ventana emergente: hoja desde abajo en celular, ventana centrada en computadora. */
export default function Hoja({ titulo, onCerrar, children }: Props) {
  const idTitulo = useId();
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const alTeclear = (e: KeyboardEvent) => e.key === "Escape" && onCerrar();
    document.addEventListener("keydown", alTeclear);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panel.current?.focus();
    return () => {
      document.removeEventListener("keydown", alTeclear);
      document.body.style.overflow = overflow;
    };
  }, [onCerrar]);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center md:items-center md:p-6">
      <div className="absolute inset-0 animate-aparecer bg-slate-900/25 backdrop-blur-[2px]" onClick={onCerrar} />
      <div
        ref={panel}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby={idTitulo}
        className="relative max-h-[92dvh] w-full animate-subir overflow-y-auto rounded-t-3xl bg-white pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl shadow-slate-900/10 outline-none md:max-w-md md:rounded-3xl md:pb-6"
      >
        <div className="sticky top-0 z-10 bg-white/95 px-5 pb-2 pt-2.5 backdrop-blur md:pt-5">
          <div className="mx-auto mb-2 h-1 w-10 rounded-full bg-slate-200 md:hidden" />
          <div className="flex items-center justify-between gap-3">
            <h2 id={idTitulo} className="text-lg font-semibold tracking-tight text-slate-900">
              {titulo}
            </h2>
            <button
              type="button"
              onClick={onCerrar}
              className="-mr-2 grid size-9 place-items-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
              aria-label="Cerrar"
            >
              <IconoCerrar />
            </button>
          </div>
        </div>
        <div className="px-5 pt-2">{children}</div>
      </div>
    </div>
  );
}
