-- FE-229: quita a anon y authenticated los permisos que Supabase da por defecto en el esquema public.
-- La aplicación no usa la API de datos de Supabase (solo Auth): el backend entra como postgres.
-- RLS sin políticas ya bloquea las filas; esto evita que una tabla o vista nueva quede expuesta
-- si alguna vez se crea sin RLS. 012, 014, 017, 018 y 023 hacían lo mismo tabla por tabla.
-- Todos los objetos de public son de postgres: el dueño conserva sus permisos y el backend no se ve afectado.
-- No cambia datos. Sin los roles de Supabase (PostgreSQL local) solo quita la ejecución a PUBLIC.
begin;

-- PostgreSQL da EXECUTE a PUBLIC (todos los roles) sobre cada función nueva.
revoke execute on all functions in schema public from public;
alter default privileges in schema public revoke execute on functions from public;

do $$
begin
  if exists (select 1 from pg_roles where rolname = 'anon')
     and exists (select 1 from pg_roles where rolname = 'authenticated') then
    revoke all on all tables in schema public from anon, authenticated;
    revoke all on all sequences in schema public from anon, authenticated;
    revoke execute on all functions in schema public from anon, authenticated;
    -- Objetos que se creen después con el mismo rol que aplica las migraciones (postgres en Supabase).
    alter default privileges in schema public revoke all on tables from anon, authenticated;
    alter default privileges in schema public revoke all on sequences from anon, authenticated;
    alter default privileges in schema public revoke execute on functions from anon, authenticated;
  end if;
end $$;

commit;
