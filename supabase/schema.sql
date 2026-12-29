-- =====================================================================
--  Lista de presentes — schema, RLS e funcoes
--  Rode no Supabase: SQL Editor > New query > cole tudo > Run
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- itens: o que aparece na lista. NAO guarda quem reservou.
-- ---------------------------------------------------------------------
create table if not exists public.itens (
  id              uuid primary key default gen_random_uuid(),
  ordem           int  not null default 0,
  nome            text not null,
  descricao       text,
  preco           numeric(10,2),
  loja            text,
  url             text,
  foto            text,
  reservado_em    timestamptz,          -- nulo = livre
  reservado_token uuid                  -- segredo de quem reservou
);

-- ---------------------------------------------------------------------
-- reservas: quem pegou o que. Anonimo escreve, ninguem le pelo site.
-- ---------------------------------------------------------------------
create table if not exists public.reservas (
  id        uuid primary key default gen_random_uuid(),
  item_id   uuid not null references public.itens(id) on delete cascade,
  nome      text not null,
  criado_em timestamptz not null default now()
);

-- =====================================================================
--  Permissoes
-- =====================================================================
alter table public.itens    enable row level security;
alter table public.reservas enable row level security;

-- anon le os itens, MENOS a coluna do token
revoke all on public.itens from anon, authenticated;
grant select (id, ordem, nome, descricao, preco, loja, url, foto, reservado_em)
  on public.itens to anon;

create policy "qualquer um le os itens"
  on public.itens for select to anon using (true);

-- o seed usa a service_role, que em projeto novo nao vem com acesso as tabelas
grant select, insert, update on public.itens to service_role;

-- ninguem le reservas pelo site: so o dono, pelo painel do Supabase
revoke all on public.reservas from anon, authenticated;

-- nada de update/insert direto: so pelas funcoes abaixo
-- =====================================================================
--  Reservar: o UPDATE condicional que resolve a corrida
-- =====================================================================
create or replace function public.reservar(
  p_id uuid, p_nome text, p_token uuid
) returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare v_ok boolean := false;
begin
  if coalesce(trim(p_nome), '') = '' then
    raise exception 'nome obrigatorio';
  end if;

  update public.itens
     set reservado_em = now(),
         reservado_token = p_token
   where id = p_id
     and reservado_em is null;   -- <<< tudo depende desta linha

  get diagnostics v_ok = row_count;

  if v_ok then
    insert into public.reservas (item_id, nome) values (p_id, trim(p_nome));
    return true;
  end if;

  -- repetiu a propria reserva (clique duplo, internet caiu)? continua sendo dele.
  -- false = alguem chegou antes
  return exists (
    select 1 from public.itens where id = p_id and reservado_token = p_token
  );
end $$;

-- =====================================================================
--  Desreservar: so com o token de quem reservou
-- =====================================================================
create or replace function public.desreservar(
  p_id uuid, p_token uuid
) returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare v_ok boolean := false;
begin
  update public.itens
     set reservado_em = null, reservado_token = null
   where id = p_id
     and reservado_token = p_token;

  get diagnostics v_ok = row_count;

  if v_ok then
    delete from public.reservas where item_id = p_id;
  end if;

  return v_ok;
end $$;

revoke all on function public.reservar(uuid, text, uuid)   from public;
revoke all on function public.desreservar(uuid, uuid)      from public;
grant execute on function public.reservar(uuid, text, uuid)   to anon;
grant execute on function public.desreservar(uuid, uuid)      to anon;

-- =====================================================================
--  Realtime: a lista escurece sozinha na tela dos outros
-- =====================================================================
alter publication supabase_realtime add table public.itens;
