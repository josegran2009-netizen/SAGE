-- ================================================================
-- SAGE · 01 · Tablas, permisos y reglas
-- Pégalo completo en Supabase → SQL Editor → New query → Run.
-- Se puede volver a correr sin perder datos.
-- ================================================================

-- ---------- Tablas ----------

create table if not exists public.maestros (
  id          uuid primary key default gen_random_uuid(),
  nombre      text not null check (char_length(btrim(nombre)) between 3 and 120),
  usuario_id  uuid unique references auth.users (id) on delete set null,
  correo      text,
  creado_en   timestamptz not null default now()
);

create table if not exists public.clases (
  id              uuid primary key default gen_random_uuid(),
  maestro_id      uuid not null references public.maestros (id) on delete cascade,
  materia         text not null check (char_length(btrim(materia)) between 1 and 120),
  grupo           text not null check (char_length(btrim(grupo)) between 1 and 60),
  salon           text not null check (char_length(btrim(salon)) between 1 and 60),
  dia             smallint not null check (dia between 1 and 6),   -- 1 = lunes … 6 = sábado
  inicio          time not null,
  fin             time not null,
  creado_en       timestamptz not null default now(),
  actualizado_en  timestamptz not null default now(),
  constraint clases_fin_despues_de_inicio check (fin > inicio)
);

create index if not exists clases_maestro_idx on public.clases (maestro_id, dia, inicio);

-- Guarda la fecha de la última edición
create or replace function public.marcar_actualizado()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.actualizado_en := now();
  return new;
end $$;

drop trigger if exists clases_actualizado on public.clases;
create trigger clases_actualizado before update on public.clases
for each row execute function public.marcar_actualizado();

-- ---------- Solo correos @ucol.mx ----------
-- Bloquea en la base de datos cualquier registro con otro dominio,
-- aunque alguien se salte la validación de la página.

create or replace function public.solo_correos_ucol()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.email is null or lower(btrim(new.email)) !~ '@ucol\.mx$' then
    raise exception 'Solo se permiten correos institucionales @ucol.mx';
  end if;
  return new;
end $$;

drop trigger if exists solo_correos_ucol on auth.users;
create trigger solo_correos_ucol before insert or update of email on auth.users
for each row execute function public.solo_correos_ucol();

-- ---------- Ayudante: ¿qué maestro soy? ----------

create or replace function public.mi_maestro_id()
returns uuid language sql stable security definer set search_path = '' as $$
  select id from public.maestros where usuario_id = auth.uid()
$$;

-- ---------- Permisos (Row Level Security) ----------

alter table public.maestros enable row level security;
alter table public.clases   enable row level security;

-- Cualquier maestro con sesión puede ver la lista de maestros y todos los horarios
drop policy if exists "maestros_ver" on public.maestros;
create policy "maestros_ver" on public.maestros
  for select to authenticated using (true);

drop policy if exists "clases_ver" on public.clases;
create policy "clases_ver" on public.clases
  for select to authenticated using (true);

-- Cada maestro solo agrega, edita y borra SUS clases
drop policy if exists "clases_agregar_mias" on public.clases;
create policy "clases_agregar_mias" on public.clases
  for insert to authenticated with check (maestro_id = (select public.mi_maestro_id()));

drop policy if exists "clases_editar_mias" on public.clases;
create policy "clases_editar_mias" on public.clases
  for update to authenticated
  using (maestro_id = (select public.mi_maestro_id()))
  with check (maestro_id = (select public.mi_maestro_id()));

drop policy if exists "clases_borrar_mias" on public.clases;
create policy "clases_borrar_mias" on public.clases
  for delete to authenticated using (maestro_id = (select public.mi_maestro_id()));

-- La tabla maestros no se edita directo: solo con las funciones de abajo.

-- ---------- Funciones que usa la app ----------

-- "Soy este maestro": liga la cuenta con un nombre de la lista
create or replace function public.reclamar_maestro(p_maestro_id uuid)
returns public.maestros language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := auth.uid();
  v_maestro public.maestros;
begin
  if v_uid is null then
    raise exception 'Necesitas iniciar sesión.';
  end if;
  if exists (select 1 from public.maestros where usuario_id = v_uid) then
    raise exception 'Tu cuenta ya está ligada a un maestro.';
  end if;

  update public.maestros
     set usuario_id = v_uid,
         correo = (select email from auth.users where id = v_uid)
   where id = p_maestro_id and usuario_id is null
  returning * into v_maestro;

  if v_maestro.id is null then
    raise exception 'Ese nombre ya está ligado a otra cuenta. Si es un error, avisa a coordinación.';
  end if;
  return v_maestro;
end $$;

-- "No aparezco en la lista": crea su registro de maestro
create or replace function public.crear_mi_maestro(p_nombre text)
returns public.maestros language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := auth.uid();
  v_maestro public.maestros;
begin
  if v_uid is null then
    raise exception 'Necesitas iniciar sesión.';
  end if;
  if exists (select 1 from public.maestros where usuario_id = v_uid) then
    raise exception 'Tu cuenta ya está ligada a un maestro.';
  end if;
  if char_length(btrim(coalesce(p_nombre, ''))) < 3 then
    raise exception 'Escribe tu nombre completo.';
  end if;

  insert into public.maestros (nombre, usuario_id, correo)
  values (btrim(p_nombre), v_uid, (select email from auth.users where id = v_uid))
  returning * into v_maestro;
  return v_maestro;
end $$;

-- "No soy este maestro": suelta el nombre para elegir otro
create or replace function public.desligar_mi_maestro()
returns void language plpgsql security definer set search_path = '' as $$
begin
  update public.maestros set usuario_id = null, correo = null where usuario_id = auth.uid();
end $$;

revoke execute on function public.reclamar_maestro(uuid)  from public, anon;
revoke execute on function public.crear_mi_maestro(text)  from public, anon;
revoke execute on function public.desligar_mi_maestro()   from public, anon;
revoke execute on function public.mi_maestro_id()         from public, anon;
grant  execute on function public.reclamar_maestro(uuid)  to authenticated;
grant  execute on function public.crear_mi_maestro(text)  to authenticated;
grant  execute on function public.desligar_mi_maestro()   to authenticated;
grant  execute on function public.mi_maestro_id()         to authenticated;
