/*
 * SAGE – Service worker
 * Permite abrir la app y consultar el horario sin conexión.
 *
 * Estrategia:
 *  - Página principal: primero red (para tener siempre la última versión);
 *    si no hay internet, se usa la copia guardada.
 *  - Archivos estáticos (/_next/static, íconos, manifiesto): primero caché.
 *  - Al instalarse, descarga la página y todos los archivos que ésta usa.
 *
 * Si cambias este archivo, sube el número de VERSION para limpiar cachés viejas.
 */
const VERSION = "sage-v1";
const CACHE_PAGINAS = `${VERSION}-paginas`;
const CACHE_ARCHIVOS = `${VERSION}-archivos`;

const BASICOS = [
  "/manifest.webmanifest",
  "/favicon.ico",
  "/icons/icon.svg",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/icon-maskable-512.png",
  "/icons/apple-touch-icon.png",
];

/** Busca en el HTML todas las rutas /_next/static/... que necesita la página. */
function recursosDe(html) {
  const encontrados = html.match(/\/_next\/static\/[A-Za-z0-9_\-./~%]+/g) || [];
  return [...new Set(encontrados.map((r) => r.replace(/[\\.]+$/, "")))];
}

/** Guarda la página principal y descarga los archivos que todavía no tengamos. */
async function guardarPagina(respuesta) {
  const paginas = await caches.open(CACHE_PAGINAS);
  await paginas.put("/", respuesta.clone());

  const recursos = recursosDe(await respuesta.text());
  if (recursos.length === 0) return;

  const archivos = await caches.open(CACHE_ARCHIVOS);
  await Promise.all(
    recursos.map(async (url) => {
      if (!(await archivos.match(url))) await archivos.add(url).catch(() => {});
    }),
  );

  // Limpia archivos de versiones anteriores de la app que ya no se usan
  const necesarios = new Set(recursos.map((r) => new URL(r, self.location.origin).href));
  for (const peticion of await archivos.keys()) {
    const ruta = new URL(peticion.url).pathname;
    if (ruta.startsWith("/_next/static/") && !necesarios.has(peticion.url)) {
      await archivos.delete(peticion);
    }
  }
}

self.addEventListener("install", (evento) => {
  evento.waitUntil(
    (async () => {
      const archivos = await caches.open(CACHE_ARCHIVOS);
      await Promise.all(BASICOS.map((url) => archivos.add(url).catch(() => {})));
      try {
        const respuesta = await fetch("/", { cache: "reload" });
        if (respuesta.ok) await guardarPagina(respuesta);
      } catch {
        /* sin conexión durante la instalación: se reintentará en la próxima visita */
      }
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (evento) => {
  evento.waitUntil(
    (async () => {
      const nombres = await caches.keys();
      await Promise.all(nombres.filter((n) => n.startsWith("sage-") && !n.startsWith(VERSION)).map((n) => caches.delete(n)));
      await self.clients.claim();
    })(),
  );
});

/** fetch con límite de tiempo para no quedarse esperando con mala señal. */
function fetchConLimite(peticion, ms) {
  return new Promise((resolver, rechazar) => {
    const temporizador = setTimeout(() => rechazar(new Error("tiempo agotado")), ms);
    fetch(peticion).then(
      (r) => {
        clearTimeout(temporizador);
        resolver(r);
      },
      (e) => {
        clearTimeout(temporizador);
        rechazar(e);
      },
    );
  });
}

async function paginaPrimeroRed(evento) {
  try {
    const respuesta = await fetchConLimite(evento.request, 4000);
    if (respuesta.ok && new URL(evento.request.url).pathname === "/") {
      evento.waitUntil(guardarPagina(respuesta.clone()));
    }
    return respuesta;
  } catch {
    const paginas = await caches.open(CACHE_PAGINAS);
    return (
      (await paginas.match(evento.request, { ignoreSearch: true })) ||
      (await paginas.match("/")) ||
      new Response("<h1>Sin conexión</h1><p>Abre SAGE una vez con internet para usarla sin conexión.</p>", {
        headers: { "Content-Type": "text/html; charset=utf-8" },
      })
    );
  }
}

async function archivoPrimeroCache(peticion) {
  const archivos = await caches.open(CACHE_ARCHIVOS);
  const guardado = await archivos.match(peticion, { ignoreSearch: true });
  if (guardado) return guardado;
  const respuesta = await fetch(peticion);
  if (respuesta.ok) archivos.put(peticion, respuesta.clone());
  return respuesta;
}

async function redConRespaldo(peticion) {
  const archivos = await caches.open(CACHE_ARCHIVOS);
  try {
    const respuesta = await fetch(peticion);
    if (respuesta.ok) archivos.put(peticion, respuesta.clone());
    return respuesta;
  } catch {
    const guardado = await archivos.match(peticion);
    if (guardado) return guardado;
    throw new Error("sin conexión");
  }
}

self.addEventListener("fetch", (evento) => {
  const peticion = evento.request;
  if (peticion.method !== "GET") return;
  const url = new URL(peticion.url);
  if (url.origin !== self.location.origin) return;

  if (peticion.mode === "navigate") {
    evento.respondWith(paginaPrimeroRed(evento));
  } else if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/icons/") || BASICOS.includes(url.pathname)) {
    evento.respondWith(archivoPrimeroCache(peticion));
  } else {
    evento.respondWith(redConRespaldo(peticion));
  }
});
