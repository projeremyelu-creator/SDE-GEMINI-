// Chiffre la liste officielle des membres pour l'application (AES-GCM 256, clé dérivée du code d'accès par PBKDF2-SHA256).
// Usage : node outils/chiffrer-membres.mjs <liste.json> <code-d-acces>
// <liste.json> : export « S.D.E. DIGITAL » ou { "membres": [...] } au format de l'application.
// Produit membres.enc.json. Le fichier source (données en clair) ne doit JAMAIS être ajouté au dépôt.
import { readFileSync, writeFileSync } from "node:fs";
import { webcrypto as wc } from "node:crypto";

const [src, code] = process.argv.slice(2);
if (!src || !code) { console.error("Usage : node outils/chiffrer-membres.mjs <export.json> <code>"); process.exit(1); }
const entree = JSON.parse(readFileSync(src, "utf8"));
const docs = entree.docs || {};
const par = (col) => Object.entries(docs).filter(([k]) => k.split("/")[0] === col).map(([k, v]) => ({ _id: k.split("/").slice(1).join("/"), ...v }));
const garn = Object.fromEntries(par("garnisons").map((g) => [g._id, g]));
const IMPL = ["Tunisie", "Burkina Faso", "Italie", "Canada"];
const implDe = (m) => {
  const g = garn[m.garnisonId]; const pays = (g && g.pays) || m.implantation || "";
  if (/ivoire/i.test(pays) || (g && g.type === "Siège")) return "Côte d'Ivoire (siège)";
  if (/unis|usa/i.test(pays)) return "USA";
  return IMPL.find((i) => i.toLowerCase() === pays.toLowerCase()) || pays;
};
// Entrée : soit l'export « S.D.E. DIGITAL » ({docs}), soit une liste déjà au format de l'application ({membres}).
const membres = Array.isArray(entree.membres) ? entree.membres : par("membres").map((m) => ({
  id: "off-" + m._id, officiel: true,
  prenoms: m.prenoms || "", nom: m.nom || "", anniv: /^\d{2}-\d{2}$/.test(m.anniv || "") ? m.anniv : "",
  annee: m.annee ? String(m.annee) : "", lieuNaissance: m.lieuNaissance || "",
  telephone: m.telephone || "", email: m.email || "", statut: m.statut || "", fonction: m.fonction || "",
  implantation: implDe(m), pole: m.pole || "", matricule: m.matricule || "", adhesion: m.adhesion || "",
  eglise: m.eglise || "", quartier: m.quartier || "",
  notes: [m.notes, m.telephone2 && `Autre numéro : ${m.telephone2}`].filter(Boolean).join("\n"),
  actif: m.actif !== false
}));
const charge = { version: new Date().toISOString(), membres };

const enc = new TextEncoder();
const sel = wc.getRandomValues(new Uint8Array(16)), iv = wc.getRandomValues(new Uint8Array(12)), iter = 310000;
const base = await wc.subtle.importKey("raw", enc.encode(code.trim().toUpperCase()), "PBKDF2", false, ["deriveKey"]);
const cle = await wc.subtle.deriveKey({ name: "PBKDF2", salt: sel, iterations: iter, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt"]);
const chiffre = new Uint8Array(await wc.subtle.encrypt({ name: "AES-GCM", iv }, cle, enc.encode(JSON.stringify(charge))));
const b64 = (u) => Buffer.from(u).toString("base64");
writeFileSync("membres.enc.json", JSON.stringify({ format: "sde-membres-chiffres", v: 1, version: charge.version, iter, sel: b64(sel), iv: b64(iv), donnees: b64(chiffre) }));
console.log(`membres.enc.json : ${membres.length} membres chiffrés (version ${charge.version}).`);
