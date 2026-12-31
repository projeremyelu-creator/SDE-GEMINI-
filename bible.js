/* SDE Gestion — la Bible, Louis Segond 1910 (domaine public).
   Texte : bible/<livre>.json, un fichier par livre, produit par scripts/construire-bible.py.
   Chapitre = suite d'éléments : {s: intertitre}, {g: grande division} ou [numéro, texte].
   Dans le texte : « ¶ » ouvre un paragraphe, « \n » sépare deux vers, { } entourent les paroles de Jésus. */
"use strict";
const BIBLE_LIVRES = [["gen","Genèse",[31,25,24,26,32,22,24,22,29,32,32,20,18,24,21,16,27,33,38,18,34,24,20,67,34,35,46,22,35,43,55,32,20,31,29,43,36,30,23,23,57,38,34,34,28,34,31,22,33,26]],["exo","Exode",[22,25,22,31,23,30,29,28,35,29,10,51,22,31,27,36,16,27,25,26,36,31,33,18,40,37,21,43,46,38,18,35,23,35,35,38,29,31,43,38]],["lev","Lévitique",[17,16,17,35,26,23,38,36,24,20,47,8,59,57,33,34,16,30,37,27,24,33,44,23,55,46,34]],["num","Nombres",[54,34,51,49,31,27,89,26,23,36,35,16,33,45,41,50,13,32,22,29,35,41,30,25,18,65,23,31,39,17,54,42,56,29,34,13]],["deu","Deutéronome",[46,37,29,49,33,25,26,20,29,22,32,32,18,29,23,22,20,22,21,20,23,30,25,22,19,19,26,68,29,20,30,52,29,12]],["jos","Josué",[18,24,17,24,15,27,26,35,27,43,23,24,33,15,63,10,18,28,51,9,45,34,16,33]],["jdg","Juges",[36,23,31,24,31,40,25,35,57,18,40,15,25,20,20,31,13,31,30,48,25]],["rut","Ruth",[22,23,18,22]],["1sa","1 Samuel",[28,36,21,22,12,21,17,22,27,27,15,25,23,52,35,23,58,30,24,43,15,23,28,23,44,25,12,25,11,31,13]],["2sa","2 Samuel",[27,32,39,12,25,23,29,18,13,19,27,31,39,33,37,23,29,33,43,26,22,51,39,25]],["1ki","1 Rois",[53,46,28,34,18,38,51,66,28,29,43,33,34,31,34,34,24,46,21,43,29,54]],["2ki","2 Rois",[18,25,27,44,27,33,20,29,37,36,21,21,25,29,38,20,41,37,37,21,26,20,37,20,30]],["1ch","1 Chroniques",[54,55,24,43,26,81,40,40,44,14,47,40,14,17,29,43,27,17,19,8,30,19,32,31,31,32,34,21,30]],["2ch","2 Chroniques",[17,18,17,22,14,42,22,18,31,19,23,16,23,14,19,14,19,34,11,37,20,12,21,27,28,23,9,27,36,27,21,33,25,33,27,23]],["ezr","Esdras",[11,70,13,24,17,22,28,36,15,44]],["neh","Néhémie",[11,20,32,23,19,19,73,18,38,39,36,47,31]],["est","Esther",[22,23,15,17,14,14,10,17,32,3]],["job","Job",[22,13,26,21,27,30,21,22,35,22,20,25,28,22,35,22,16,21,29,29,34,30,17,25,6,14,23,28,25,31,40,22,33,36,16,33,24,38,38,28,25,17]],["psa","Psaumes",[6,12,9,9,13,11,18,10,21,18,7,9,6,7,5,11,15,51,15,10,14,32,6,10,22,12,14,9,11,13,25,11,22,23,28,13,40,23,14,18,14,12,5,27,18,12,10,15,21,23,21,11,7,9,24,14,12,12,18,14,9,13,12,11,14,20,8,36,37,6,24,20,28,23,11,13,21,72,13,20,17,8,19,13,14,17,7,19,53,17,16,16,5,23,11,13,12,9,9,5,8,29,22,35,45,48,43,14,31,7,10,10,9,8,18,19,2,29,176,7,8,9,4,8,5,6,5,6,8,8,3,18,3,3,21,26,9,8,24,14,10,8,12,15,21,10,20,14,9,6]],["pro","Proverbes",[33,22,35,27,23,35,27,36,18,32,31,28,25,35,33,33,28,24,29,30,31,29,35,34,28,28,27,28,27,33,31]],["ecc","Ecclésiaste",[18,26,22,17,19,12,29,17,18,20,8,16]],["sng","Cantique des cantiques",[17,17,11,16,16,12,14,14]],["isa","Ésaïe",[31,22,26,6,30,13,25,23,20,34,16,6,22,32,9,14,14,7,25,6,17,25,18,23,12,21,13,29,24,33,9,20,24,17,10,22,38,22,8,31,29,25,28,28,25,13,15,22,26,11,23,15,12,17,13,12,21,14,21,22,11,12,19,11,25,24]],["jer","Jérémie",[19,37,25,31,31,30,34,22,26,25,23,17,27,22,21,21,27,23,15,18,14,30,40,10,38,24,22,17,32,24,40,44,26,22,19,32,21,28,18,16,18,22,13,30,5,28,7,47,39,46,64,34]],["lam","Lamentations",[22,22,66,22,22]],["ezk","Ézéchiel",[28,10,27,17,17,14,27,18,11,22,25,28,23,23,8,63,24,32,14,44,37,31,49,27,17,21,36,26,21,26,18,32,33,31,15,38,28,23,29,49,26,20,27,31,25,24,23,35]],["dan","Daniel",[21,49,30,37,31,28,28,27,27,21,45,13]],["hos","Osée",[9,25,5,19,15,11,16,14,17,15,11,15,16,9]],["jol","Joël",[20,32,21]],["amo","Amos",[15,16,15,13,27,14,17,14,15]],["oba","Abdias",[21]],["jon","Jonas",[16,11,10,11]],["mic","Michée",[16,13,12,14,14,16,20]],["nam","Nahum",[14,14,19]],["hab","Habacuc",[17,20,19]],["zep","Sophonie",[18,15,20]],["hag","Aggée",[15,23]],["zec","Zacharie",[21,13,10,14,11,15,14,23,17,12,17,14,9,21]],["mal","Malachie",[14,17,18,6]],["mat","Matthieu",[25,23,17,25,48,34,29,34,38,42,30,50,58,36,39,28,27,35,30,34,46,46,39,51,46,75,66,20]],["mrk","Marc",[45,28,35,41,43,56,37,38,51,53,33,44,37,72,47,20]],["luk","Luc",[80,52,38,44,39,49,50,56,62,42,54,59,35,35,32,31,37,43,48,47,38,71,56,53]],["jhn","Jean",[51,25,36,54,47,71,53,59,41,42,57,50,38,31,27,33,26,40,42,31,25]],["act","Actes",[26,47,26,37,42,15,60,40,43,48,30,25,52,28,41,40,34,28,40,38,40,30,35,27,27,32,44,31]],["rom","Romains",[32,29,31,25,21,23,25,39,33,21,36,21,14,23,33,27]],["1co","1 Corinthiens",[31,16,23,21,13,20,40,13,27,33,34,31,13,40,58,24]],["2co","2 Corinthiens",[24,17,18,18,21,18,16,24,15,18,33,21,13]],["gal","Galates",[24,21,29,31,26,18]],["eph","Éphésiens",[23,22,21,32,33,24]],["php","Philippiens",[30,30,21,23]],["col","Colossiens",[29,23,25,18]],["1th","1 Thessaloniciens",[10,20,13,18,28]],["2th","2 Thessaloniciens",[12,17,18]],["1ti","1 Timothée",[20,15,16,16,25,21]],["2ti","2 Timothée",[18,26,17,22]],["tit","Tite",[16,15,15]],["phm","Philémon",[25]],["heb","Hébreux",[14,18,19,16,14,20,28,13,28,39,40,29,25]],["jas","Jacques",[27,26,18,17,20]],["1pe","1 Pierre",[25,25,22,19,14]],["2pe","2 Pierre",[21,22,18]],["1jn","1 Jean",[10,29,24,21,21]],["2jn","2 Jean",[13]],["3jn","3 Jean",[15]],["jud","Jude",[25]],["rev","Apocalypse",[20,29,22,11,14,17,17,13,21,11,19,18,18,20,8,21,18,24,21,15,27,21]]];
const BIBLE_NT = BIBLE_LIVRES.findIndex(([c]) => c === "mat");
const BIBLE_CACHE = "sde-bible-1";
const BIBLE_ALIAS = { gn: "gen", ex: "exo", lv: "lev", nb: "num", dt: "deu", jg: "jdg", rt: "rut", "1s": "1sa", "2s": "2sa", "1r": "1ki", "2r": "2ki", ne: "neh", jb: "job", ps: "psa", psaume: "psa", pr: "pro", qo: "ecc", ct: "sng", ec: "ecc", es: "isa", jr: "jer", lm: "lam", ez: "ezk", dn: "dan", os: "hos", jl: "jol", am: "amo", ab: "oba", mi: "mic", na: "nam", ha: "hab", so: "zep", ag: "hag", za: "zec", ml: "mal", mt: "mat", mc: "mrk", lc: "luk", jn: "jhn", ac: "act", rm: "rom", ga: "gal", ep: "eph", ph: "php", tt: "tit", phm: "phm", he: "heb", jc: "jas", ja: "jas", "1p": "1pe", "2p": "2pe", "1jn": "1jn", "2jn": "2jn", "3jn": "3jn", ap: "rev" };
const COULEURS_BIBLE = [["or", "Or"], ["violet", "Violet"], ["vert", "Vert"], ["rose", "Rose"]];

