// Web Push : chiffrement aes128gcm (RFC 8291) et signature VAPID (RFC 8292), sans dépendance.
const enc = new TextEncoder();
export const b64u = (b: Uint8Array) => btoa(String.fromCharCode(...b)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
export const deB64u = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
const joindre = (...l: Uint8Array[]) => { const r = new Uint8Array(l.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of l) { r.set(x, i); i += x.length; } return r; };
async function hkdf(sel: Uint8Array, ikm: Uint8Array, info: Uint8Array, n: number) {
  const k = await crypto.subtle.importKey("raw", ikm as BufferSource, "HKDF", false, ["deriveBits"]);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt: sel as BufferSource, info: info as BufferSource }, k, n * 8));
}

export async function creerCle(): Promise<JsonWebKey> {
  const p = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]) as CryptoKeyPair;
  const { kty, crv, x, y, d } = await crypto.subtle.exportKey("jwk", p.privateKey);
  return { kty, crv, x, y, d };
}
export const clePublique = (j: JsonWebKey) => b64u(joindre(new Uint8Array([4]), deB64u(j.x!), deB64u(j.y!)));

export async function chiffrer(texte: string, p256dh: string, auth: string) {
  const pubClient = deB64u(p256dh);
  const cle = await crypto.subtle.importKey("raw", pubClient as BufferSource, { name: "ECDH", namedCurve: "P-256" }, false, []);
  const eph = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]) as CryptoKeyPair;
  const pubEph = new Uint8Array(await crypto.subtle.exportKey("raw", eph.publicKey));
  const partage = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: cle }, eph.privateKey, 256));
  const ikm = await hkdf(deB64u(auth), partage, joindre(enc.encode("WebPush: info\0"), pubClient, pubEph), 32);
  const sel = crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(sel, ikm, enc.encode("Content-Encoding: aes128gcm\0"), 16);
  const nonce = await hkdf(sel, ikm, enc.encode("Content-Encoding: nonce\0"), 12);
  const aes = await crypto.subtle.importKey("raw", cek as BufferSource, "AES-GCM", false, ["encrypt"]);
  const c = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonce as BufferSource }, aes, joindre(enc.encode(texte), new Uint8Array([2])) as BufferSource));
  return joindre(sel, new Uint8Array([0, 0, 16, 0, pubEph.length]), pubEph, c);
}

export async function vapid(endpoint: string, cle: JsonWebKey, contact: string) {
  const k = await crypto.subtle.importKey("jwk", cle, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const partie = (o: unknown) => b64u(enc.encode(JSON.stringify(o)));
  const corps = `${partie({ typ: "JWT", alg: "ES256" })}.${partie({ aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: contact })}`;
  const sig = new Uint8Array(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, k, enc.encode(corps)));
  return `vapid t=${corps}.${b64u(sig)}, k=${clePublique(cle)}`;
}

/** Renvoie le code HTTP du service de notification, ou 0 si l'envoi a échoué. */
export async function envoyer(s: { endpoint: string; p256dh: string; auth: string }, contenu: unknown, cle: JsonWebKey, contact: string) {
  try {
    const r = await fetch(s.endpoint, {
      method: "POST", redirect: "manual", signal: AbortSignal.timeout(10_000),
      headers: { Authorization: await vapid(s.endpoint, cle, contact), "Content-Encoding": "aes128gcm", "Content-Type": "application/octet-stream", TTL: "3600", Urgency: "high" },
      body: await chiffrer(JSON.stringify(contenu), s.p256dh, s.auth) as BodyInit
    });
    await r.body?.cancel();
    return r.status;
  } catch (e) { console.error("Envoi impossible", (e as Error).name); return 0; }
}
