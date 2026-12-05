-- Agendamento diário da sincronização (rodar no SQL Editor, trocando os dois valores).
-- Não versionar com os valores reais.
create extension if not exists pg_cron;
create extension if not exists pg_net;
select cron.schedule(
  'painel-pluggy-diario',
  '20 11 * * *',  -- 08:20 em Brasília, depois da atualização diária do Meu Pluggy
  $$ select net.http_post(
       url := 'https://<PROJECT_REF>.supabase.co/functions/v1/pluggy-sync',
       headers := jsonb_build_object('Authorization', 'Bearer <ANON_OU_PUBLISHABLE_KEY>', 'Content-Type', 'application/json'),
       body := '{"trigger":"cron"}'::jsonb) $$
);

-- Lembrete do Mandarim às 21:00 em Brasília (00:00 UTC). O token sai do próprio banco (private.push_cfg).
select cron.schedule(
  'painel-lembrete-mandarim',
  '0 0 * * *',
  $$ select net.http_post(
       url := 'https://<PROJECT_REF>.supabase.co/functions/v1/lembretes',
       headers := jsonb_build_object('x-painel-token', (select token from private.push_cfg where id = 1), 'Content-Type', 'application/json'),
       body := '{"tipo":"mandarim"}'::jsonb) $$
);