const livreBible = (code) => BIBLE_LIVRES.find(([c]) => c === code);
const nomLivre = (code) => code === "psa" ? "Psaume" : livreBible(code)?.[1] || "";
const refTexte = (code, chap, v) => `${nomLivre(code)} ${chap}${v ? `.${v}` : ""}`;
const normBible = (t) => norm(t).replace(/œ/g, "oe").replace(/[^a-z0-9]+/g, " ").trim();

/* ---------- Ce que chacun garde sur son appareil : lecture en cours, réglages, versets ---------- */
let bibleDonnees = null, bibleProprietaire = null;
/* Hors connexion, la session peut manquer : le dernier compte de cet appareil sert alors de repère. La déconnexion l'efface. */
function bibleCompte() {
  try {
    if (session?.user?.id) { localStorage.setItem("sde-bible-compte", session.user.id); return session.user.id; }
    return localStorage.getItem("sde-bible-compte") || "appareil";
  } catch { return "appareil"; }
}
function bibleD() {
  const qui = bibleCompte();
  if (bibleDonnees && bibleProprietaire === qui) return bibleDonnees;
  let d = {}; try { d = JSON.parse(localStorage.getItem("sde-bible-" + qui) || "{}") || {}; } catch { /* données illisibles */ }
  const l = livreBible(d.livre), ok = l && d.chap >= 1 && d.chap <= l[2].length;
  bibleProprietaire = qui;
  return bibleDonnees = { livre: ok ? d.livre : "ezk", chap: ok ? d.chap : 37, v: ok ? d.v || 1 : 1, lu: ok && !!d.lu, taille: [0, 1, 2, 3, 4].includes(d.taille) ? d.taille : 1, nuit: !!d.nuit, rouge: d.rouge !== false, marques: d.marques && typeof d.marques === "object" ? d.marques : {}, favoris: Array.isArray(d.favoris) ? d.favoris : [] };
}
function sauverBible() { try { localStorage.setItem("sde-bible-" + bibleCompte(), JSON.stringify(bibleD())); return true; } catch { toast("Enregistrement impossible : la mémoire de l'appareil est pleine."); return false; } }

