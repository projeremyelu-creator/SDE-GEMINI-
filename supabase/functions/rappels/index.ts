// Fonction « rappels » : notifications de SDE Gestion.
// action "lot"   : appelée par la planification de la base (jeton privé)
// action "cle"   : donne la clé publique à un compte connecté
// action "essai" : envoie une notification d'essai aux appareils du compte connecté
import { createClient } from "npm:@supabase/supabase-js@2";
import { clePublique, creerCle, envoyer } from "./webpush.ts";

const URL_SB = Deno.env.get("SUPABASE_URL")!;
const sb = createClient(URL_SB, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const CONTACT = "mailto:infosoldat@gmail.com";
const CORS = { "Access-Control-Allow-Origin": "https://gestion.mouvement-sde.org", "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info", "Access-Control-Allow-Methods": "POST, OPTIONS", Vary: "Origin" };
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...CORS, "Content-Type": "application/json" } });

async function rpc(nom: string, args?: Record<string, unknown>) { const { data, error } = await sb.rpc(nom, args); if (error) throw error; return data; }
async function lireCle(config: { cle: JsonWebKey | null }) { return config.cle ?? await rpc("push_poser_cle", { p_cle: await creerCle() }) as JsonWebKey; }
type Envoi = { id: string; endpoint: string; p256dh: string; auth: string; cle: string; titre: string; corps: string; vue: string };
async function diffuser(envois: Envoi[], cle: JsonWebKey) {
  const morts: string[] = []; let ok = 0;
  for (let i = 0; i < envois.length; i += 20) {
    await Promise.all(envois.slice(i, i + 20).map(async (e) => {
      const code = await envoyer(e, { titre: e.titre, corps: e.corps, vue: e.vue, tag: e.cle }, cle, CONTACT);
      if (code === 404 || code === 410) morts.push(e.id); else if (code >= 200 && code < 300) ok++; else console.error("Réponse", code);
    }));
  }
  if (morts.length) await rpc("push_retirer", { p_ids: morts });
  return { total: envois.length, ok, retires: morts.length };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
  if (req.method !== "POST") return json({ erreur: "Méthode refusée" }, 405);
  try {
    const { action } = await req.json().catch(() => ({}));
    const config = await rpc("push_config") as { cle: JsonWebKey | null; jeton: string };
    if (action === "lot") {
      if (req.headers.get("x-sde-jeton") !== config.jeton) return json({ erreur: "Accès refusé" }, 401);
      return json(await diffuser(await rpc("push_lot") as Envoi[], await lireCle(config)));
    }
    const { data } = await sb.auth.getUser((req.headers.get("Authorization") || "").replace(/^Bearer /, ""));
    if (!data?.user) return json({ erreur: "Connexion requise" }, 401);
    const { data: p } = await sb.from("profils").select("role").eq("id", data.user.id).single();
    if (!p || p.role === "attente") return json({ erreur: "Compte non validé" }, 403);
    if (action === "cle") return json({ cle: clePublique(await lireCle(config)) });
    if (action === "essai") {
      const { data: l } = await sb.from("push_abonnements").select("id,endpoint,p256dh,auth").eq("compte", data.user.id);
      return json(await diffuser((l || []).map((a) => ({ ...a, cle: "essai", titre: "SDE Gestion", corps: "Les notifications fonctionnent sur cet appareil.", vue: "accueil" })), await lireCle(config)));
    }
    return json({ erreur: "Action inconnue" }, 400);
  } catch (e) { console.error(e); return json({ erreur: "Erreur interne" }, 500); }
});
