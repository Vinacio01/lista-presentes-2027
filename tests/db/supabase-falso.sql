-- Imita o que o Supabase ja traz pronto. So para o banco descartavel do teste.
create role anon;
create role authenticated;
grant usage on schema public to anon, authenticated;
alter default privileges in schema public grant all on tables to anon, authenticated;
alter default privileges in schema public grant execute on functions to anon, authenticated;
create publication supabase_realtime;