/* ---------- Texte : mémoire, puis copie de l'appareil, puis réseau ---------- */
const bibleTextes = new Map(), bibleErreurs = new Set();
const urlLivre = (code) => new URL(`bible/${code}.json`, document.baseURI).href;
async function reponseLivre(code) {
  const url = urlLivre(code); let copies = null;
  try { copies = "caches" in window ? await caches.open(BIBLE_CACHE) : null; } catch { /* navigation privée */ }
  const deja = copies && await copies.match(url); if (deja) return deja;
  const r = await fetch(url); if (!r.ok) throw new Error("Livre indisponible");
  if (copies) await copies.put(url, r.clone()).catch(() => {});
  return r;
}
async function chargerLivre(code) {
  if (bibleTextes.has(code)) return bibleTextes.get(code);
  const t = await (await reponseLivre(code)).json(); bibleTextes.set(code, t); bibleErreurs.delete(code); return t;
}
async function parLots(taches, fn, suivi) {
  let i = 0, faits = 0;
  await Promise.all(Array.from({ length: 6 }, async () => { while (i < taches.length) { await fn(taches[i++]); suivi?.(++faits); } }));
}
let bibleComplete = false, bibleEnCours = null;
/** Copie les 66 livres sur l'appareil (1,5 Mo environ) pour lire et chercher sans connexion. */
function copierBible() {
  return bibleEnCours ||= parLots(BIBLE_LIVRES.map(([c]) => c), reponseLivre).then(() => { bibleComplete = "caches" in window; }).finally(() => { bibleEnCours = null; $("#bible-copie")?.replaceChildren(etatCopie()); });
}
const etatCopie = () => bibleComplete ? "Toute la Bible est sur cet appareil : elle se lit sans connexion." : bibleEnCours ? "Copie de la Bible sur cet appareil…" : "Seuls les livres déjà ouverts se lisent sans connexion.";
function copieDiscrete() {
  const c = navigator.connection || {};
  if (bibleComplete || bibleEnCours || !navigator.onLine || c.saveData || /2g|3g/.test(c.effectiveType || "")) return;
  setTimeout(() => copierBible().catch(() => {}), 2500);
}

