// Web Push só com WebCrypto (roda igual no Deno do Supabase e no Node dos testes):
// conteúdo cifrado em aes128gcm (RFC 8291) e assinatura VAPID (RFC 8292) com a chave do servidor.
const enc = new TextEncoder();
export const b64u = (b: Uint8Array) => { let s = ''; for (const x of b) s += String.fromCharCode(x); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
export const deB64u = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), (c) => c.charCodeAt(0));
const cat = (...a: Uint8Array[]) => { const o = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of a) { o.set(x, i); i += x.length; } return o; };

async function hkdf(salt: Uint8Array, ikm: Uint8Array, info: Uint8Array, len: number) {
  const k = await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, k, len * 8));
}

// Cifra o conteúdo para a inscrição do aparelho (chaves p256dh e auth que o navegador deu).
export async function cifrar(p256dh: string, auth: string, conteudo: Uint8Array) {
  const uaPub = deB64u(p256dh), segredo = deB64u(auth);
  const eu = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']) as CryptoKeyPair;
  const euPub = new Uint8Array(await crypto.subtle.exportKey('raw', eu.publicKey));
  const ua = await crypto.subtle.importKey('raw', uaPub, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const comum = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: ua }, eu.privateKey, 256));
  const ikm = await hkdf(segredo, comum, cat(enc.encode('WebPush: info\0'), uaPub, euPub), 32);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(salt, ikm, enc.encode('Content-Encoding: aes128gcm\0'), 16);
  const nonce = await hkdf(salt, ikm, enc.encode('Content-Encoding: nonce\0'), 12);
  const k = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, k, cat(conteudo, new Uint8Array([2]))));
  const rs = new Uint8Array(4); new DataView(rs.buffer).setUint32(0, 4096);
  return cat(salt, rs, new Uint8Array([euPub.length]), euPub, ct);
}

// Cabeçalho Authorization VAPID para o serviço de push do endpoint (Apple, Google, Mozilla).
export async function vapid(endpoint: string, pub: string, priv: string, contato: string, agora = Date.now()) {
  const p = deB64u(pub);
  const jwk = { kty: 'EC', crv: 'P-256', x: b64u(p.slice(1, 33)), y: b64u(p.slice(33, 65)), d: priv, ext: true };
  const k = await crypto.subtle.importKey('jwk', jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const h = b64u(enc.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' })));
  const c = b64u(enc.encode(JSON.stringify({ aud: new URL(endpoint).origin, exp: Math.floor(agora / 1000) + 12 * 3600, sub: contato })));
  const sig = new Uint8Array(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, k, enc.encode(`${h}.${c}`)));
  return `vapid t=${h}.${c}.${b64u(sig)}, k=${pub}`;
}

export type Inscricao = { endpoint: string; p256dh: string; auth: string };
export type Chaves = { vapid_pub: string; vapid_priv: string; contato: string };

// Manda um aviso; devolve o código HTTP do serviço de push (201 = entregue ao serviço; 404/410 = inscrição morta).
export async function enviar(s: Inscricao, aviso: unknown, ch: Chaves, ttl = 6 * 3600, f: typeof fetch = fetch) {
  const corpo = await cifrar(s.p256dh, s.auth, enc.encode(JSON.stringify(aviso)));
  const r = await f(s.endpoint, {
    method: 'POST',
    headers: { Authorization: await vapid(s.endpoint, ch.vapid_pub, ch.vapid_priv, ch.contato), 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: String(ttl), Urgency: 'normal' },
    body: corpo,
  });
  return r.status;
}
