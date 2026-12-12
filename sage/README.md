# SAGE · Sistema de Asignación y Gestión Escolar

Página web (PWA) para que cada maestro consulte su horario:

- **Hoy**: qué clase tiene **ahora** (con barra de avance y minutos restantes), qué clase **sigue**, y el horario del día con hora de inicio/fin, grupo y salón.
- **Semana**: cuadrícula semanal en computadora y agenda por día en el celular.
- **Clases**: agregar, editar y eliminar clases (materia, grupo, día, hora de inicio, hora de fin y salón). Avisa si una clase se empalma con otra.
- Controles para cambiar de día y para avanzar o regresar entre semanas, con botón **Hoy** para volver.
- Se instala desde el navegador y se abre en su propia ventana, como app. **Funciona sin internet** después de abrirla una vez.

Cada maestro **inicia sesión con su correo @ucol.mx**, elige su nombre una sola vez y la app le muestra **solo sus clases**. Los datos viven en **Supabase**; el celular guarda una copia para consultarla sin internet.

> 👉 Para configurar Supabase y publicar esta versión sigue **PASOS-ETAPA-1.md**.

---

## 1. Requisitos

- **Node.js 20.9 o más reciente** (recomendado: la versión LTS de <https://nodejs.org>).
  Para revisar tu versión en PowerShell:

  ```powershell
  node -v
  ```

## 2. Ejecutarlo en tu computadora

Primero copia `.env.local.example` como `.env.local` y pega ahí la URL y la llave de tu proyecto de Supabase.

Luego abre PowerShell **dentro de la carpeta `sage`** (la que tiene `package.json`) y corre:

```powershell
npm install
npm run dev
```

Abre <http://localhost:3000> en el navegador. Cada vez que guardes un archivo, la página se actualiza sola.

> En modo `dev` el modo sin conexión está **desactivado** a propósito, para que no se queden archivos viejos guardados mientras programas.

### Probar la versión final (con modo sin conexión e instalación)

```powershell
npm run build
npm run preview
```

Abre <http://localhost:3000>. Aquí ya funciona el service worker: en Chrome puedes ver el botón **Instalar** arriba a la derecha y probar sin internet (F12 → pestaña *Network* → marca *Offline* → recarga).

## 3. Publicarla en internet (Vercel)

Para instalarla en el **celular** necesitas que esté publicada con `https` (el celular no puede instalar una página desde `localhost` de tu computadora). Igual que con CAMPUS:

1. Crea un repositorio nuevo en GitHub (por ejemplo `SAGE`).
2. Sube el contenido de la carpeta `sage` (**sin** `node_modules`, `.next` ni `out`).
3. En <https://vercel.com> → **Add New… → Project** → elige el repositorio → **Deploy**.
   Vercel detecta Next.js solo; no hay que cambiar nada ni configurar variables de entorno.
4. Te dará una dirección como `https://sage-xxxx.vercel.app`. Ábrela en el celular.

Cada vez que subas cambios a GitHub, Vercel vuelve a publicar automáticamente.

## 4. Agregarla a la pantalla de inicio

**Android (Chrome)**
1. Abre la dirección de Vercel en Chrome.
2. Toca **Instalar** (arriba a la derecha) o el menú **⋮ → Instalar app** / **Agregar a la pantalla principal**.
3. Confirma. Aparece el ícono de SAGE y se abre en su propia ventana, sin barra del navegador.

**iPhone / iPad (Safari)**
1. Abre la dirección en **Safari** (en iOS la instalación se hace desde Safari).
2. Toca el botón **Compartir** (cuadro con flecha hacia arriba).
3. Elige **Agregar a pantalla de inicio** → **Agregar**.

**Computadora (Chrome o Edge)**
- Haz clic en el ícono de instalar en la barra de direcciones, o en el botón **Instalar** de SAGE.

Después de abrirla **una vez con internet**, ya puedes consultar el horario sin conexión.

---

## 5. Cómo está organizado el proyecto

```
sage/
├── app/
│   ├── layout.tsx          ← <head>: título, manifiesto, íconos, color de tema
│   ├── page.tsx            ← página principal (solo monta <AppSage />)
│   └── globals.css         ← Tailwind + color de acento y animaciones
├── components/
│   ├── AppSage.tsx         ← estructura general: barra superior, pestañas, ventanas y avisos
│   ├── VistaHoy.tsx        ← tarjetas "Ahora" y "Sigue" + horario del día
│   ├── VistaSemana.tsx     ← cuadrícula semanal (PC) y agenda por día (celular)
│   ├── VistaClases.tsx     ← lista de todas las clases con editar/eliminar
│   ├── FormularioClase.tsx ← agregar / editar una clase (valida horas y empalmes)
│   ├── DetalleClase.tsx    ← ventana con los datos de una clase
│   ├── PanelAjustes.tsx    ← cuenta, mostrar sábado, instalar, cerrar sesión
│   ├── PantallaAcceso.tsx  ← iniciar sesión / crear cuenta (solo @ucol.mx)
│   ├── ElegirMaestro.tsx   ← "¿Qué maestro eres?" (solo la primera vez)
│   ├── Navegacion.tsx      ← flechas de semana, botones de día y etiquetas
│   ├── Hoja.tsx            ← ventana emergente (hoja inferior en celular)
│   └── Iconos.tsx          ← íconos SVG y logotipo
├── lib/
│   ├── tipos.ts            ← tipos: Clase, Dia, Ajustes
│   ├── fechas.ts           ← utilidades de fechas y horas en español
│   ├── horario.ts          ← lógica: clase actual, siguiente, empalmes
│   ├── supabase.ts         ← conexión a Supabase y mensajes de error en español
│   ├── useSesion.ts        ← sesión del maestro y qué maestro es
│   ├── useHorario.ts       ← lee y guarda SUS clases en Supabase (+ copia sin internet)
│   ├── usePWA.ts           ← registra el service worker y el botón Instalar
│   └── colores.ts          ← color suave para cada materia
├── public/
│   ├── manifest.webmanifest← datos de la app instalable (nombre, íconos, colores)
│   ├── sw.js               ← service worker (modo sin conexión)
│   ├── favicon.ico
│   └── icons/              ← íconos de la app (192, 512, maskable, Apple)
├── supabase/
│   ├── 01_tablas.sql       ← tablas, permisos (RLS), regla @ucol.mx y funciones
│   └── 02_datos_ejemplo.sql← 5 maestros ficticios con sus horarios
├── scripts/iconos/         ← SVG originales de los íconos
├── .env.local.example      ← plantilla de variables de Supabase
├── next.config.ts          ← exportación estática (genera la carpeta out/)
├── vercel.json             ← evita que el navegador guarde una versión vieja de sw.js
└── package.json
```

**Tecnologías:** Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · Supabase (Auth + Postgres). La app se exporta como sitio estático y habla directo con Supabase desde el navegador.

## 6. Dónde se guardan los datos

- **Supabase** guarda los maestros (`maestros`) y sus clases (`clases`).
- **Permisos (RLS):** cualquier maestro con sesión puede *ver* todos los horarios, pero solo puede agregar, editar o borrar **los suyos**. Aunque alguien modifique la página, la base de datos lo bloquea.
- **Solo @ucol.mx:** la página lo valida y además la base de datos rechaza cualquier otro dominio.
- **Sin internet:** el celular guarda una copia del horario del maestro y su sesión, así que puede consultarlo sin señal. Para editar sí necesita internet.

## 7. Personalizar

- **Horario de ejemplo:** está en `supabase/02_datos_ejemplo.sql`. Cuando cargues los horarios reales, ya no lo vuelvas a correr.
- **Color de acento:** cambia los valores `--color-acento-*` en `app/globals.css`.
- **Duración sugerida al agregar clase (50 min):** `DURACION_SUGERIDA` en `components/FormularioClase.tsx`.
- **Si modificas `public/sw.js`:** cambia `const VERSION = "sage-v1"` a `"sage-v2"` para que los celulares descarguen la versión nueva y borren la vieja.

## 8. Problemas comunes

| Problema | Solución |
|---|---|
| No aparece la opción de instalar | Debe estar en `https` (Vercel) o en `localhost` con `npm run preview`, no con `npm run dev`. En iPhone usa Safari. |
| Hice cambios y el celular sigue mostrando lo anterior | Cierra la app y ábrela de nuevo con internet. Si cambiaste `sw.js`, sube el número de `VERSION`. |
| `npm` no se reconoce | Instala Node.js y cierra y vuelve a abrir PowerShell. |
| Error de permisos al correr scripts en PowerShell | Ejecuta una vez: `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` |
