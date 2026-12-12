# SAGE · Etapa 1: Cuentas @ucol.mx + "Mi horario" con Supabase

Haz los pasos **en este orden**. Si algo sale distinto, manda captura.

---

## Parte A · Crear el proyecto en Supabase

1. Entra a **supabase.com** → **Dashboard**.
2. Clic en **New project**.
   - **Organization:** la misma que usas para Campus.
   - **Project name:** `sage`
   - **Database Password:** clic en **Generate a password** y **guárdala** en un lugar seguro.
   - **Region:** la más cercana disponible (por ejemplo *East US* o *West US*).
   - Clic en **Create new project** y espera 1 o 2 minutos a que termine.

## Parte B · Correr los SQL (en orden)

3. En el menú de la izquierda: **SQL Editor** → **New query**.
4. Abre `supabase/01_tablas.sql` con el Bloc de notas, copia **todo**, pégalo y da clic en **Run**.
   - Debe decir **Success. No rows returned**.
5. Otra vez **New query**. Pega todo `supabase/02_datos_ejemplo.sql` → **Run**.
6. Para revisar: menú **Table Editor** → tabla **maestros** (deben salir 5) y tabla **clases** (deben salir 68).

## Parte C · Configurar el inicio de sesión

7. Menú **Authentication** → **Sign In / Providers** → **Email**.
   - **Enable Email provider:** activado.
   - **Confirm email:** **desactívalo por ahora** y da clic en **Save**.
     > ¿Por qué? Sin configurar un servicio de correo propio (SMTP), Supabase solo manda correos de confirmación a los miembros de tu equipo y como máximo unos cuantos por hora. Para pruebas lo apagamos. Antes de que lo usen los maestros de verdad, conectamos un servicio de correo y lo volvemos a activar (eso lo hacemos en otra etapa).
8. Menú **Authentication** → **URL Configuration**:
   - **Site URL:** tu dirección de Vercel, por ejemplo `https://sage-xxxx.vercel.app`
   - En **Redirect URLs** → **Add URL** → agrega también `http://localhost:3000` (para probar en tu compu).
   - **Save**.

## Parte D · Copiar las llaves

9. Arriba en Supabase da clic en el botón **Connect** (o ve a **Project Settings → API Keys**).
10. Copia y guarda en el Bloc de notas:
    - **Project URL** → se ve como `https://abcdefgh.supabase.co`
    - **Publishable key** → empieza con `sb_publishable_…`
      (si solo ves una llave llamada **anon public**, usa esa).

> ⚠️ **No** copies la *secret key* ni la *service_role*. Esas nunca van en la página.

## Parte E · Poner las llaves en Vercel

11. Entra a **vercel.com** → abre el proyecto **sage** → **Settings** → **Environment Variables**.
12. Agrega dos variables (en *Environments* deja marcados Production, Preview y Development):

    | Key | Value |
    |---|---|
    | `NEXT_PUBLIC_SUPABASE_URL` | tu Project URL |
    | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | tu Publishable key |

13. Clic en **Save**.

## Parte F · Subir los archivos nuevos a GitHub

14. Descomprime el ZIP nuevo de SAGE.
15. En GitHub abre tu repositorio **SAGE** y **entra a la carpeta `sage`** (ahí está tu proyecto).
16. Clic en **Add file** → **Upload files**.
17. Abre la carpeta `sage` del ZIP, **selecciona todo su contenido** (Ctrl + A) y arrástralo. Los archivos con el mismo nombre se reemplazan solos.
18. Escribe `Etapa 1: cuentas y Supabase` y da clic en **Commit changes**.

Archivos de esta etapa (por si quieres revisar):

- **Nuevos:** `lib/supabase.ts`, `lib/useSesion.ts`, `components/PantallaAcceso.tsx`, `components/ElegirMaestro.tsx`, `supabase/01_tablas.sql`, `supabase/02_datos_ejemplo.sql`, `.env.local.example`, `PASOS-ETAPA-1.md`
- **Modificados:** `package.json`, `package-lock.json`, `.gitignore`, `README.md`, `lib/tipos.ts`, `lib/useHorario.ts`, `lib/horario.ts`, `lib/datosEjemplo.ts` (ya no se usa), `components/AppSage.tsx`, `components/FormularioClase.tsx`, `components/VistaClases.tsx`, `components/PanelAjustes.tsx`

## Parte G · Volver a publicar

19. Vercel publica solo al detectar el commit. **Pero** como agregaste las variables antes, revisa: **Deployments** → el más reciente debe decir **Ready**.
    - Si el último deploy es de *antes* de poner las variables: clic en los **⋯** del deploy → **Redeploy**.
20. Abre tu página. Debe salir la pantalla **SAGE · Iniciar sesión**.
    - Si sale **"Falta conectar Supabase"**: las variables no se guardaron bien o falta el Redeploy.

## Parte H · Probar

21. Toca **Crear cuenta** → escribe tu correo **@ucol.mx** y una contraseña (mínimo 8) → **Crear cuenta**.
22. Te pregunta **"¿Qué maestro eres?"** → elige, por ejemplo, **Laura Méndez Ríos** → **Sí, soy…**
23. Debes ver solo el horario de Laura (21 clases), con **Ahora** y **Sigue**.
24. Prueba agregar, editar y eliminar una clase.
25. En **Ajustes** (ícono de controles arriba a la derecha) prueba **No soy este maestro** para elegir otro nombre, o **Cerrar sesión**.
26. Prueba con un correo que **no** sea @ucol.mx: debe rechazarlo.

## Para probar en tu computadora (opcional)

```powershell
copy .env.local.example .env.local
notepad .env.local      # pega tu URL y tu llave, guarda
npm install
npm run dev
```

---

### Lo que sigue
- **Etapa 3:** sección "Horarios de la escuela" para ver los de todos, por maestro, grupo o salón.
- **Etapa 4:** modo administrador para ti (dar de alta maestros y capturar horarios desde las fotos).
- **Antes de usarla con maestros reales:** configurar el envío de correos (SMTP) y reactivar **Confirm email**, más la opción de "Olvidé mi contraseña".
