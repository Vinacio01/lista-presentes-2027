-- Imita as permissoes que um projeto novo do Supabase ja traz (dez/2026).
-- So para o banco descartavel do teste.
create role anon;
create role authenticated;
create role service_role bypassrls;
grant usage on schema public to anon, authenticated, service_role;
alter default privileges in schema public
  grant truncate, references, trigger on tables to anon, authenticated, service_role;
create publication supabase_realtime;
