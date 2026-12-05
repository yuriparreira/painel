-- Lembretes por push (Web Push): o iPhone com o Painel na Tela de Início recebe avisos mesmo com o app fechado.
-- O app guarda aqui a inscrição de cada aparelho (só a conta dona); a função lembretes, chamada pelo agendamento,
-- lê as inscrições e o estado do app e manda o aviso. As chaves VAPID e o token do agendamento ficam em
-- private.push_cfg, preenchidos à parte (painel-v0130/2-push-chaves.sql, fora do repositório).

create table if not exists public.push_inscricao (
  endpoint text primary key check (endpoint ~ '^https://' and length(endpoint) <= 1000),
  p256dh text not null check (length(p256dh) between 40 and 200),
  auth text not null check (length(auth) between 8 and 100),
  aparelho text check (length(aparelho) <= 80),
  criado timestamptz not null default now(),
  visto timestamptz not null default now(),
  enviado timestamptz,
  falhas int not null default 0
);
alter table public.push_inscricao enable row level security;
create policy dono_le on public.push_inscricao for select to authenticated using (private.fin_is_owner());

create table if not exists private.push_cfg (
  id smallint primary key default 1 check (id = 1),
  vapid_pub text not null,
  vapid_priv text not null,
  contato text not null default 'https://yuriparreira.github.io/painel/',
  token text not null
);
alter table private.push_cfg enable row level security;

-- Um aviso por tipo e dia, mesmo que o agendamento rode duas vezes.
create table if not exists private.push_envio (
  chave text primary key,
  em timestamptz not null default now(),
  detalhe jsonb
);
alter table private.push_envio enable row level security;

-- App: guarda (ou renova) a inscrição deste aparelho. No máximo 10 aparelhos; o mais antigo sai.
create or replace function public.push_salvar(p_sub jsonb, p_aparelho text default null)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ep text := p_sub ->> 'endpoint';
  k1 text := p_sub #>> '{keys,p256dh}';
  k2 text := p_sub #>> '{keys,auth}';
begin
  if not private.fin_is_owner() then
    raise exception 'nao_e_dono' using hint = 'fin_reivindicar';
  end if;
  if ep is null or k1 is null or k2 is null then
    raise exception 'inscricao_invalida';
  end if;
  insert into public.push_inscricao (endpoint, p256dh, auth, aparelho, visto)
  values (ep, k1, k2, left(p_aparelho, 80), clock_timestamp())
  on conflict (endpoint) do update set p256dh = excluded.p256dh, auth = excluded.auth,
    aparelho = coalesce(excluded.aparelho, public.push_inscricao.aparelho), visto = excluded.visto, falhas = 0;
  delete from public.push_inscricao where endpoint in (
    select endpoint from public.push_inscricao order by visto desc offset 10);
  return jsonb_build_object('ok', true, 'aparelhos', (select count(*) from public.push_inscricao));
end
$$;

create or replace function public.push_apagar(p_endpoint text)
returns boolean
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  if not private.fin_is_owner() then
    raise exception 'nao_e_dono' using hint = 'fin_reivindicar';
  end if;
  delete from public.push_inscricao where endpoint = p_endpoint;
  return found;
end
$$;

-- App: a chave pública para inscrever o aparelho (vem do banco, para trocar as chaves sem publicar o app).
create or replace function public.push_chave()
returns text
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not private.fin_is_owner() then
    raise exception 'nao_e_dono' using hint = 'fin_reivindicar';
  end if;
  return (select c.vapid_pub from private.push_cfg c where c.id = 1);
end
$$;

-- Função lembretes (só com a chave de serviço): chaves, inscrições e o estado do app.
create or replace function public.push_dados()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'cfg', (select to_jsonb(c) from private.push_cfg c where c.id = 1),
    'subs', coalesce((select jsonb_agg(jsonb_build_object('endpoint', s.endpoint, 'p256dh', s.p256dh, 'auth', s.auth)) from public.push_inscricao s), '[]'::jsonb),
    'doc', (select e.doc from public.painel_estado e where e.id = 1));
$$;

-- Marca o aviso do dia; devolve false se ele já saiu.
create or replace function public.push_vez(p_chave text, p_detalhe jsonb default null)
returns boolean
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  n int;
begin
  insert into private.push_envio (chave, detalhe) values (p_chave, p_detalhe) on conflict do nothing;
  get diagnostics n = row_count;
  delete from private.push_envio where em < now() - interval '90 days';
  return n = 1;
end
$$;

-- Resultado de cada envio: 404/410 = o aparelho saiu (apaga); outras falhas contam, e 5 seguidas apagam.
create or replace function public.push_resultado(p_endpoint text, p_status int)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  if p_status between 200 and 299 then
    update public.push_inscricao set enviado = now(), falhas = 0 where endpoint = p_endpoint;
  elsif p_status in (404, 410) then
    delete from public.push_inscricao where endpoint = p_endpoint;
  else
    update public.push_inscricao set falhas = falhas + 1 where endpoint = p_endpoint;
    delete from public.push_inscricao where endpoint = p_endpoint and falhas >= 5;
  end if;
end
$$;

revoke all on function public.push_salvar(jsonb, text), public.push_apagar(text), public.push_chave() from public, anon;
grant execute on function public.push_salvar(jsonb, text), public.push_apagar(text), public.push_chave() to authenticated;
revoke all on function public.push_dados(), public.push_vez(text, jsonb), public.push_resultado(text, int) from public, anon, authenticated;
grant execute on function public.push_dados(), public.push_vez(text, jsonb), public.push_resultado(text, int) to service_role;
