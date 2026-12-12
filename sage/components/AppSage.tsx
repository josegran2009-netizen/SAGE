"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { Clase, DatosClase, Dia, Maestro, Vista } from "@/lib/tipos";
import { TODOS_LOS_DIAS } from "@/lib/tipos";
import { diaDe, inicioDelDia, sumarDias } from "@/lib/fechas";
import { useHorario } from "@/lib/useHorario";
import { useSesion } from "@/lib/useSesion";
import { mensajeDeError, supabase, supabaseConfigurado } from "@/lib/supabase";
import { asignarTonos } from "@/lib/colores";
import { usePWA } from "@/lib/usePWA";
import Hoja from "./Hoja";
import VistaHoy from "./VistaHoy";
import VistaSemana from "./VistaSemana";
import VistaClases from "./VistaClases";
import FormularioClase from "./FormularioClase";
import DetalleClase from "./DetalleClase";
import PanelAjustes from "./PanelAjustes";
import PantallaAcceso from "./PantallaAcceso";
import ElegirMaestro from "./ElegirMaestro";
import { IconoAjustes, IconoHoy, IconoInstalar, IconoLista, IconoMas, IconoSemana, Logo } from "./Iconos";

type EstadoHoja =
  | { tipo: "detalle"; clase: Clase }
  | { tipo: "formulario"; clase?: Clase; dia?: Dia }
  | { tipo: "ajustes" }
  | null;

interface Aviso {
  texto: string;
  accion?: { etiqueta: string; hacer: () => void };
}

const PESTANAS: { id: Vista; nombre: string; Icono: typeof IconoHoy }[] = [
  { id: "hoy", nombre: "Hoy", Icono: IconoHoy },
  { id: "semana", nombre: "Semana", Icono: IconoSemana },
  { id: "clases", nombre: "Clases", Icono: IconoLista },
];

/** Primer día visible a partir de hoy (si hoy es domingo, el lunes siguiente). */
function fechaInicial(ahora: Date, dias: Dia[]): Date {
  let f = inicioDelDia(ahora);
  for (let i = 0; i < 7; i++) {
    const d = diaDe(f);
    if (d && dias.includes(d)) return f;
    f = sumarDias(f, 1);
  }
  return inicioDelDia(ahora);
}

/** Decide qué pantalla mostrar: acceso, elegir maestro u horario. */
export default function AppSage() {
  const sesion = useSesion();
  const pwa = usePWA();

  if (!supabaseConfigurado) return <FaltaConfiguracion />;
  if (sesion.estado === "cargando") return <Cargando />;
  if (sesion.estado === "sin-sesion") return <PantallaAcceso />;
  if (sesion.estado === "elegir-maestro" || !sesion.maestro)
    return <ElegirMaestro correo={sesion.correo} onListo={sesion.actualizarMaestro} onCerrarSesion={sesion.cerrarSesion} />;

  return (
    <Horario
      key={sesion.maestro.id}
      maestro={sesion.maestro}
      correo={sesion.correo}
      soloLectura={sesion.soloLectura}
      pwa={pwa}
      onCerrarSesion={sesion.cerrarSesion}
      onCambiarMaestro={sesion.actualizarMaestro}
    />
  );
}

interface PropsHorario {
  maestro: Maestro;
  correo: string;
  soloLectura: boolean;
  pwa: ReturnType<typeof usePWA>;
  onCerrarSesion: () => void;
  onCambiarMaestro: (m: Maestro | null) => void;
}

