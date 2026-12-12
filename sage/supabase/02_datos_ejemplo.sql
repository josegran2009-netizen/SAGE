-- ================================================================
-- SAGE · 02 · Datos de ejemplo (maestros ficticios)
-- Córrelo DESPUÉS de 01_tablas.sql. Se puede correr varias veces:
-- primero borra los maestros de ejemplo que aún no tengan cuenta ligada.
-- Cuando tengas los horarios reales, no vuelvas a correr este archivo.
-- ================================================================

delete from public.maestros
where nombre in ('Laura Méndez Ríos', 'Jorge Ramírez Solís', 'Ana Torres Villa', 'Carlos Ruiz Pineda', 'Patricia Gómez Lara')
  and usuario_id is null;

insert into public.maestros (nombre)
select v.nombre from (values
  ('Laura Méndez Ríos'),
  ('Jorge Ramírez Solís'),
  ('Ana Torres Villa'),
  ('Carlos Ruiz Pineda'),
  ('Patricia Gómez Lara')
) as v(nombre)
where not exists (select 1 from public.maestros m where m.nombre = v.nombre);

insert into public.clases (maestro_id, dia, inicio, fin, materia, grupo, salon)
select m.id, v.dia, v.inicio::time, v.fin::time, v.materia, v.grupo, v.salon
from (values
  ('Ana Torres Villa', 1, '07:00', '07:50', 'Inglés I', '1° C', 'Sala de idiomas'),
  ('Ana Torres Villa', 1, '07:50', '08:40', 'Inglés III', '3° A', 'Sala de idiomas'),
  ('Ana Torres Villa', 1, '08:40', '09:30', 'Inglés III', '3° C', 'Sala de idiomas'),
  ('Ana Torres Villa', 2, '07:50', '08:40', 'Inglés III', '3° A', 'Sala de idiomas'),
  ('Ana Torres Villa', 2, '08:40', '09:30', 'Inglés I', '1° A', 'Sala de idiomas'),
  ('Ana Torres Villa', 2, '09:30', '10:20', 'Inglés III', '3° B', 'Sala de idiomas'),
  ('Ana Torres Villa', 3, '07:00', '07:50', 'Inglés I', '1° C', 'Sala de idiomas'),
  ('Ana Torres Villa', 3, '07:50', '08:40', 'Inglés III', '3° C', 'Sala de idiomas'),
  ('Ana Torres Villa', 3, '08:40', '09:30', 'Inglés III', '3° B', 'Sala de idiomas'),
  ('Ana Torres Villa', 4, '07:00', '07:50', 'Inglés III', '3° C', 'Sala de idiomas'),
  ('Ana Torres Villa', 4, '07:50', '08:40', 'Inglés III', '3° A', 'Sala de idiomas'),
  ('Ana Torres Villa', 4, '08:40', '09:30', 'Inglés I', '1° A', 'Sala de idiomas'),
  ('Ana Torres Villa', 5, '07:00', '07:50', 'Inglés I', '1° C', 'Sala de idiomas'),
  ('Ana Torres Villa', 5, '08:40', '09:30', 'Inglés I', '1° A', 'Sala de idiomas'),
  ('Ana Torres Villa', 5, '09:30', '10:20', 'Inglés III', '3° B', 'Sala de idiomas'),
  ('Carlos Ruiz Pineda', 1, '08:40', '09:30', 'Historia de México', '3° B', 'Aula 14'),
  ('Carlos Ruiz Pineda', 1, '10:20', '11:10', 'Ciencias Sociales', '1° C', 'Aula 5'),
  ('Carlos Ruiz Pineda', 2, '07:00', '07:50', 'Historia de México', '3° C', 'Aula 9'),
  ('Carlos Ruiz Pineda', 2, '08:40', '09:30', 'Historia de México', '3° A', 'Aula 12'),
  ('Carlos Ruiz Pineda', 3, '08:40', '09:30', 'Ciencias Sociales', '1° A', 'Aula 3'),
  ('Carlos Ruiz Pineda', 3, '09:30', '10:20', 'Historia de México', '3° B', 'Aula 14'),
  ('Carlos Ruiz Pineda', 4, '07:50', '08:40', 'Historia de México', '3° C', 'Aula 9'),
  ('Carlos Ruiz Pineda', 4, '09:30', '10:20', 'Ciencias Sociales', '1° C', 'Aula 5'),
  ('Carlos Ruiz Pineda', 5, '07:50', '08:40', 'Historia de México', '3° A', 'Aula 12'),
  ('Carlos Ruiz Pineda', 5, '09:30', '10:20', 'Ciencias Sociales', '1° A', 'Aula 3'),
  ('Jorge Ramírez Solís', 1, '07:50', '08:40', 'Química I', '1° A', 'Lab. de Química'),
  ('Jorge Ramírez Solís', 1, '08:40', '09:30', 'Química I', '1° C', 'Lab. de Química'),
  ('Jorge Ramírez Solís', 1, '09:30', '10:20', 'Ecología', '3° B', 'Aula 14'),
  ('Jorge Ramírez Solís', 2, '08:40', '09:30', 'Química I', '1° C', 'Lab. de Química'),
  ('Jorge Ramírez Solís', 3, '07:00', '07:50', 'Ecología', '3° A', 'Aula 12'),
  ('Jorge Ramírez Solís', 3, '07:50', '08:40', 'Química I', '1° A', 'Lab. de Química'),
  ('Jorge Ramírez Solís', 4, '07:50', '08:40', 'Ecología', '3° B', 'Aula 14'),
  ('Jorge Ramírez Solís', 4, '08:40', '09:30', 'Química I', '1° C', 'Lab. de Química'),
  ('Jorge Ramírez Solís', 5, '07:50', '08:40', 'Química I', '1° A', 'Lab. de Química'),
  ('Jorge Ramírez Solís', 5, '08:40', '09:30', 'Ecología', '3° A', 'Aula 12'),
  ('Laura Méndez Ríos', 1, '07:00', '07:50', 'Matemáticas III', '3° A', 'Aula 12'),
  ('Laura Méndez Ríos', 1, '07:50', '08:40', 'Matemáticas III', '3° B', 'Aula 14'),
  ('Laura Méndez Ríos', 1, '09:30', '10:20', 'Física I', '1° C', 'Lab. de Física'),
  ('Laura Méndez Ríos', 1, '10:50', '11:40', 'Matemáticas III', '3° C', 'Aula 9'),
  ('Laura Méndez Ríos', 1, '12:30', '13:20', 'Asesoría académica', '3° A y 3° B', 'Cubículo 3'),
  ('Laura Méndez Ríos', 2, '07:00', '08:40', 'Física I', '1° C', 'Lab. de Física'),
  ('Laura Méndez Ríos', 2, '09:30', '10:20', 'Matemáticas III', '3° A', 'Aula 12'),
  ('Laura Méndez Ríos', 2, '10:20', '11:10', 'Matemáticas III', '3° B', 'Aula 14'),
  ('Laura Méndez Ríos', 3, '07:00', '07:50', 'Matemáticas III', '3° C', 'Aula 9'),
  ('Laura Méndez Ríos', 3, '07:50', '08:40', 'Matemáticas III', '3° A', 'Aula 12'),
  ('Laura Méndez Ríos', 3, '09:30', '10:20', 'Física I', '1° A', 'Lab. de Física'),
  ('Laura Méndez Ríos', 3, '12:00', '13:30', 'Academia de Matemáticas', 'Docentes', 'Sala de maestros'),
  ('Laura Méndez Ríos', 4, '07:00', '07:50', 'Matemáticas III', '3° B', 'Aula 14'),
  ('Laura Méndez Ríos', 4, '07:50', '08:40', 'Física I', '1° A', 'Lab. de Física'),
  ('Laura Méndez Ríos', 4, '09:30', '10:20', 'Matemáticas III', '3° C', 'Aula 9'),
  ('Laura Méndez Ríos', 4, '10:50', '11:40', 'Física I', '1° C', 'Lab. de Física'),
  ('Laura Méndez Ríos', 5, '07:00', '07:50', 'Matemáticas III', '3° A', 'Aula 12'),
  ('Laura Méndez Ríos', 5, '07:50', '08:40', 'Matemáticas III', '3° B', 'Aula 14'),
  ('Laura Méndez Ríos', 5, '09:30', '10:20', 'Matemáticas III', '3° C', 'Aula 9'),
  ('Laura Méndez Ríos', 5, '10:20', '11:10', 'Física I', '1° A', 'Lab. de Física'),
  ('Laura Méndez Ríos', 5, '12:30', '13:20', 'Asesoría académica', '1° A y 1° C', 'Cubículo 3'),
  ('Patricia Gómez Lara', 1, '07:50', '08:40', 'Taller de Lectura y Redacción', '1° C', 'Aula 5'),
  ('Patricia Gómez Lara', 1, '09:30', '10:20', 'Literatura', '3° C', 'Aula 9'),
  ('Patricia Gómez Lara', 2, '07:00', '07:50', 'Taller de Lectura y Redacción', '1° A', 'Aula 3'),
  ('Patricia Gómez Lara', 2, '10:20', '11:10', 'Literatura', '3° A', 'Aula 12'),
  ('Patricia Gómez Lara', 3, '07:00', '07:50', 'Literatura', '3° B', 'Aula 14'),
  ('Patricia Gómez Lara', 3, '07:50', '08:40', 'Taller de Lectura y Redacción', '1° C', 'Aula 5'),
  ('Patricia Gómez Lara', 4, '07:00', '07:50', 'Taller de Lectura y Redacción', '1° A', 'Aula 3'),
  ('Patricia Gómez Lara', 4, '08:40', '09:30', 'Literatura', '3° A', 'Aula 12'),
  ('Patricia Gómez Lara', 4, '10:20', '11:10', 'Literatura', '3° C', 'Aula 9'),
  ('Patricia Gómez Lara', 5, '07:00', '07:50', 'Taller de Lectura y Redacción', '1° A', 'Aula 3'),
  ('Patricia Gómez Lara', 5, '07:50', '08:40', 'Taller de Lectura y Redacción', '1° C', 'Aula 5'),
  ('Patricia Gómez Lara', 5, '08:40', '09:30', 'Literatura', '3° B', 'Aula 14')
) as v(maestro, dia, inicio, fin, materia, grupo, salon)
join public.maestros m on m.nombre = v.maestro
where not exists (select 1 from public.clases c where c.maestro_id = m.id);
