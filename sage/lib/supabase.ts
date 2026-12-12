import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Conexión a Supabase. Los valores vienen de las variables de entorno:
 *  - En tu computadora: archivo .env.local
 *  - En Vercel: Settings → Environment Variables
 */
const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const llave = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

export const supabaseConfigurado = Boolean(url && llave);

export const supabase: SupabaseClient = createClient(url || "https://falta-configurar.supabase.co", llave || "falta-configurar", {
  auth: {
    persistSession: true, // la sesión se queda guardada en el celular
    autoRefreshToken: true,
    detectSessionInUrl: true, // para el enlace de confirmación de correo
    storageKey: "sage.sesion",
  },
});

/** Traduce los mensajes de error de Supabase a algo entendible. */
export function mensajeDeError(error: unknown): string {
  const texto = (error as { message?: string } | null)?.message ?? String(error ?? "");
  const t = texto.toLowerCase();
  if (t.includes("invalid login credentials")) return "Correo o contraseña incorrectos.";
  if (t.includes("user already registered")) return "Ese correo ya tiene una cuenta. Inicia sesión.";
  if (t.includes("email not confirmed")) return "Primero confirma tu correo: abre el enlace que te enviamos.";
  if (t.includes("ucol.mx") || t.includes("database error saving new user")) return "Solo se permiten correos institucionales @ucol.mx.";
  if (t.includes("email address not authorized"))
    return "Supabase todavía no puede enviar correos a esta dirección. Falta configurar el envío de correos (SMTP) o desactivar la confirmación de correo.";
  if (t.includes("rate limit") || t.includes("too many")) return "Demasiados intentos. Espera unos minutos y vuelve a intentar.";
  if (t.includes("password should be at least")) return "La contraseña debe tener al menos 8 caracteres.";
  if (t.includes("weak password")) return "Esa contraseña es muy fácil de adivinar. Usa una más segura.";
  if (t.includes("failed to fetch") || t.includes("network")) return "Sin conexión a internet. Intenta de nuevo cuando tengas señal.";
  if (t.includes("row-level security")) return "No tienes permiso para modificar esta clase.";
  return texto || "Ocurrió un error inesperado.";
}