function Horario({ maestro, correo, soloLectura, pwa, onCerrarSesion, onCambiarMaestro }: PropsHorario) {
  const horario = useHorario(maestro.id);
  const { clases, ajustes, listo, sinConexion } = horario;

  const [ahora, setAhora] = useState<Date | null>(null);
  const [vista, setVista] = useState<Vista>("hoy");
  const [fecha, setFecha] = useState<Date | null>(null);
  const [hoja, setHoja] = useState<EstadoHoja>(null);
  const [aviso, setAviso] = useState<Aviso | null>(null);

  const dias: Dia[] = useMemo(
    () => (ajustes.mostrarSabado || clases.some((c) => c.dia === 6) ? TODOS_LOS_DIAS : TODOS_LOS_DIAS.slice(0, 5)),
    [ajustes.mostrarSabado, clases],
  );

  // Colores distintos para cada materia
  useMemo(() => asignarTonos(clases.map((c) => c.materia)), [clases]);

  // Reloj: se actualiza cada 20 s y al volver a la app
  useEffect(() => {
    const tic = () => setAhora(new Date());
    tic();
    const id = window.setInterval(tic, 20_000);
    const alVolver = () => document.visibilityState === "visible" && tic();
    document.addEventListener("visibilitychange", alVolver);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", alVolver);
    };
  }, []);

  // Fecha seleccionada inicial y corrección si el día deja de estar visible
  useEffect(() => {
    if (!ahora || !listo) return;
    const d = fecha ? diaDe(fecha) : null;
    if (!fecha || !d || !dias.includes(d)) setFecha(fechaInicial(fecha ?? ahora, dias));
  }, [ahora, listo, fecha, dias]);

  // Accesos directos del ícono instalado (?vista=semana, ?accion=nueva)
  useEffect(() => {
    if (!listo) return;
    const p = new URLSearchParams(window.location.search);
    const v = p.get("vista");
    if (v === "semana" || v === "clases" || v === "hoy") setVista(v);
    if (p.get("accion") === "nueva") setHoja({ tipo: "formulario" });
    if (p.has("vista") || p.has("accion")) window.history.replaceState(null, "", window.location.pathname);
  }, [listo]);

  // El aviso se oculta solo
  useEffect(() => {
    if (!aviso) return;
    const id = window.setTimeout(() => setAviso(null), 5000);
    return () => window.clearTimeout(id);
  }, [aviso]);

  const cerrarHoja = useCallback(() => setHoja(null), []);
  const irHoy = useCallback(() => ahora && setFecha(fechaInicial(ahora, dias)), [ahora, dias]);

  async function guardarClase(datos: DatosClase, id?: string): Promise<string | null> {
    if (soloLectura) return "Sin conexión. Para guardar cambios necesitas internet.";
    const problema = await horario.guardar(datos, id);
    if (problema) return problema;
    setHoja(null);
    setAviso({ texto: id ? "Cambios guardados" : "Clase agregada" });
    return null;
  }

  async function eliminarClase(c: Clase) {
    const problema = soloLectura ? "Sin conexión. Para eliminar clases necesitas internet." : await horario.eliminar(c.id);
    if (problema) {
      setAviso({ texto: problema });
      return;
    }
    setHoja(null);
    setAviso({
      texto: `${c.materia} (${c.grupo}) eliminada`,
      accion: {
        etiqueta: "Deshacer",
        hacer: async () => {
          const error = await horario.restaurar(c);
          if (error) setAviso({ texto: error });
        },
      },
    });
  }

  async function noSoyYo() {
    const { error } = await supabase.rpc("desligar_mi_maestro");
    if (error) {
      setAviso({ texto: mensajeDeError(error) });
      return;
    }
    setHoja(null);
    onCambiarMaestro(null);
  }

  async function instalar() {
    const resultado = await pwa.instalar();
    if (resultado === "aceptada") setAviso({ texto: "¡Listo! SAGE se agregó a tu pantalla de inicio" });
  }

  if (!listo || !ahora || !fecha) return <Cargando />;

  const diaFecha = diaDe(fecha) ?? 1;

  return (
    <div className="min-h-dvh bg-white">
      {/* Barra superior */}
      <header className="sticky top-0 z-30 border-b border-slate-100 bg-white/85 pt-[env(safe-area-inset-top)] backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-4 md:h-16 md:px-6">
          <button type="button" onClick={() => setVista("hoy")} className="flex items-center gap-2.5" aria-label="SAGE, ir a Hoy">
            <Logo size={30} />
            <span className="leading-none">
              <span className="block text-[15px] font-semibold tracking-tight text-slate-900">SAGE</span>
              <span className="hidden text-[11px] text-slate-400 sm:block">Mi horario</span>
            </span>
          </button>

          <nav className="ml-6 hidden items-center gap-1 rounded-full bg-slate-100/80 p-1 md:flex" aria-label="Secciones">
            {PESTANAS.map(({ id, nombre }) => (
              <button
                key={id}
                type="button"
                onClick={() => setVista(id)}
                aria-current={vista === id ? "page" : undefined}
                className={`h-8 rounded-full px-4 text-sm font-medium transition ${
                  vista === id ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800"
                }`}
              >
                {nombre}
              </button>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-1.5">
            {(sinConexion || soloLectura) && (
              <span className="inline-flex h-7 items-center gap-1.5 rounded-full bg-amber-50 px-2.5 text-xs font-medium text-amber-700 ring-1 ring-inset ring-amber-200">
                <span className="size-1.5 rounded-full bg-amber-500" /> Sin conexión
              </span>
            )}
            {pwa.puedeInstalar && (
              <button
                type="button"
                onClick={instalar}
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-acento-200 bg-acento-50 px-3 text-sm font-medium text-acento-700 transition hover:bg-acento-100"
              >
                <IconoInstalar width={16} height={16} /> Instalar
              </button>
            )}
            <button
              type="button"
              onClick={() => setHoja({ tipo: "formulario", dia: diaFecha })}
              className="hidden h-9 items-center gap-1.5 rounded-full bg-acento-600 px-4 text-sm font-medium text-white shadow-sm shadow-acento-600/20 transition hover:bg-acento-700 md:inline-flex"
            >
              <IconoMas width={17} height={17} /> Nueva clase
            </button>
            <button
              type="button"
              onClick={() => setHoja({ tipo: "formulario", dia: diaFecha })}
              className="grid size-9 place-items-center rounded-full bg-acento-600 text-white shadow-sm shadow-acento-600/20 transition hover:bg-acento-700 md:hidden"
              aria-label="Nueva clase"
            >
              <IconoMas width={19} height={19} />
            </button>
            <button
              type="button"
              onClick={() => setHoja({ tipo: "ajustes" })}
              className="grid size-9 place-items-center rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
              aria-label="Ajustes"
            >
              <IconoAjustes />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-32 pt-5 md:px-6 md:pb-16 md:pt-8">
        {vista === "hoy" && (
          <VistaHoy
            clases={clases}
            ahora={ahora}
            fecha={fecha}
            dias={dias}
            nombre={maestro.nombre.split(/\s+/)[0] ?? ""}
            onCambiarFecha={setFecha}
            onHoy={irHoy}
            onAbrir={(c) => setHoja({ tipo: "detalle", clase: c })}
            onAgregar={(d) => setHoja({ tipo: "formulario", dia: d })}
          />
        )}
        {vista === "semana" && (
          <VistaSemana
            clases={clases}
            ahora={ahora}
            fecha={fecha}
            dias={dias}
            onCambiarFecha={setFecha}
            onHoy={irHoy}
            onAbrir={(c) => setHoja({ tipo: "detalle", clase: c })}
            onElegirDia={(f) => {
              setFecha(f);
              setVista("hoy");
            }}
          />
        )}
        {vista === "clases" && (
          <VistaClases
            clases={clases}
            dias={dias}
            onAgregar={() => setHoja({ tipo: "formulario", dia: diaFecha })}
            onEditar={(c) => setHoja({ tipo: "formulario", clase: c })}
            onEliminar={eliminarClase}
          />
        )}
      </main>

      {/* Barra inferior (celular) */}
      <nav
        className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-100 bg-white/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
        aria-label="Secciones"
      >
        <div className="mx-auto grid h-16 max-w-md grid-cols-3">
          {PESTANAS.map(({ id, nombre, Icono }) => {
            const activa = vista === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setVista(id)}
                aria-current={activa ? "page" : undefined}
                className={`flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition ${activa ? "text-acento-600" : "text-slate-400"}`}
              >
                <span className={`grid h-7 w-12 place-items-center rounded-full transition ${activa ? "bg-acento-50" : ""}`}>
                  <Icono width={21} height={21} />
                </span>
                {nombre}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Aviso flotante */}
      {aviso && (
        <div className="pointer-events-none fixed inset-x-0 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-40 flex justify-center px-4 md:bottom-8">
          <div role="status" className="pointer-events-auto flex animate-subir items-center gap-4 rounded-full bg-slate-900 py-2.5 pl-5 pr-2.5 text-sm text-white shadow-lg shadow-slate-900/20">
            <span>{aviso.texto}</span>
            {aviso.accion ? (
              <button
                type="button"
                onClick={() => {
                  aviso.accion?.hacer();
                  setAviso(null);
                }}
                className="rounded-full px-3 py-1 font-medium text-acento-300 transition hover:bg-white/10"
              >
                {aviso.accion.etiqueta}
              </button>
            ) : (
              <span className="w-1" />
            )}
          </div>
        </div>
      )}

      {/* Ventanas */}
      {hoja?.tipo === "detalle" && (
        <Hoja titulo="Detalle de la clase" onCerrar={cerrarHoja}>
          <DetalleClase
            clase={hoja.clase}
            onEditar={() => setHoja({ tipo: "formulario", clase: hoja.clase })}
            onEliminar={() => eliminarClase(hoja.clase)}
          />
        </Hoja>
      )}
      {hoja?.tipo === "formulario" && (
        <Hoja titulo={hoja.clase ? "Editar clase" : "Nueva clase"} onCerrar={cerrarHoja}>
          <FormularioClase
            inicial={hoja.clase}
            diaInicial={hoja.dia}
            clases={clases}
            dias={dias}
            onGuardar={(datos) => guardarClase(datos, hoja.clase?.id)}
            onCancelar={cerrarHoja}
          />
        </Hoja>
      )}
      {hoja?.tipo === "ajustes" && (
        <Hoja titulo="Ajustes" onCerrar={cerrarHoja}>
          <PanelAjustes
            nombre={maestro.nombre}
            correo={correo}
            ajustes={ajustes}
            onCambiar={horario.setAjustes}
            puedeInstalar={pwa.puedeInstalar}
            instalada={pwa.instalada}
            onInstalar={instalar}
            onCerrarSesion={onCerrarSesion}
            onNoSoyYo={noSoyYo}
            soloLectura={soloLectura}
          />
        </Hoja>
      )}
    </div>
  );
}

function FaltaConfiguracion() {
  return (
    <div className="grid min-h-dvh place-items-center bg-white px-6">
      <div className="max-w-sm text-center">
        <div className="mx-auto mb-4 w-fit">
          <Logo size={44} />
        </div>
        <h1 className="text-lg font-semibold text-slate-900">Falta conectar Supabase</h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-500">
          Agrega <code className="rounded bg-slate-100 px-1">NEXT_PUBLIC_SUPABASE_URL</code> y{" "}
          <code className="rounded bg-slate-100 px-1">NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code> en el archivo <b>.env.local</b> (en tu computadora) o en
          Vercel → Settings → Environment Variables, y vuelve a publicar.
        </p>
      </div>
    </div>
  );
}

function Cargando() {
  return (
    <div className="grid min-h-dvh place-items-center bg-white">
      <div className="flex flex-col items-center gap-3 text-slate-400">
        <div className="animate-latido">
          <Logo size={44} />
        </div>
        <p className="text-sm">Cargando tu horario…</p>
      </div>
    </div>
  );
}
