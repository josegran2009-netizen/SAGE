"use client";

import { useState } from "react";
import { mensajeDeError, supabase } from "@/lib/supabase";
import { Logo } from "./Iconos";

const DOMINIO = "@ucol.mx";
const esCorreoUcol = (c: string) => /^[^\s@]+@ucol\.mx$/i.test(c.trim());

type Modo = "entrar" | "registro";

export default function PantallaAcceso() {
  const [modo, setModo] = useState<Modo>("entrar");
  const [correo, setCorreo] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [confirmar, setConfirmar] = useState("");
  const [verContrasena, setVerContrasena] = useState(false);
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");
  const [enviando, setEnviando] = useState(false);

  function cambiarModo(m: Modo) {
    setModo(m);
    setError("");
    setAviso("");
  }

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setAviso("");
    const c = correo.trim().toLowerCase();

    if (!esCorreoUcol(c)) return setError(`Usa tu correo institucional (termina en ${DOMINIO}).`);
    if (contrasena.length < 8) return setError("La contraseña debe tener al menos 8 caracteres.");
    if (modo === "registro" && contrasena !== confirmar) return setError("Las contraseñas no coinciden.");
    if (!navigator.onLine) return setError("Necesitas internet para iniciar sesión.");

    setEnviando(true);
    try {
      if (modo === "entrar") {
        const { error } = await supabase.auth.signInWithPassword({ email: c, password: contrasena });
        if (error) setError(mensajeDeError(error));
        // Si salió bien, la app cambia de pantalla sola
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: c,
          password: contrasena,
          options: { emailRedirectTo: window.location.origin },
        });
        if (error) setError(mensajeDeError(error));
        else if (!data.session) {
          // Confirmación de correo activada en Supabase
          setAviso(`Te enviamos un correo a ${c}. Ábrelo, toca el enlace para confirmar tu cuenta y después inicia sesión aquí.`);
          setModo("entrar");
          setContrasena("");
          setConfirmar("");
        }
      }
    } catch (err) {
      setError(mensajeDeError(err));
    } finally {
      setEnviando(false);
    }
  }

  const claseInput =
    "w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-3 text-base text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-acento-300 focus:bg-white focus:ring-4 focus:ring-acento-100";

  return (
    <div className="flex min-h-dvh flex-col bg-white px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[max(2.5rem,env(safe-area-inset-top))]">
      <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 w-fit">
            <Logo size={56} />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">SAGE</h1>
          <p className="mt-1 text-sm text-slate-500">Horarios de maestros · Universidad de Colima</p>
        </div>

        <div className="mb-6 grid grid-cols-2 gap-1 rounded-full bg-slate-100 p-1" role="tablist">
          {(["entrar", "registro"] as Modo[]).map((m) => (
            <button
              key={m}
              type="button"
              role="tab"
              aria-selected={modo === m}
              onClick={() => cambiarModo(m)}
              className={`h-9 rounded-full text-sm font-medium transition ${modo === m ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800"}`}
            >
              {m === "entrar" ? "Iniciar sesión" : "Crear cuenta"}
            </button>
          ))}
        </div>

        <form onSubmit={enviar} className="space-y-4" noValidate>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-slate-600">Correo institucional</span>
            <input
              type="email"
              inputMode="email"
              autoComplete="email"
              autoCapitalize="none"
              spellCheck={false}
              className={claseInput}
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              placeholder={`tu.nombre${DOMINIO}`}
              required
            />
          </label>

          <label className="block">
            <span className="mb-1.5 flex items-center justify-between text-sm font-medium text-slate-600">
              Contraseña
              <button type="button" onClick={() => setVerContrasena((v) => !v)} className="text-xs font-medium text-acento-600 hover:text-acento-700">
                {verContrasena ? "Ocultar" : "Mostrar"}
              </button>
            </span>
            <input
              type={verContrasena ? "text" : "password"}
              autoComplete={modo === "entrar" ? "current-password" : "new-password"}
              className={claseInput}
              value={contrasena}
              onChange={(e) => setContrasena(e.target.value)}
              placeholder="Mínimo 8 caracteres"
              required
            />
          </label>

          {modo === "registro" && (
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-slate-600">Repite la contraseña</span>
              <input
                type={verContrasena ? "text" : "password"}
                autoComplete="new-password"
                className={claseInput}
                value={confirmar}
                onChange={(e) => setConfirmar(e.target.value)}
                required
              />
            </label>
          )}

          {error && (
            <p role="alert" className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
              {error}
            </p>
          )}
          {aviso && (
            <p role="status" className="rounded-xl bg-acento-50 px-3.5 py-2.5 text-sm text-acento-700">
              {aviso}
            </p>
          )}

          <button
            type="submit"
            disabled={enviando}
            className="h-12 w-full rounded-full bg-acento-600 text-[15px] font-medium text-white shadow-sm shadow-acento-600/25 transition hover:bg-acento-700 disabled:opacity-60"
          >
            {enviando ? "Un momento…" : modo === "entrar" ? "Entrar" : "Crear cuenta"}
          </button>
        </form>

        <p className="mt-6 text-center text-xs leading-relaxed text-slate-400">
          Solo se aceptan correos <b className="font-medium text-slate-500">{DOMINIO}</b>.
          {modo === "registro" ? " Después de crear tu cuenta elegirás tu nombre para ver tu horario." : ""}
        </p>
      </div>
    </div>
  );
}
