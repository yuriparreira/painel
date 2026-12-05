// Lembretes por push. Chamada pelo agendamento (pg_cron) com o cabeçalho x-painel-token (o token de
// private.push_cfg) e {"tipo": "mandarim"}; ou pelo app, com o login do dono, e {"tipo": "teste"}.
// Publicada sem verificação de JWT: confere o token ou o login aqui. As chaves VAPID ficam no banco.
// Ambiente: SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY (do próprio Supabase).
import { createClient } from 'npm:@supabase/supabase-js@2.45.4';
import { enviar } from './webpush.ts';
import { avisoMandarim, diaApp } from './logica.ts';

const env = (k: string) => Deno.env.get(k) ?? '';
const db = () => createClient(env('SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'), { auth: { persistSession: false } });
const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'authorization, apikey, content-type, x-painel-token', 'access-control-allow-methods': 'POST, OPTIONS' };
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json', ...cors } });

async function ehDono(sb: ReturnType<typeof db>, req: Request) {
  const jwt = (req.headers.get('authorization') || '').replace(/^Bearer /i, '');
  if (!jwt) return false;
  const { data } = await sb.auth.getUser(jwt);
  if (!data || !data.user) return false;
  return !!(await sb.from('fin_owner').select('user_id').eq('user_id', data.user.id).maybeSingle()).data;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
  if (req.method !== 'POST') return json({ ok: false, error: 'use POST' }, 405);
  const body = await req.json().catch(() => ({}));
  const sb = db();
  const { data, error } = await sb.rpc('push_dados');
  if (error) return json({ ok: false, error: `push_dados: ${error.message}` }, 500);
  const cfg = data && data.cfg;
  if (!cfg) return json({ ok: false, error: 'faltam as chaves em private.push_cfg' }, 500);
  const token = req.headers.get('x-painel-token') || '';
  const cron = !!token && token === cfg.token;
  const dono = !cron && (await ehDono(sb, req));
  if (!cron && !dono) return json({ ok: false, error: 'sem permissão' }, 403);

  let aviso = null, chave: string | null = null;
  if (body.tipo === 'teste' && dono) aviso = { title: 'Painel', body: 'Lembrete de teste: o push chegou neste aparelho.', tag: 'teste', url: './#/ajustes' };
  else if (body.tipo === 'mandarim' && cron) { const hoje = diaApp(Date.now()); aviso = avisoMandarim(data.doc, hoje); chave = `mandarim:${hoje}`; }
  else return json({ ok: false, error: 'tipo desconhecido' }, 400);
  if (!aviso) return json({ ok: true, enviados: 0, motivo: 'nada a avisar' });
  if (chave) {
    const { data: vez } = await sb.rpc('push_vez', { p_chave: chave, p_detalhe: aviso });
    if (vez !== true) return json({ ok: true, enviados: 0, motivo: 'já avisado hoje' });
  }
  const subs = Array.isArray(data.subs) ? data.subs : [];
  const status = await Promise.all(subs.map(async (s: { endpoint: string; p256dh: string; auth: string }) => {
    let st = 0; try { st = await enviar(s, aviso, cfg); } catch { st = 0; }
    await sb.rpc('push_resultado', { p_endpoint: s.endpoint, p_status: st });
    return st;
  }));
  return json({ ok: true, enviados: status.filter((x) => x >= 200 && x < 300).length, aparelhos: subs.length, status });
});