/* ---------- Références ---------- */
function trouverLivre(q) {
  const n = normBible(q).replace(/ /g, "").replace(/^i{1,3}(?=[a-z])/, (x) => /^i+(samuel|rois|chroniques|corinthiens|thessaloniciens|timothee|pierre|jean)/.test(normBible(q).replace(/ /g, "")) ? x.length : x);
  if (!n) return null;
  const nus = BIBLE_LIVRES.map(([c, nom]) => [c, normBible(nom).replace(/ /g, "")]);
  return (nus.find(([, x]) => x === n) || [])[0] || BIBLE_ALIAS[n] || (n.length > 1 && nus.find(([, x]) => x.startsWith(n)) || [])[0] || null;
}
/** « Ézéchiel 37 », « Jean 3:16-18 », « 1 Cor 13 »… → { livre, chap, v, fin } ou null. */
function lireRef(t) {
  const m = String(t || "").trim().match(/^((?:[1-3]|I{1,3})?\s*[\p{L}.' ’]+?)\s*(\d{1,3})?(?:\s*[.:,v]\s*(\d{1,3})(?:\s*[-–]\s*(\d{1,3}))?)?$/u); if (!m) return null;
  const livre = trouverLivre(m[1]); if (!livre) return null;
  const chaps = livreBible(livre)[2], chap = Number(m[2] || 1); if (chap < 1 || chap > chaps.length) return null;
  const v = Number(m[3] || 0); if (v > chaps[chap - 1]) return null;
  return { livre, chap, v, fin: Math.min(Number(m[4] || v), chaps[chap - 1]), avecChap: !!m[2] };
}
const NOMS_REF = [...BIBLE_LIVRES.map(([, n]) => n), "Psaume", "Ezéchiel", "Ezechiel", "Esaïe", "Cantique"].sort((a, b) => b.length - a.length).map((n) => n.replace(/ /g, "[ \\u00a0]"));
const RE_REFS = new RegExp(`(?<![\\p{L}\\d])(?:${NOMS_REF.join("|")})[ \\u00a0]\\d{1,3}[.:]\\d{1,3}(?:[-–]\\d{1,3})?(?!\\d)`, "gu");
/** Texte déjà échappé : chaque référence complète (« Exode 33.14 ») ouvre la Bible au bon verset. */
const avecRefs = (html) => String(html || "").replace(RE_REFS, (r) => { const x = lireRef(r.replace(/\u00a0/g, " ")); return x?.v ? `<button type="button" class="ref-bible" data-act="bible-ref" data-id="${x.livre}.${x.chap}.${x.v}-${x.fin}">${r}</button>` : r; });

/* ---------- Mise en forme ---------- */
const texteNu = (t) => t.replace(/[¶{}]/g, "").replace(/\s*\n\s*/g, " ");
const numV = (x) => parseInt(x[0], 10);
const versetsDe = (livre, chap) => (bibleTextes.get(livre)?.[chap - 1] || []).filter(Array.isArray);
function texteVerset(livre, chap, v) { return versetsDe(livre, chap).filter((x) => numV(x) === v).map((x) => texteNu(x[1])).join(" "); }
/** [5, 6, 9] → « 5-6, 9 » */
function plages(nums) {
  const r = []; [...nums].sort((a, b) => a - b).forEach((n) => { const d = r[r.length - 1]; if (d && d[1] === n - 1) d[1] = n; else r.push([n, n]); });
  return r.map(([a, b]) => a === b ? a : `${a}-${b}`).join(", ");
}
let bibleChoix = new Set(), bibleCible = null, bibleRepere = [], bibleSeule = false;
function htmlChapitre(livre, chap) {
  const d = bibleD(); let html = "", para = null, apresTitre = true;
  const fermer = () => { if (para) html += `<p class="${para.vers ? "vers" : ""}">${para.t.join(" ")}</p>`; para = null; };
  for (const x of bibleTextes.get(livre)[chap - 1]) {
    if (!Array.isArray(x)) { fermer(); html += x.g ? `<p class="bible-division">${esc(x.g)}</p>` : `<h3${x.s.length > 90 ? ' class="long"' : ""}>${esc(x.s)}</h3>`; apresTitre = true; continue; }
    const n = numV(x), suite = x[0].includes("+"), cle = `${livre}.${chap}.${n}`, vers = x[1].includes("\n");
    if (x[1].startsWith("¶") || apresTitre) fermer();
    para ||= { vers, t: [] }; if (vers) para.vers = true; apresTitre = false;
    const cls = ["bv", d.marques[cle] && `m-${d.marques[cle]}`, bibleChoix.has(n) && "choisi", bibleRepere.includes(n) && "repere-v"].filter(Boolean).join(" ");
    para.t.push(`<span class="${cls}" data-act="bible-v" data-v="${n}" role="button" tabindex="0" aria-pressed="${bibleChoix.has(n)}">${suite ? "" : `<sup>${n}</sup>`}${d.favoris.includes(cle) && !suite ? icone("etoile", "ico bv-fav") : ""}${esc(x[1].replace("¶", "")).replace(/\{/g, '<span class="pj">').replace(/\}/g, "</span>").replace(/\n/g, "<br>")}</span>`);
  }
  fermer(); return html;
}
const voisin = (livre, chap, sens) => {
  const i = BIBLE_LIVRES.findIndex(([c]) => c === livre), n = chap + sens;
  if (n >= 1 && n <= BIBLE_LIVRES[i][2].length) return [livre, n];
  const l = BIBLE_LIVRES[i + sens]; return l ? [l[0], sens > 0 ? 1 : l[2].length] : null;
};
function barreVersets() {
  const d = bibleD(), nums = [...bibleChoix]; if (!nums.length) return "";
  const cles = nums.map((n) => `${d.livre}.${d.chap}.${n}`), tous = (c) => cles.every((k) => d.marques[k] === c), fav = cles.every((k) => d.favoris.includes(k));
  return `<div class="bible-actions" role="region" aria-label="Versets choisis"><div class="bible-actions-tete"><b aria-live="polite">${esc(refTexte(d.livre, d.chap, plages(nums)))}</b><button type="button" class="bible-ico" data-act="bible-vider" aria-label="Annuler le choix">${icone("fermer")}</button></div>
    <div class="bible-couleurs" role="group" aria-label="Surligner">${COULEURS_BIBLE.map(([c, l]) => `<button type="button" class="pastille-${c}" data-act="bible-marque" data-v="${c}" aria-pressed="${tous(c)}" aria-label="Surligner : ${l}">${tous(c) ? icone("coche") : ""}</button>`).join("")}</div>
    <div class="bible-gestes"><button type="button" data-act="bible-favori" aria-pressed="${fav}">${icone("etoile")}<span>${fav ? "Retirer" : "Favori"}</span></button><button type="button" data-act="bible-copier">${icone("document")}<span>Copier</span></button><button type="button" data-act="bible-partager">${icone("partager")}<span>Partager</span></button></div></div>`;
}
function pageLire() {
  const d = bibleD(), t = bibleTextes.get(d.livre), av = voisin(d.livre, d.chap, -1), ap = voisin(d.livre, d.chap, 1);
  if (!t && !bibleErreurs.has(d.livre)) { const l = d.livre; chargerLivre(l).then(copieDiscrete, () => bibleErreurs.add(l)).finally(() => { if (vue === "bible" || bibleSeule) rendre(); }); }
  const fleche = (x, sens) => x ? `<button type="button" class="bible-ico" data-act="bible-chap" data-id="${x[0]}.${x[1]}" aria-label="${sens < 0 ? "Chapitre précédent" : "Chapitre suivant"} : ${esc(refTexte(...x))}">${icone(sens < 0 ? "retour" : "suite")}</button>` : '<span class="bible-ico" aria-hidden="true"></span>';
  return `<div class="bible-lecture t${d.taille}${d.nuit ? " nuit" : ""}${d.rouge ? "" : " sans-rouge"}">
    <div class="bible-barre">${fleche(av, -1)}<button type="button" class="bible-ou" data-act="bible-choisir" aria-haspopup="dialog">${esc(refTexte(d.livre, d.chap))}${icone("suite", "ico chevron-bas")}</button>${fleche(ap, 1)}<button type="button" class="bible-ico bible-aa" data-act="bible-reglages" aria-haspopup="dialog" aria-label="Taille du texte et affichage">Aa</button></div>
    ${t ? `<article class="bible-page" lang="fr"><h2 class="bible-chapitre"><span>${esc(nomLivre(d.livre))}</span><b>${d.chap}</b></h2>${htmlChapitre(d.livre, d.chap)}<p class="bible-source">Louis Segond 1910</p></article>
    <nav class="bible-suite" aria-label="Chapitres voisins">${[[av, "Précédent"], [ap, "Suivant"]].map(([x, l]) => x ? `<button type="button" data-act="bible-chap" data-id="${x[0]}.${x[1]}"><small>${l}</small><b>${esc(refTexte(...x))}</b></button>` : "<span></span>").join("")}</nav>`
      : bibleErreurs.has(d.livre) ? `<div class="bible-page"><p>${esc(nomLivre(d.livre))} n'est pas encore sur cet appareil. Connectez-vous à Internet, puis réessayez.</p><button type="button" class="btn" data-act="bible-reessayer">Réessayer</button></div>` : '<div class="bible-page"><p role="status">Ouverture du livre…</p></div>'}
    ${barreVersets()}</div>`;
}

/* ---------- Recherche ---------- */
let bibleIndex = null, bibleResultats = null, bibleAvance = "", rechercheNo = 0;
async function chercherBible(q) {
  const F = filtres.bible, no = ++rechercheNo; F.q = q.trim(); F.n = 30; F.ou = ""; bibleResultats = null; bibleAvance = "";
  const ref = lireRef(F.q); if (ref?.avecChap) return ouvrirRef(ref.livre, ref.chap, ref.v, ref.fin);
  if (normBible(F.q).length < 2) { bibleResultats = { court: true }; return rendre(); }
  bibleAvance = "Recherche en cours…"; rendre();
  try {
    if (!bibleIndex) {
      await parLots(BIBLE_LIVRES.map(([c]) => c), chargerLivre, (n) => { const e = $("#bible-avance"); if (e && n < 66) e.textContent = `Ouverture de la Bible : ${n} livres sur 66`; });
      bibleComplete = "caches" in window; bibleIndex = [];
      BIBLE_LIVRES.forEach(([c, , chaps], i) => chaps.forEach((nb, k) => { for (let v = 1; v <= nb; v++) { const t = texteVerset(c, k + 1, v); bibleIndex.push([c, k + 1, v, t, ` ${normBible(t)} `, i >= BIBLE_NT]); } }));
    }
    if (no !== rechercheNo) return;
    const phrase = /^["«“]/.test(F.q), n = normBible(F.q), mots = phrase ? [n] : n.split(" ");
    bibleResultats = { mots, phrase, livre: ref?.livre, l: bibleIndex.filter((x) => mots.every((m) => x[4].includes(phrase ? ` ${m} ` : ` ${m}`))) };
  } catch { bibleResultats = { echec: true }; }
  bibleAvance = ""; if (vue === "bible" || bibleSeule) rendre();
}
function surligner(t, { mots, phrase }) {
  const m = phrase ? mots[0].split(" ") : mots;
  return t.split(/([\p{L}\d]+)/u).map((x, i) => i % 2 && m.some((w) => phrase ? normBible(x) === w : normBible(x).startsWith(w)) ? `<mark>${esc(x)}</mark>` : esc(x)).join("");
}
function pageChercher() {
  const F = filtres.bible, R = bibleResultats, at = R?.l?.filter((x) => !x[5]).length, l = R?.l?.filter((x) => !F.ou || (F.ou === "nt") === x[5]) || [];
  const puce = (v, t, n) => `<button type="button" data-act="bible-ou" data-v="${v}" aria-pressed="${F.ou === v}">${t} <span class="nb">${n}</span></button>`;
  let corps = `<p class="aide">Écrivez une référence (Jean 3.16) ou des mots (souffle, ossements). Pour une expression exacte, mettez-la entre guillemets.</p>`;
  if (bibleAvance) corps = `<p role="status" id="bible-avance">${bibleAvance}</p>`;
  else if (R?.court) corps = `<p role="status">Écrivez au moins deux lettres.</p>`;
  else if (R?.echec) corps = `<p role="status">La recherche a besoin de toute la Bible. Connectez-vous à Internet, puis réessayez.</p>`;
  else if (R) corps = `${R.livre ? `<p><button type="button" class="btn btn-ghost" data-act="bible-chap" data-id="${R.livre}.1">Ouvrir ${esc(livreBible(R.livre)[1])}</button></p>` : ""}
    <p role="status" class="bible-total">${R.l.length ? `<b>${R.l.length.toLocaleString("fr-FR")}</b> ${R.l.length > 1 ? "versets trouvés" : "verset trouvé"} pour « ${esc(F.q.replace(/^["«“]\s*|\s*["»”]$/g, ""))} »` : `Aucun verset pour « ${esc(F.q)} ». Essayez un mot plus court, ou un seul mot.`}</p>
    ${at && at < R.l.length ? `<div class="puces" role="group" aria-label="Testament">${puce("", "Toute la Bible", R.l.length)}${puce("at", "Ancien Testament", at)}${puce("nt", "Nouveau Testament", R.l.length - at)}</div>` : ""}
    <ul class="bible-liste">${l.slice(0, F.n).map((x) => `<li><button type="button" data-act="bible-ref" data-id="${x[0]}.${x[1]}.${x[2]}"><b>${esc(refTexte(x[0], x[1], x[2]))}</b><span>${surligner(x[3], R)}</span></button></li>`).join("")}</ul>
    ${l.length > F.n ? `<button type="button" class="btn btn-ghost" data-act="bible-plus">Afficher la suite (${(l.length - F.n).toLocaleString("fr-FR")})</button>` : ""}`;
  return `<form id="form-bible" class="recherche" role="search"><input type="search" id="bible-q" name="q" value="${esc(F.q)}" placeholder="Jean 3.16, souffle, berger…" aria-label="Rechercher dans la Bible" enterkeyhint="search" autocomplete="off"><button class="btn" type="submit">Chercher</button></form>${corps}`;
}

/* ---------- Mes versets ---------- */
function pageMesVersets() {
  const d = bibleD(), F = filtres.bible, rang = (k) => { const [l, c, v] = k.split("."); return BIBLE_LIVRES.findIndex(([x]) => x === l) * 1e6 + c * 1e3 + Number(v); };
  const toutes = [...new Set([...d.favoris, ...Object.keys(d.marques)])].filter((k) => livreBible(k.split(".")[0])).sort((a, b) => rang(a) - rang(b));
  if (!toutes.length) return `<section class="carte">${etatVide("bible", "Touchez un verset pendant la lecture pour le surligner ou le mettre en favori. Vous le retrouverez ici.", `<button class="btn" data-act="onglet-page" data-p="bible" data-v="lire">Ouvrir la lecture</button>`)}</section>`;
  const l = toutes.filter((k) => F.mes === "fav" ? d.favoris.includes(k) : F.mes === "marques" ? d.marques[k] : true);
  const manque = [...new Set(l.map((k) => k.split(".")[0]))].filter((c) => !bibleTextes.has(c) && !bibleErreurs.has(c));
  if (manque.length) parLots(manque, (c) => chargerLivre(c).catch(() => bibleErreurs.add(c))).then(() => { if (vue === "bible" || bibleSeule) rendre(); });
  const puce = (v, t, n) => `<button type="button" data-act="bible-mes" data-v="${v}" aria-pressed="${F.mes === v}">${t} <span class="nb">${n}</span></button>`;
  return `<div class="puces" role="group" aria-label="Mes versets">${puce("", "Tout", toutes.length)}${puce("fav", "Favoris", d.favoris.length)}${puce("marques", "Surlignés", Object.keys(d.marques).length)}</div>
    <ul class="bible-liste">${l.map((k) => { const [c, ch, v] = k.split("."); return `<li class="${d.marques[k] ? `m-${d.marques[k]}` : ""}"><button type="button" data-act="bible-ref" data-id="${k}"><b>${d.favoris.includes(k) ? icone("etoile", "ico bv-fav") : ""}${esc(refTexte(c, ch, v))}</b><span>${bibleTextes.has(c) ? esc(texteVerset(c, Number(ch), Number(v))) : bibleErreurs.has(c) ? "Texte disponible au retour de la connexion." : "…"}</span></button></li>`; }).join("")}</ul>
    <p class="aide">Vos versets sont enregistrés sur cet appareil seulement. Personne d'autre ne les voit.</p>`;
}

/* ---------- Page, ouverture et reprise ---------- */
let bibleOngletVu = "";
function vueBible() {
  const o = choisirOnglet("bible", [["lire"], ["chercher"], ["mes"]]);
  return `<div class="bible"><div class="tete-page"><h1>Bible</h1></div>${ongletsPage("bible", o, [["lire", "Lire"], ["chercher", "Rechercher"], ["mes", "Mes versets"]], "Parties de la Bible")}${o === "chercher" ? pageChercher() : o === "mes" ? pageMesVersets() : pageLire()}</div>`;
}
function apresRenduBible() {
  const o = filtres.bible.onglet || "lire";
  if (o === "lire" && bibleOngletVu && bibleOngletVu !== "lire" && bibleCible == null) bibleCible = bibleD().v;
  bibleOngletVu = o; document.body.classList.toggle("bible-choix", o === "lire" && bibleChoix.size > 0);
  if (o !== "lire" || bibleCible == null || !$(".bible-chapitre")) return;
  const n = bibleCible; bibleCible = null;
  requestAnimationFrame(() => { const e = n > 1 && $(`.bv[data-v="${n}"]`); if (e) window.scrollTo(0, e.getBoundingClientRect().top + scrollY - 110); else window.scrollTo(0, 0); });
}
function reprendreBible() { if (bibleCible == null) bibleCible = bibleD().v; }
function ouvrirRef(livre, chap, v = 0, fin = v) {
  const d = bibleD(); Object.assign(d, { livre, chap, v: v || 1, lu: true }); sauverBible();
  bibleChoix = new Set(); bibleRepere = v ? Array.from({ length: Math.max(1, fin - v + 1) }, (_, i) => v + i) : []; bibleCible = v || 1; filtres.bible.onglet = "lire"; bibleErreurs.delete(livre);
  if ($("#fenetre").open) $("#fenetre").close();
  if (vue === "bible" || bibleSeule) rendre(); else aller("bible");
}
const grilleLivres = () => { const d = bibleD(), g = (titre, l) => `<h3>${titre}</h3><div class="bible-livres">${l.map(([c, n]) => `<button type="button" data-act="bible-livre" data-id="${c}"${c === d.livre ? ' aria-current="true"' : ""}>${esc(n)}</button>`).join("")}</div>`; return g("Ancien Testament", BIBLE_LIVRES.slice(0, BIBLE_NT)) + g("Nouveau Testament", BIBLE_LIVRES.slice(BIBLE_NT)); };
function reglagesBible() {
  const d = bibleD(), bascule = (cle, titre, sous) => `<button type="button" class="bible-bascule" data-act="bible-option" data-v="${cle}" aria-pressed="${d[cle]}"><span><b>${titre}</b><small>${sous}</small></span><i aria-hidden="true"></i></button>`;
  return `<p class="bible-taille"><button type="button" class="btn btn-ghost" data-act="bible-taille" data-v="-1" aria-label="Réduire le texte"${d.taille ? "" : " disabled"}>A−</button><span class="bible-lecture t${d.taille}"><span class="bible-exemple">L’Éternel est mon berger.</span></span><button type="button" class="btn btn-ghost" data-act="bible-taille" data-v="1" aria-label="Agrandir le texte"${d.taille < 4 ? "" : " disabled"}>A+</button></p>
    ${bascule("nuit", "Lecture de nuit", "Fond sombre, pour les veilles")}${bascule("rouge", "Paroles de Jésus en rouge", "Dans les Évangiles, les Actes et l'Apocalypse")}
    <p class="aide" id="bible-copie" role="status">${etatCopie()}</p>${bibleComplete ? "" : `<button type="button" class="btn btn-ghost" data-act="bible-garder">${icone("telecharger")} Garder toute la Bible (1,5 Mo)</button>`}`;
}
function majReglages(foyer) { rendre(); $("#fenetre-corps").innerHTML = reglagesBible(); $(`#fenetre-corps ${foyer}:not(:disabled)`)?.focus(); }
function texteChoix() {
  const d = bibleD(), nums = [...bibleChoix].sort((a, b) => a - b);
  return `📖 « ${nums.map((n, i) => (i && nums[i - 1] !== n - 1 ? "[…] " : "") + texteVerset(d.livre, d.chap, n)).join(" ")} »\n— ${refTexte(d.livre, d.chap, plages(nums))} (LSG 1910)`;
}
function majChoix() {
  document.querySelectorAll(".bv").forEach((e) => { const o = bibleChoix.has(Number(e.dataset.v)); e.classList.toggle("choisi", o); e.setAttribute("aria-pressed", String(o)); });
  $(".bible-actions")?.remove(); $(".bible-lecture")?.insertAdjacentHTML("beforeend", barreVersets()); document.body.classList.toggle("bible-choix", bibleChoix.size > 0);
}
/** Gestes de la Bible, ajoutés à la table des actions de l'application. */
const actionsBible = (el) => {
  const id = el.dataset.id || "", v = el.dataset.v, d = bibleD(), cles = () => [...bibleChoix].map((n) => `${d.livre}.${d.chap}.${n}`);
  const fini = (msg) => { if (!sauverBible()) return; bibleChoix = new Set(); rendre(); toast(msg); };
  return {
    "bible-choisir": () => { fenetreInfo("Choisir un livre", grilleLivres()); const b = $('#fenetre-corps [aria-current]'); b?.focus({ preventScroll: true }); b?.scrollIntoView({ block: "center" }); },
    "bible-livres": () => { $("#fenetre-titre").textContent = "Choisir un livre"; $("#fenetre-corps").innerHTML = grilleLivres(); $("#fenetre-corps button")?.focus(); },
    "bible-livre": () => {
      const [c, nom, chaps] = livreBible(id); if (chaps.length === 1) return ouvrirRef(c, 1);
      $("#fenetre-titre").textContent = nom; $("#fenetre-corps").innerHTML = `<p><button type="button" class="lien bible-retour" data-act="bible-livres">${icone("retour")} Tous les livres</button></p><div class="bible-chapitres">${chaps.map((_, i) => `<button type="button" data-act="bible-chap" data-id="${c}.${i + 1}" aria-label="Chapitre ${i + 1}"${c === d.livre && i + 1 === d.chap ? ' aria-current="true"' : ""}>${i + 1}</button>`).join("")}</div>`;
      $("#fenetre-corps").scrollTop = 0; $("#fenetre-corps .bible-chapitres [aria-current], #fenetre-corps .bible-chapitres button")?.focus({ preventScroll: true });
    },
    "bible-chap": () => { const [c, n] = id.split("."); ouvrirRef(c, Number(n)); },
    "bible-ref": () => { const [c, n, vv] = id.split("."), [a, b] = String(vv).split("-").map(Number); ouvrirRef(c, Number(n), a, b || a); },
    "bible-v": () => { if (String(getSelection?.() || "")) return; const n = Number(v); bibleChoix.has(n) ? bibleChoix.delete(n) : bibleChoix.add(n); majChoix(); },
    "bible-vider": () => { bibleChoix = new Set(); majChoix(); },
    "bible-marque": () => { const k = cles(), retirer = k.every((x) => d.marques[x] === v); k.forEach((x) => { if (retirer) delete d.marques[x]; else d.marques[x] = v; }); fini(retirer ? "Surlignage retiré." : "Verset surligné."); },
    "bible-favori": () => { const k = cles(), retirer = k.every((x) => d.favoris.includes(x)); d.favoris = retirer ? d.favoris.filter((x) => !k.includes(x)) : [...new Set([...d.favoris, ...k])]; fini(retirer ? "Retiré des favoris." : "Ajouté à vos versets."); },
    "bible-copier": () => copier(texteChoix()),
    "bible-partager": () => partager(refTexte(d.livre, d.chap), `${texteChoix()}\n\n${C().nom}`),
    "bible-reglages": () => fenetreInfo("Affichage", reglagesBible()),
    "bible-taille": () => { d.taille = Math.min(4, Math.max(0, d.taille + Number(v))); sauverBible(); majReglages(`[data-act="bible-taille"][data-v="${v}"]`); },
    "bible-option": () => { d[v] = !d[v]; sauverBible(); majReglages(`[data-v="${v}"]`); },
    "bible-garder": () => { el.disabled = true; copierBible().then(() => { el.remove(); toast("Toute la Bible est sur cet appareil."); }, () => { el.disabled = false; toast("Copie interrompue. Vérifiez la connexion, puis réessayez."); }); $("#bible-copie").textContent = etatCopie(); },
    "bible-reessayer": () => { bibleErreurs.clear(); rendre(); },
    "bible-ou": () => { filtres.bible.ou = v; filtres.bible.n = 30; rendre(); $(`[data-act="bible-ou"][data-v="${v}"]`)?.focus(); },
    "bible-mes": () => { filtres.bible.mes = v; rendre(); $(`[data-act="bible-mes"][data-v="${v}"]`)?.focus(); },
    "bible-plus": () => { const n = filtres.bible.n; filtres.bible.n += 30; rendre(); document.querySelectorAll(".bible-liste button")[n]?.focus({ preventScroll: true }); },
    "bible-hors": () => { bibleSeule = true; reprendreBible(); rendre(); },
    "bible-quitter": () => { bibleSeule = false; rendre(); }
  };
};
document.addEventListener("submit", (ev) => { if (ev.target.id !== "form-bible") return; ev.preventDefault(); document.activeElement?.blur(); chercherBible(ev.target.elements.q.value); });
document.addEventListener("keydown", (ev) => { if ((ev.key === "Enter" || ev.key === " ") && ev.target.matches?.(".bv")) { ev.preventDefault(); const v = ev.target.dataset.v; ev.target.click(); $(`.bv[data-v="${v}"]`)?.focus({ preventScroll: true }); } });
let bibleDefile = 0;
addEventListener("scroll", () => {
  if (vue !== "bible" && !bibleSeule) return; clearTimeout(bibleDefile);
  bibleDefile = setTimeout(() => {
    if (vue !== "bible" && !bibleSeule || !$(".bible-chapitre") || bibleCible != null) return;
    const e = [...document.querySelectorAll(".bv")].find((x) => x.getBoundingClientRect().bottom > 90), d = bibleD(), n = e ? Number(e.dataset.v) : 1;
    if (d.v !== n) { d.v = n; d.lu = true; sauverBible(); }
  }, 400);
}, { passive: true });
