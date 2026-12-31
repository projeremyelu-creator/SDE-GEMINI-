/* SDE Gestion — application du Mouvement Prophético-Apostolique Soldats de l'Éternel.
   Données partagées en ligne (Supabase) : comptes, rôles, avec accès aux données après connexion. */
"use strict";

const SB_URL = "https://genloyvicykfjcvephxw.supabase.co";
const SB_CLE = "sb_publishable_G1LbzMBptY-dl635ISijgA_O-DFK-9B";
const sb = window.supabase.createClient(SB_URL, SB_CLE, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });

const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
const MOIS_COURT = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
const JOURS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
const STATUTS = ["Leader", "Co-leader", "Responsable", "Membre", "Aspirant·e", "Nouvelle recrue", "Membre d'honneur"];
const TYPES_EVT = ["Culte", "Prière et intercession", "Formation", "Conférence", "Évangélisation", "Réunion", "Social", "Autre"];
const TYPES_RES = ["Enseignement", "Livre", "Document", "Audio", "Vidéo", "Image", "Lien", "Chant"];
const ROLES = { admin: "Administrateur", responsable: "Responsable", tresorier: "SG / TG (finances)", membre: "Membre", aspirant: "Aspirant", attente: "En attente" };

/* Versets du jour — Louis Segond 1910 */
const VERSETS = [
  ["Ézéchiel 37.5", "Ainsi parle le Seigneur, l'Éternel, à ces os : Voici, je vais faire entrer en vous un esprit, et vous vivrez."],
  ["Ézéchiel 37.10", "Je prophétisai, selon l'ordre qu'il m'avait donné. Et l'esprit entra en eux, et ils reprirent vie, et ils se tinrent sur leurs pieds : c'était une armée nombreuse, très nombreuse."],
  ["Jean 3.16", "Car Dieu a tant aimé le monde qu'il a donné son Fils unique, afin que quiconque croit en lui ne périsse point, mais qu'il ait la vie éternelle."],
  ["Psaume 23.1", "L'Éternel est mon berger : je ne manquerai de rien."],
  ["Philippiens 4.13", "Je puis tout par celui qui me fortifie."],
  ["Josué 1.9", "Ne t'ai-je pas donné cet ordre : Fortifie-toi et prends courage ? Ne t'effraie point et ne t'épouvante point, car l'Éternel, ton Dieu, est avec toi dans tout ce que tu entreprendras."],
  ["Ésaïe 40.31", "Mais ceux qui se confient en l'Éternel renouvellent leur force. Ils prennent le vol comme les aigles ; ils courent, et ne se lassent point, ils marchent, et ne se fatiguent point."],
  ["Romains 8.28", "Nous savons, du reste, que toutes choses concourent au bien de ceux qui aiment Dieu, de ceux qui sont appelés selon son dessein."],
  ["Proverbes 3.5-6", "Confie-toi en l'Éternel de tout ton cœur, et ne t'appuie pas sur ta sagesse ; reconnais-le dans toutes tes voies, et il aplanira tes sentiers."],
  ["Matthieu 6.33", "Cherchez premièrement le royaume et la justice de Dieu ; et toutes ces choses vous seront données par-dessus."],
  ["Psaume 46.2", "Dieu est pour nous un refuge et un appui, un secours qui ne manque jamais dans la détresse."],
  ["Jérémie 29.11", "Car je connais les projets que j'ai formés sur vous, dit l'Éternel, projets de paix et non de malheur, afin de vous donner un avenir et de l'espérance."],
  ["2 Timothée 1.7", "Car ce n'est pas un esprit de timidité que Dieu nous a donné, mais un esprit de force, d'amour et de sagesse."],
  ["Éphésiens 6.10", "Au reste, fortifiez-vous dans le Seigneur, et par sa force toute-puissante."],
  ["Éphésiens 6.11", "Revêtez-vous de toutes les armes de Dieu, afin de pouvoir tenir ferme contre les ruses du diable."],
  ["2 Timothée 2.3", "Souffre avec moi, comme un bon soldat de Jésus-Christ."],
  ["Actes 1.8", "Mais vous recevrez une puissance, le Saint-Esprit survenant sur vous, et vous serez mes témoins à Jérusalem, dans toute la Judée, dans la Samarie, et jusqu'aux extrémités de la terre."],
  ["Psaume 91.1", "Celui qui demeure sous l'abri du Très-Haut repose à l'ombre du Tout-Puissant."],
  ["Ésaïe 41.10", "Ne crains rien, car je suis avec toi ; ne promène pas des regards inquiets, car je suis ton Dieu ; je te fortifie, je viens à ton secours, je te soutiens de ma droite triomphante."],
  ["Lamentations 3.22-23", "Les bontés de l'Éternel ne sont pas épuisées, ses compassions ne sont pas à leur terme ; elles se renouvellent chaque matin. Oh ! que ta fidélité est grande !"],
  ["Romains 12.2", "Ne vous conformez pas au siècle présent, mais soyez transformés par le renouvellement de l'intelligence, afin que vous discerniez quelle est la volonté de Dieu, ce qui est bon, agréable et parfait."],
  ["Galates 6.9", "Ne nous lassons pas de faire le bien ; car nous moissonnerons au temps convenable, si nous ne nous relâchons pas."],
  ["Hébreux 11.1", "Or la foi est une ferme assurance des choses qu'on espère, une démonstration de celles qu'on ne voit pas."],
  ["Psaume 119.105", "Ta parole est une lampe à mes pieds, et une lumière sur mon sentier."],
  ["1 Jean 4.4", "Vous, petits enfants, vous êtes de Dieu, et vous les avez vaincus, parce que celui qui est en vous est plus grand que celui qui est dans le monde."],
  ["Joël 2.28", "Après cela, je répandrai mon esprit sur toute chair ; vos fils et vos filles prophétiseront, vos vieillards auront des songes, et vos jeunes gens des visions."],
  ["Psaume 133.1", "Voici, oh ! qu'il est agréable, qu'il est doux pour des frères de demeurer ensemble !"],
  ["Philippiens 4.6", "Ne vous inquiétez de rien ; mais en toute chose faites connaître vos besoins à Dieu par des prières et des supplications, avec des actions de grâces."],
  ["Matthieu 18.20", "Car là où deux ou trois sont assemblés en mon nom, je suis au milieu d'eux."],
  ["Zacharie 4.6", "Ce n'est ni par la puissance ni par la force, mais c'est par mon esprit, dit l'Éternel des armées."]
];
const VERSET_ANNIV = ["Nombres 6.24-26", "Que l'Éternel te bénisse, et qu'il te garde ! Que l'Éternel fasse luire sa face sur toi, et qu'il t'accorde sa grâce ! Que l'Éternel tourne sa face vers toi, et qu'il te donne la paix !"];

const REGLAGES_DEFAUT = {
  mouvement: { nom: "Mouvement Prophético-Apostolique Soldats de l'Éternel", nomCourt: "SDE", fondation: "2014-12-31", fondationTexte: "Reçu en vision en décembre 2014", indicatif: "225", devise: "" },
  messages: {
    anniv: "Joyeux anniversaire, {prenom} ! 🎂\nToute la famille {mouvement} rend grâce à Dieu pour ta vie.",
    fondation: "🔥 Aujourd'hui, le {mouvement} célèbre {annees} ans d'existence !",
    cotisation: "Bonjour {prenom}, petit rappel fraternel : ta cotisation au {mouvement} pour {mois} est attendue. Merci pour ta fidélité !"
  },
  finances: { devise: "XOF", cotisationMensuelle: 1000, moyens: ["Espèces", "Orange Money", "MTN MoMo", "Wave", "Moov Money", "Virement"],
    entrees: ["Cotisation", "Cotisation exceptionnelle", "Don spécial", "Offrande", "Dîme", "Don", "Vente", "Autre entrée"], sorties: ["Loyer et charges", "Transport", "Logistique", "Social et humanitaire", "Communication", "Événement", "Autre dépense"] }
};

const TABLES = ["membres", "evenements", "presences", "ressources", "annonces", "prieres", "priants", "programmes", "inscriptions", "structures", "operations", "reglages", "profils", "comptages", "bilans", "demandes_assistance", "parcours", "objectifs_personnels", "carnet_personnel"];
const vide = () => ({ membres: [], evenements: [], presences: [], ressources: [], annonces: [], prieres: [], priants: [], programmes: [], inscriptions: [], structures: [], operations: [], profils: [], comptages: [], bilans: [], demandes_assistance: [], parcours: [], objectifs_personnels: [], carnet_personnel: [], reglages: JSON.parse(JSON.stringify(REGLAGES_DEFAUT)) });

/* ---------- État ---------- */
const SANS_DROIT = { finances: false, super_admin: false };
let droits = SANS_DROIT;
let session = null, profil = null, D = vide(), horsLigne = false, derniereSynchro = 0;
let mfaAttente=null;
let photoProfilUrl = "";
const photos = new Map(); // chemin -> URL signée et son expiration
const PREFS_CLE = "sde-prefs";
function lirePrefs() { try { return JSON.parse(localStorage.getItem(PREFS_CLE) || "{}") || {}; } catch { return {}; } }
const anciennesPrefs = lirePrefs();
const prefs = { rappelJours: anciennesPrefs.rappelJours || 7, notifDernier: anciennesPrefs.notifDernier || "", voeux: {}, film: anciennesPrefs.film !== false, apercu: anciennesPrefs.apercu || null };
const sauverPrefs = () => localStorage.setItem(PREFS_CLE, JSON.stringify({ rappelJours: prefs.rappelJours, notifDernier: prefs.notifDernier, film: prefs.film, apercu: prefs.apercu }));
try { sauverPrefs(); } catch (_) {}
const C = () => D.reglages.mouvement;

const role = () => (profil && profil.role) || "attente";
const peut = (quoi) => quoi === "finances" ? droits.finances === true : quoi === "superAdmin" ? droits.super_admin === true : ({
  membres: ["admin", "responsable"], agenda: ["admin", "responsable"], contenu: ["admin", "responsable"],
  admin: ["admin"], voirComptes: ["admin", "responsable"]
}[quoi] || []).includes(role());

/* ---------- Outils ---------- */
const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const pad = (n) => String(n).padStart(2, "0");
const isoJour = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const isoMois = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
const aujourdhui = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
const parseISO = (s) => { const [y, m, j] = String(s).split("-").map(Number); return new Date(y, (m || 1) - 1, j || 1); };
const bissextile = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
const dateFr = (s) => { if (!s) return ""; const d = parseISO(s); return `${JOURS[d.getDay()]} ${d.getDate()} ${MOIS[d.getMonth()]} ${d.getFullYear()}`; };
const dateCourte = (s) => { if (!s) return ""; const d = parseISO(String(s).slice(0, 10)); return `${d.getDate()} ${MOIS_COURT[d.getMonth()]} ${d.getFullYear()}`; };
const moisFr = (ym) => { if (!ym) return ""; const [y, m] = ym.split("-").map(Number); return `${MOIS[m - 1]} ${y}`; };
const jourMois = (mmjj) => { if (!mmjj) return ""; const [m, j] = mmjj.split("-").map(Number); return `${j} ${MOIS[m - 1]}`; };
const nomComplet = (m) => (m ? [m.prenoms, m.nom].filter(Boolean).join(" ") : "");
const prenom = (m) => (m.prenoms || "").split(" ")[0] || m.nom || "";
const initiales = (m) => (((m.prenoms || "?")[0] || "") + ((m.nom || "")[0] || "")).toUpperCase();
const pluriel = (n, s, p) => `${n} ${n > 1 ? (p || s + "s") : s}`;
const dansTexte = (n) => n === 0 ? "aujourd'hui" : n === 1 ? "demain" : `dans ${n} jours`;
const DEVISES = [["XOF", "FCFA"], ["EUR", "EUR"], ["USD", "USD"], ["CAD", "CAD"]];
const deviseDefaut = () => {
  const devise = D.reglages.finances.devise;
  return DEVISES.some(([code]) => code === devise) ? devise : "XOF";
};
const libelleDevise = (code) => DEVISES.find(([cle]) => cle === code)?.[1] || "Devise à confirmer";
const deviseOperation = (o) => Object.hasOwn(o, "devise") ? o.devise : "XOF";
const argent = (n, devise = "XOF") => `${Number(n || 0).toLocaleString("fr-FR")} ${libelleDevise(devise)}`;
const sommeOps = (operations, sens) => operations.filter(o => o.sens === sens).reduce((s, o) => s + Number(o.montant || 0), 0);
const cotisations = () => D.operations.filter(o => o.categorie === "Cotisation" && o.sens === "entree" && deviseOperation(o) === "XOF");
const cotisationPayee = (id, mois) => sommeOps(cotisations().filter(o => o.membre_id === id && (o.mois || o.date.slice(0, 7)) === mois), "entree");
const norm = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/&/g, "et");
function cotisationAttendue(m, ym) {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(ym || "")) return null;
  if (ym < "2027-01" || m?.actif === false || norm(m?.statut).includes("aspirant")) return 0;
  const validation = m?.date_validation_recrue;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(validation || "")) return null;
  const d = new Date(validation + "T00:00:00Z");
  if (!Number.isFinite(d.getTime()) || d.toISOString().slice(0,10) !== validation) return null;
  // Une validation en cours de mois ouvre la première échéance au mois complet suivant.
  if (d.getUTCDate() !== 1) { d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth()+1); }
  return ym < d.toISOString().slice(0,7) ? 0 : Math.max(0, Number(D.reglages.finances.cotisationMensuelle) || 0);
}
const membre = (id) => D.membres.find((m) => m.id === id);
const actifs = () => D.membres.filter((m) => m.actif !== false);
const triNom = (a, b) => (a.nom || "").localeCompare(b.nom || "") || (a.prenoms || "").localeCompare(b.prenoms || "");

function prochaine(mmjj, ref = aujourdhui()) {
  if (!/^\d{2}-\d{2}$/.test(mmjj || "")) return null;
  const [m, j] = mmjj.split("-").map(Number);
  const pour = (y) => new Date(y, m - 1, m === 2 && j === 29 && !bissextile(y) ? 28 : j);
  let d = pour(ref.getFullYear());
  if (d < ref) d = pour(ref.getFullYear() + 1);
  return { date: d, dans: Math.round((d - ref) / 86400000) };
}
function anniversairesAVenir(jours) {
  return actifs().filter((m) => m.anniv).map((m) => ({ m, p: prochaine(m.anniv) }))
    .filter((x) => x.p && x.p.dans <= jours).sort((a, b) => a.p.dans - b.p.dans || nomComplet(a.m).localeCompare(nomComplet(b.m)));
}
const fondTxt = () => C().fondationTexte || `Fondé le ${dateFr(C().fondation)}`;
function fondationInfo() {
  const f = C().fondation; if (!f) return null;
  const fd = parseISO(f); const p = prochaine(f.slice(5)); if (!p) return null;
  return { fd, p, annees: p.date.getFullYear() - fd.getFullYear() };
}
const remplir = (modele, v) => String(modele || "").replace(/\{(\w+)\}/g, (t, k) => (v[k] !== undefined ? v[k] : t));
const messageAnniv = (m) => remplir(D.reglages.messages.anniv, { prenom: prenom(m), nom: m.nom || "", mouvement: C().nomCourt });
const messageFondation = () => { const f = fondationInfo(); return remplir(D.reglages.messages.fondation, { mouvement: C().nom, annees: f ? f.annees : "?" }); };
const messageCotisation = (m, ym) => remplir(D.reglages.messages.cotisation, { prenom: prenom(m), nom: m.nom || "", mouvement: C().nomCourt, mois: moisFr(ym) });
const versetDuJour = () => { const d = aujourdhui(); const n = Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 86400000); return VERSETS[(n + d.getFullYear()) % VERSETS.length]; };

function numeroWa(tel) {
  if (!tel) return "";
  const brut = String(tel).trim(); let n = brut.replace(/[^\d]/g, "");
  if (brut.startsWith("+")) return n;
  if (brut.startsWith("00")) return n.slice(2);
  const ind = C().indicatif || "";
  if (ind && !n.startsWith(ind)) n = ind + n;
  return n;
}
const lienWa = (tel, texte) => `https://wa.me/${numeroWa(tel)}?text=${encodeURIComponent(texte)}`;
const lienWaLibre = (texte) => `https://wa.me/?text=${encodeURIComponent(texte)}`;
async function partager(titre, texte) {
  if (navigator.share) { try { await navigator.share({ title: titre, text: texte }); return; } catch (e) { if (e.name === "AbortError") return; } }
  copier(texte);
}
async function copier(texte) {
  try { await navigator.clipboard.writeText(texte); toast("Texte copié. Collez-le où vous voulez."); }
  catch (e) { window.prompt("Copiez ce texte :", texte); }
}
let minuterieToast;
function toast(t) {
  const el = $("#toast"); el.textContent = t; el.classList.add("visible");
  clearTimeout(minuterieToast); minuterieToast = setTimeout(() => el.classList.remove("visible"), 3600);
}
function telecharger(nom, contenu, type) {
  const url = contenu instanceof Blob ? URL.createObjectURL(contenu) : URL.createObjectURL(new Blob([contenu], { type }));
  const a = document.createElement("a"); a.href = url; a.download = nom; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 800);
}
function erreur(e, quoi) {
  console.error(e);
  const msg = String((e && (e.message || e.error_description)) || e || "");
  if (/fetch|network|Failed/i.test(msg)) toast(`${quoi} impossible : pas de connexion Internet.`);
  else if (/row-level|permission|réservé|autorisée|42501/i.test(msg)) toast(`${quoi} : vous n'avez pas l'autorisation.`);
  else toast(`${quoi} impossible : ${msg.slice(0, 120)}`);
}

/* ---------- Données ---------- */
// Les données des membres ne sont pas conservées sur l’appareil.
try {
  for (const cle of Object.keys(localStorage)) {
    if (cle.startsWith("sde-cache-") || cle.startsWith("sde-profil-")) localStorage.removeItem(cle);
  }
} catch (_) {}

const REQUETES = {
  // Un aspirant ne reçoit que sa propre fiche.
  membres: () => peut("membres") || role() === "aspirant" ? sb.from("membres").select("*").order("nom") : sb.rpc("lire_repertoire_sde"),
  evenements: () => sb.from("evenements").select("*").order("date"),
  presences: () => sb.from("presences").select("*"),
  ressources: () => sb.from("ressources").select("*").order("date", { ascending: false }),
  annonces: () => sb.from("annonces").select("*").order("date", { ascending: false }),
  prieres: () => peut("contenu") ? sb.from("prieres").select("*").order("cree", { ascending: false }) : sb.rpc("lire_prieres_sde"),
  priants: () => sb.from("priants").select("*"),
  programmes: () => sb.from("programmes").select("*").order("nom"),
  inscriptions: () => sb.from("inscriptions").select("*"),
  structures: () => sb.from("structures").select("*").order("ordre"),
  operations: () => sb.from("operations").select("*").order("date", { ascending: false }),
  reglages: () => sb.from("reglages").select("*"),
  demandes_assistance: () => sb.from("demandes_assistance").select("*").order("cree",{ascending:false}),
  comptages: () => sb.rpc("compte_presences"),
  parcours: () => sb.from("parcours_jours").select("programme_id,jour,compte"),
  objectifs_personnels: () => sb.from("objectifs_personnels").select("*").order("cree"),
  carnet_personnel: () => sb.from("carnet_personnel").select("*").order("jour", { ascending: false }),
  bilans: () => sb.from("bilans_personnels").select("*").order("semaine"),
  profils: () => peut("voirComptes") ? sb.from("profils").select("*").order("cree", { ascending: false }) : Promise.resolve({ data: profil ? [profil] : [] })
};
const estErreurReseau = (e) => !navigator.onLine || /fetch|network|load failed/i.test(String(e?.message || e || ""));
/** Recharge des tables. Une table en échec garde ses dernières données ; les autres sont mises à jour. */
async function recharger(tables = TABLES) {
  const identite = session?.user.id;
  const version = versionDonnees;
  const res = await Promise.all(tables.map(async (t) => { try { return await REQUETES[t](); } catch (error) { return { error }; } }));
  if (session?.user.id !== identite || version !== versionDonnees) return;
  const echecs = [];
  res.forEach((r, i) => {
    const t = tables[i];
    if (r.error) { echecs.push(r.error); return; }
    if (t === "reglages") {
      const base = JSON.parse(JSON.stringify(REGLAGES_DEFAUT));
      for (const row of r.data || []) base[row.cle] = Object.assign(base[row.cle] || {}, row.valeur);
      D.reglages = base;
    } else D[t] = r.data || [];
  });
  if (echecs.length) console.error("Tables non mises à jour", echecs);
  if (echecs.length === tables.length || echecs.some(estErreurReseau)) throw echecs[0];
  donneesPartielles = echecs.length > 0;
  horsLigne = false;
  derniereSynchro = Date.now();
  afficherReseau();
  if (tables.includes("membres")) await chargerPhotos().catch(() => {});
}
/** Après une écriture réussie, un échec de relecture ne doit pas faire croire que l'enregistrement a échoué. */
async function relire(tables) {
  try { await recharger(tables); }
  catch (e) { if (estErreurReseau(e)) horsLigne = true; afficherReseau(); }
}
let donneesPartielles = false;
/** Bandeau de connexion : il s'affiche sans toucher à la page ni au formulaire ouvert. */
function afficherReseau() {
  const texte = !session ? "" : horsLigne ? "Hors ligne : votre saisie est conservée. Enregistrez-la au retour de la connexion."
    : donneesPartielles ? "Une partie des données n'a pas pu être actualisée." : "";
  document.querySelectorAll(".bandeau-reseau").forEach((b) => { if (b.textContent !== texte) b.textContent = texte; b.hidden = !texte; });
}
let versionDonnees = 0;
function viderDonnees() {
  versionDonnees++;
  D = vide();
  derniereSynchro = 0;
  profil = null;
  droits = SANS_DROIT;
  donneesPartielles = false;
  photoProfilUrl = "";
  photos.clear();
  const dialogue = $("#fenetre");
  if (dialogue?.open) dialogue.close();
  if (dialogue) $("#fenetre-corps").replaceChildren();
}
let synchronisation = null, saisieEnCours = false, echecChargement = false;
async function synchroniser(silencieux) {
  if (!session || mfaAttente) return;
  const version = versionDonnees;
  if (synchronisation?.version === version) return synchronisation.travail;
  const travail = (async () => {
    let droitsModifies = false;
    echecChargement = false;
    try {
      const precedent = profil, finances = droits.finances;
      await chargerProfil();
      if (version !== versionDonnees) return;
      droitsModifies = !profil || profil.role !== precedent?.role || profil.membre_id !== precedent?.membre_id || droits.finances !== finances;
      if (droitsModifies) {
        if ($("#fenetre").open) $("#fenetre").close();
        $("#fenetre-corps").replaceChildren();
        D = vide();
        photos.clear();
      }
      horsLigne = false;
      if (profil && role() !== "attente") {
        if (droitsModifies || !$("#onglets").childElementCount) construireOnglets();
        await recharger();
      } else {
        derniereSynchro = Date.now();
      }
    } catch (e) {
      if (version !== versionDonnees) return;
      // Les données déjà affichées et la saisie en cours restent en place.
      if (estErreurReseau(e)) horsLigne = true; else donneesPartielles = true;
      echecChargement = !derniereSynchro;
      afficherReseau();
      if (!silencieux) erreur(e, "Mise à jour");
      if (derniereSynchro) return;
    }
    const formulaireActif = saisieEnCours || document.activeElement?.closest("#contenu form") || $("#photo-profil")?.files.length;
    if (droitsModifies || !silencieux || !formulaireActif || role() === "attente") {
      if (version === versionDonnees) rendre();
    }
  })();
  synchronisation = { version, travail };
  return travail.finally(() => { if (synchronisation?.travail === travail) synchronisation = null; });
}
async function chargerPhotos() {
  const chemins = [...new Set(D.membres.map((m) => m.photo).filter(Boolean))].filter(c => (photos.get(c)?.expire || 0) < Date.now() + 60_000);
  if (!chemins.length) return;
  const version = versionDonnees;
  const { data } = await sb.storage.from("photos").createSignedUrls(chemins, 600);
  if (version !== versionDonnees) return;
  (data || []).forEach((x) => { if (x.signedUrl) photos.set(x.path, { url: x.signedUrl, expire: Date.now() + 600_000 }); });
}
const urlPhoto = (m) => m?.photo ? photos.get(m.photo)?.url || "" : "";
const pastille = (m, cls = "") => urlPhoto(m) ? `<img class="pastille photo ${cls}" src="${esc(urlPhoto(m))}" alt="" loading="lazy">` : `<span class="pastille ${cls}">${esc(initiales(m))}</span>`;

/** Enregistre une ligne (insertion ou mise à jour) puis recharge la table. */
async function enregistrer(table, obj, id) {
  const q = id ? sb.from(table).update(obj).eq("id", id) : sb.from(table).insert(obj);
  const { error } = await q;
  if (error) throw error;
  await relire([table]);
}
async function supprimer(table, id) {
  const { error } = await sb.from(table).delete().eq("id", id);
  if (error) throw error;
  await relire([table]);
}

/* ---------- Navigation ---------- */
/* Icônes au trait (24×24, couleur du texte) */
const ICONES = {
  accueil: '<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
  membres: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8"/><path d="M18 14.8c2 .7 3.2 2.4 3.5 5.2"/>',
  anniversaires: '<path d="M4 21h16"/><path d="M5 21v-8h14v8"/><path d="M5 16c2.3 1.4 4.7 1.4 7 0s4.7-1.4 7 0"/><path d="M12 13V9"/><path d="M12 6.5c-1-.9-1-2.1 0-3.5 1 1.4 1 2.6 0 3.5z"/>',
  agenda: '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17"/><path d="M8 3v4M16 3v4"/>',
  prieres: '<path d="M12 21s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 8.2a4.3 4.3 0 0 1 7.5 2.6C19.5 16.4 12 21 12 21z"/>',
  finances: '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18"/><path d="M16 14.5h2"/><path d="M6 6l9-3 1 3"/>',
  bibliotheque: '<path d="M12 6.5C10 5 7 4.5 3.5 5v14c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5z"/><path d="M12 6.5v14"/>',
  bible: '<path d="M6 3h13v18H6.5A2.500 2.500 0 0 1 4 18.500V5a2 2 0 0 1 2-2z"/><path d="M4 18.500A2.500 2.500 0 0 1 6.500 16H19"/><path d="M11.500 6v7M9 8.500h5"/>',
  etoile: '<path d="M12 3.500l2.600 5.400 5.900.800-4.300 4.100 1 5.900L12 16.900l-5.200 2.800 1-5.900L3.500 9.700l5.900-.800z"/>',
  programmes: '<path d="M2 9.5 12 5l10 4.5-10 4.5z"/><path d="M6 11.3V16c3.5 2.6 8.5 2.6 12 0v-4.7"/><path d="M22 9.5V15"/>',
  annonces: '<path d="M3.5 10v4h3l8 4.5v-13l-8 4.5z"/><path d="M6.5 14l1.5 6h2.5l-1-5.4"/><path d="M18 9a4 4 0 0 1 0 6"/>',
  organisation: '<path d="M3 20.5h18"/><path d="M4 9.5h16L12 4z"/><path d="M6.5 9.5v8M10 9.5v8M14 9.5v8M17.5 9.5v8"/>',
  carte: '<rect x="2.5" y="5" width="19" height="14" rx="2"/><circle cx="8.5" cy="11" r="2.2"/><path d="M5.3 16c.5-1.6 1.7-2.4 3.2-2.4s2.7.8 3.2 2.4"/><path d="M14.5 10h4M14.5 13.5h3"/>',
  espace: '<path d="M3 20h18"/><path d="M4 15l5-5 4 3 7-8"/><path d="M15.5 5H20v4.5"/>',
  reglages: '<circle cx="12" cy="12" r="3"/><path d="M12 2.8v2.6M12 18.6v2.6M2.8 12h2.6M18.6 12h2.6M5.5 5.5l1.9 1.9M16.6 16.6l1.9 1.9M5.5 18.5l1.9-1.9M16.6 7.4l1.9-1.9"/>',
  plus: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
  suite: '<path d="M9 5l7 7-7 7"/>',
  personne: '<circle cx="10" cy="8" r="3.8"/><path d="M3 20.5c.7-3.9 3.5-6 7-6 1.5 0 2.9.4 4 1.1"/><path d="M15.5 18.5l2 2 4-4.5"/>',
  partager: '<circle cx="6" cy="12" r="2.5"/><circle cx="17.5" cy="5.5" r="2.5"/><circle cx="17.5" cy="18.5" r="2.5"/><path d="M8.2 10.8l7.1-4M8.2 13.2l7.1 4"/>',
  epingle: '<path d="M9 3.5h6l-1 6 3.5 3.5h-11L10 9.5z"/><path d="M12 13v7.5"/>',
  cloche: '<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15z"/><path d="M10 20.5h4"/>',
  telephone: '<path d="M6 3.5h3l1.5 4.5-2 1.5a12 12 0 0 0 6 6l1.5-2 4.5 1.5v3a2 2 0 0 1-2.2 2A17 17 0 0 1 4 5.7a2 2 0 0 1 2-2.2z"/>',
  coche: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  fermer: '<path d="M6 6l12 12M18 6 6 18"/>',
  retour: '<path d="M15 5l-7 7 7 7"/>',
  modifier: '<path d="M4 20l1-4.5L16.5 4a2 2 0 0 1 3 0l.5.5a2 2 0 0 1 0 3L8.500 19z"/><path d="M14.500 6l3.500 3.500"/>',
  supprimer: '<path d="M4.500 7h15"/><path d="M9.500 7V4.500h5V7"/><path d="M6.500 7l1 13h9l1-13"/><path d="M10.500 11v5M13.500 11v5"/>',
  telecharger: '<path d="M12 4v11"/><path d="M7.500 11l4.500 4.500L16.500 11"/><path d="M4.500 20h15"/>',
  pause: '<path d="M8.5 5.5v13M15.5 5.5v13"/>',
  lire: '<path d="M8 5.500v13l10.500-6.500z"/>',
  document: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/><path d="M9 12h6M9 16h6"/>',
  audio: '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4.500" height="6.500" rx="1.500"/><rect x="16.500" y="14" width="4.500" height="6.500" rx="1.500"/>',
  video: '<rect x="2.500" y="6" width="13" height="12" rx="2"/><path d="M15.500 10.500l6-3.500v10l-6-3.500z"/>',
  image: '<rect x="3" y="4.500" width="18" height="15" rx="2"/><circle cx="8.500" cy="9.500" r="1.700"/><path d="M4 17.500l5-4.500 3.500 3 3-2.500 4.500 4"/>',
  lien: '<path d="M10 14a4 4 0 0 0 5.700 0l3.300-3.300a4 4 0 0 0-5.700-5.700L12 6.300"/><path d="M14 10a4 4 0 0 0-5.700 0L5 13.300A4 4 0 0 0 10.700 19l1.300-1.300"/>',
  cadenas: '<rect x="5" y="10.500" width="14" height="10" rx="2"/><path d="M8 10.500V8a4 4 0 0 1 8 0v2.500"/>',
  sortir: '<path d="M10 4H5v16h5"/><path d="M14.500 8l4 4-4 4"/><path d="M18.500 12H9.500"/>',
  actualiser: '<path d="M19.500 12a7.500 7.500 0 1 1-2.200-5.300"/><path d="M19.500 3.500v4h-4"/>'
};
const icone = (k, cls = "ico") => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICONES[k] || ""}</svg>`;

/* ---------- Navigation ---------- */
const ONGLETS = [
  ["accueil", "Accueil"], ["espace", "Mon espace"], ["membres", "Membres"], ["anniversaires", "Anniversaires"], ["agenda", "Agenda"],
  ["bible", "Bible"], ["prieres", "Prières"], ["finances", "Finances"], ["bibliotheque", "Bibliothèque"], ["programmes", "Programmes"],
  ["annonces", "Annonces"], ["organisation", "Organisation"], ["carte", "Ma carte"], ["reglages", "Réglages"]
];
const titreVue = (v) => (ONGLETS.find(([cle]) => cle === v) || [, ""])[1];
/** Rubriques regroupées par famille, comme dans MPA SDE : barre latérale (ordinateur) et panneau « Plus » (téléphone). */
const GROUPES = [
  ["", ["accueil"]],
  ["Commandement", ["membres", "finances", "organisation"], "commandement"],
  ["Spiritualité", ["bible", "prieres", "annonces", "bibliotheque", "anniversaires"], "spiritualite"],
  ["Missions", ["agenda", "programmes", "carte"], "missions"],
  ["Mon compte", ["espace", "reglages"]]
];
/** Le prénom que la personne a choisi pour son compte (« Jérémy »), sans son nom de famille ; à défaut, celui de sa fiche. */
function prenomUsuel(nomCompte, m) {
  const net = (s) => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const famille = net(m && m.nom).split(/\s+/);
  const mot = String(nomCompte || "").trim().split(/\s+/).find((x) => x && !x.includes("@") && !famille.includes(net(x)));
  return mot || (m ? prenom(m) : "");
}
const familleDe = (v) => v === "accueil" ? "commandement" : (GROUPES.find(([, vues]) => vues.includes(v)) || [])[2] || "";
/** Barre du bas sur téléphone : quatre rubriques fréquentes + « Plus ». */
const barreBas = () => peut("finances") ? ["accueil", "membres", "agenda", "finances"] : role() === "aspirant" ? ["accueil", "espace", "agenda", "programmes"] : ["accueil", "espace", "membres", "agenda"];
/** Rubriques ouvertes au compte connecté. La base applique les mêmes limites. */
const ASPIRANT = ["accueil", "espace", "bible", "agenda", "programmes", "annonces", "reglages"];
const voit = (v) => role() === "aspirant" ? ASPIRANT.includes(v) : v !== "finances" || peut("finances");
let vue = "accueil";
const filtres = { membres: { q: "", statut: "", implantation: "", completude: "", archives: false, ouvert: false }, biblio: { q: "", type: "" }, bible: { onglet: "lire", q: "", ou: "", mes: "", n: 30 }, anniversaires: { mois: null }, agenda: { onglet: "avenir", mois: isoMois(new Date()), jour: null, passes: false, tout: false }, prieres: { onglet: "cours", ouvert: false }, organisation: { onglet: "structure" }, finances: { mois: isoMois(new Date()), onglet: "bilan", groupe: "" }, espace: { annee: String(new Date().getFullYear()), onglet: "apercu", periode: 26 }, reglages: { onglet: "compte" } };

function construireOnglets() {
  const bouton = (v, cls = "", court = false) => `<button type="button" data-vue="${v}" class="${cls}${familleDe(v) ? ` fam-${familleDe(v)}` : ""}${v === vue ? " actif" : ""}" ${v === vue ? 'aria-current="page"' : ""}>${icone(v)}<span>${court ? titreVue(v).replace("Mon espace", "Espace") : titreVue(v)}</span></button>`;
  const groupes = GROUPES.map(([titre, vues, fam]) => [titre, vues.filter(voit), fam]).filter(([, vues]) => vues.length).map(([titre, vues, fam]) => `<div class="nav-groupe">${titre ? `<p class="nav-titre${fam ? ` fam-${fam}` : ""}">${titre}</p>` : ""}${vues.map((v) => bouton(v)).join("")}</div>`).join("");
  $("#onglets").innerHTML = groupes;
  $("#panneau-plus-liste").innerHTML = groupes;
  $("#barre-bas").innerHTML = barreBas().map((v) => bouton(v, "", true)).join("")
    + `<button type="button" id="btn-plus" aria-haspopup="dialog" aria-controls="panneau-plus" aria-expanded="false">${icone("plus")}<span>Plus</span></button>`;
  marquerActif(vue);
}
function marquerActif(v) {
  document.querySelectorAll("[data-vue]").forEach((b) => {
    const actif = b.dataset.vue === v; b.classList.toggle("actif", actif);
    if (actif) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current");
  });
  const plus = $("#btn-plus"); if (plus) plus.classList.toggle("actif", !barreBas().includes(v));
}
function ouvrirPlus(ouvrir) {
  const p = $("#panneau-plus"); if (!p) return;
  if (ouvrir) { p.showModal(); p.querySelector(".actif, button")?.focus(); } else if (p.open) p.close();
  $("#btn-plus")?.setAttribute("aria-expanded", ouvrir ? "true" : "false");
}
function aller(v) {
  if (v === "finances" && !peut("finances")) { v = "espace"; filtres.espace.onglet = "contributions"; }
  if (!VUES[v] || !voit(v)) v = "accueil";
  vue = v; bibleSeule = false; if (v === "bible") reprendreBible();
  marquerActif(v);
  ouvrirPlus(false);
  if (location.hash !== "#" + v) history.replaceState(null, "", "#" + v);
  rendre(); $("#contenu").focus({ preventScroll: true }); window.scrollTo(0, 0);
}
function rendre() {
  saisieEnCours = false;
  afficherReseau();
  if (profil && role() !== "attente" && derniereSynchro && !voit(vue)) { if (vue === "finances") filtres.espace.onglet = "contributions"; vue = vue === "finances" ? "espace" : "accueil"; history.replaceState(null, "", "#" + vue); marquerActif(vue); }
  $("#nom-court").textContent = C().nomCourt || "SDE";
  const connecte = session && profil && role() !== "attente";
  $("#onglets").hidden = !connecte;
  $("#barre-bas").hidden = !connecte;
  if (!connecte) ouvrirPlus(false);
  document.body.classList.toggle("connecte", !!connecte); document.body.classList.remove("sur-image"); document.body.classList.toggle("page-sceau", !session && !location.hash.startsWith("#fiche/"));
  $("#etat").innerHTML = connecte ? `<button class="btn-icone" data-act="aller" data-v="reglages" title="Mon compte">${photoProfilUrl ? `<img class="avatar-entete" src="${esc(photoProfilUrl)}" alt="">` : ""}${esc(profil.nom || profil.email || "Compte")}</button>` : "";
  if (location.hash.startsWith("#fiche/")) { $("#contenu").innerHTML = PAGES.fiche(); return; }
  if (bibleSeule && !(session && profil && derniereSynchro)) { document.body.classList.remove("page-sceau"); $("#contenu").innerHTML = `<p><button type="button" class="lien" data-act="bible-quitter">${icone("retour")} Retour</button></p>${vueBible()}`; $("#contenu").className = "fam-spiritualite"; apresRenduBible(); return; }
  const bibleHors = navigator.onLine ? "" : `<button type="button" class="btn btn-ghost" data-act="bible-hors">${icone("bible")} Lire la Bible sans connexion</button>`;
  if (!session) { $("#contenu").innerHTML = PAGES.connexion(); if (bibleHors) $("#contenu .auth")?.insertAdjacentHTML("beforeend", `<p class="bible-hors">${bibleHors}</p>`); return; }
  if (mfaAttente?.verification) { $("#contenu").innerHTML='<p class="vide" role="status">Vérification de la sécurité du compte…</p>'; return; }
  if (mfaAttente) {
    $("#contenu").innerHTML=`<section class="carte auth"><h1>Vérification en deux étapes</h1><p>${mfaAttente.facteur?"Saisissez le code temporaire de votre application d’authentification.":"Vérification de sécurité indisponible. Réessayez."}</p>${mfaAttente.facteur?`<form id="form-mfa"><label for="mfa-code">Code à 6 chiffres</label><input id="mfa-code" name="code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" required><p id="mfa-message" role="alert"></p><button class="btn" type="submit">Vérifier le code</button></form>`:'<button class="btn" data-act="mfa-reessayer">Réessayer</button>'}<button class="btn btn-ghost" data-act="deconnexion">Se déconnecter</button></section>`;return;
  }

  if (!profil && echecChargement) {
    $("#contenu").innerHTML = `<section class="carte auth"><h1>Connexion requise</h1><p>Reconnectez-vous à Internet pour afficher les données SDE.</p><button class="btn" data-act="synchro">Réessayer</button> ${bibleHors}</section>`;
    return;
  }
  if (!profil) {
    $("#contenu").innerHTML = derniereSynchro
      ? `<section class="carte auth"><h1>Profil introuvable</h1><p>Vérifiez votre accès auprès d’un responsable.</p><button class="btn" data-act="synchro">Réessayer</button><button class="btn btn-ghost" data-act="deconnexion">Se déconnecter</button></section>`
      : `<p class="vide">Chargement…</p>`;
    return;
  }
  if (role() === "attente") { $("#contenu").innerHTML = PAGES.attente(); return; }
  if (!derniereSynchro) {
    $("#contenu").innerHTML = echecChargement ? `<section class="carte auth"><h1>Données indisponibles</h1><p>La dernière synchronisation n’a pas abouti. Vérifiez la connexion.</p><button class="btn" data-act="synchro">Réessayer</button> ${bibleHors}</section>` : `<p class="vide" role="status">Chargement des données…</p>`; return;
  }
  const actif = document.activeElement; const garde = actif && actif.id && $("#contenu").contains(actif) && /INPUT|TEXTAREA/.test(actif.tagName) ? { id: actif.id, v: actif.value, pos: actif.selectionStart } : null;
  const brouillon = garderBrouillon();
  $("#contenu").innerHTML = (VUES[vue] || VUES.accueil)();
  reposerBrouillon(brouillon);
  $("#contenu").className = familleDe(vue) ? `fam-${familleDe(vue)}` : "";
  poserFilms(); centrerOnglet(); if (vue === "bible") apresRenduBible(); else document.body.classList.remove("bible-choix");
  if (vue === "carte") {
    const canvas = $("#canvas-carte"), m = membre(profil.membre_id);
    if (canvas && m) {
      dessinerCarte(m, canvas).then(() => {
        if (!canvas.isConnected) return;
        canvas.dataset.ready = "true";
        $("#carte-etat").textContent = "Carte prête.";
        $("#contenu").querySelectorAll("[data-act^=carte-]").forEach(b => b.disabled = false);
      }).catch(() => { if (canvas.isConnected) $("#carte-etat").textContent = "Carte indisponible. Actualisez la page pour réessayer."; });
    }
  }
  if (garde) { const n = document.getElementById(garde.id); if (n) { n.value = garde.v; n.focus(); try { n.setSelectionRange(garde.pos, garde.pos); } catch (e) { /* type sans sélection */ } } }
}

/* ---------- Pages hors application ---------- */
let modeAuth = "connexion";
const PAGES = {
  connexion() {
    const titres = { connexion: "Entrez, Soldat", inscription: "Créer mon compte", oubli: "Mot de passe oublié", nouveau: "Nouveau mot de passe" };
    return `<section class="auth sceau${modeAuth === "connexion" ? "" : " petit"}">
      <img src="images/sceau.webp" alt="Logo SDE en relief rouge sur papier ivoire" width="780" height="792" class="sceau-image">
      <h1>${titres[modeAuth]}</h1>
      <p class="aide">Espace réservé aux membres du Mouvement Prophético-Apostolique Soldats de l'Éternel.</p>
      <form id="form-auth">
        ${modeAuth === "inscription" ? `<label for="a-nom">Prénom et nom</label><input id="a-nom" name="nom" required autocomplete="name">` : ""}
        ${modeAuth !== "nouveau" ? `<label for="a-email">Adresse e-mail</label><input id="a-email" name="email" type="email" required autocomplete="email">` : ""}
        ${modeAuth !== "oubli" ? `<label for="a-mdp">Mot de passe${modeAuth === "inscription" || modeAuth === "nouveau" ? " (8 caractères minimum)" : ""}</label><input id="a-mdp" name="mdp" type="password" required minlength="${modeAuth === "connexion" ? 1 : 8}" autocomplete="${modeAuth === "connexion" ? "current-password" : "new-password"}"><button type="button" class="lien mdp-toggle" data-act="toggle-mdp" aria-controls="a-mdp" aria-pressed="false">Afficher le mot de passe</button>` : ""}
        <p class="aide" id="auth-msg" role="alert"></p>
        <p><button class="btn" type="submit" style="width:100%;justify-content:center">${{ connexion: "Se connecter", inscription: "Créer mon compte", oubli: "Recevoir le lien", nouveau: "Enregistrer le mot de passe" }[modeAuth]}</button></p>
      </form>
      <p class="auth-liens">
        ${modeAuth !== "connexion" ? `<button class="lien" data-act="auth-mode" data-v="connexion">J'ai déjà un compte</button>` : `<button class="lien" data-act="auth-mode" data-v="inscription">Créer mon compte</button><button class="lien" data-act="auth-mode" data-v="oubli">Mot de passe oublié ?</button>`}
      </p>
      ${modeAuth === "inscription" ? `<p class="aide">Après votre demande, un responsable du mouvement vérifie votre identité et valide votre compte.</p>` : ""}
      <p class="sceau-pied"><a href="installer.html">Installation Android</a></p>
    </section>`;
  },
  attente() {
    return `<section class="carte auth">
      <img src="logo-sde.png" alt="" width="90" height="92" class="auth-logo">
      <h1>Compte en attente de validation</h1>
      <p>Bienvenue ${esc(profil.nom || "")} ! Votre compte (${esc(profil.email)}) a bien été créé.</p>
      <p>Un responsable du mouvement doit maintenant le valider. Il vous appellera pour confirmer votre identité. Vous aurez alors accès à votre espace personnel et à l'agenda.</p>
      <p style="display:flex;gap:.5rem;flex-wrap:wrap;justify-content:center"><button class="btn" data-act="actualiser-profil">Vérifier à nouveau</button><button class="btn btn-ghost" data-act="deconnexion">Se déconnecter</button></p>
    </section>`;
  },
  fiche() {
    const f = ficheEtat;
    if (f.etat === "chargement") return `<p class="vide">Chargement de votre fiche…</p>`;
    if (f.etat === "invalide") return `<section class="carte auth"><h1>Lien expiré</h1><p>Ce lien n'est plus valable : il a déjà servi ou a dépassé 7 jours. Demandez-en un nouveau à un responsable du mouvement.</p></section>`;
    if (f.etat === "merci") return `<section class="carte auth"><img src="logo-sde.png" alt="" width="90" height="92" class="auth-logo"><h1>Merci ${esc(f.data.prenoms || "")} !</h1><p>Votre fiche a été mise à jour. Que Dieu vous bénisse.</p></section>`;
    const d = f.data || {};
    const [m, j] = d.anniv ? d.anniv.split("-") : ["", ""];
    return `<section class="carte auth" style="text-align:left">
      <img src="logo-sde.png" alt="" width="80" height="82" class="auth-logo">
      <h1 style="text-align:center">Complète ta fiche</h1>
      <p style="text-align:center">Bonjour <b>${esc(nomComplet(d))}</b>, merci de vérifier et compléter vos informations pour le registre du ${esc(C().nomCourt)}.</p>
      <form id="form-fiche">
        <div class="champs">
          <div><label for="p-j">Jour de naissance</label><select id="p-j" name="j"><option value="">Jour</option>${Array.from({ length: 31 }, (_, i) => `<option ${Number(j) === i + 1 ? "selected" : ""}>${i + 1}</option>`).join("")}</select></div>
          <div><label for="p-m">Mois de naissance</label><select id="p-m" name="m"><option value="">Mois</option>${MOIS.map((n, i) => `<option value="${i + 1}" ${Number(m) === i + 1 ? "selected" : ""}>${n}</option>`).join("")}</select></div>
          <div><label for="p-a">Année de naissance</label><input id="p-a" name="annee" type="number" min="1900" max="2100" value="${esc(d.annee || "")}"></div>
          <div><label for="p-l">Lieu de naissance</label><input id="p-l" name="lieu_naissance" value="${esc(d.lieu_naissance || "")}"></div>
          <div><label for="p-s">Sexe</label><select id="p-s" name="sexe"><option value="">—</option>${["Homme", "Femme"].map((s) => `<option ${d.sexe === s ? "selected" : ""}>${s}</option>`).join("")}</select></div>
          ${d.email_renseigne ? `<div><p class="aide" style="margin-top:1.6rem">Votre adresse e-mail est déjà enregistrée. Pour la changer, adressez-vous à un responsable.</p></div>` : `<div><label for="p-e">E-mail</label><input id="p-e" name="email" type="email" autocomplete="email"></div>`}
          <div class="large"><label for="p-q">Ville / quartier</label><input id="p-q" name="quartier" value="${esc(d.quartier || "")}"></div>
        </div>
        <p class="aide" id="fiche-msg" role="alert"></p>
        <p><button class="btn" type="submit" style="width:100%;justify-content:center">Envoyer</button></p>
      </form></section>`;
  }
};
let ficheEtat = { etat: "chargement" };
async function chargerFichePublique() {
  const jeton = decodeURIComponent(location.hash.slice(7));
  ficheEtat = { etat: "chargement", jeton }; rendre();
  const { data, error } = await sb.rpc("fiche_par_lien", { p_jeton: jeton });
  ficheEtat = error || !data ? { etat: "invalide" } : { etat: "form", jeton, data };
  rendre();
}

const ficheComplete = (m) => !!(m.anniv && m.annee && String(m.lieu_naissance || "").trim());
function membresFiltres() {
  const F = filtres.membres; const q = norm(F.q);
  return D.membres.filter(m => F.archives ? m.actif === false : m.actif !== false)
    .filter(m => !F.statut || m.statut === F.statut)
    .filter(m => !F.implantation || m.implantation === F.implantation)
    .filter(m => !F.completude || (F.completude === "complete" ? ficheComplete(m) : !ficheComplete(m)))
    .filter(m => !q || norm([m.prenoms,m.nom,m.matricule,m.telephone,m.fonction,m.eglise,m.pole,m.lieu_naissance].join(" ")).includes(q)).sort(triNom);
}

/* ---------- Vues de l'application ---------- */
/* ---------- Images animées ----------
   L'image fixe s'affiche toujours. Le film (muet, en boucle) ne se charge que si la personne ne l'a pas mis en pause,
   n'a pas demandé moins d'animations, et si la connexion est bonne. Il reste en mémoire d'un affichage à l'autre. */
const FILMS = ["vallee", "vallee-large", "lampe", "lampe-large", "assemblee", "assemblee-large", "nations", "marche", "sentinelle"];
const films = {}; let veilleFilms = null;
const filmPossible = () => !matchMedia("(prefers-reduced-motion: reduce)").matches && !navigator.connection?.saveData && !/2g|3g/.test(navigator.connection?.effectiveType || "");
const decor = (nom, large) => `<div class="decor" data-film="${nom}"${large ? ' data-large="1"' : ""}><picture>${large ? `<source media="(min-width: 900px)" srcset="images/${nom}-large.webp">` : ""}<img src="images/${nom}.webp" alt=""></picture></div>`;
const boutonFilm = () => filmPossible() ? `<button type="button" class="film-pause" data-act="film" aria-label="${prefs.film ? "Mettre les images en pause" : "Animer les images"}">${icone(prefs.film ? "pause" : "lire")}</button>` : "";
function poserFilms() {
  veilleFilms?.disconnect(); document.body.classList.toggle("sur-image", !!$("#contenu .heros"));
  if (!prefs.film || !filmPossible() || !("IntersectionObserver" in window)) return;
  veilleFilms = new IntersectionObserver((vus) => vus.forEach(({ target: d, isIntersecting }) => {
    const cle = d.dataset.film + (d.dataset.large && matchMedia("(min-width: 900px)").matches ? "-large" : "");
    if (!FILMS.includes(cle)) return;
    if (!isIntersecting) { films[cle]?.pause(); return; }
    let v = films[cle];
    if (!v) {
      v = films[cle] = document.createElement("video"); v.muted = v.loop = v.playsInline = true; v.tabIndex = -1; v.setAttribute("aria-hidden", "true");
      v.addEventListener("playing", () => v.classList.add("pret")); v.addEventListener("error", () => { v.remove(); delete films[cle]; });
      v.src = `images/${cle}.mp4`;
    }
    if (v.parentNode !== d) d.append(v);
    v.play().catch(() => {});
  }), { rootMargin: "80px" });
  document.querySelectorAll("#contenu [data-film]").forEach((d) => veilleFilms.observe(d));
}
/** Image du bandeau d'accueil : la lampe avant une matinale, l'assemblée avant une soirée, la vallée le reste du temps. */
function momentAccueil(e) {
  if (!e?.heure) return "vallee";
  const h = Number(e.heure.slice(0, 2)), avant = (instant(e.date, e.heure) - Date.now()) / 36e5;
  return h < 10 && avant < 7 ? "lampe" : h >= 17 && avant < 5 ? "assemblee" : "vallee";
}

/** Logos officiels des pôles, par sigle. Un pôle sans logo garde son sigle dans un carré. */
const LOGOS_POLES = { ISH: "images/pole-ish.webp" };
/* ---------- Composants communs des pages ---------- */
const pagePartie = (k, actif, html) => `<div class="espace-partie"${k === actif ? "" : " hidden"} id="partie-${k}">${html}</div>`;
const tete = (titre, sous = "", actions = "") => `<div class="tete-page"><h1>${titre}</h1>${actions}</div>${sous ? `<p class="sous-page">${sous}</p>` : ""}`;
/** Onglets d'une page : l'onglet choisi est gardé dans filtres[page].onglet. */
const ongletsPage = (page, actif, liste, libelle) => `<div class="sous-onglets defile" role="group" aria-label="${libelle}">${liste.map(([k, l, n]) => `<button type="button" class="${k === actif ? "actif" : ""}" data-act="onglet-page" data-p="${page}" data-v="${k}" aria-pressed="${k === actif}">${l}${n != null ? ` <span class="nb">${n}</span>` : ""}</button>`).join("")}</div>`;
const choisirOnglet = (page, liste) => liste.some(([k]) => k === filtres[page].onglet) ? filtres[page].onglet : liste[0][0];
/** Menu « ••• » : actions secondaires d'une ligne ou d'une page. */
const menuPlus = (nom, items) => { const l = items.filter(Boolean); return l.length ? `<details class="menu-actions"><summary class="btn btn-ghost btn-ico" aria-label="${esc(nom ? `Plus d'actions : ${nom}` : "Plus d'actions")}">${icone("plus")}</summary><div class="menu-liste">${l.join("")}</div></details>` : ""; };
const itemMenu = (ico, texte, act, id = "", attrs = "") => `<button type="button" data-act="${act}"${id ? ` data-id="${id}"` : ""} ${attrs}>${icone(ico)}<span>${texte}</span></button>`;
const itemWa = (texte, href) => `<a href="${href}" target="_blank" rel="noopener">${icone("partager")}<span>${texte}</span></a>`;
const boutonWa = (href, libelle, attrs = "") => `<a class="btn btn-wa btn-ico" href="${href}" target="_blank" rel="noopener" aria-label="${esc(libelle)}" ${attrs}></a>`;
const etatVide = (ico, texte, action = "") => `<div class="etat-vide"><span class="tuile-ico">${icone(ico)}</span><p>${texte}</p>${action}</div>`;
const rangee = (ico, titre, sous, attrs) => `<li><button type="button" class="tache" ${attrs}><span class="tuile-ico">${icone(ico)}</span><span class="tache-corps"><b>${titre}</b>${sous ? `<small>${sous}</small>` : ""}</span>${icone("suite", "ico chevron")}</button></li>`;
const estAlpha12 = (t) => /\b(?:alpha|aleph)\s*12\b/i.test(String(t || ""));
const blocDate = (iso, jour = false) => { const d = parseISO(iso); return `<span class="date-bloc">${jour ? `<small>${d.toLocaleDateString("fr-FR", { weekday: "short" })}</small>` : ""}<b>${d.getDate()}</b><small>${MOIS_COURT[d.getMonth()]}</small></span>`; };
const decalerMois = (ym, n) => { const [a, m] = ym.split("-").map(Number); return isoMois(new Date(a, m - 1 + n, 1)); };
const majuscule = (t) => t[0].toUpperCase() + t.slice(1);

/** Mois en grille : le nombre de points indique les rencontres du jour (3 au plus), le libellé donne le compte exact. */
function calendrierMois(ym, choisi) {
  const [a, m] = ym.split("-").map(Number), decal = (new Date(a, m - 1, 1).getDay() + 6) % 7, nb = new Date(a, m, 0).getDate(), auj = isoJour(aujourdhui());
  const cases = Array.from({ length: nb }, (_, i) => {
    const iso = `${ym}-${pad(i + 1)}`, n = D.evenements.filter((e) => e.date === iso).length, cls = `cal-j${iso === auj ? " auj" : ""}${n ? " plein" : ""}`, col = i ? "" : ` style="grid-column:${decal + 1}"`;
    return n ? `<button type="button" class="${cls}" data-act="jour-agenda" data-v="${iso}" aria-pressed="${iso === choisi}" aria-label="${dateFr(iso)} : ${pluriel(n, "rencontre")}"${col}><b>${i + 1}</b><i aria-hidden="true">${"<u></u>".repeat(Math.min(n, 3))}</i></button>` : `<span class="${cls}"${col}><b>${i + 1}</b></span>`;
  }).join("");
  return `<section class="carte calendrier"><div class="cal-tete"><button type="button" class="btn btn-ghost btn-ico" data-act="mois-agenda" data-v="-1" aria-label="Mois précédent">${icone("retour")}</button><h2 aria-live="polite">${majuscule(moisFr(ym))}</h2><button type="button" class="btn btn-ghost btn-ico" data-act="mois-agenda" data-v="1" aria-label="Mois suivant">${icone("suite")}</button></div>
    <div class="cal-grille" role="group" aria-label="Jours de ${moisFr(ym)}">${["L", "M", "M", "J", "V", "S", "D"].map((j) => `<span class="cal-nom" aria-hidden="true">${j}</span>`).join("")}${cases}</div></section>`;
}
/** Rencontres groupées par mois puis par jour : la date n'est écrite qu'une fois. */
function agendaParJour(liste, complet) {
  const mois = [...new Set(liste.map((e) => e.date.slice(0, 7)))];
  return mois.map((ym) => { const l = liste.filter((e) => e.date.startsWith(ym)); return `<h3 class="mois-titre">${majuscule(moisFr(ym))} <small>${pluriel(l.length, "rencontre")}</small></h3><ul class="jours">${[...new Set(l.map((e) => e.date))].map((j) => `<li class="jour-bloc${j === isoJour(aujourdhui()) ? " auj" : ""}">${blocDate(j, true)}<ul class="liste compacte">${l.filter((e) => e.date === j).map((e) => ligneEvt(e, complet, true)).join("")}</ul></li>`).join("")}</ul>`; }).join("");
}

const VUES = {
  accueil() {
    const iso = isoJour(aujourdhui()), f = fondationInfo(), anniv = voit("anniversaires");
    const jours = Number(prefs.rappelJours) || 7;
    const auj = anniv ? anniversairesAVenir(0) : [];
    const bientot = anniv ? anniversairesAVenir(jours).filter((x) => x.p.dans > 0) : [];
    const suivant = anniv && !bientot.length ? anniversairesAVenir(366).find((x) => x.p.dans > 0) : null;
    const avenir = D.evenements.filter((e) => e.date >= iso && !evtFini(e)).sort(triEvt);
    const [prochain, ...suite] = avenir;
    const evtsJour = D.evenements.filter((e) => e.date === iso && (!e.heure || instant(e.date, e.heure) - Date.now() < 900000)).sort(triEvt);
    const [ref, verset] = versetDuJour(), refV = lireRef(ref);
    const moi = membre(profil.membre_id), salut = prenomUsuel(profil.nom, moi);

    /* 1. Ce qui attend une décision ou un geste de la personne connectée. */
    const enAttente = peut("admin") ? D.profils.filter((p) => p.role === "attente").length : 0;
    const incompletes = peut("membres") ? actifs().filter((m) => !ficheComplete(m)).length : 0;
    const tache = (fam, ic, titre, texte, attrs) => `<li><button type="button" class="tache fam-${fam}" ${attrs}><span class="tuile-ico">${icone(ic)}</span><span class="tache-corps"><b>${titre}</b><small>${texte}</small></span>${icone("suite", "ico chevron")}</button></li>`;
    const taches = [
      ...(peut("agenda") ? evtsJour.map((e) => tache("missions", "agenda", "Pointer les présences", `${esc(e.titre)}${nbPresents(e.id) ? ` · ${pluriel(nbPresents(e.id), "présent")}` : ""}`, `data-act="pointer" data-id="${e.id}"`)) : []),
      enAttente ? tache("commandement", "personne", `Valider ${pluriel(enAttente, "demande")} d'accès`, "Un appel confirme l'identité avant l'ouverture du compte", 'data-act="aller" data-v="reglages" data-onglet="comptes"') : "",
      incompletes && !peut("admin") ? tache("commandement", "membres", `Compléter ${pluriel(incompletes, "fiche")}`, "Des informations manquent sur ces membres", 'data-act="aller" data-v="membres" data-completude="incomplete"') : "",
      D.bilans.some((b) => b.semaine === lundi()) ? "" : tache("spiritualite", "espace", "Faire mon bilan de la semaine", "Privé : vous seul pouvez le lire", 'data-act="aller" data-v="espace" data-espace="bilan"')
    ].filter(Boolean);

    /* 2. Actions rapides : quatre au plus, selon les droits. */
    const action = (fam, ic, texte, attrs) => `<button type="button" class="action fam-${fam}" ${attrs}><span class="tuile-ico">${icone(ic)}</span><span>${texte}</span></button>`;
    const actions = [
      peut("agenda") && action("missions", "agenda", "Nouvel événement", 'data-act="ajout-evt"'),
      peut("finances") && action("commandement", "finances", "Enregistrer une entrée", 'data-act="ajout-op" data-v="entree"'),
      peut("membres") && action("commandement", "membres", "Nouveau membre", 'data-act="ajout-membre"'),
      voit("prieres") && action("spiritualite", "prieres", "Déposer un sujet de prière", 'data-act="aller" data-v="prieres"'),
      !peut("finances") && action("commandement", "espace", "Mon espace", 'data-act="aller" data-v="espace"'),
      voit("carte") && action("missions", "carte", "Ma carte de membre", 'data-act="aller" data-v="carte"'),
      action("missions", "programmes", "Les programmes", 'data-act="aller" data-v="programmes"'),
      action("spiritualite", "annonces", "Les annonces", 'data-act="aller" data-v="annonces"')
    ].filter(Boolean).slice(0, 4);

    /* 3. Repères chiffrés */
    const stat = (fam, v, n, un, plus) => `<button type="button" class="carte stat repere fam-${fam}" data-act="aller" data-v="${v}">${icone(v)}<b>${n}</b><span>${n > 1 ? plus : un}</span></button>`;
    const mois = MOIS[new Date().getMonth()], nbAnnivMois = actifs().filter((m) => (m.anniv || "").startsWith(pad(new Date().getMonth() + 1))).length;
    const reperes = [
      voit("membres") && stat("commandement", "membres", actifs().length, "membre actif", "membres actifs"),
      anniv && stat("spiritualite", "anniversaires", nbAnnivMois, `anniversaire en ${mois}`, `anniversaires en ${mois}`),
      stat("missions", "agenda", avenir.length, "événement à venir", "événements à venir"),
      voit("prieres") && stat("spiritualite", "prieres", D.prieres.filter((p) => !p.exaucee).length, "sujet de prière", "sujets de prière")
    ].filter(Boolean);

    /* 4. Bandeau : l'image et le texte suivent le prochain rendez-vous. */
    const moment = momentAccueil(prochain), meet = prochain ? lienMeetEvt(prochain.lieu) : "";
    const quand = prochain ? dansTexte(Math.round((parseISO(prochain.date) - aujourdhui()) / 86400000)) : "";
    const prog = prochain && D.programmes.find((p) => p.id === prochain.programme_id && p.debut && p.fin);
    const nomProg = prog ? (estAlpha12(prog.nom) ? "ALPHA 12" : prog.nom) : "", joursProg = prog ? joursDe(prog) : [], rang = prog ? joursProg.indexOf(prochain.date) + 1 : 0;
    const ouverture = prog && prog.debut > iso && prochain.date === prog.debut, enCours = prochain?.heure && instant(prochain.date, prochain.heure) <= Date.now();
    const court = prochain ? esc(nomProg ? prochain.titre.replace(/^al(pha|eph)\s*12\s*[·:–-]\s*/i, "") : prochain.titre) : "";
    const lieu = prochain?.lieu ? (meet ? "Google Meet" : esc(prochain.lieu)) : "", heure = prochain?.heure ? heureGmt(prochain) : "";
    const partage = prochain ? `<a class="btn btn-contour-clair btn-ico" href="${lienWaLibre(texteEvt(prochain))}" target="_blank" rel="noopener" aria-label="Partager ce rendez-vous sur WhatsApp">${icone("partager")}</a>` : "";
    const rejoindre = (texte) => meet ? `<a class="btn btn-or" href="${esc(meet)}" target="_blank" rel="noopener noreferrer">${texte}</a>` : "";
    const agenda = (cls = "btn-contour-clair") => `<button type="button" class="btn ${cls}" data-act="aller" data-v="agenda">Voir l'agenda</button>`;
    const bonjour = `<h1>Bonjour${salut ? ` ${esc(salut)}` : ""}</h1>`;
    const grandeHeure = prochain?.heure ? `${Number(prochain.heure.slice(0, 2))} h${prochain.heure.slice(3, 5) === "00" ? "" : ` ${prochain.heure.slice(3, 5)}`}` : "";
    const quandTexte = [prochain?.date !== iso && prochain && majuscule(dateFr(prochain.date)), rang && !ouverture ? `jour ${rang} sur ${joursProg.length}` : "", heure, lieu].filter(Boolean).join(" · ").replace(/^jour/, "Jour");
    const points = ouverture && joursProg.length <= 14 ? `<ol class="heros-jours" aria-label="Les ${joursProg.length} jours">${joursProg.map((j, i) => `<li class="${i ? D.evenements.some((e) => e.programme_id === prog.id && e.date === j && e.heure) ? "" : "libre" : "premier"}">${Number(j.slice(8))}</li>`).join("")}</ol>` : "";
    let haut, bas;
    if (moment === "lampe") {
      haut = "";
      bas = `${bonjour}<p class="heros-heure">${grandeHeure}</p><p class="heros-titre">${enCours ? `${court}, c'est maintenant` : court}</p><p>${nomProg ? `${esc(nomProg)} · ` : ""}${quandTexte}</p><p class="heros-actions">${rejoindre("Rejoindre la prière")}${meet ? "" : agenda("btn-or")}${partage}</p>`;
    } else if (moment === "assemblee") {
      const soir = instant(prochain.date, prochain.heure).getHours() >= 17;
      haut = `${bonjour}<p class="heros-quand">${enCours ? "C'est maintenant" : prochain.date === iso ? (soir ? "Ce soir" : "Aujourd'hui") : majuscule(quand)}</p><p class="heros-heure">${grandeHeure}</p>`;
      bas = `<p class="heros-titre">${nomProg ? `${esc(nomProg)}<br>` : ""}${court}</p><p>${quandTexte}</p><p class="heros-actions">${rejoindre("Rejoindre la soirée")}${meet ? "" : agenda("btn-or")}${voit("prieres") ? `<button type="button" class="btn btn-contour-clair" data-act="aller" data-v="prieres">Déposer un sujet de prière</button>` : ""}${partage}</p>`;
    } else {
      const titre = !prochain ? "Aucun événement prévu" : ouverture ? `${esc(nomProg)} se lève ${quand}` : `${nomProg ? `${esc(nomProg)}<br>` : ""}${court}`;
      haut = `${bonjour}<p class="heros-titre${titre.length > 34 ? " long" : ""}">${titre}</p>`;
      bas = prochain ? `<p class="heros-etiquette">${ouverture ? "Ouverture" : `Prochain rendez-vous · <b>${quand}</b>`}</p><p>${quandTexte}</p>${points}<p class="heros-actions">${ouverture ? `<button type="button" class="btn btn-or" data-act="aller" data-v="programmes">Préparer mes ${joursProg.length} jours</button>` : rejoindre("Rejoindre la rencontre")}${ouverture ? "" : agenda(meet ? undefined : "btn-or")}${partage}</p>`
        : peut("agenda") ? `<p class="heros-actions"><button type="button" class="btn btn-or" data-act="ajout-evt">Créer un événement</button></p>` : "<p>Les prochaines rencontres s'afficheront ici.</p>";
    }
    const fondation = !f || f.p.dans > 30 ? "" : `<section class="carte fete-mouvement"><span class="grand-nombre">${f.annees}<small>ans</small></span><div><h2>Anniversaire du mouvement</h2><p>${majuscule(dateFr(isoJour(f.p.date)))} · <b>${f.p.dans === 0 ? "c'est aujourd'hui !" : dansTexte(f.p.dans)}</b></p><p class="aide">${esc(fondTxt())}</p></div>${boutonWa(lienWaLibre(messageFondation()), "Partager l'anniversaire du mouvement sur WhatsApp")}</section>`;
    const vitamine = D.ressources.filter((r) => /vitamine spirituelle/i.test(r.titre || "")).sort((a, b) => String(b.cree || b.date || "").localeCompare(String(a.cree || a.date || "")))[0];
    const declare = D.ressources.find((r) => /^je déclare/i.test(r.titre || "") && (r.lien || r.fichier));
    const carteDeclare = declare ? `<button type="button" class="declare" data-act="lire" data-id="${declare.id}"><img src="images/je-declare.webp" alt="" width="760" height="760" loading="lazy"><span class="declare-texte"><small>Prière de combat</small><b>${esc(declare.titre)}</b><span>${esc(declare.auteur || "")}</span><span class="declare-lire">${icone("lire")} Regarder</span></span></button>` : "";
    const carteVitamine = vitamine ? `<button type="button" class="vitamine" data-act="lire" data-id="${vitamine.id}"><img src="images/vitamine.webp" alt="" width="62" height="70"><span><b>${esc(vitamine.titre)}</b>${vitamine.description ? `<small>${esc(vitamine.description)}</small>` : ""}</span>${icone("suite", "ico chevron")}</button>` : "";
    const nbMembres = actifs().length, complets = nbMembres - incompletes;
    const marche = peut("admin") && incompletes ? `<section class="carte-image marche">${decor("marche")}<p class="marche-titre"><b>${nbMembres}</b><span>${nbMembres > 1 ? "membres" : "membre"}<br>en marche</span></p>
      <div class="carte-image-bas"><h2>${pluriel(incompletes, "fiche")} à compléter</h2><p>Date, année et lieu de naissance. ${complets ? `${pluriel(complets, "fiche complète", "fiches complètes")}.` : "Aucune n'est complète."}</p>
      ${nbMembres <= 60 ? `<div class="segments" aria-hidden="true">${Array.from({ length: nbMembres }, (_, i) => `<i${i < complets ? ' class="ok"' : ""}></i>`).join("")}</div>` : `<div class="barre" aria-hidden="true"><i style="width:${complets / nbMembres * 100}%"></i></div>`}
      <button type="button" class="btn btn-or" data-act="aller" data-v="membres" data-completude="incomplete">Compléter ${pluriel(incompletes, "fiche")}</button></div></section>` : "";

    const annivCourt = ({ m, p }) => `<li class="ligne"><span class="date-bloc"><b>${p.date.getDate()}</b><small>${MOIS_COURT[p.date.getMonth()]}</small></span>
      <div class="ligne-corps"><p class="ligne-titre">${esc(nomComplet(m))}</p><p class="ligne-sous">${dansTexte(p.dans)}${m.annee ? ` · ${p.date.getFullYear() - Number(m.annee)} ans` : ""}</p></div></li>`;
    const tete = (titre, v, lien) => `<div class="section-tete"><h2>${titre}</h2><button type="button" class="lien" data-act="aller" data-v="${v}">${lien}</button></div>`;

    return `<div class="accueil">
      <section class="heros moment-${moment}" aria-label="Prochain rendez-vous">${decor(moment, true)}<div class="heros-voile"></div><div class="heros-haut">${haut}</div><div class="heros-bas">${bas}</div>${boutonFilm()}</section>
      ${carteDeclare}${carteVitamine}${fondation}
      ${auj.length ? `<section class="carte fete-jour"><h2>${icone("anniversaires")} Anniversaire${auj.length > 1 ? "s" : ""} aujourd'hui</h2><ul class="liste">${auj.map(ligneAnniv).join("")}</ul></section>` : ""}
      ${blocParcours(!!points)}
      <div class="accueil-duo">
        <div class="accueil-pile">
          ${taches.length ? `<section class="carte"><h2>À faire</h2><ul class="taches">${taches.join("")}</ul></section>` : ""}
          <section aria-labelledby="titre-actions"><h2 id="titre-actions" class="sr-only">Actions rapides</h2><div class="actions-rapides">${actions.join("")}</div></section>
        </div>
        <section class="carte verset"><h2 class="verset-titre">Verset du jour</h2><blockquote>« ${esc(verset)} »</blockquote><p class="verset-ref"><cite>${esc(ref)}</cite> <small>Louis Segond 1910</small></p><div class="verset-gestes"><button type="button" class="btn btn-sm" data-act="bible-ref" data-id="${refV ? `${refV.livre}.${refV.chap}.${refV.v}-${refV.fin}` : "ezk.37.1"}">${icone("bible")} Lire le chapitre</button><button type="button" class="btn btn-sm btn-ghost" data-act="partager-verset">${icone("partager")} Partager</button></div>${bibleD().lu ? `<button type="button" class="lien verset-reprise" data-act="aller" data-v="bible">Reprendre ma lecture : ${esc(refTexte(bibleD().livre, bibleD().chap))}</button>` : ""}</section>
      </div>
      ${marche}
      <section aria-labelledby="titre-reperes"><h2 id="titre-reperes" class="sr-only">Le mouvement en chiffres</h2><div class="reperes">${reperes.join("")}</div></section>
      ${D.annonces.filter((x) => x.epingle).map((x) => `<section class="carte annonce-epinglee"><h2>${icone("epingle")} ${esc(x.titre)}</h2><div class="message-apercu">${avecRefs(esc(x.texte))}</div></section>`).join("")}
      <div class="accueil-duo egal">
        <section class="carte">${tete("Ensuite à l'agenda", "agenda", "Tout l'agenda")}
          ${suite.length ? `<ul class="liste">${suite.slice(0, 3).map((e) => ligneEvt(e)).join("")}</ul>` : `<p class="vide">Pas d'autre rendez-vous pour le moment.</p>`}</section>
        ${!anniv ? "" : `<section class="carte">${tete("Anniversaires à venir", "anniversaires", "Tous les anniversaires")}
          ${bientot.length ? `<ul class="liste">${bientot.slice(0, 4).map(annivCourt).join("")}</ul>` : `<p class="aide">Aucun dans les ${jours} prochains jours.${suivant ? " Le prochain :" : ""}</p>${suivant ? `<ul class="liste">${annivCourt(suivant)}</ul>` : ""}`}</section>`}
      </div>
      ${anniv ? notifBandeau() : ""}</div>`;
  },

  membres() {
    const F = filtres.membres;
    const liste = membresFiltres();
    const incompletes = actifs().filter(m => !ficheComplete(m)).length;
    const nbFiltres = [F.statut, F.implantation, F.completude, F.archives].filter(Boolean).length;
    const impl = [...new Set([...structuresDe("implantation").map((s) => s.nom), ...D.membres.map((m) => m.implantation).filter(Boolean)])];
    const stat = [...new Set([...STATUTS, ...D.membres.map((m) => m.statut).filter(Boolean)])];
    return `
      <div class="tete-page"><h1>Membres</h1>
        ${peut("membres") ? `<button class="btn" data-act="ajout-membre">+ Nouveau membre</button>
        <details class="menu-actions"><summary class="btn btn-ghost" aria-label="Exporter">${icone("plus")}<span>Exporter</span></summary><div class="menu-liste"><button type="button" data-act="export-csv">Exporter tous les actifs (CSV)</button><button type="button" data-act="export-selection">Exporter la sélection</button></div></details>` : ""}</div>
      <div class="recherche"><input type="search" id="f-q" placeholder="Nom, téléphone, fonction…" value="${esc(F.q)}" aria-label="Rechercher un membre">
        <button type="button" class="btn btn-ghost" id="f-filtres" data-act="basculer-filtres" aria-expanded="${F.ouvert}" aria-controls="f-corps">Filtres${nbFiltres ? ` <span class="compteur">${nbFiltres}<span class="sr-only"> actifs</span></span>` : ""}</button>
        <div class="filtres-corps" id="f-corps"${F.ouvert ? "" : " hidden"}><div><label for="f-statut">Statut</label><select id="f-statut"><option value="">Tous les statuts</option>${stat.map((s) => `<option ${s === F.statut ? "selected" : ""}>${esc(s)}</option>`).join("")}</select></div>
          <div><label for="f-impl">Implantation</label><select id="f-impl"><option value="">Toutes les implantations</option>${impl.map((s) => `<option ${s === F.implantation ? "selected" : ""}>${esc(s)}</option>`).join("")}</select></div>
          ${peut("membres") ? `<div><label for="f-completude">Fiches</label><select id="f-completude"><option value="">Toutes les fiches</option><option value="complete" ${F.completude === "complete" ? "selected" : ""}>Fiches complètes</option><option value="incomplete" ${F.completude === "incomplete" ? "selected" : ""}>Fiches incomplètes</option></select></div>` : ""}
          <label class="case"><input type="checkbox" id="f-archives" ${F.archives ? "checked" : ""}> Voir les archivés</label>
          ${nbFiltres ? `<button type="button" class="lien" data-act="effacer-filtres">Effacer les filtres</button>` : ""}</div></div>
      <section class="carte"><p class="aide" role="status">${pluriel(liste.length, "membre affiché", "membres affichés")}${peut("membres") && incompletes ? ` · ${pluriel(incompletes, "fiche")} à compléter (date, année et lieu de naissance)` : ""}</p>
        ${liste.length ? `<ul class="liste compacte deux">${liste.map((m) => `
          <li class="ligne cliquable" data-act="fiche-membre" data-id="${m.id}">
            ${pastille(m)}
            <div class="ligne-corps"><p class="ligne-titre"><button type="button" class="nom-fiche" data-act="fiche-membre" data-id="${m.id}" aria-label="Voir la fiche de ${esc(nomComplet(m))}">${esc(nomComplet(m))}</button></p>
              <p class="ligne-sous">${m.statut ? `<span class="etiquette">${esc(m.statut)}</span> ` : ""}${[m.fonction && m.fonction !== m.statut && esc(m.fonction), m.implantation && esc(m.implantation)].filter(Boolean).join(" · ")}</p>
              <p class="ligne-sous">${m.anniv ? `<span class="avec-ico">${icone("anniversaires")}${jourMois(m.anniv)}${m.annee ? " " + m.annee : ""}</span>` : peut("membres") ? '<span class="a-completer">Anniversaire à renseigner</span>' : ""}</p></div>
            <span class="ligne-actions">${m.telephone ? `<a class="btn btn-ghost btn-ico grand-ecran" href="tel:${esc(String(m.telephone).replace(/\s/g, ""))}" aria-label="Appeler ${esc(prenom(m))}">${icone("telephone")}</a>${boutonWa(lienWa(m.telephone, ""), `Écrire à ${prenom(m)} sur WhatsApp`)}` : ""}</span>
          </li>`).join("")}</ul>` : etatVide("membres", "Aucun membre ne correspond.")}
      </section>`;
  },

  anniversaires() {
    const avecDate = actifs().filter((m) => m.anniv), sansDate = actifs().filter((m) => !m.anniv).sort(triNom);
    const prochains = anniversairesAVenir(30), f = fondationInfo();
    const mois = filtres.anniversaires.mois ?? new Date().getMonth();
    const parMois = MOIS.map((nom, i) => ({ nom, liste: avecDate.filter((m) => m.anniv.startsWith(pad(i + 1))).sort((a, b) => a.anniv.localeCompare(b.anniv)) }));
    const max = Math.max(...parMois.map((x) => x.liste.length), 1), du = parMois[mois];
    return `${tete("Anniversaires", "", `<button class="btn btn-or" data-act="export-ics-anniv">${icone("agenda")} Rappels dans mon agenda</button>${menuPlus("", [itemMenu("cloche", "Notifications sur ce téléphone", "aller", "", 'data-v="reglages" data-onglet="rappels"')])}`)}
      <p class="sous-page">Le fichier « Rappels » s'ouvre sur le téléphone : une alerte à 8 h, chaque année, même application fermée.</p>
      <div class="duo"><div class="pile">
        ${f ? `<section class="carte fete-mouvement"><span class="grand-nombre">${f.annees}<small>ans</small></span><div><h2>Anniversaire du mouvement</h2><p>${majuscule(dateFr(isoJour(f.p.date)))} · <b>${f.p.dans === 0 ? "c'est aujourd'hui !" : dansTexte(f.p.dans)}</b></p><p class="aide">${esc(fondTxt())}</p></div>${boutonWa(lienWaLibre(messageFondation()), "Partager l'anniversaire du mouvement sur WhatsApp")}</section>` : `<section class="carte"><p>Date de fondation non renseignée.</p></section>`}
        <section class="carte"><h2>Les 30 prochains jours</h2>${prochains.length ? `<ul class="liste compacte">${prochains.map(ligneAnniv).join("")}</ul>` : etatVide("anniversaires", "Aucun anniversaire dans les 30 prochains jours.")}</section>
      </div><div class="pile">
        <section class="carte"><h2>Toute l'année</h2><p class="aide">Touchez un mois pour voir ses anniversaires.</p>
          <div class="annee-mois" role="group" aria-label="Anniversaires par mois">${parMois.map((mo, i) => `<button type="button" data-act="mois-anniv" data-v="${i}" aria-pressed="${i === mois}" aria-label="${majuscule(mo.nom)} : ${pluriel(mo.liste.length, "anniversaire")}"><span>${MOIS_COURT[i]}</span><i aria-hidden="true"><u style="height:${(mo.liste.length / max) * 100}%"></u></i><b>${mo.liste.length}</b></button>`).join("")}</div>
          <h3 class="mois-titre">${majuscule(du.nom)} <small>${pluriel(du.liste.length, "anniversaire")}</small></h3>
          ${du.liste.length ? `<ul class="liste compacte">${du.liste.map((m) => `<li class="ligne"><span class="date-bloc"><b>${Number(m.anniv.slice(3))}</b><small>${MOIS_COURT[mois]}</small></span><div class="ligne-corps"><p class="ligne-titre">${esc(nomComplet(m))}</p><p class="ligne-sous">${esc(m.fonction || m.statut || "")}</p></div><span class="ligne-actions"><button class="btn btn-ico" data-act="affiche" data-id="${m.id}" aria-label="Affiche d'anniversaire de ${esc(nomComplet(m))}">${icone("image")}</button></span></li>`).join("")}</ul>` : `<p class="aide">Aucun anniversaire enregistré ce mois-là.</p>`}</section>
        ${sansDate.length ? `<details class="carte repli"><summary><h2>Dates manquantes</h2><span class="nb">${sansDate.length}</span></summary><p class="aide">${peut("membres") ? "Envoyez à chacun un lien « Complète ta fiche » : il remplit lui-même sa date et son lieu de naissance." : "Ces fiches doivent être complétées par un responsable."}</p>
          <ul class="liste compacte">${sansDate.map((m) => `<li class="ligne">${pastille(m)}<div class="ligne-corps"><p class="ligne-titre">${esc(nomComplet(m))}</p></div>${peut("membres") ? `<span class="ligne-actions"><button class="btn btn-sm" data-act="lien-fiche" data-id="${m.id}">Envoyer le lien</button></span>` : ""}</li>`).join("")}</ul></details>` : ""}
      </div></div>`;
  },

  agenda() {
    const F = filtres.agenda, iso = isoJour(aujourdhui());
    const avenir = D.evenements.filter((e) => e.date >= iso).sort(triEvt), passes = D.evenements.filter((e) => e.date < iso).sort(triEvt).reverse();
    const absents = peut("agenda") ? absentsARecontacter() : null;
    const liste = [["avenir", "À venir", avenir.length], ["passes", "Passés", passes.length], ...(absents ? [["absents", "À recontacter", absents.liste.length]] : [])];
    const ong = choisirOnglet("agenda", liste), LIM = 10;
    const bloc = (l, tout, act, vide) => l.length ? `${agendaParJour(tout ? l : l.slice(0, LIM), true)}${l.length > LIM && !tout ? `<button class="btn btn-ghost voir-tout" data-act="${act}">Voir les ${l.length} rencontres</button>` : ""}` : vide;
    const duJour = F.jour ? D.evenements.filter((e) => e.date === F.jour).sort(triEvt) : null;
    return `${tete("Agenda et présences", "", `${peut("agenda") ? `<button class="btn" data-act="ajout-evt">+ Événement</button>` : ""}${menuPlus("", [itemMenu("agenda", "Exporter vers mon agenda", "export-ics-evt")])}`)}
      <div class="duo agenda-duo"><div>${calendrierMois(F.mois, F.jour)}</div><div>
      ${duJour ? `<section class="carte"><div class="section-tete"><h2>${majuscule(dateFr(F.jour))}</h2><button type="button" class="lien" data-act="jour-agenda" data-v="">Tout afficher</button></div><ul class="liste compacte">${duJour.map((e) => ligneEvt(e, true, true)).join("")}</ul></section>`
        : `${ongletsPage("agenda", ong, liste, "Rencontres")}
      <section class="carte">${ong === "avenir" ? bloc(avenir, F.tout, "voir-avenir", etatVide("agenda", "Aucune rencontre à venir.", peut("agenda") ? `<button class="btn" data-act="ajout-evt">Programmer une rencontre</button>` : ""))
        : ong === "passes" ? bloc(passes, F.passes, "voir-passes", etatVide("agenda", "Aucune rencontre passée."))
        : `<h2>À recontacter</h2><p class="aide">Absents aux ${absents.n} derniers rassemblements pointés.</p>${absents.liste.length ? `<ul class="liste compacte">${absents.liste.map((m) => `<li class="ligne">${pastille(m)}<div class="ligne-corps"><p class="ligne-titre">${esc(nomComplet(m))}</p><p class="ligne-sous">Assiduité : ${assiduite(m.id).texte}</p></div>${m.telephone ? `<span class="ligne-actions">${boutonWa(lienWa(m.telephone, `Bonjour ${prenom(m)}, tu nous as manqué ces derniers temps au ${C().nomCourt}. Comment vas-tu ? Nous prions pour toi. 🙏`), `Prendre des nouvelles de ${prenom(m)} sur WhatsApp`)}</span>` : ""}</li>`).join("")}</ul>` : etatVide("coche", "Tout le monde était là au moins une fois. Gloire à Dieu !")}`}</section>`}
      </div></div>`;
  },

  prieres() {
    const ouvertes = D.prieres.filter((p) => !p.exaucee), exaucees = D.prieres.filter((p) => p.exaucee), F = filtres.prieres;
    const liste = [["cours", "En cours", ouvertes.length], ["exaucees", "Exaucées", exaucees.length]], ong = choisirOnglet("prieres", liste);
    const carte = (p) => {
      const n = D.priants.filter((x) => x.priere_id === p.id).length, moi = D.priants.some((x) => x.priere_id === p.id && x.compte === session.user.id), gerer = p.auteur === session.user.id || peut("contenu");
      return `<article class="carte priere ${p.exaucee ? "exaucee" : ""}"><div class="priere-tete"><p><b>${esc(p.nom_affiche || "Anonyme")}</b><small>${dateCourte(p.cree)}</small></p>${p.exaucee ? '<span class="etiquette or">Exaucée</span>' : ""}${gerer ? menuPlus("sujet de prière", [!p.exaucee && itemMenu("coche", "Marquer exaucée", "exaucee", p.id), itemMenu("supprimer", "Supprimer", "suppr-priere", p.id, 'class="danger"')]) : ""}</div>
        <p class="priere-sujet">${esc(p.sujet)}</p>${p.temoignage ? `<div class="message-apercu"><b>Témoignage</b>\n${esc(p.temoignage)}</div>` : ""}
        <div class="priere-pied">${!p.exaucee ? `<button class="btn ${moi ? "" : "btn-ghost"}" data-act="je-prie" data-id="${p.id}" aria-pressed="${moi}">${icone(moi ? "coche" : "prieres")} ${moi ? "Je prie" : "Je vais prier"}</button>` : ""}<span class="aide">${n ? pluriel(n, p.exaucee ? "personne a prié" : "personne prie", p.exaucee ? "personnes ont prié" : "personnes prient") : p.exaucee ? "" : "Soyez le premier à prier"}</span></div></article>`;
    };
    const montre = ong === "cours" ? ouvertes : exaucees;
    return `${tete("Mur de prières", "Les sujets sont visibles par tous les membres connectés.", `<button class="btn" id="btn-priere" data-act="basculer-priere" aria-expanded="${F.ouvert}" aria-controls="depot-priere">+ Déposer un sujet</button>`)}
      <section class="carte" id="depot-priere"${F.ouvert ? "" : " hidden"}><form id="form-priere"><label for="pr-sujet">Votre sujet</label><textarea id="pr-sujet" name="sujet" required maxlength="1500" placeholder="Pour quoi voulez-vous que la famille prie ?"></textarea>
          <label class="case"><input type="checkbox" name="anonyme"> Rester anonyme</label><p class="actions-media"><button class="btn" type="submit">Déposer</button></p></form></section>
      ${ongletsPage("prieres", ong, liste, "Sujets de prière")}
      ${montre.length ? `<div class="mur">${montre.map(carte).join("")}</div>` : `<section class="carte">${etatVide("prieres", ong === "cours" ? "Aucun sujet en cours. Confiez le vôtre à la famille." : "Les prières exaucées et leurs témoignages apparaîtront ici.")}</section>`}`;
  },

  finances() {
    const F = filtres.finances, ym = F.mois, annee = ym.slice(0, 4), moisIdx = Number(ym.slice(5)) - 1;
    const duMois = D.operations.filter(o => String(o.date).slice(0, 7) === ym).sort((a, b) => String(b.date).localeCompare(String(a.date)));
    const deLAnnee = D.operations.filter(o => String(o.date).startsWith(annee));
    const cotis = actifs().sort(triNom).map(m => ({ m, paye: cotisationPayee(m.id, ym), attendu: cotisationAttendue(m, ym) }));
    const eligibles = cotis.filter(c => c.attendu > 0), aJour = eligibles.filter(c => c.paye >= c.attendu), aConfirmer = cotis.filter(c => c.attendu === null);
    const groupes = [["relancer", "À régler", eligibles.filter(c => c.paye < c.attendu)], ["ajour", "À jour", aJour], ["confirmer", "À confirmer", aConfirmer], ["non", "Non exigibles", cotis.filter(c => c.attendu === 0)]];
    const groupe = groupes.find(([k, , l]) => k === F.groupe && l.length) || groupes.find(([, , l]) => l.length) || groupes[0];
    const devises = [...new Set(["XOF", ...D.operations.map(deviseOperation).filter(Boolean)])];
    const parCat = (ops, sens) => Object.entries(ops.filter(o => o.sens === sens).reduce((acc, o) => { acc[o.categorie] = (acc[o.categorie] || 0) + Number(o.montant); return acc; }, {}));
    const demandes = D.demandes_assistance.length;
    const liste = [["bilan", "Bilan"], ["cotisations", "Cotisations"], ["operations", "Opérations", duMois.length], ["assistance", "Assistance", demandes || null]], ong = choisirOnglet("finances", liste);
    const ligneCotis = ({ m, paye, attendu }) => `<li class="ligne">${pastille(m, paye ? "" : "gris")}<div class="ligne-corps"><p class="ligne-titre">${esc(nomComplet(m))}</p><p class="ligne-sous">${paye > 0 && paye < attendu ? `<span class="etiquette or">Partiel : ${argent(paye)}</span> Reste ${argent(attendu - paye)}` : attendu > 0 ? (paye >= attendu ? `Payé : ${argent(paye)}` : `${argent(attendu)} dus`) : `${paye ? `Payé : ${argent(paye)} · ` : ""}${attendu === null ? "Date de validation à renseigner" : "Aucun montant exigible"}`}</p></div>
      <span class="ligne-actions">${attendu > 0 && paye < attendu ? `<button class="btn btn-sm" data-act="ajout-cotis" data-id="${m.id}">Enregistrer</button>${menuPlus(nomComplet(m), [m.telephone && itemWa("Relancer sur WhatsApp", lienWa(m.telephone, messageCotisation(m, ym))), itemMenu("agenda", "Historique", "historique-cotis", m.id)])}` : `<button class="btn btn-sm btn-ghost" data-act="historique-cotis" data-id="${m.id}">Historique</button>`}</span></li>`;
    return `${tete("Finances", "", `<button class="btn" data-act="ajout-op" data-v="entree">+ Entrée</button><button class="btn btn-sortie" data-act="ajout-op" data-v="sortie">− Dépense</button>${menuPlus("", [itemMenu("telecharger", `Exporter ${annee} (CSV)`, "export-ops"), itemMenu("agenda", "Journal des opérations", "journal-ops")])}`)}
      <div class="mois-choix"><button type="button" class="btn btn-ghost btn-ico" data-act="mois-fin" data-v="-1" aria-label="Mois précédent">${icone("retour")}</button><input type="month" id="fin-mois" value="${esc(ym)}" aria-label="Mois"><button type="button" class="btn btn-ghost btn-ico" data-act="mois-fin" data-v="1" aria-label="Mois suivant">${icone("suite")}</button></div>
      ${ongletsPage("finances", ong, liste, "Parties des finances")}
      ${pagePartie("bilan", ong, `${devises.map(devise => {
        const ops = l => l.filter(o => deviseOperation(o) === devise), mois = ops(duMois), annuel = ops(deLAnnee), caisse = ops(D.operations), fmt = v => argent(v, devise);
        const e = sommeOps(mois, "entree"), s = sommeOps(mois, "sortie"), serie = sens => MOIS.map((_, i) => sommeOps(annuel.filter(o => String(o.date).slice(5, 7) === pad(i + 1)), sens));
        return `<section class="carte bilan-devise"><h2>Bilan ${libelleDevise(devise)}</h2>
          <div class="synthese"><div class="synthese-solde"><span>Solde de ${moisFr(ym)}</span><b class="${e - s < 0 ? "rouge-t" : ""}">${e - s < 0 ? "−" : ""}${fmt(Math.abs(e - s))}</b></div>
            <dl><div class="s-entree"><dt>Entrées</dt><dd>${fmt(e)}</dd></div><div class="s-sortie"><dt>Dépenses</dt><dd>${fmt(s)}</dd></div><div><dt>Caisse depuis le début</dt><dd>${fmt(sommeOps(caisse, "entree") - sommeOps(caisse, "sortie"))}</dd></div></dl></div>
          ${annuel.length ? `<div class="grille-2 bilan-graphes">${graphDouble({ titre: `Entrées et dépenses par mois, ${annee}`, entrees: serie("entree"), sorties: serie("sortie"), actif: moisIdx, fmt })}
            <div class="repartition"><h3>D'où vient l'argent en ${annee}</h3>${barres(parCat(annuel, "entree"), fmt, "entree")}<h3>À quoi il sert</h3>${barres(parCat(annuel, "sortie"), fmt, "sortie")}</div></div>` : `<p class="aide">Aucune opération en ${annee}. Le graphique apparaîtra dès la première saisie.</p>`}</section>`;
      }).join("")}${D.operations.some(o => !deviseOperation(o)) ? `<p class="aide">Les opérations sans devise sont exclues des bilans. Ouvrez l’opération pour confirmer sa devise.</p>` : ""}`)}
      ${pagePartie("cotisations", ong, `<section class="carte"><h2>Cotisations de ${moisFr(ym)}</h2>
        ${eligibles.length ? jauge(aJour.length, eligibles.length) : ""}<p class="aide">${aJour.length} sur ${eligibles.length} membres exigibles à jour · ${aConfirmer.length} à confirmer · ${groupes[3][2].length} non exigibles</p>
        <div class="puces" role="group" aria-label="Filtrer les cotisations">${groupes.map(([k, l, g]) => `<button type="button" data-act="groupe-cotis" data-v="${k}" aria-pressed="${k === groupe[0]}"${g.length ? "" : " disabled"}>${l} <span class="nb">${g.length}</span></button>`).join("")}</div>
        <ul class="liste compacte">${groupe[2].map(ligneCotis).join("")}</ul></section>`)}
      ${pagePartie("operations", ong, `<section class="carte"><h2>Opérations de ${moisFr(ym)}</h2>${duMois.length ? `<ul class="liste compacte">${duMois.map((o) => ligneOp(o)).join("")}</ul>` : etatVide("finances", "Aucune opération ce mois-ci.")}<p class="aide">Seuls le Leader et la SG / TG saisissent, modifient ou suppriment une opération. Chaque action est gardée au journal avec son auteur.</p></section>`)}
      ${pagePartie("assistance", ong, aidesDirection())}`;
  },

  espace() { return vueEspace(); },

  bible: () => vueBible(),

  bibliotheque() {
    const F = filtres.biblio, q = norm(F.q);
    const liste = D.ressources.filter((r) => !F.type || r.type === F.type).filter((r) => !q || norm([r.titre, r.auteur, r.categorie, r.description, r.fichier_nom].join(" ")).includes(q));
    const types = [...new Set([...TYPES_RES, ...D.ressources.map((r) => r.type)])].map((t) => [t, D.ressources.filter((r) => r.type === t).length]).filter(([t, n]) => n || t === F.type);
    const ico = { Enseignement: "bibliotheque", Livre: "bibliotheque", Document: "document", PDF: "document", Audio: "audio", Vidéo: "video", Image: "image", Lien: "lien", Chant: "audio" };
    return `${tete("Bibliothèque", "Enseignements, livres, audios et vidéos, réservés aux comptes validés.", peut("contenu") ? `<button class="btn" data-act="ajout-res">+ Nouvelle ressource</button>` : "")}
      <div class="recherche"><input type="search" id="r-q" placeholder="Titre, auteur, thème…" value="${esc(F.q)}" aria-label="Rechercher une ressource"></div>
      ${types.length > 1 ? `<div class="puces" role="group" aria-label="Type de ressource"><button type="button" data-act="type-biblio" data-v="" aria-pressed="${!F.type}">Tout <span class="nb">${D.ressources.length}</span></button>${types.map(([t, n]) => `<button type="button" data-act="type-biblio" data-v="${esc(t)}" aria-pressed="${t === F.type}">${esc(t)} <span class="nb">${n}</span></button>`).join("")}</div>` : ""}
      ${liste.length ? `<ul class="ressources">${liste.map((r) => `<li class="carte ressource"><span class="tuile-ico">${icone(ico[r.type] || "document")}</span>
          <div class="ligne-corps"><p class="sur-titre">${esc(r.type || "Ressource")}</p><p class="ligne-titre">${esc(r.titre)}</p><p class="ligne-sous">${[r.auteur && esc(r.auteur), r.categorie && r.categorie !== r.type && esc(r.categorie), r.fichier && esc(formatTaille(r.fichier_taille))].filter(Boolean).join(" · ")}</p>${r.description ? `<p class="ressource-texte">${avecRefs(esc(r.description))}</p>` : ""}</div>
          ${menuPlus(r.titre, [itemMenu("partager", "Partager sur WhatsApp", "wa-res", r.id), peut("contenu") && itemMenu("modifier", "Modifier", "edit-res", r.id)])}
          ${r.fichier || r.lien ? `<button class="btn btn-ghost" data-act="lire" data-id="${r.id}">${r.fichier || lecteur(r.lien) ? `${icone("lire")} Lire / télécharger` : `${icone("lien")} Ouvrir`}</button>` : ""}</li>`).join("")}</ul>`
        : `<section class="carte">${etatVide("bibliotheque", q || F.type ? "Aucune ressource ne correspond à cette recherche." : "La bibliothèque est encore vide.", !q && !F.type && peut("contenu") ? `<button class="btn" data-act="ajout-res">Ajouter la première ressource</button>` : "")}</section>`}`;
  },

  programmes() {
    const mon = profil.membre_id, auj = isoJour(aujourdhui()), jours = (a, b) => Math.round((parseISO(b) - parseISO(a)) / 864e5);
    return `${tete("Programmes", "Les parcours du mouvement, leurs séances et la progression de chacun.", peut("contenu") ? `<button class="btn" data-act="ajout-prog">+ Programme</button>` : "")}
      ${D.programmes.length ? `<div class="programmes">${D.programmes.map((p) => {
        const ins = D.inscriptions.filter((i) => i.programme_id === p.id), moi = mon && ins.find((i) => i.membre_id === mon);
        const moy = ins.length ? Math.round(ins.reduce((s, i) => s + (i.progression || 0), 0) / ins.length) : 0;
        const seances = D.evenements.filter(e => e.programme_id === p.id).sort(triEvt), prochaines = seances.filter(e => e.date >= auj);
        const pointages = seances.filter(e => nbPresents(e.id)), presences = pointages.filter(e => D.presences.some(a => a.evenement_id === e.id && a.membre_id === mon)).length;
        const nom = /^al(pha|eph)\s*12$/i.test(p.nom.trim()) ? "ALPHA 12" : p.nom;
        const fini = p.actif === false || (p.fin && p.fin < auj), encours = !fini && p.debut && p.debut <= auj;
        const etat = fini ? ["gris", "Terminé"] : encours ? ["mission", p.fin ? `Jour ${jours(p.debut, auj) + 1} sur ${jours(p.debut, p.fin) + 1}` : "En cours"] : p.debut ? ["or", `Commence ${dansTexte(jours(auj, p.debut))}`] : null;
        return `<section class="carte programme"><div class="programme-tete">${estAlpha12(p.nom) ? '<img class="alpha12-programme-logo" src="alpha-12-logo-2027.png" width="64" height="64" alt="Logo officiel ALPHA 12" loading="lazy">' : `<span class="tuile-ico grande">${icone("programmes")}</span>`}<div><h2>${esc(nom)}</h2>${etat ? `<span class="etiquette ${etat[0]}">${etat[1]}</span>` : ""}</div>${menuPlus(nom, [itemMenu("partager", "Partager sur WhatsApp", "wa-prog", p.id), peut("contenu") && itemMenu("modifier", "Modifier", "edit-prog", p.id)])}</div>
          ${p.description ? `<p>${avecRefs(esc(p.description))}</p>` : ""}
          ${p.debut || p.responsable ? `<p class="ligne-sous">${[p.debut && `${p.fin ? "Du" : "Dès le"} ${dateCourte(p.debut)}${p.fin ? ` au ${dateCourte(p.fin)}` : ""}`, p.responsable && `Responsable : ${esc(p.responsable)}`].filter(Boolean).join(" · ")}</p>` : ""}
          ${encours && p.fin ? `<div class="barre" aria-hidden="true"><i style="width:${Math.round((jours(p.debut, auj) + 1) / (jours(p.debut, p.fin) + 1) * 100)}%"></i></div>` : ""}
          ${moi ? `<div class="mon-suivi"><p><b>Ma progression</b> ${moi.progression || 0} % · ${esc(moi.statut)}</p><div class="barre" aria-hidden="true"><i style="width:${moi.progression || 0}%"></i></div>${pointages.length ? `<p class="aide">Vos présences : ${presences} / ${pointages.length} séances pointées.</p>` : ""}</div>` : ""}
          <h3>Prochaines séances</h3>${prochaines.length ? `<ul class="liste compacte">${prochaines.slice(0, 2).map(e => ligneEvt(e)).join("")}</ul>${prochaines.length > 2 ? `<details><summary>Voir les ${prochaines.length - 2} autres</summary><ul class="liste compacte">${prochaines.slice(2).map(e => ligneEvt(e)).join("")}</ul></details>` : ""}` : '<p class="aide">Date communiquée bientôt.</p>'}
          ${peut("contenu") ? `<div class="programme-pied"><button class="btn btn-ghost" data-act="inscrits" data-id="${p.id}">Inscriptions et suivi</button><span class="aide">${pluriel(ins.length, "inscrit")}${ins.length ? ` · ${moy} % en moyenne` : ""}</span></div>` : ""}</section>`;
      }).join("")}</div>` : `<section class="carte">${etatVide("programmes", "Aucun programme pour le moment.", peut("contenu") ? `<button class="btn" data-act="ajout-prog">Créer le premier programme</button>` : "")}</section>`}`;
  },

  annonces() {
    const liste = [...D.annonces].sort((a, b) => (b.epingle - a.epingle) || (b.date || "").localeCompare(a.date || ""));
    return `${tete("Annonces", "", peut("contenu") ? `<button class="btn" data-act="ajout-ann">+ Annonce</button>` : "")}
      ${liste.length ? `<div class="mur">${liste.map((a) => `<article class="carte annonce${a.epingle ? " epinglee" : ""}"><div class="priere-tete"><div><p class="sur-titre">${a.epingle ? `${icone("epingle")} Épinglée · ` : ""}${a.date ? dateCourte(a.date) : ""}</p><h2>${esc(a.titre)}</h2></div>${menuPlus(a.titre, [itemMenu("partager", "Partager autrement", "partager-ann", a.id), peut("contenu") && itemMenu("modifier", "Modifier", "edit-ann", a.id)])}</div>
        <p class="annonce-texte">${esc(a.texte)}</p><a class="btn btn-wa contour" href="${lienWaLibre(texteAnnonce(a))}" target="_blank" rel="noopener">Diffuser sur WhatsApp</a></article>`).join("")}</div>`
        : `<section class="carte">${etatVide("annonces", "Aucune annonce pour le moment.", peut("contenu") ? `<button class="btn" data-act="ajout-ann">Rédiger une annonce</button>` : "")}</section>`}`;
  },

  organisation() {
    const a = actifs(), compte = (f) => Object.entries(a.reduce((acc, m) => { const k = f(m) || "Non renseigné"; acc[k] = (acc[k] || 0) + 1; return acc; }, {}));
    const pointes = evenementsPointes(), moyenne = pointes.length ? Math.round(pointes.reduce((s, e) => s + nbPresents(e.id), 0) / pointes.length) : 0;
    const complet = a.length ? Math.round(a.filter((m) => m.anniv && m.annee && m.lieu_naissance).length / a.length * 100) : 0;
    const bloc = (type, titre) => { const l = structuresDe(type); return `<div class="section-tete"><h2>${titre} <span class="nb">${l.length}</span></h2>${peut("admin") ? `<button class="btn btn-ghost" data-act="ajout-struct" data-v="${type}">+ Ajouter</button>` : ""}</div>
      ${l.length ? `<ul class="poles">${l.map((s) => { const r = membre(s.responsable_id), mb = membresDe(s).sort(triNom); return `<li class="carte pole">${type === "pole" && LOGOS_POLES[s.code] ? `<img class="pole-logo" src="${LOGOS_POLES[s.code]}" alt="Logo du pôle ${esc(s.nom)}" width="72" height="72" loading="lazy"><div class="ligne-corps"><p class="sur-titre">${esc(s.code)}</p>` : `<span class="pole-code${type === "pole" ? " or" : ""}">${esc(s.code || "•")}</span><div class="ligne-corps">`}<p class="ligne-titre">${esc(s.nom)}</p><p class="ligne-sous">${r ? `Responsable : ${esc(nomComplet(r))}` : "Responsable à désigner"}</p>${s.description ? `<p class="ligne-sous">${esc(s.description)}</p>` : ""}</div>${peut("admin") ? `<button class="btn btn-ghost btn-ico" data-act="edit-struct" data-id="${s.id}" aria-label="Modifier ${esc(s.nom)}">${icone("modifier")}</button>` : ""}
        <button type="button" class="pole-membres" data-act="voir-struct" data-id="${s.id}"${mb.length ? "" : " disabled"}>${mb.length ? `<span class="pile-avatars" aria-hidden="true">${mb.slice(0, 4).map((m) => pastille(m)).join("")}</span>` : ""}<span>${mb.length ? pluriel(mb.length, "membre") : "Aucun membre rattaché"}</span>${mb.length ? icone("suite", "ico chevron") : ""}</button></li>`; }).join("")}</ul>` : `<section class="carte"><p class="aide">Rien d'enregistré pour l'instant.</p></section>`}`; };
    const der = pointes.slice(0, 8).reverse(), entrees = compte((m) => m.adhesion ? m.adhesion.slice(0, 4) : "").filter(([k]) => k !== "Non renseigné").sort((x, y) => x[0].localeCompare(y[0]));
    const g = (titre, html) => `<section class="carte"><h2>${titre}</h2>${html}</section>`;
    const liste = [["structure", "Pôles et implantations"], ["stats", "Statistiques"]], ong = choisirOnglet("organisation", liste);
    const pays = structuresDe("implantation").map((x) => esc(x.nom));
    return `${tete("Organisation")}
      <section class="carte-image nations">${decor("nations")}<div class="carte-image-bas"><h2>D'Abidjan aux nations</h2>${pays.length ? `<ul>${pays.map((x) => `<li>${x}</li>`).join("")}</ul>` : ""}</div>${boutonFilm()}</section>
      <div class="reperes-page"><div class="repere-page"><b>${a.length}</b><span>${a.length > 1 ? "membres actifs" : "membre actif"}</span></div><div class="repere-page"><b>${structuresDe("implantation").length}</b><span>implantations</span></div><div class="repere-page"><b>${moyenne || "–"}</b><span>présents en moyenne</span></div>${peut("membres") ? `<div class="repere-page"><b>${complet} %</b><span>fiches complètes</span></div>` : ""}</div>
      ${ongletsPage("organisation", ong, liste, "Parties de l'organisation")}
      ${ong === "structure" ? `${bloc("pole", "Les pôles")}${bloc("implantation", "Les implantations")}` : `<div class="grille-2">
        ${g("Membres par implantation", barres(compte((m) => m.implantation)))}${g("Membres par pôle", barres(compte((m) => m.pole)))}${g("Statuts", barres(compte((m) => m.statut)))}
        ${peut("membres") ? g("Hommes et femmes", parts(compte((m) => m.sexe))) : ""}
        ${g("Présences aux derniers rassemblements", der.length ? graphColonnes({ titre: "Présents et visiteurs", valeurs: der.map((e) => nbPresents(e.id) + (e.visiteurs || 0)), axe: der.map((e) => { const d = parseISO(e.date); return `${d.getDate()}/${d.getMonth() + 1}`; }), noms: der.map((e) => `${dateCourte(e.date)}, ${e.titre}`), fmt: String, invite: "Touchez une colonne pour lire la rencontre." }) : etatVide("agenda", "Pointez une rencontre pour voir la courbe des présences."))}
        ${peut("membres") ? g("Entrées dans le mouvement", entrees.length ? graphColonnes({ titre: "Nouveaux membres par année", valeurs: entrees.map((e) => e[1]), axe: entrees.map((e) => e[0]), noms: entrees.map((e) => e[0]), fmt: (v) => pluriel(v, "membre"), invite: "Touchez une année pour lire sa valeur." }) : etatVide("membres", "Renseignez les dates d'entrée sur les fiches pour voir cette évolution.")) : ""}</div>`}`;
  },

  carte() {
    const m = membre(profil.membre_id);
    return `${tete("Ma carte de membre", m ? "Présentez-la sur votre téléphone ou imprimez-la. Le QR code contient votre matricule." : "")}
      ${m ? `<section class="carte scene-carte"><canvas id="canvas-carte" class="apercu-carte" width="1016" height="640" aria-label="Carte de membre"></canvas><p id="carte-etat" class="aide" role="status">Préparation de la carte…</p>
        <p class="actions-media"><button class="btn btn-or" data-act="carte-telecharger" data-id="${m.id}" disabled>${icone("telecharger")} Télécharger</button><button class="btn btn-ghost" data-act="carte-partager" data-id="${m.id}" disabled>${icone("partager")} Partager</button></p></section>`
        : `<section class="carte">${etatVide("carte", "Votre compte n'est pas encore relié à votre fiche de membre. Un administrateur peut le faire dans Réglages › Comptes.")}</section>`}`;
  },

  reglages() {
    const c = C(); const fin = D.reglages.finances; const msg = D.reglages.messages;
    const enAttente = D.profils.filter((p) => p.role === "attente");
    const autres = D.profils.filter((p) => p.role !== "attente");
    const ligneCompte = (p) => `<li class="ligne"><span class="pastille ${p.role === "attente" ? "or" : ""}">${esc((p.nom || p.email || "?")[0].toUpperCase())}</span>
      <div class="ligne-corps"><p class="ligne-titre">${esc(p.nom || "(sans nom)")}</p><p class="ligne-sous">${esc(p.email)} · <span class="etiquette">${ROLES[p.role] || p.role}</span>${p.email_verifie ? "" : '<span class="etiquette or">E-mail non vérifié</span>'}${p.membre_id ? ` · fiche : ${esc(nomComplet(membre(p.membre_id)))}` : " · aucune fiche liée"}</p></div>
      ${peut("admin") ? `<span class="ligne-actions"><button class="btn btn-sm ${p.role === "attente" ? "btn-fort" : ""}" data-act="gerer-compte" data-id="${p.id}">${p.role === "attente" ? "Valider" : "Modifier"}</button></span>` : ""}</li>`;
    const ancien = localStorage.getItem("sde-gestion-v1");
    const onglets = [["compte", "Mon compte"], ["rappels", "Rappels"], ...(peut("voirComptes") ? [["comptes", enAttente.length ? `Comptes (${enAttente.length})` : "Comptes"]] : []), ...(peut("admin") ? [["mouvement", "Mouvement"]] : [])];
    let ong = filtres.reglages.onglet; if (!onglets.some(([k]) => k === ong)) ong = "compte";
    const cache = (k) => ong === k ? "" : " hidden";
    return `${tete("Réglages")}
      <div class="sous-onglets defile" role="group" aria-label="Parties des réglages">${onglets.map(([k, l]) => `<button type="button" class="${k === ong ? "actif" : ""}" data-act="onglet-reglages" data-v="${k}" aria-pressed="${k === ong}">${l}</button>`).join("")}</div>
      <section class="carte"${cache("compte")}><h2>Mon compte</h2>
        <div class="mon-profil-photo">${photoProfilUrl ? `<img class="avatar-profil" src="${esc(photoProfilUrl)}" alt="Ma photo de profil">` : `<span class="pastille avatar-profil" aria-label="Photo de profil non renseignée">${esc((profil.nom || profil.email || "?")[0].toUpperCase())}</span>`}<div><p>${esc(profil.nom || "")} · ${esc(profil.email)} · <span class="etiquette">${ROLES[role()]}</span></p>
        <form id="form-photo-profil"><label for="photo-profil">Changer ma photo de profil</label><input id="photo-profil" type="file" name="photo" accept="image/jpeg,image/png,image/webp" required><p class="aide">JPEG, PNG ou WebP, 15 Mo maximum. Vérifiez l’aperçu avant d’enregistrer.</p><img id="photo-profil-apercu" class="avatar-profil" alt="Aperçu de la photo choisie" hidden><progress id="photo-profil-progression" aria-label="Envoi de la photo" hidden></progress><button class="btn" type="submit">Enregistrer ma photo</button><p class="aide" id="photo-profil-etat" role="status"></p></form></div></div>
        <ul class="taches">${rangee("personne", "Modifier mon nom", esc(profil.nom || "À renseigner"), 'data-act="mon-nom"')}${rangee("cadenas", "Changer mon mot de passe", "8 caractères minimum", 'data-act="changer-mdp"')}${rangee("cadenas", "Double authentification (MFA)", "Un code en plus du mot de passe", 'data-act="mfa-config"')}
          <li><a class="tache" href="installer.html"><span class="tuile-ico">${icone("telecharger")}</span><span class="tache-corps"><b>Installation Android</b><small>Ajouter l'application à ce téléphone</small></span>${icone("suite", "ico chevron")}</a></li>
          ${rangee("actualiser", "Actualiser les données", `Dernière mise à jour : ${derniereSynchro ? new Date(derniereSynchro).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" }) : "jamais"}${horsLigne ? " (connexion indisponible)" : ""}`, 'data-act="synchro"')}${rangee("sortir", "Se déconnecter", "", 'data-act="deconnexion"')}</ul></section>
      <section class="carte"${cache("rappels")}><h2>Rappels sur ce téléphone</h2>
        <h3>Notifications</h3>${reglagesNotifs()}<h3>Agenda du téléphone</h3><p class="aide">Chaque anniversaire revient tous les ans dans votre agenda, avec une alerte à 8 h.</p>
        <label for="pref-jours">Afficher les anniversaires à venir sur</label><select id="pref-jours" style="max-width:14rem">${[3, 7, 14, 30].map((n) => `<option value="${n}" ${Number(prefs.rappelJours) === n ? "selected" : ""}>${n} jours</option>`).join("")}</select>
        <p style="display:flex;gap:.5rem;flex-wrap:wrap;margin-top:.8rem"><button class="btn btn-or" data-act="export-ics-anniv">${icone("agenda")} Rappels d'anniversaires (agenda)</button></p></section>
      ${peut("voirComptes") ? `<section class="carte"${cache("comptes")}><h2>Comptes</h2>
        ${enAttente.length ? `<h3>Demandes en attente (${enAttente.length})</h3><ul class="liste">${enAttente.map(ligneCompte).join("")}</ul>` : `<p class="aide">Aucune demande en attente.</p>`}
        <h3 style="margin-top:1rem">Comptes actifs (${autres.length})</h3><ul class="liste">${autres.map(ligneCompte).join("")}</ul>
        <p class="aide">Rôles : <b>Administrateur</b> (tout), <b>Responsable</b> (membres, agenda, présences, contenus), <b>SG / TG</b> (finances), <b>Membre</b> (consultation, prières, sa carte, son espace privé), <b>Aspirant</b> (accueil, son espace privé, agenda, programmes, annonces). Les finances et la nomination des administrateurs et SG / TG sont réservées au Leader et à la SG / TG.</p></section>` : ""}
      ${peut("admin") ? `
      <section class="carte"${cache("mouvement")}><h2>Le mouvement</h2><form id="form-mouvement"><div class="champs">
        <div class="large"><label for="c-nom">Nom officiel</label><input id="c-nom" name="nom" value="${esc(c.nom)}"></div>
        <div><label for="c-court">Sigle</label><input id="c-court" name="nomCourt" value="${esc(c.nomCourt)}"></div>
        <div><label for="c-fond">Date retenue pour l'anniversaire</label><input id="c-fond" name="fondation" type="date" value="${esc(c.fondation)}"></div>
        <div><label for="c-ft">Texte sur la fondation</label><input id="c-ft" name="fondationTexte" value="${esc(c.fondationTexte || "")}"></div>
        <div><label for="c-ind">Indicatif téléphonique</label><input id="c-ind" name="indicatif" inputmode="numeric" value="${esc(c.indicatif)}"></div>
        <div class="large"><label for="c-dev">Devise du mouvement</label><input id="c-dev" name="devise" value="${esc(c.devise || "")}"></div>
        <div class="large"><label for="m-a">Message d'anniversaire</label><textarea id="m-a" name="m_anniv">${esc(msg.anniv)}</textarea><p class="aide">Mots remplacés : {prenom}, {nom}, {mouvement}.</p></div>
        <div class="large"><label for="m-f">Message pour l'anniversaire du mouvement</label><textarea id="m-f" name="m_fondation">${esc(msg.fondation)}</textarea><p class="aide">Mots remplacés : {mouvement}, {annees}.</p></div>
        <div class="large"><label for="m-c">Message de relance de cotisation</label><textarea id="m-c" name="m_cotisation">${esc(msg.cotisation)}</textarea><p class="aide">Mots remplacés : {prenom}, {mouvement}, {mois}.</p></div>
        <div><label for="f-dev">Devise par défaut des opérations</label><select id="f-dev" name="f_devise">${DEVISES.map(([code, nom]) => `<option value="${code}" ${deviseDefaut() === code ? "selected" : ""}>${nom}</option>`).join("")}</select></div>
        <div><label for="f-cot">Cotisation mensuelle attendue (FCFA)</label><input id="f-cot" name="f_cotisation" type="number" min="0" step="any" value="${esc(fin.cotisationMensuelle || 0)}"></div>
        <div class="large"><label for="f-moy">Moyens de paiement (séparés par des virgules)</label><input id="f-moy" name="f_moyens" value="${esc((fin.moyens || []).join(", "))}"></div>
      </div><p style="margin-top:1rem"><button class="btn" type="submit">Enregistrer les réglages</button></p></form></section>
      <section class="carte"${cache("mouvement")}><h2>Sauvegarde</h2><p>Les données sont enregistrées en ligne et partagées entre tous les téléphones. Cet export contient les données métier visibles au moment du téléchargement. La sauvegarde technique de la base, des comptes et des fichiers se gère séparément.</p>
        <p style="display:flex;gap:.5rem;flex-wrap:wrap"><button class="btn" data-act="exporter">${icone("telecharger")} Exporter les données (JSON)</button>
        ${ancien ? `<button class="btn btn-ghost" data-act="importer-ancien">${icone("actualiser")} Reprendre les données de l'ancienne version (cet appareil)</button>` : ""}</p></section>` : ""}`;
  }
};

/* ---------- Petits éléments ---------- */
const triEvt = (a, b) => (a.date + (a.heure || "")).localeCompare(b.date + (b.heure || ""));
function ligneAnniv({ m, p }) {
  const auj = p.dans === 0, fait = (prefs.voeux[isoJour(aujourdhui())] || []).includes(m.id) && auj;
  const age = m.annee ? ` · ${p.date.getFullYear() - Number(m.annee)} ans` : "", lien = m.telephone ? lienWa(m.telephone, messageAnniv(m)) : "";
  return `<li class="ligne${auj ? " du-jour" : ""}">${blocDate(isoJour(p.date))}
    <div class="ligne-corps"><p class="ligne-titre">${esc(nomComplet(m))}</p><p class="ligne-sous">${auj ? "<b>Aujourd'hui</b>" : dansTexte(p.dans)}${age}${fait ? ' · <span class="etiquette">vœux envoyés</span>' : ""}</p>${auj && lien ? `<a class="btn btn-wa ligne-cta" href="${lien}" target="_blank" rel="noopener" data-act="voeu" data-id="${m.id}">Envoyer les vœux</a>` : ""}</div>
    <span class="ligne-actions">${menuPlus(nomComplet(m), [!auj && lien && `<a href="${lien}" target="_blank" rel="noopener" data-act="voeu" data-id="${m.id}">${icone("partager")}<span>Envoyer les vœux (WhatsApp)</span></a>`, itemMenu("image", "Affiche d'anniversaire", "affiche", m.id), itemMenu("annonces", "Lire le message", "voir-voeu", m.id)])}</span></li>`;
}
function lienMeetEvt(lieu) {
  const m = String(lieu || "").match(/(?:^|\s)(https:\/\/meet\.google\.com\/[a-z]{3}-[a-z]{4}-[a-z]{3})(?=$|\s)/i);
  return m ? m[1] : "";
}
/** complet : actions de gestion ; sansDate : la date est déjà écrite par le groupe du jour. */
function ligneEvt(e, complet, sansDate) {
  const meet = lienMeetEvt(e.lieu), n = nbPresents(e.id), passe = e.date <= isoJour(aujourdhui()), fini = evtFini(e);
  const alpha = estAlpha12(e.titre) || D.programmes.some((p) => p.id === e.programme_id && estAlpha12(p.nom));
  const heure = e.heure && esc(e.heure.slice(0, 5) + (e.fin ? " – " + e.fin.slice(0, 5) : ""));
  const pointage = complet && peut("agenda") && passe;
  const cta = meet && !fini ? `<a class="btn btn-sm ligne-cta" href="${esc(meet)}" target="_blank" rel="noopener noreferrer">${icone("video")} Rejoindre<span class="sr-only"> la rencontre : ${esc(e.titre)}</span></a>` : pointage && !n ? `<button class="btn btn-sm ligne-cta" data-act="pointer" data-id="${e.id}">${icone("coche")} Pointer les présences</button>` : "";
  return `<li class="ligne evt${fini ? " fini" : ""}">${sansDate ? "" : blocDate(e.date)}
    <div class="ligne-corps"><p class="ligne-titre">${alpha ? '<img class="alpha12-agenda-logo" src="alpha-12-logo-2027.png" width="26" height="26" alt="Logo officiel ALPHA 12" loading="lazy">' : ""}${esc(e.titre)}</p>
      <p class="ligne-sous">${[heure && `<b>${heure}</b>`, e.lieu && esc(meet ? "Google Meet" : e.lieu), e.type && esc(e.type)].filter(Boolean).join(" · ")}</p>${e.description ? `<p class="ligne-sous">${avecRefs(esc(e.description))}</p>` : ""}
      ${n || e.visiteurs ? `<p class="ligne-sous"><span class="etiquette mission">${pluriel(n, "présent")}${e.visiteurs ? ` + ${pluriel(e.visiteurs, "visiteur")}` : ""}</span></p>` : ""}${cta}</div>
    <span class="ligne-actions">${menuPlus(e.titre, [itemWa("Partager sur WhatsApp", lienWaLibre(texteEvt(e))), pointage && itemMenu("coche", n ? "Revoir le pointage" : "Pointer les présences", "pointer", e.id), complet && peut("agenda") && itemMenu("modifier", "Modifier", "edit-evt", e.id)])}</span></li>`;
}
function ligneOp(o, modifiable = true) {
  const m = membre(o.membre_id), entree = o.sens === "entree";
  return `<li class="ligne operation">${blocDate(o.date)}<div class="ligne-corps"><p class="ligne-titre">${esc(o.libelle && o.libelle !== o.categorie ? o.libelle : o.categorie)}</p>
      <p class="ligne-sous">${[o.libelle && o.libelle !== o.categorie && esc(o.categorie), m && esc(nomComplet(m)), o.mois && o.categorie === "Cotisation" && `pour ${moisFr(o.mois)}`, o.moyen && esc(o.moyen)].filter(Boolean).join(" · ")}</p></div>
    <b class="op-montant ${entree ? "vert" : "rouge-t"}">${entree ? "+" : "−"} ${argent(o.montant, deviseOperation(o))}</b>
    ${modifiable && peut("finances") ? `<span class="ligne-actions"><button class="btn btn-ghost btn-ico" data-act="edit-op" data-id="${o.id}" aria-label="Modifier : ${esc(o.categorie)}, ${esc(argent(o.montant, deviseOperation(o)))}">${icone("modifier")}</button></span>` : ""}</li>`;
}
/** Classement par catégorie : valeurs écrites, tri décroissant, « Non renseigné » toujours en dernier et en gris. */
function barres(paires, fmt = (n) => n, cls = "") {
  const NR = "Non renseigné", l = [...paires].sort((a, b) => (a[0] === NR) - (b[0] === NR) || b[1] - a[1]);
  if (!l.length) return `<p class="aide">Pas encore de données.</p>`;
  if (l.every(([k]) => k === NR)) return `<p class="aide">Information absente des ${pluriel(l[0][1], "fiche")}. Complétez les fiches pour voir la répartition.</p>`;
  const max = Math.max(...l.map((p) => p[1]), 1);
  return `<ul class="barres ${cls}">${l.map(([k, n]) => `<li${k === NR ? ' class="nr"' : ""}><span class="b-lib">${esc(k)}</span><span class="b-val">${esc(fmt(n))}</span><span class="b-fond"><i style="width:${n ? Math.max(2, (n / max) * 100) : 0}%"></i></span></li>`).join("")}</ul>`;
}
/** Parts d'un tout (3 au plus) : une seule barre, légende avec nombre et pourcentage. */
function parts(paires) {
  const NR = "Non renseigné", l = [...paires].sort((a, b) => (a[0] === NR) - (b[0] === NR) || a[0].localeCompare(b[0])), tot = l.reduce((s, p) => s + p[1], 0);
  if (!tot || l.every(([k]) => k === NR)) return barres(paires);
  const cls = (k, i) => k === NR ? "p-nr" : `p-${i}`;
  return `<div class="parts" aria-hidden="true">${l.map(([k, n], i) => `<i class="${cls(k, i)}" style="flex:${n}"></i>`).join("")}</div><ul class="legende">${l.map(([k, n], i) => `<li><i class="${cls(k, i)}" aria-hidden="true"></i>${esc(k)} <b>${n}</b> · ${Math.round(n / tot * 100)} %</li>`).join("")}</ul>`;
}
/** Progression vers une cible : chiffre et cible écrits, la barre ne fait qu'appuyer. */
const jauge = (n, cible) => `<div class="jauge"><p><b>${n}</b> / ${cible} à jour<span>${Math.round(n / cible * 100)} %</span></p><div class="barre" aria-hidden="true"><i style="width:${n / cible * 100}%"></i></div></div>`;
const texteEvt = (e) => [`📅 ${e.titre}`, `🗓 ${dateFr(e.date)}${e.heure ? " à " + e.heure.slice(0, 5) : ""}`, e.lieu && `📍 ${lienMeetEvt(e.lieu)?"Google Meet — accès dans SDE Gestion":e.lieu}`, e.description, `— ${C().nom}`].filter(Boolean).join("\n");
const texteAnnonce = (a) => `📣 ${a.titre}\n\n${a.texte}\n\n— ${C().nom}`;
const texteRes = (r) => [`📚 ${r.titre}`, r.auteur && `Par ${r.auteur}`, r.description, r.fichier ? location.origin + "/#bibliotheque" : r.lien, `— ${C().nom}`].filter(Boolean).join("\n");
const structuresDe = (type) => D.structures.filter((s) => s.type === type).sort((a, b) => (a.ordre || 0) - (b.ordre || 0));
function membresDe(s) {
  const mot = norm(s.nom).replace(/\(.*\)/, "").trim().split(" ")[0];
  return actifs().filter((m) => {
    const v = norm(s.type === "pole" ? m.pole : m.implantation);
    return v && (v.includes(mot) || (s.code && v.split(/[^a-z0-9]+/).includes(norm(s.code))));
  });
}
function notifBandeau() {
  if (push.etat !== "inactif" || Notification.permission === "denied") return "";
  return `<section class="carte"><h3 class="titre-ico">${icone("cloche")} Être prévenu sans ouvrir l'application</h3><p>Un résumé le matin et un rappel 30 minutes avant chaque rencontre.</p><button class="btn btn-sm" data-act="notifs">Activer les notifications</button></section>`;
}

/* ---------- Heures (l'agenda est en GMT, heure d'Abidjan) ---------- */
const instant = (date, heure) => new Date(`${date}T${heure.slice(0, 5)}:00Z`);
/** « 20:00 », ou « 20:00 GMT, 15:00 chez vous » hors du fuseau d'Abidjan. */
function heureGmt(e) {
  const h = e.heure.slice(0, 5), d = instant(e.date, e.heure);
  if (!d.getTimezoneOffset()) return esc(h);
  return `${esc(h)} GMT, ${pad(d.getHours())}:${pad(d.getMinutes())} chez vous${isoJour(d) < e.date ? " la veille" : isoJour(d) > e.date ? " le lendemain" : ""}`;
}
function evtFini(e) {
  if (!e.heure) return false;
  const debut = instant(e.date, e.heure); let fin = e.fin ? instant(e.date, e.fin) : new Date(debut.getTime() + 7200000);
  if (fin <= debut) fin = new Date(fin.getTime() + 86400000);
  return fin < new Date();
}

/* ---------- Parcours de plusieurs jours (ALPHA 12, Oméga 12…) ---------- */
const plusJours = (iso, n) => { const d = parseISO(iso); d.setDate(d.getDate() + n); return isoJour(d); };
const joursDe = (p) => { const l = []; for (let j = p.debut; j <= p.fin && l.length < 32; j = plusJours(j, 1)) l.push(j); return l; };
const parcoursEnCours = () => { const iso = isoJour(aujourdhui()); return D.programmes.filter((p) => p.actif !== false && p.debut && p.fin && p.fin > p.debut && p.fin <= plusJours(p.debut, 30) && iso >= plusJours(p.debut, -7) && iso <= plusJours(p.fin, 2)).sort((a, b) => a.debut.localeCompare(b.debut))[0]; };
function blocParcours(sansJours) {
  const p = parcoursEnCours(); if (!p) return "";
  const iso = isoJour(aujourdhui()), jours = joursDe(p), alpha = /\b(?:alpha|aleph)\s*12\b/i.test(p.nom), nom = alpha ? "ALPHA 12" : p.nom;
  const faits = new Set(D.parcours.filter((x) => x.programme_id === p.id && x.compte === session.user.id).map((x) => x.jour));
  const avant = iso < p.debut, dedans = iso >= p.debut && iso <= p.fin, rang = jours.indexOf(iso) + 1;
  const seances = D.evenements.filter((e) => e.programme_id === p.id && e.date === (avant ? p.debut : iso)).sort(triEvt);
  const direct = seances.find((e) => !evtFini(e) && lienMeetEvt(e.lieu));
  const titreCourt = (e) => esc(e.titre.replace(/^al(pha|eph)\s*12\s*[·:–-]\s*/i, ""));
  const presents = peut("membres") && dedans ? D.parcours.filter((x) => x.programme_id === p.id && x.jour === iso).length : 0;
  const reste = Math.round((parseISO(p.debut) - aujourdhui()) / 86400000);
  return `<section class="carte parcours fam-missions" aria-labelledby="titre-parcours">
    <div class="parcours-tete">${alpha ? `<img src="alpha-12-logo-2027.png" width="64" height="64" alt="">` : ""}<div><h2 id="titre-parcours">${esc(nom)}${dedans ? ` · Jour ${rang} sur ${jours.length}` : ""}</h2>
      <p>${avant ? `Commence ${dansTexte(reste)}, ${dateFr(p.debut)}.` : dedans ? `${faits.size} ${faits.size > 1 ? "jours vécus" : "jour vécu"} sur ${jours.length}` : `Terminé. Vous avez vécu ${pluriel(faits.size, "jour")} sur ${jours.length}.`}</p></div></div>
    ${sansJours ? "" : `<ol class="parcours-jours" aria-label="Les ${jours.length} jours">${jours.map((j, i) => { const fait = faits.has(j), futur = j > iso, d = parseISO(j), lib = `Jour ${i + 1}, ${d.getDate()} ${MOIS[d.getMonth()]}`;
      const dans = `${fait ? icone("coche") : `<b>${i + 1}</b>`}<small>${pad(d.getDate())}/${pad(d.getMonth() + 1)}</small>`;
      return `<li>${futur ? `<span class="jour futur" aria-label="${lib}, à venir">${dans}</span>` : `<button type="button" class="jour${fait ? " fait" : ""}${j === iso ? " auj" : ""}" data-act="parcours-jour" data-id="${p.id}" data-v="${j}" aria-pressed="${fait}" aria-label="${lib} : j'ai participé">${dans}</button>`}</li>`; }).join("")}</ol>`}
    ${seances.length && (avant || dedans) ? `<ul class="parcours-seances">${seances.map((e) => `<li${evtFini(e) ? ' class="passee"' : ""}><span>${titreCourt(e)}${avant ? ` (${dateCourte(e.date)})` : ""}</span><span>${e.heure ? heureGmt(e) : "toute la journée"}${evtFini(e) ? " · terminée" : ""}</span></li>`).join("")}</ul>` : ""}
    ${dedans ? `<p class="actions-media"><button type="button" class="btn${faits.has(iso) ? " btn-ghost" : ""}" data-act="parcours-jour" data-id="${p.id}" data-v="${iso}" aria-pressed="${faits.has(iso)}">${faits.has(iso) ? `${icone("coche")} Participation enregistrée` : "J'ai participé aujourd'hui"}</button>${direct ? `<a class="btn btn-ghost" href="${esc(lienMeetEvt(direct.lieu))}" target="_blank" rel="noopener noreferrer">Rejoindre : ${titreCourt(direct)}</a>` : ""}</p>` : ""}
    ${alpha && !(iso > p.fin) ? `<p class="aide">Jeûne du lever du jour à 15 h, heure locale. En cas de traitement, de problème de santé, de grossesse ou d'allaitement, demandez d'abord l'avis de votre médecin.</p>` : ""}
    <p class="aide">Vos jours sont visibles par vous et par les responsables.${presents ? ` Aujourd'hui : ${pluriel(presents, "participation déclarée", "participations déclarées")}.` : ""}</p></section>`;
}
let jourEnCours = false;
async function basculerJour(programme, jour) {
  if (jourEnCours) return; jourEnCours = true;
  const fait = D.parcours.some((x) => x.programme_id === programme && x.jour === jour && x.compte === session.user.id);
  try {
    const q = sb.from("parcours_jours");
    const { error } = fait ? await q.delete().eq("programme_id", programme).eq("jour", jour).eq("compte", session.user.id) : await q.insert({ programme_id: programme, jour });
    if (error && error.code !== "23505") throw error;
    await relire(["parcours"]); rendre(); $(`.parcours-jours [data-v="${jour}"]`)?.focus({ preventScroll: true });
    toast(fait ? "Jour retiré." : "Participation enregistrée. Que Dieu te fortifie !");
  } catch (e) { erreur(e, "Enregistrement"); } finally { jourEnCours = false; }
}

/* ---------- Mon espace (privé) ---------- */
const DOMAINES = [["spirituel", "Spirituel"], ["physique", "Physique"], ["mental", "Mental"], ["academique", "Académique"], ["financier", "Financier"]];
const NIVEAUX = ["", "Très difficile", "Difficile", "Moyen", "Bien", "Très bien"];
/** Signaux : la couleur est toujours doublée d'un symbole et d'un mot. */
const SIGNAUX = { vert: "✓", orange: "!", rouge: "▼", gris: "–" };
const signal = (couleur, titre, texte) => `<li class="signal ${couleur}"><span class="feu" aria-hidden="true">${SIGNAUX[couleur]}</span><span><b>${titre}</b><small>${texte}</small></span></li>`;
const lundi = (d = aujourdhui()) => { const l = new Date(d); l.setDate(l.getDate() - (l.getDay() + 6) % 7); return isoJour(l); };
const signalNiveau = (n) => !n ? "gris" : n >= 4 ? "vert" : n === 3 ? "orange" : "rouge";

function signalCotisation(miennes, m) {
  const ym=isoMois(new Date()), attendu=cotisationAttendue(m,ym);
  if(attendu===null)return ["gris","Éligibilité à confirmer"];
  if(!attendu)return ["gris","Aucun montant exigible"];
  const payes=miennes.filter(o=>o.categorie==="Cotisation"&&o.sens==="entree"&&deviseOperation(o)==="XOF");
  const paye=mois=>sommeOps(payes.filter(o=>(o.mois||o.date.slice(0,7))===mois),"entree");
  if(paye(ym)>=attendu)return ["vert","À jour ce mois"];
  let retard=0;for(let d=parseISO("2027-01-01");isoMois(d)<ym;d.setMonth(d.getMonth()+1)){const y=isoMois(d),du=cotisationAttendue(m,y);if(du>0&&paye(y)<du)retard++}
  return retard>=2?["rouge",retard+" mois en retard"]:["orange","Reste "+argent(attendu-paye(ym))+" ce mois"];
}
/** Colonnes mensuelles : une seule série, repère facultatif, valeurs accessibles au toucher et au clavier. */
const plafond = (v) => { const p = 10 ** Math.floor(Math.log10(v || 1)); return [1, 2, 2.5, 4, 5, 10].map((x) => x * p).find((x) => x >= v); };
const court = (v) => v >= 1e6 ? `${(v / 1e6).toLocaleString("fr-FR", { maximumFractionDigits: 1 })} M` : v >= 1e4 ? `${(v / 1e3).toLocaleString("fr-FR", { maximumFractionDigits: 1 })} k` : v.toLocaleString("fr-FR", { maximumFractionDigits: 1 });
const colonne = (x, l, haut, bas, cls) => { const r = Math.min(4, l / 2, bas - haut); return `<path class="${cls}" d="M${x} ${bas}V${haut + r}q0 ${-r} ${r} ${-r}h${l - 2 * r}q${r} 0 ${r} ${r}V${bas}z"/>`; };
function graphColonnes({ titre, valeurs, repere, fmt, detail, axe, noms, invite = "Touchez un mois pour lire sa valeur." }) {
  axe ||= MOIS.map((m) => m[0].toUpperCase()); noms ||= MOIS.map(majuscule);
  const L = 340, H = 150, bas = 122, haut = 24, max = Math.max(...valeurs, repere || 0, 1), y = (v) => bas - (v / max) * (bas - haut), pas = L / valeurs.length, l = Math.min(24, pas * .6), sommet = valeurs.lastIndexOf(Math.max(...valeurs));
  const cols = valeurs.map((v, i) => { const c = i * pas + pas / 2, lib = `${noms[i]} : ${detail ? detail(i) : fmt(v)}`;
    return `<g class="g-mark" tabindex="0" role="img" aria-label="${esc(lib)}" data-info="${esc(lib)}"><rect class="g-zone" x="${i * pas}" y="0" width="${pas}" height="${H}" rx="6"/>${v ? colonne(c - l / 2, l, y(v), bas, "g-barre") : `<circle class="g-vide" cx="${c}" cy="${bas - 4}" r="2"/>`}${v && (i === sommet && !repere || valeurs.length <= 8) ? `<text class="g-val" x="${c}" y="${y(v) - 6}" text-anchor="middle">${court(v)}</text>` : ""}<text class="g-axe" x="${c}" y="${H - 10}" text-anchor="middle">${axe[i]}</text></g>`; }).join("");
  return `<figure class="graph"><figcaption>${titre}</figcaption><svg viewBox="0 0 ${L} ${H}" role="group" aria-label="${esc(titre)}"><line class="g-base" x1="0" y1="${bas}" x2="${L}" y2="${bas}"/>${cols}${repere ? `<line class="g-repere" x1="0" y1="${y(repere)}" x2="${L}" y2="${y(repere)}"/><text class="g-axe" x="${L}" y="${y(repere) - 6}" text-anchor="end">Attendu : ${fmt(repere)}</text>` : ""}</svg><p class="g-info" role="status">${invite}</p></figure>`;
}
/** Entrées et dépenses : deux colonnes par mois sur la même échelle, mois choisi surligné, chiffres en tableau. */
function graphDouble({ titre, entrees, sorties, actif, fmt }) {
  const L = 340, H = 176, bas = 146, haut = 12, g = 34, max = plafond(Math.max(...entrees, ...sorties, 1)), y = (v) => bas - (v / max) * (bas - haut), pas = (L - g) / 12, l = 9;
  const info = (i) => `${majuscule(MOIS[i])} : ${fmt(entrees[i])} d'entrées, ${fmt(sorties[i])} de dépenses`;
  return `<figure class="graph double"><figcaption>${titre}</figcaption><ul class="legende"><li><i class="p-0" aria-hidden="true"></i>Entrées</li><li><i class="p-sortie" aria-hidden="true"></i>Dépenses</li></ul>
    <svg viewBox="0 0 ${L} ${H}" role="group" aria-label="${esc(titre)}">${[0, .5, 1].map((t) => `<line class="g-grille" x1="${g}" y1="${y(max * t)}" x2="${L}" y2="${y(max * t)}"/><text class="g-axe" x="${g - 5}" y="${y(max * t) + 4}" text-anchor="end">${court(max * t)}</text>`).join("")}
    ${MOIS.map((_, i) => { const x = g + i * pas, c = x + pas / 2; return `<g class="g-mark${i === actif ? " actif" : ""}" tabindex="0" role="img" aria-label="${esc(info(i))}" data-info="${esc(info(i))}"><rect class="g-zone" x="${x}" y="0" width="${pas}" height="${H}" rx="6"/>${entrees[i] ? colonne(c - l - 1, l, y(entrees[i]), bas, "g-barre") : ""}${sorties[i] ? colonne(c + 1, l, y(sorties[i]), bas, "g-barre sortie") : ""}<text class="g-axe" x="${c}" y="${H - 12}" text-anchor="middle">${MOIS[i][0].toUpperCase()}</text></g>`; }).join("")}</svg>
    <p class="g-info" role="status">${esc(info(actif))}</p><details><summary>Voir les chiffres</summary><div class="tableau"><table><thead><tr><th>Mois</th><th>Entrées</th><th>Dépenses</th><th>Solde</th></tr></thead><tbody>${MOIS.map((m, i) => entrees[i] || sorties[i] ? `<tr><td>${majuscule(m)}</td><td>${fmt(entrees[i])}</td><td>${fmt(sorties[i])}</td><td>${fmt(entrees[i] - sorties[i])}</td></tr>` : "").join("")}</tbody></table></div></details></figure>`;
}
/** Courbe d'évolution d'un domaine, de 1 à 5. Les semaines sans bilan ne sont pas inventées : la ligne relie les points saisis. */
function graphCourbe(cle, titre) {
  const pts = D.bilans.filter((b) => b[cle] && b.semaine >= plusJours(lundi(), -7 * filtres.espace.periode));
  if (!pts.length) return `<figure class="graph mini"><figcaption>${titre}</figcaption><p class="aide">Pas de bilan sur cette période.</p></figure>`;
  const der = pts[pts.length - 1], avant = pts[pts.length - 2], ecart = avant ? der[cle] - avant[cle] : 0, sig = signalNiveau(der[cle]);
  const tendance = !avant ? "Premier bilan enregistré." : ecart > 0 ? "En progrès depuis le bilan précédent." : ecart < 0 ? "En baisse depuis le bilan précédent." : "Stable depuis le bilan précédent.";
  const L = 300, H = 84, t0 = parseISO(pts[0].semaine).getTime(), t1 = parseISO(der.semaine).getTime(), x = (b) => 20 + (t1 === t0 ? .5 : (parseISO(b.semaine).getTime() - t0) / (t1 - t0)) * (L - 34), y = (n) => 62 - (n - 1) * 13, zone = Math.min(44, (L - 20) / pts.length);
  const ligne = pts.map((b) => `${x(b).toFixed(1)},${y(b[cle])}`).join(" ");
  return `<figure class="graph mini"><figcaption><span>${titre}</span><span class="etat-domaine ${sig}"><b>${der[cle]}<small>/5</small></b><span class="feu" aria-hidden="true">${SIGNAUX[sig]}</span>${NIVEAUX[der[cle]]}</span></figcaption>
    ${pts.length > 1 ? `<svg viewBox="0 0 ${L} ${H}" role="group" aria-label="Évolution, domaine ${titre.toLowerCase()}">${[1, 3, 5].map((n) => `<line class="g-grille" x1="16" y1="${y(n)}" x2="${L}" y2="${y(n)}"/><text class="g-axe" x="2" y="${y(n) + 4}">${n}</text>`).join("")}
    <polygon class="g-aire" points="${x(pts[0]).toFixed(1)},62 ${ligne} ${x(der).toFixed(1)},62"/><polyline class="g-ligne" points="${ligne}"/>
    ${pts.map((b) => { const lib = `Semaine du ${dateCourte(b.semaine)} : ${b[cle]} sur 5, ${NIVEAUX[b[cle]].toLowerCase()}`; return `<g class="g-mark" tabindex="0" role="img" aria-label="${esc(lib)}" data-info="${esc(lib)}"><rect class="g-zone" x="${x(b) - zone / 2}" y="0" width="${zone}" height="${H}" rx="6"/><circle class="g-point${b === der ? " dernier" : ""}" cx="${x(b)}" cy="${y(b[cle])}" r="${b === der ? 5.5 : 3.5}"/></g>`; }).join("")}
    <text class="g-axe" x="16" y="${H - 4}">${dateCourte(pts[0].semaine)}</text><text class="g-axe" x="${L}" y="${H - 4}" text-anchor="end">${dateCourte(der.semaine)}</text></svg>` : ""}
    <p class="g-info" role="status">${tendance}</p></figure>`;
}
function anneau(taux, texte) {
  const c = 2 * Math.PI * 44;
  return `<svg class="anneau" viewBox="0 0 110 110" role="img" aria-label="${esc(texte)}"><circle class="a-fond" cx="55" cy="55" r="44"/>${taux ? `<circle class="a-part" cx="55" cy="55" r="44" stroke-dasharray="${(c * taux).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 55 55)"/>` : ""}<text x="55" y="63" text-anchor="middle">${Math.round(taux * 100)}<tspan>%</tspan></text></svg>`;
}
/** Une case par rencontre pointée, de la plus ancienne à la plus récente : symbole et texte, jamais la couleur seule. */
const frise = (evts, present) => `<ol class="frise">${evts.map((e) => { const d = parseISO(e.date), p = present(e); return `<li class="${p ? "oui" : "non"}"><span title="${esc(e.titre)}">${icone(p ? "coche" : "fermer")}<span class="sr-only">${esc(e.titre)}, ${p ? "présent" : "absent"}, le </span></span><small>${d.getDate()} ${MOIS_COURT[d.getMonth()]}</small></li>`; }).join("")}</ol>`;
const AIDES_TYPES=["Mariage","Naissance","Décès du conjoint","Décès d’un ascendant","Décès d’un descendant"];
function aidesPersonnelles(m) {
  if (!m) return "";
  const demandes=D.demandes_assistance.filter(d=>d.compte===session?.user.id && d.membre_id===m.id);
  return `<section class="carte"><h2>Assistance sociale</h2><ul class="cumuls"><li><span>Mariage</span><b>50 000 FCFA</b></li><li><span>Naissance</span><b>30 000 FCFA</b></li><li><span>Décès<small>du conjoint, d’un ascendant ou d’un descendant</small></span><b>30 000 FCFA</b></li></ul><p class="aide">${estAspirantFiche(m)?"Pour les aspirants, l’aide est volontaire et non obligatoire.":"À compter du 1er janvier 2027, sous réserve de validation du dossier et des cotisations à jour."} Aucun versement automatique ; la direction examine les droits et pièces par canal confidentiel.</p>
    <form id="form-assistance"><div class="champs"><div><label for="aide-type">Motif</label><select id="aide-type" name="type" required>${AIDES_TYPES.map(t=>`<option>${esc(t)}</option>`).join("")}</select></div><div><label for="aide-date">Date de l’événement</label><input type="date" id="aide-date" name="date" required></div></div><p class="actions-media"><button class="btn" type="submit">Soumettre une demande privée</button></p></form>
    ${demandes.length ? `<ul class="liste">${demandes.map(d=>`<li class="ligne"><div class="ligne-corps"><b>${esc(d.type)}</b><p class="aide">${dateCourte(d.date_evenement)} · ${esc(d.statut)}</p></div></li>`).join("")}</ul>` : '<p class="aide">Aucune demande enregistrée.</p>'}</section>`;
}
function aidesDirection() {
  if (!peut("finances")) return "";
  return `<section class="carte"><h2>Demandes d’assistance</h2><p class="aide">Vérifiez la date, les justificatifs, l’éligibilité et les cotisations à jour avant toute décision. Une acceptation n’enregistre aucun paiement.</p>${D.demandes_assistance.length?`<ul class="liste">${D.demandes_assistance.map(d=>`<li class="ligne"><div class="ligne-corps"><b>${esc(nomComplet(membre(d.membre_id))||"Fiche")}</b><p class="ligne-sous">${esc(d.type)} · ${dateCourte(d.date_evenement)} · ${argent(d.montant_indicatif)} · ${esc(d.statut)}</p></div><button class="btn btn-sm" data-act="decision-assistance" data-id="${esc(d.id)}">Examiner</button></li>`).join("")}</ul>`:etatVide("coche", "Aucune demande en attente.")}</section>`;
}
/* ---------- Mon espace : aperçu, objectifs, carnet et fiche ---------- */
const nomDomaine = (k) => (DOMAINES.find(([c]) => c === k) || [, k])[1];
const TYPES_CARNET = ["Méditation", "Prière", "Témoignage", "Décision", "Note"];
const ICO_CARNET = { "Méditation": "bibliotheque", "Prière": "prieres", "Témoignage": "annonces", "Décision": "coche", Note: "document" };
const IDEES_OBJECTIFS = [["Lire la Bible", "spirituel", 30, "chapitres"], ["Marcher ou faire du sport", "physique", 12, "séances"], ["Prendre un temps de repos", "mental", 4, "pauses"], ["Avancer dans ma formation", "academique", 10, "leçons"], ["Mettre de l'argent de côté", "financier", 4, "versements"]];
const BLOCS = [["semaine", "Ma semaine"], ["equilibre", "Ma roue de vie"], ["objectifs", "Mes objectifs"], ["signaux", "Mes signaux"], ["carnet", "Mon carnet"]];
const ordreBlocs = () => { const c = BLOCS.map(([k]) => k); return [...new Set([...(prefs.apercu?.ordre || []).filter((k) => c.includes(k)), ...c])]; };
const blocMasque = (k) => (prefs.apercu?.masques || []).includes(k);
const joursAvant = (iso) => Math.round((parseISO(iso) - aujourdhui()) / 864e5);
const derniers = (k) => D.bilans.filter((b) => b[k]);
/** Semaines de suite avec un bilan. La semaine en cours ne casse pas la série tant qu'elle n'est pas finie. */
function serieBilans() {
  const faits = new Set(D.bilans.map((b) => b.semaine)); let s = lundi(), n = 0;
  if (!faits.has(s)) s = plusJours(s, -7);
  while (faits.has(s)) { n++; s = plusJours(s, -7); }
  return n;
}
const objectifsTries = () => [...D.objectifs_personnels].sort((a, b) => (a.echeance || "9999").localeCompare(b.echeance || "9999") || String(a.cree).localeCompare(String(b.cree)));
const carnetTrie = () => [...D.carnet_personnel].sort((a, b) => (b.epingle - a.epingle) || b.jour.localeCompare(a.jour) || String(b.cree).localeCompare(String(a.cree)));

/** Roue de vie : le dernier niveau connu de chaque domaine, et le précédent en pointillé. */
function graphRoue() {
  const vals = DOMAINES.map(([k]) => derniers(k).at(-1)?.[k] || 0), avant = DOMAINES.map(([k]) => derniers(k).at(-2)?.[k] || 0);
  if (vals.filter(Boolean).length < 3) return etatVide("espace", "Notez au moins trois domaines pour voir votre roue de vie.", `<button type="button" class="btn" data-act="onglet-espace" data-v="bilan">Faire mon bilan</button>`);
  const cx = 160, cy = 128, r = 84, pt = (i, v) => { const a = -Math.PI / 2 + i * 2 * Math.PI / 5; return [cx + Math.cos(a) * r * v / 5, cy + Math.sin(a) * r * v / 5]; };
  const poly = (l) => l.map((v, i) => v ? pt(i, v).map((n) => n.toFixed(1)).join(",") : "").filter(Boolean).join(" "), deja = avant.every(Boolean);
  const ancre = ["middle", "start", "middle", "middle", "end"], dx = [0, 6, 14, -14, -6], dy = [-12, 0, 22, 22, 0];
  return `<svg class="roue" viewBox="0 0 320 236" role="img" aria-label="${esc("Roue de vie : " + DOMAINES.map(([, l], i) => `${l} ${vals[i] ? vals[i] + " sur 5" : "non noté"}`).join(", "))}">
    ${[1, 2, 3, 4, 5].map((n) => `<polygon class="roue-grille${n === 5 ? " bord" : ""}" points="${poly([n, n, n, n, n])}"/>`).join("")}
    ${DOMAINES.map((_, i) => { const [x, y] = pt(i, 5); return `<line class="roue-grille" x1="${cx}" y1="${cy}" x2="${x}" y2="${y}"/>`; }).join("")}
    ${deja ? `<polygon class="roue-avant" points="${poly(avant)}"/>` : ""}<polygon class="roue-aire" points="${poly(vals)}"/>
    ${vals.map((v, i) => { const [x, y] = pt(i, v); return v ? `<circle class="roue-point" cx="${x}" cy="${y}" r="4.5"/>` : ""; }).join("")}
    ${DOMAINES.map(([, l], i) => { const [x, y] = pt(i, 5); return `<text class="roue-nom" x="${x + dx[i]}" y="${y + dy[i]}" text-anchor="${ancre[i]}">${l}<tspan class="roue-note" dx="4">${vals[i] || "–"}</tspan></text>`; }).join("")}</svg>
    ${deja ? `<ul class="legende centre"><li><i class="p-0" aria-hidden="true"></i>Maintenant</li><li><i class="p-avant" aria-hidden="true"></i>Bilan précédent</li></ul>` : ""}`;
}

/** Sept jours, les rencontres du jour choisi, puis ce qui attend la personne. */
function blocSemaine() {
  const debut = lundi(), auj = isoJour(aujourdhui()), jour = filtres.espace.jour || auj, jours = Array.from({ length: 7 }, (_, i) => plusJours(debut, i));
  const du = (j) => D.evenements.filter((e) => e.date === j).sort(triEvt), evts = du(jour);
  const suivant = [...D.evenements].sort(triEvt).find((e) => e.date > jour && e.date >= auj);
  const enRetard = objectifsTries().filter((o) => !o.termine_le && o.echeance && joursAvant(o.echeance) <= 7);
  const aFaire = [
    D.bilans.some((b) => b.semaine === debut) ? "" : rangee("espace", "Faire mon bilan de la semaine", "Cinq notes, une minute", 'data-act="onglet-espace" data-v="bilan"'),
    ...enRetard.slice(0, 2).map((o) => rangee("coche", esc(o.titre), joursAvant(o.echeance) < 0 ? "Échéance dépassée" : `Échéance ${dansTexte(joursAvant(o.echeance))}`, 'data-act="onglet-espace" data-v="objectifs"'))
  ].join("");
  return `<section class="carte" data-bloc="semaine"><h2>Ma semaine</h2>
    <div class="bande" role="group" aria-label="Jours de la semaine">${jours.map((j) => { const d = parseISO(j), n = du(j).length; return `<button type="button" class="bande-jour${j === auj ? " auj" : ""}" data-act="jour-espace" data-v="${j}" aria-pressed="${j === jour}" aria-label="${dateFr(j)}, ${n ? pluriel(n, "rencontre") : "aucune rencontre"}"><small>${d.toLocaleDateString("fr-FR", { weekday: "short" }).slice(0, 3)}</small><b>${d.getDate()}</b><i aria-hidden="true">${"<u></u>".repeat(Math.min(n, 3))}</i></button>`; }).join("")}</div>
    <div aria-live="polite">${evts.length ? `<ul class="liste compacte">${evts.map((e) => ligneEvt(e, false, true)).join("")}</ul>` : `<p class="aide">${jour === auj ? "Aucune rencontre aujourd'hui." : "Aucune rencontre ce jour."}${suivant ? ` Prochaine : <b>${esc(suivant.titre)}</b>, ${dateFr(suivant.date)}.` : ""}</p>`}</div>
    ${aFaire ? `<ul class="taches">${aFaire}</ul>` : ""}</section>`;
}

function avanceeObjectif(o) {
  const p = Math.min(100, Math.round(o.fait / o.cible * 100));
  return { p, texte: o.termine_le ? `Atteint le ${dateCourte(o.termine_le)}` : `<b>${o.fait.toLocaleString("fr-FR")}</b> sur ${o.cible.toLocaleString("fr-FR")}${o.unite ? ` ${esc(o.unite)}` : ""} · ${p} %` };
}
function carteObjectif(o) {
  const { p, texte } = avanceeObjectif(o), reste = o.echeance ? joursAvant(o.echeance) : null, un = o.cible === 1;
  const ech = o.termine_le || reste === null ? "" : reste < 0 ? `<span class="etiquette rouge">Échéance dépassée</span>` : `<span class="etiquette ${reste <= 7 ? "or" : "gris"}">${reste ? `Encore ${pluriel(reste, "jour")}` : "Dernier jour"}</span>`;
  return `<li class="objectif${o.termine_le ? " atteint" : ""}" data-objectif="${o.id}"><div class="objectif-tete"><div><p class="sur-titre">${nomDomaine(o.domaine)}</p><p class="ligne-titre">${esc(o.titre)}</p>${ech}</div>${menuPlus(o.titre, [itemMenu("modifier", "Modifier", "edit-objectif", o.id), itemMenu("supprimer", "Supprimer", "suppr-objectif", o.id, 'class="danger"')])}</div>
    <div class="objectif-pied">${un ? "" : `<button type="button" class="btn btn-ghost btn-ico pas" data-act="objectif-moins" data-id="${o.id}" aria-label="Retirer 1 : ${esc(o.titre)}"${o.fait ? "" : " disabled"}>−</button>`}
      <div class="objectif-prog"><div class="barre" aria-hidden="true"><i style="width:${p}%"></i></div><p aria-live="polite">${texte}</p></div>
      ${un ? `<button type="button" class="btn${o.termine_le ? " btn-ghost" : ""}" data-act="${o.termine_le ? "objectif-moins" : "objectif-plus"}" data-id="${o.id}">${o.termine_le ? "Rouvrir" : "C'est fait"}</button>` : `<button type="button" class="btn btn-ico pas" data-act="objectif-plus" data-id="${o.id}" aria-label="Ajouter 1 : ${esc(o.titre)}"${o.fait >= o.cible ? " disabled" : ""}>+</button>`}</div></li>`;
}
/** L'écran répond tout de suite ; l'envoi suit et garde seulement la dernière valeur. */
const envoisObjectifs = new Map();
async function avancerObjectif(id, pas) {
  const o = D.objectifs_personnels.find((x) => x.id === id); if (!o) return;
  if (!navigator.onLine) { horsLigne = true; afficherReseau(); toast("Hors ligne : réessayez au retour de la connexion."); return; }
  const fait = Math.max(0, Math.min(o.cible, o.fait + pas)); if (fait === o.fait) return;
  const etait = !!o.termine_le, valeur = { fait, termine_le: fait >= o.cible ? isoJour(aujourdhui()) : null }, attente = envoisObjectifs.get(id);
  const origine = attente ? attente.origine : { fait: o.fait, termine_le: o.termine_le };
  Object.assign(o, valeur);
  if (etait !== !!o.termine_le) { if ($("#fenetre").open) $("#fenetre").close(); rendre(); if (o.termine_le) toast("Objectif atteint. Gloire à Dieu !"); }
  else document.querySelectorAll(`[data-objectif="${id}"]`).forEach((li) => {
    const a = avanceeObjectif(o); li.querySelector(".barre i").style.width = a.p + "%"; li.querySelector(".objectif-prog p").innerHTML = a.texte;
    li.querySelector('[data-act="objectif-moins"]').disabled = !o.fait; li.querySelector('[data-act="objectif-plus"]').disabled = o.fait >= o.cible;
  });
  if (attente) { attente.valeur = valeur; return; }
  const envoi = { valeur, origine }; envoisObjectifs.set(id, envoi);
  const poser = (v) => { const x = D.objectifs_personnels.find((y) => y.id === id); if (x) Object.assign(x, v); };
  try {
    let v; do { v = envoi.valeur; const { error } = await sb.from("objectifs_personnels").update(v).eq("id", id); if (error) throw error; envoi.origine = v; } while (v !== envoi.valeur);
    poser(v);
  } catch (e) { poser(envoi.origine); rendre(); erreur(e, "Enregistrement"); }
  finally { envoisObjectifs.delete(id); }
}

const ligneCarnet = (n, court) => `<li class="note" data-type="${n.type}" data-texte="${esc(norm([n.titre, n.reference, n.texte, n.type].filter(Boolean).join(" ")))}"><span class="tuile-ico">${icone(ICO_CARNET[n.type])}</span>
  <div class="ligne-corps"><p class="sur-titre">${n.epingle ? `${icone("epingle")} ` : ""}${n.type} · ${dateCourte(n.jour)}</p>${n.titre ? `<p class="ligne-titre">${esc(n.titre)}</p>` : ""}${n.reference ? `<p class="note-ref">${esc(n.reference)}</p>` : ""}<p class="note-texte${court ? " court" : ""}">${esc(n.texte)}</p>${n.exaucee_le ? `<span class="etiquette or">Exaucée le ${dateCourte(n.exaucee_le)}</span>` : ""}</div>
  ${court ? "" : menuPlus(n.titre || n.type, [itemMenu("modifier", "Modifier", "edit-note", n.id), n.type === "Prière" && itemMenu("coche", n.exaucee_le ? "Remettre en prière" : "Marquer exaucée", "note-exaucee", n.id), itemMenu("epingle", n.epingle ? "Désépingler" : "Épingler", "note-epingle", n.id), itemMenu("supprimer", "Supprimer", "suppr-note", n.id, 'class="danger"')])}</li>`;
async function changerNote(id, champs, message) {
  try { await enregistrer("carnet_personnel", champs, id); rendre(); toast(message); } catch (e) { erreur(e, "Enregistrement"); }
}
function filtrerCarnet() {
  const q = norm(filtres.espace.q || ""), t = filtres.espace.type || ""; let n = 0;
  document.querySelectorAll("#esp-carnet .note").forEach((li) => { li.hidden = !!(t && li.dataset.type !== t) || !li.dataset.texte.includes(q); if (!li.hidden) n++; });
  document.querySelectorAll('#esp-carnet [data-act="type-carnet"]').forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.v === t)));
  const r = $("#carnet-rien"); if (r) r.hidden = n > 0;
}

/** Aperçu personnalisable : l'ordre et le choix des blocs restent sur l'appareil. */
function personnaliserApercu() {
  let ordre = ordreBlocs(); const masques = new Set(prefs.apercu?.masques || []);
  $("#fenetre-titre").textContent = "Organiser mon aperçu";
  $("#fenetre-corps").innerHTML = `<p class="aide">Cochez ce que vous voulez voir et placez en haut ce qui compte le plus. Ce choix vaut pour cet appareil.</p><ul class="liste ordre-blocs"></ul>`;
  $("#fenetre-suppr").hidden = true; $("#fenetre-ok").textContent = "Enregistrer";
  const ul = $(".ordre-blocs");
  const dessiner = () => { ul.innerHTML = ordre.map((k, i) => { const l = BLOCS.find(([c]) => c === k)[1]; return `<li><label class="case"><input type="checkbox" value="${k}"${masques.has(k) ? "" : " checked"}> ${l}</label><button type="button" class="btn btn-ghost btn-ico monter" data-i="${i}" data-p="-1" aria-label="Monter : ${l}"${i ? "" : " disabled"}>${icone("suite")}</button><button type="button" class="btn btn-ghost btn-ico descendre" data-i="${i}" data-p="1" aria-label="Descendre : ${l}"${i < ordre.length - 1 ? "" : " disabled"}>${icone("suite")}</button></li>`; }).join(""); };
  ul.onchange = (ev) => { if (ev.target.checked) masques.delete(ev.target.value); else masques.add(ev.target.value); };
  ul.onclick = (ev) => { const b = ev.target.closest("[data-i]"); if (!b) return; const i = Number(b.dataset.i), j = i + Number(b.dataset.p); [ordre[i], ordre[j]] = [ordre[j], ordre[i]]; dessiner(); (ul.querySelector(`[data-i="${j}"][data-p="${b.dataset.p}"]:not(:disabled)`) || ul.querySelector(`[data-i="${j}"]:not(:disabled)`))?.focus(); };
  dessiner();
  fenetre(async () => { if (masques.size === BLOCS.length) { toast("Gardez au moins un bloc."); return false; } prefs.apercu = { ordre, masques: [...masques] }; try { sauverPrefs(); } catch (_) {} rendre(); toast("Aperçu enregistré."); });
}

const CHAMPS_FICHE = [["telephone", "Téléphone / WhatsApp", "tel"], ["email", "E-mail", "email"], ["quartier", "Ville / quartier", "text"], ["eglise", "Église d'origine", "text"], ["anniv", "Date d'anniversaire (jour et mois)", "anniv"], ["annee", "Année de naissance", "number", { min: 1900, max: new Date().getFullYear() }], ["lieu_naissance", "Lieu de naissance", "text"], ["sexe", "Sexe", "select", { options: ["Homme", "Femme"] }]];
function modifierMaFiche() {
  const m = membre(profil.membre_id); if (!m) return;
  $("#fenetre-titre").textContent = "Modifier ma fiche";
  $("#fenetre-corps").innerHTML = `<div class="champs">${CHAMPS_FICHE.map((c) => champHtml(c, m[c[0]])).join("")}</div>`;
  $("#fenetre-suppr").hidden = true; $("#fenetre-ok").textContent = "Enregistrer";
  fenetre(async (f) => {
    const fd = new FormData(f), p = {}, j = fd.get("anniv_j"), mo = fd.get("anniv_m");
    for (const [k, , t] of CHAMPS_FICHE) if (t !== "anniv") p[k] = String(fd.get(k) || "").trim();
    if (Boolean(j) !== Boolean(mo)) { toast("Indiquez le jour et le mois de naissance."); return false; }
    if (j && Number(j) > new Date(Number(p.annee) || 2024, Number(mo), 0).getDate()) { toast(`Le ${j} ${MOIS[mo - 1]} n'existe pas.`); return false; }
    p.anniv = j ? `${pad(mo)}-${pad(j)}` : "";
    const { error } = await sb.rpc("modifier_ma_fiche", { p }); if (error) throw error;
    await relire(["membres"]); rendre(); toast("Fiche mise à jour.");
  });
}
function telechargerMonEspace() {
  const l = [`Mon espace SDE, ${dateFr(isoJour(new Date()))}`, "", "BILANS", ...D.bilans.map((b) => `Semaine du ${dateCourte(b.semaine)} : ${DOMAINES.filter(([k]) => b[k]).map(([k, n]) => `${n} ${b[k]}/5`).join(", ")}${b.note ? `\n  ${b.note}` : ""}`),
    "", "OBJECTIFS", ...objectifsTries().map((o) => `${o.titre} (${nomDomaine(o.domaine)}) : ${o.fait}/${o.cible}${o.unite ? " " + o.unite : ""}${o.termine_le ? `, atteint le ${dateCourte(o.termine_le)}` : ""}`),
    "", "CARNET", ...carnetTrie().map((n) => `${dateCourte(n.jour)}, ${n.type}${n.titre ? `, ${n.titre}` : ""}${n.reference ? ` (${n.reference})` : ""}\n${n.texte}\n`)];
  telecharger(`Mon-espace-SDE-${isoJour(new Date())}.txt`, "\ufeff" + l.join("\r\n"), "text/plain;charset=utf-8"); toast("Fichier téléchargé. Il contient vos notes privées.");
}
function voirDomaine(k) {
  const l = nomDomaine(k), pts = derniers(k), moy = pts.length ? pts.slice(-8).reduce((s, b) => s + b[k], 0) / Math.min(8, pts.length) : 0, obj = objectifsTries().filter((o) => o.domaine === k && !o.termine_le);
  fenetreInfo(l, `${graphCourbe(k, l)}${pts.length > 1 ? `<p class="aide">Moyenne de vos ${Math.min(8, pts.length)} derniers bilans : <b>${moy.toLocaleString("fr-FR", { maximumFractionDigits: 1 })} sur 5</b>.</p>` : ""}<h3>Objectifs en cours</h3>${obj.length ? `<ul class="objectifs">${obj.map(carteObjectif).join("")}</ul>` : `<p class="aide">Aucun objectif dans ce domaine.</p>`}<p class="actions-media"><button type="button" class="btn btn-ghost" data-act="ajout-objectif" data-v="${k}">+ Fixer un objectif</button></p>`);
}
/** Ce qui est saisi dans le bilan ou la note rapide survit au réaffichage de la page. */
function garderBrouillon() {
  const f = $("#form-bilan"), n = $("#nr-texte");
  return { note: n?.value || "", semaine: f?.dataset.sale ? f.dataset.semaine : "", champs: f?.dataset.sale ? [...new FormData(f)] : [] };
}
function reposerBrouillon(b) {
  const f = $("#form-bilan"), n = $("#nr-texte");
  if (n && b.note) { n.value = b.note; saisieEnCours = true; }
  if (!f || !b.semaine || f.dataset.semaine !== b.semaine) return;
  for (const [k, v] of b.champs) f.elements[k].value = v;
  f.querySelectorAll(".echelle").forEach((x, i) => { const v = x.querySelector("input:checked")?.value; if (v) { x.querySelector(".echelle-mot").textContent = NIVEAUX[v]; f.querySelectorAll(".etapes-bilan button")[i].classList.add("note"); } });
  f.dataset.sale = "1"; saisieEnCours = true;
}
const bilanNonEnregistre = () => !!$("#form-bilan")?.dataset.sale;
/** Changer d'onglet ne réaffiche pas la page : c'est immédiat et une saisie en cours est gardée. */
function ouvrirOngletEspace(v) {
  const p = $(`#esp-${v}`); filtres.espace.onglet = v;
  if ($("#fenetre").open) $("#fenetre").close();
  if (vue !== "espace" || !p) { aller("espace"); return; }
  document.querySelectorAll(".espace-partie").forEach((x) => { x.hidden = x !== p; x.classList.remove("entre"); }); p.classList.add("entre");
  document.querySelectorAll('.onglets-espace [data-act="onglet-espace"]').forEach((b) => { const a = b.dataset.v === v; b.classList.toggle("actif", a); b.setAttribute("aria-pressed", String(a)); });
  $("#esp-annee").hidden = !["contributions", "presence"].includes(v);
  centrerOnglet(); $(`.onglets-espace [data-v="${v}"]`)?.focus({ preventScroll: true });
  const haut = $(".onglets-espace").getBoundingClientRect().top; if (haut < 0) window.scrollBy({ top: haut - 12 });
}
function centrerOnglet() { const r = $(".onglets-espace"), b = r?.querySelector(".actif"); if (b) r.scrollLeft = b.offsetLeft - r.offsetLeft - (r.clientWidth - b.offsetWidth) / 2; }

function vueEspace() {
  const m = membre(profil.membre_id), aspirant = role() === "aspirant" || estAspirantFiche(m), annee = filtres.espace.annee;
  const miennes = D.operations.filter((o) => profil.membre_id && o.membre_id === profil.membre_id && o.sens === "entree");
  const attendu = cotisationAttendue(m,isoMois(new Date())) || 0;
  const annees = [...new Set([String(new Date().getFullYear()), annee, ...miennes.map((o) => String(o.date).slice(0, 4))])].sort().reverse();
  // Présences : seules les rencontres pointées depuis l'entrée du membre comptent.
  const pointes = m ? evenementsPointes().filter((e) => !m.adhesion || e.date >= m.adhesion) : [];
  const present = (e) => D.presences.some((p) => p.evenement_id === e.id && p.membre_id === profil.membre_id);
  const nbP = pointes.filter(present).length, taux = pointes.length ? nbP / pointes.length : 0;
  const sigP = pointes.length < 3 ? ["gris", "Pas assez de rencontres pointées"] : [taux >= .75 ? "vert" : taux >= .5 ? "orange" : "rouge", `${nbP} sur ${pointes.length} rencontres`];
  const dernier = D.bilans[D.bilans.length - 1];
  const etats = DOMAINES.map(([k, l]) => { const b = [...D.bilans].reverse().find((x) => x[k]); return `<li><button type="button" class="signal ${signalNiveau(b?.[k])}" data-act="voir-domaine" data-v="${k}"><span class="feu" aria-hidden="true">${SIGNAUX[signalNiveau(b?.[k])]}</span><span><b>${l}</b><small>${b ? NIVEAUX[b[k]] : "À renseigner"}</small></span></button></li>`; });
  const points=(cat)=>cat==="Cotisation"?new Set(miennes.filter(o=>o.categorie===cat&&(o.mois||o.date.slice(0,7)).startsWith(annee)).map(o=>o.mois||o.date.slice(0,7))).size:miennes.filter(o=>o.categorie===cat&&String(o.date).startsWith(annee)).length;
  const total = (cat) => { const l = miennes.filter((o) => o.categorie === cat && String(o.date).startsWith(annee)); const dev = [...new Set(l.map(deviseOperation))]; return dev.length ? dev.map((d) => argent(sommeOps(l.filter((o) => deviseOperation(o) === d), "entree"), d)).join(" + ") : argent(0); };
  const parMois = MOIS.map((_, i) => cotisationPayee(profil.membre_id, `${annee}-${pad(i + 1)}`));
  const deLAnnee = pointes.filter((e) => e.date.startsWith(annee));
  const parcours = D.inscriptions.filter((i) => i.membre_id === profil.membre_id);
  const semaine = filtres.espace.semaine || lundi(), enCours = semaine === lundi(), cette = D.bilans.find((b) => b.semaine === semaine) || {};
  const nonRelie = `<p class="vide">Votre compte n'est pas encore relié à votre fiche. Demandez-le à un administrateur.</p>`;
  const objEnCours = objectifsTries().filter((o) => !o.termine_le), objAtteints = objectifsTries().filter((o) => o.termine_le), notes = carnetTrie();
  const onglets = [["apercu", "Aperçu"], ["bilan", "Bilan"], ["objectifs", "Objectifs"], ["carnet", "Carnet"], ["presence", "Présence"], ...(aspirant ? [] : [["contributions", "Contributions"]]), ["fiche", "Ma fiche"], ...(m ? [["assistance", "Assistance"]] : [])];
  const ong = onglets.some(([k]) => k === filtres.espace.onglet) ? filtres.espace.onglet : "apercu";
  const partie = (k, html) => `<div class="espace-partie" id="esp-${k}"${k === ong ? "" : " hidden"}>${html}</div>`;
  const qui = m ? nomComplet(m) : profil.nom || "Mon compte", faite = !!cette.semaine;
  const etape = Math.min(filtres.espace.etape ?? 0, DOMAINES.length - 1);
  const formBilan = `<details class="sentinelle" id="bilan-semaine" open><summary>${faite ? "" : decor("sentinelle")}<h2>${faite || !enCours ? "Mon bilan de la semaine" : "Sentinelle, où en êtes-vous ?"}</h2><span class="etiquette ${faite ? "mission" : "or"}">${faite ? "Fait" : "À faire"}</span></summary><form id="form-bilan" data-semaine="${semaine}"><div class="semaine-choix"><button type="button" class="btn btn-contour-clair btn-ico" data-act="semaine-bilan" data-v="-7" aria-label="Semaine précédente"${semaine <= plusJours(lundi(), -84) ? " disabled" : ""}>${icone("retour")}</button><p><b>${enCours ? "Cette semaine" : "Semaine passée"}</b><small>du ${dateCourte(semaine)} au ${dateCourte(plusJours(semaine, 6))}</small></p><button type="button" class="btn btn-contour-clair btn-ico" data-act="semaine-bilan" data-v="7" aria-label="Semaine suivante"${enCours ? " disabled" : ""}>${icone("suite")}</button></div><p>De 1, très difficile, à 5, très bien.</p>
        <div class="echelles">${DOMAINES.map(([k, l], i) => `<fieldset class="echelle"${i === etape ? "" : " hidden"}><legend>${l}</legend>${[1, 2, 3, 4, 5].map((n) => `<label title="${NIVEAUX[n]}"><input type="radio" name="${k}" value="${n}" ${cette[k] === n ? "checked" : ""} aria-label="${NIVEAUX[n]}"><span>${n}</span></label>`).join("")}<p class="echelle-mot" aria-live="polite">${cette[k] ? NIVEAUX[cette[k]] : "Choisissez un niveau"}</p></fieldset>`).join("")}</div>
        <div class="etapes-bilan" role="group" aria-label="Domaines">${DOMAINES.map(([k, l], i) => `<button type="button" data-act="etape-bilan" data-v="${i}"${i === etape ? ' aria-current="step"' : ""}${cette[k] ? ' class="note"' : ""}><i aria-hidden="true"></i><span>${l}</span></button>`).join("")}</div>
        <details class="note-bilan"${cette.note ? " open" : ""}><summary>Ajouter une note personnelle</summary><label for="bl-note" class="sr-only">Note personnelle (facultatif)</label><textarea id="bl-note" name="note" maxlength="1000">${esc(cette.note || "")}</textarea></details>
        <p class="actions-media"><button class="btn btn-or" type="submit">${faite ? "Mettre à jour mon bilan" : "Enregistrer mon bilan"}</button>${faite ? `<button type="button" class="btn btn-contour-clair" data-act="effacer-semaine" data-v="${semaine}">Effacer ce bilan</button>` : ""}</p>
        <p class="prive">${icone("cadenas")}<span>Vous seul voyez ces bilans dans l'application. Ni le Leader, ni les administrateurs, ni les responsables n'y ont accès. C'est un repère personnel, pas un avis médical.</span></p></form></details>`;
  const soutien = dernier && dernier.mental && dernier.mental <= 2 ? `<div class="message-apercu">Votre dernier bilan montre une période difficile. Vous n'êtes pas seul : parlez-en à une personne de confiance ou à un professionnel de santé. En cas de danger immédiat, appelez les secours de votre pays.</div>` : "";
  const signaux = `<section class="carte" data-bloc="signaux"><h2>Mes signaux</h2><ul class="signaux">${aspirant ? "" : signal(m ? signalCotisation(miennes,m)[0] : "gris", "Cotisation", m ? signalCotisation(miennes,m)[1] : "Fiche non reliée")}${signal(sigP[0], "Présence", sigP[1])}${etats.join("")}</ul>${soutien}</section>`;
  const evolution = `<section class="carte"><h2>Mon évolution</h2>${D.bilans.length ? `<div class="puces" role="group" aria-label="Période">${[[13, "3 mois"], [26, "6 mois"], [52, "1 an"]].map(([v, l]) => `<button type="button" data-act="periode-espace" data-v="${v}" aria-pressed="${v === filtres.espace.periode}">${l}</button>`).join("")}</div>` : ""}<div class="courbes">${DOMAINES.map(([k, l]) => graphCourbe(k, l)).join("")}</div>
      ${D.bilans.length ? `<details><summary>Tableau de mes bilans</summary><div class="tableau"><table><thead><tr><th>Semaine</th>${DOMAINES.map(([, l]) => `<th>${l}</th>`).join("")}</tr></thead><tbody>${[...D.bilans].reverse().map((b) => `<tr><td>${dateCourte(b.semaine)}</td>${DOMAINES.map(([k]) => `<td>${b[k] || "–"}</td>`).join("")}</tr>`).join("")}</tbody></table></div><p class="actions-media"><button type="button" class="btn btn-ghost" data-act="effacer-bilans">Effacer tous mes bilans</button></p></details>` : ""}</section>`;
  const serie = serieBilans(), tuile = (n, l, v) => `<button type="button" class="repere-page" data-act="onglet-espace" data-v="${v}"><b>${n}</b><span>${l}</span></button>`;
  const reperes = `<div class="reperes-page reperes-espace">${tuile(serie, serie > 1 ? "semaines de bilan de suite" : "semaine de bilan", "bilan")}${tuile(objAtteints.length, objAtteints.length > 1 ? "objectifs atteints" : "objectif atteint", "objectifs")}${tuile(notes.length, notes.length > 1 ? "notes au carnet" : "note au carnet", "carnet")}${tuile(pointes.length ? Math.round(taux * 100) + " %" : "–", "de présence", "presence")}</div>`;
  const ajoutObj = `<button type="button" class="btn btn-ghost" data-act="ajout-objectif">+ Objectif</button>`, ajoutNote = `<button type="button" class="btn btn-ghost" data-act="ajout-note">+ Note</button>`;
  const idees = `<div class="puces idees" role="group" aria-label="Idées d'objectifs">${IDEES_OBJECTIFS.map(([t], i) => `<button type="button" data-act="idee-objectif" data-v="${i}">${t}</button>`).join("")}</div>`;
  const blocs = {
    semaine: blocSemaine, signaux: () => signaux,
    equilibre: () => `<section class="carte" data-bloc="equilibre"><h2>Ma roue de vie</h2>${graphRoue()}</section>`,
    objectifs: () => `<section class="carte" data-bloc="objectifs"><div class="section-tete"><h2>Mes objectifs</h2>${ajoutObj}</div>${objEnCours.length ? `<ul class="objectifs">${objEnCours.slice(0, 3).map(carteObjectif).join("")}</ul>${objEnCours.length > 3 ? `<button type="button" class="btn btn-ghost voir-tout" data-act="onglet-espace" data-v="objectifs">Voir mes ${objEnCours.length} objectifs</button>` : ""}` : `<p class="aide">Choisissez une idée, puis adaptez-la.</p>${idees}`}</section>`,
    carnet: () => `<section class="carte" data-bloc="carnet"><h2>Mon carnet</h2><form id="form-note-rapide"><label for="nr-texte">Ce que je retiens aujourd'hui</label><textarea id="nr-texte" name="texte" rows="2" maxlength="5000" required placeholder="Un verset, une prière, une décision…"></textarea><p class="actions-media"><button class="btn" type="submit">Noter</button></p></form>${notes.length ? `<ul class="notes">${notes.slice(0, 2).map((n) => ligneCarnet(n, true)).join("")}</ul><button type="button" class="btn btn-ghost voir-tout" data-act="onglet-espace" data-v="carnet">Ouvrir mon carnet</button>` : ""}</section>`
  };
  const priveCarnet = `<p class="prive">${icone("cadenas")}<span>Vous seul voyez ces informations dans l'application. Ni le Leader, ni les administrateurs, ni les responsables n'y ont accès.</span></p>`;
  const remplis = m ? CHAMPS_FICHE.filter(([k]) => m[k]).length : 0;
  const info = (l, v) => `<div><dt>${l}</dt><dd${v ? "" : ' class="a-completer"'}>${v ? esc(v) : "À compléter"}</dd></div>`;
  const fiche = !m ? `<section class="carte"><h2>Ma fiche</h2>${nonRelie}</section>` : `<div class="duo"><section class="carte"><div class="section-tete"><h2>Mes informations</h2><button type="button" class="btn" data-act="modifier-ma-fiche">${icone("modifier")} Modifier</button></div>
      <div class="jauge"><p><b>${remplis}</b> sur ${CHAMPS_FICHE.length} renseignées<span>${Math.round(remplis / CHAMPS_FICHE.length * 100)} %</span></p><div class="barre" aria-hidden="true"><i style="width:${remplis / CHAMPS_FICHE.length * 100}%"></i></div></div>
      <dl class="infos-fiche">${info("Téléphone", m.telephone)}${info("E-mail", m.email)}${info("Ville / quartier", m.quartier)}${info("Église d'origine", m.eglise)}${info("Anniversaire", m.anniv && `${jourMois(m.anniv)}${m.annee ? " " + m.annee : ""}`)}${info("Lieu de naissance", m.lieu_naissance)}${info("Sexe", m.sexe)}</dl></section>
    <div class="pile"><section class="carte"><h2>Dans le mouvement</h2><dl class="infos-fiche">${[["Matricule", m.matricule], ["Statut", m.statut], ["Fonction", m.fonction], ["Implantation", m.implantation], ["Pôle", m.pole], ["Entrée dans le mouvement", m.adhesion && dateCourte(m.adhesion)]].filter(([, v]) => v).map(([l, v]) => info(l, v)).join("")}</dl><p class="aide">Ces éléments sont tenus par les administrateurs. Signalez-leur une erreur.</p></section>
      <section class="carte"><h2>Mon compte</h2><ul class="taches">${rangee("image", "Changer ma photo", "", 'data-act="aller" data-v="reglages" data-onglet="compte"')}${rangee("cloche", "Régler mes rappels", "", 'data-act="aller" data-v="reglages" data-onglet="rappels"')}${rangee("telecharger", "Télécharger mes bilans, objectifs et notes", "", 'data-act="telecharger-espace"')}</ul></section></div></div>`;
  const etapes = aspirant && m ? [["Début du parcours", m.admission_debut && dateCourte(m.admission_debut), "À renseigner"], ["Participation, quatre mois", m.participation_validee && "Validée", "À valider"], ["Formation de base", m.formation_base_validee && "Validée", "À valider"], ["Entretien avec le comité", m.entretien_comite && dateCourte(m.entretien_comite), "À planifier"]] : [];
  return `<div class="tete-page"><h1>Mon espace</h1><select id="esp-annee" aria-label="Année"${["contributions", "presence"].includes(ong) ? "" : " hidden"}>${annees.map((a) => `<option ${a === annee ? "selected" : ""}>${a}</option>`).join("")}</select></div>
    <section class="identite">${photoProfilUrl ? `<img class="pastille photo" src="${esc(photoProfilUrl)}" alt="">` : m ? pastille(m) : `<span class="pastille">${esc(qui[0].toUpperCase())}</span>`}<div><b>${esc(qui)}</b><small>${[m?.statut || ROLES[role()], m?.matricule].filter(Boolean).map(esc).join(" · ")}</small>${m?.implantation || m?.pole ? `<small>${[m.implantation, m.pole].filter(Boolean).map(esc).join(" · ")}</small>` : ""}</div>${m && voit("carte") ? `<button type="button" class="btn btn-contour-clair" data-act="aller" data-v="carte">${icone("carte")}<span>Ma carte</span></button>` : ""}</section>
    <div class="sous-onglets defile onglets-espace" role="group" aria-label="Parties de mon espace">${onglets.map(([k, l]) => `<button type="button" class="${k === ong ? "actif" : ""}" data-act="onglet-espace" data-v="${k}" aria-pressed="${k === ong}">${l}</button>`).join("")}</div>
    ${partie("apercu", `${etapes.length ? `<section class="carte"><h2>Parcours aspirant</h2><ol class="etapes">${etapes.map(([l, ok, non], i) => `<li class="${ok ? "ok" : ""}"><span aria-hidden="true">${ok ? icone("coche") : i + 1}</span><div><b>${l}</b><small>${ok || non}</small></div></li>`).join("")}</ol><p class="aide">Le comité décide après l'entretien. Aucune cotisation obligatoire avant validation.</p></section>` : ""}${reperes}<div class="blocs">${ordreBlocs().filter((k) => !blocMasque(k)).map((k) => blocs[k]()).join("")}</div><p class="centre"><button type="button" class="btn btn-ghost" data-act="personnaliser">${icone("reglages")} Organiser mon aperçu</button></p>`)}
    ${partie("bilan", `${soutien}<div class="duo">${formBilan}<div class="pile">${evolution}</div></div>`)}
    ${partie("objectifs", `<section class="carte"><div class="section-tete"><h2>En cours <span class="nb">${objEnCours.length}</span></h2><button type="button" class="btn" data-act="ajout-objectif">+ Objectif</button></div>${objEnCours.length ? `<ul class="objectifs large">${objEnCours.map(carteObjectif).join("")}</ul>` : etatVide("coche", "Fixez un premier objectif, petit et mesurable.")}<h3>Idées à adapter</h3>${idees}</section>${objAtteints.length ? `<section class="carte"><h2>Atteints <span class="nb">${objAtteints.length}</span></h2><ul class="objectifs large">${objAtteints.map(carteObjectif).join("")}</ul></section>` : ""}${priveCarnet}`)}
    ${partie("carnet", `<section class="carte"><div class="section-tete"><h2>Mon carnet</h2>${notes.length ? ajoutNote : ""}</div>${notes.length ? `<div class="recherche"><input type="search" id="carnet-q" value="${esc(filtres.espace.q || "")}" placeholder="Rechercher un mot, un verset…" aria-label="Rechercher dans mon carnet"></div><div class="puces" role="group" aria-label="Type de note">${["", ...TYPES_CARNET].filter((t) => !t || notes.some((n) => n.type === t)).map((t) => `<button type="button" data-act="type-carnet" data-v="${t}" aria-pressed="${t === (filtres.espace.type || "")}">${t || "Tout"} <span class="nb">${t ? notes.filter((n) => n.type === t).length : notes.length}</span></button>`).join("")}</div><ul class="notes">${notes.map((n) => ligneCarnet(n)).join("")}</ul><p class="aide" id="carnet-rien" hidden>Aucune note ne correspond.</p>` : etatVide("document", "Méditations, prières, témoignages et décisions : gardez ici ce que Dieu vous enseigne.", `<button type="button" class="btn" data-act="ajout-note">Écrire ma première note</button>`)}</section>${priveCarnet}`)}
    ${partie("fiche", fiche)}
    ${aspirant ? "" : partie("contributions", `<section class="carte"><h2>Mes contributions en ${annee}</h2>${!m ? nonRelie : `
      <ul class="cumuls">${[["Cotisation", "Cotisations mensuelles", "mois"], ["Don spécial", "Dons spéciaux", "don"], ["Cotisation exceptionnelle", "Cotisations exceptionnelles", "versement"]].map(([c, l, u]) => `<li><span>${l}<small>${points(c)} ${u === "mois" || points(c) < 2 ? u : u + "s"} · ${pluriel(points(c), "point")}</small></span><b>${total(c)}</b></li>`).join("")}</ul>
      ${graphColonnes({ titre: `Cotisation par mois, ${annee} (FCFA)`, valeurs: parMois, repere: attendu, fmt: (v) => argent(v) })}
      <p class="aide">Un mois payé, un don ou une cotisation exceptionnelle enregistré = un point. Aucun barème de mérite.</p>
      <details><summary>Historique de mes contributions</summary>${miennes.length ? `<ul class="liste compacte">${miennes.map((o) => ligneOp(o, false)).join("")}</ul>` : `<p class="vide">Aucune contribution enregistrée.</p>`}</details>`}</section>`)}
    ${partie("presence", `<div class="duo"><section class="carte"><h2>Ma présence aux rencontres</h2>${!m ? nonRelie : !pointes.length ? etatVide("agenda", "Aucune rencontre pointée pour l'instant.") : `
      <div class="presence">${anneau(taux, `Présent à ${nbP} rencontres sur ${pointes.length}`)}<p><b>${nbP} sur ${pointes.length}</b>rencontres pointées${m.adhesion ? " depuis votre entrée" : ""}</p></div>
      <h3>Rencontres de ${annee}</h3>${deLAnnee.length ? frise(deLAnnee.slice(0, 24).reverse(), present) : `<p class="aide">Aucune rencontre pointée en ${annee}.</p>`}
      <details><summary>Dernières rencontres</summary><ul class="liste compacte">${pointes.slice(0, 10).map((e) => `<li class="ligne">${blocDate(e.date)}<div class="ligne-corps"><p class="ligne-titre">${esc(e.titre)}</p></div><span class="etiquette ${present(e) ? "mission" : "gris"}">${present(e) ? "Présent" : "Absent"}</span></li>`).join("")}</ul></details>`}</section>
    <section class="carte"><h2>Mon parcours de formation</h2>${parcours.length ? `<ul class="barres">${parcours.map((i) => `<li><span class="b-lib">${esc(D.programmes.find((p) => p.id === i.programme_id)?.nom || "Programme")} · ${esc(i.statut)}</span><span class="b-val">${i.progression || 0} %</span><span class="b-fond"><i style="width:${i.progression || 0}%"></i></span></li>`).join("")}</ul>` : etatVide("programmes", "Aucune inscription à un programme.", voit("programmes") ? `<button class="btn btn-ghost" data-act="aller" data-v="programmes">Voir les programmes</button>` : "")}</section></div>`)}
    ${m ? partie("assistance", aidesPersonnelles(m)) : ""}`;
}
/** Un domaine à la fois, sans réafficher la page : la saisie en cours est gardée. */
function montrerEtape(i, focus) {
  filtres.espace.etape = i;
  document.querySelectorAll("#form-bilan .echelle").forEach((f, k) => { f.hidden = k !== i; });
  document.querySelectorAll("#form-bilan .etapes-bilan button").forEach((b, k) => { if (k === i) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current"); });
  if (focus) document.querySelectorAll("#form-bilan .echelle")[i]?.querySelector("input")?.focus({ preventScroll: true });
}
document.addEventListener("change", (ev) => {
  const f = ev.target.closest("#form-bilan .echelle"); if (!f || ev.target.type !== "radio") return;
  f.querySelector(".echelle-mot").textContent = NIVEAUX[ev.target.value];
  document.querySelectorAll("#form-bilan .etapes-bilan button")[[...f.parentNode.children].indexOf(f)].classList.add("note");
});
/* Au doigt ou à la souris, on passe seul au domaine suivant ; au clavier, la personne avance elle-même. */
document.addEventListener("click", (ev) => {
  const l = ev.detail && ev.target.closest("#form-bilan .echelle label"); if (!l) return;
  const f = l.closest(".echelle"), k = [...f.parentNode.children].indexOf(f), form = l.closest("form");
  setTimeout(() => { const n = DOMAINES.findIndex(([d], i) => i > k && !form.elements[d].value); if (form.isConnected && !f.hidden && n > 0) montrerEtape(n); }, 450);
});
async function enregistrerBilan(form) {
  const obj = { compte: session.user.id, semaine: form.dataset.semaine, note: form.elements.note.value.trim() || null, maj: new Date().toISOString() };
  for (const [k] of DOMAINES) obj[k] = Number(form.elements[k].value) || null;
  if (!DOMAINES.some(([k]) => obj[k])) { toast("Choisissez au moins un niveau."); return; }
  if (!navigator.onLine) { horsLigne = true; afficherReseau(); toast("Hors ligne : votre saisie est conservée. Réessayez au retour de la connexion."); return; }
  const b = form.querySelector("button[type=submit]"); b.disabled = true;
  try {
    const { error } = await sb.from("bilans_personnels").upsert(obj); if (error) throw error;
    saisieEnCours = false; delete form.dataset.sale; await relire(["bilans"]); rendre(); toast("Bilan enregistré.");
  } catch (e) { erreur(e, "Enregistrement"); } finally { b.disabled = false; }
}
async function effacerSemaine(semaine) {
  if (!confirm(`Effacer le bilan de la semaine du ${dateCourte(semaine)} ?`)) return;
  try { const { error } = await sb.from("bilans_personnels").delete().eq("compte", session.user.id).eq("semaine", semaine); if (error) throw error; delete $("#form-bilan")?.dataset.sale; await relire(["bilans"]); rendre(); toast("Bilan effacé."); }
  catch (e) { erreur(e, "Suppression"); }
}
async function effacerBilans() {
  if (!confirm("Effacer définitivement tous vos bilans personnels ?")) return;
  try { const { error } = await sb.from("bilans_personnels").delete().eq("compte", session.user.id); if (error) throw error; delete $("#form-bilan")?.dataset.sale; await relire(["bilans"]); rendre(); toast("Bilans effacés."); }
  catch (e) { erreur(e, "Suppression"); }
}
for (const type of ["click", "focusin", "pointerover"]) document.addEventListener(type, (ev) => {
  const g = ev.target.closest?.(".g-mark"); if (!g) return;
  g.closest(".graph").querySelector(".g-info").textContent = g.dataset.info;
});
async function voirJournal() {
  if (!peut("finances")) return;
  try {
    const { data, error } = await sb.rpc("lire_journal_operations", { p_limite: 200 }); if (error) throw error;
    const mots = { INSERT: "Ajout", UPDATE: "Modification", DELETE: "Suppression" };
    const resume = (o) => o ? `${o.sens === "entree" ? "+" : "−"} ${argent(o.montant, deviseOperation(o))} · ${esc(o.categorie)}${o.membre_id ? ` · ${esc(nomComplet(membre(o.membre_id)))}` : ""} · ${dateCourte(o.date)}${o.libelle ? ` · ${esc(o.libelle)}` : ""}` : "";
    fenetreInfo("Journal des opérations", (data || []).length ? `<p class="aide">200 dernières actions. Le journal ne peut pas être modifié depuis l'application.</p><ul class="liste">${data.map((j) => `<li class="ligne"><div class="ligne-corps"><p class="ligne-titre">${mots[j.action]} par ${esc(j.auteur_nom || "administration de la base")}</p><p class="ligne-sous">${new Date(j.fait_le).toLocaleString("fr-FR")}</p>${j.avant ? `<p class="ligne-sous">Avant : ${resume(j.avant)}</p>` : ""}${j.apres ? `<p class="ligne-sous">${j.avant ? "Après : " : ""}${resume(j.apres)}</p>` : ""}</div></li>`).join("")}</ul>` : `<p class="vide">Aucune opération enregistrée.</p>`);
  } catch (e) { erreur(e, "Lecture du journal"); }
}

/* ---------- Présences ---------- */
/** Nombre de présents, sans noms : un membre ne reçoit que ses propres présences. */
const nbPresents = (id) => Number(D.comptages.find((c) => c.evenement_id === id)?.n) || 0;
const evenementsPointes = () => D.evenements.filter((e) => nbPresents(e.id)).sort(triEvt).reverse();
function assiduite(id) {
  const evts = evenementsPointes().slice(0, 10);
  if (!evts.length) return { taux: null, texte: "pas encore de pointage" };
  const n = evts.filter((e) => D.presences.some((p) => p.evenement_id === e.id && p.membre_id === id)).length;
  return { taux: n / evts.length, texte: `${n} sur ${evts.length} derniers rassemblements` };
}
function absentsARecontacter() {
  const evts = evenementsPointes().slice(0, 3);
  if (evts.length < 3) return null;
  return { n: 3, liste: actifs().filter((m) => !evts.some((e) => D.presences.some((p) => p.evenement_id === e.id && p.membre_id === m.id))).sort(triNom) };
}
function pointer(id) {
  const e = D.evenements.find((x) => x.id === id); if (!e) return;
  const presents = new Set(D.presences.filter((p) => p.evenement_id === id).map((p) => p.membre_id));
  $("#fenetre-titre").textContent = `Présences — ${e.titre}`;
  $("#fenetre-corps").innerHTML = `<p class="aide">${dateFr(e.date)} · cochez les membres présents.</p>
    <input type="search" id="pt-q" placeholder="Rechercher…" aria-label="Rechercher un membre">
    <p class="aide"><span id="pt-n">${presents.size}</span> présent(s) · <button type="button" class="lien" id="pt-tous">tout cocher</button> · <button type="button" class="lien" id="pt-aucun">tout décocher</button></p>
    <ul class="liste pointage">${actifs().sort(triNom).map((m) => `<li><label class="case"><input type="checkbox" name="p" value="${m.id}" ${presents.has(m.id) ? "checked" : ""}> ${esc(nomComplet(m))}</label></li>`).join("")}</ul>
    <label for="pt-v">Visiteurs (non-membres)</label><input id="pt-v" name="visiteurs" type="number" min="0" value="${e.visiteurs || 0}" style="max-width:8rem">`;
  $("#fenetre-suppr").hidden = true; $("#fenetre-ok").textContent = "Enregistrer";
  const maj = () => { $("#pt-n").textContent = document.querySelectorAll(".pointage input:checked").length; };
  fenetre(async (form) => {
    const ids = [...form.querySelectorAll(".pointage input:checked")].map((i) => i.value);
    const { error } = await sb.rpc("enregistrer_pointage", {
      p_evenement: id, p_membres: ids, p_visiteurs: Number(form.elements.visiteurs.value) || 0
    });
    if (error) throw error;
    await relire(["presences", "evenements", "comptages"]); rendre(); toast(`Présences enregistrées : ${ids.length}.`);
  });
  $("#pt-q").oninput = (ev) => { const q = norm(ev.target.value); document.querySelectorAll(".pointage li").forEach((li) => { li.hidden = q && !norm(li.textContent).includes(q); }); };
  $(".pointage").onchange = maj;
  $("#pt-tous").onclick = () => { document.querySelectorAll(".pointage li:not([hidden]) input").forEach((i) => { i.checked = true; }); maj(); };
  $("#pt-aucun").onclick = () => { document.querySelectorAll(".pointage input").forEach((i) => { i.checked = false; }); maj(); };
}

/* ---------- Formulaires (fenêtre) ---------- */
const optsMembres = () => actifs().sort(triNom).map((m) => [m.id, nomComplet(m)]);
const SCHEMAS = {
  objectif: () => ({ titre: (x) => (x ? "Modifier l'objectif" : "Nouvel objectif"), table: "objectifs_personnels", champs: [
    ["titre", "Mon objectif", "text", { requis: true, large: true, maxlength: 120 }], ["domaine", "Domaine", "select", { requis: true, options: DOMAINES }],
    ["cible", "Nombre à atteindre", "number", { requis: true, min: 1, max: 100000, step: 1 }], ["unite", "Unité (chapitres, séances…)", "text", { maxlength: 30 }],
    ["fait", "Déjà accompli", "number", { min: 0, max: 100000, step: 1 }], ["echeance", "Échéance (facultative)", "date"]] }),
  note: () => ({ titre: (x) => (x ? "Modifier la note" : "Nouvelle note"), table: "carnet_personnel", champs: [
    ["type", "Type", "select", { requis: true, options: TYPES_CARNET }], ["jour", "Date", "date", { requis: true }], ["titre", "Titre (facultatif)", "text", { maxlength: 120 }], ["reference", "Référence biblique (facultative)", "text", { maxlength: 80 }],
    ["texte", "Ma note", "textarea", { requis: true, maxlength: 5000 }]] }),
  membre: () => ({ titre: (x) => (x ? "Modifier le membre" : "Nouveau membre"), table: "membres", groupes: { prenoms: "Identité", telephone: "Contact", statut: "Dans le mouvement", eglise: "Autres informations" }, champs: [
    ["prenoms", "Prénoms", "text", { requis: true }], ["nom", "Nom", "text", { requis: true }],
    ["anniv", "Date d'anniversaire (jour et mois)", "anniv"], ["annee", "Année de naissance", "number", { min: 1900, max: 2100 }], ["lieu_naissance", "Lieu de naissance", "text"], ["sexe", "Sexe", "select", { options: ["Homme", "Femme"] }],
    ["telephone", "Téléphone / WhatsApp", "tel"], ["email", "E-mail", "email"],
    ["statut", "Statut", "select", { options: STATUTS }], ["fonction", "Fonction", "text"],
    ["implantation", "Implantation", "select", { options: structuresDe("implantation").map((s) => s.nom) }], ["pole", "Pôle", "select", { options: [...new Set([...structuresDe("pole").map((s) => s.nom), ...D.membres.map((m) => m.pole).filter(Boolean)])] }],
    ["matricule", "Matricule", "text"], ["adhesion", "Date d'entrée dans le mouvement", "date"],
    ["eglise", "Église d'origine", "text"], ["quartier", "Ville / quartier", "text"],
    ["notes", "Notes", "textarea"], ["actif", "Membre actif", "case"]] }),
  evt: () => ({ titre: (x) => (x ? "Modifier l'événement" : "Nouvel événement"), table: "evenements", champs: [
    ["titre", "Titre", "text", { requis: true, large: true }], ["date", "Date", "date", { requis: true }],
    ["type", "Type", "select", { options: TYPES_EVT }], ["heure", "Heure de début", "time"], ["fin", "Heure de fin", "time"],
    ["lieu", "Lieu", "text", { large: true }], ["programme_id", "Programme lié", "select", { options: D.programmes.map((p) => [p.id, p.nom]) }],
    ["description", "Description", "textarea"], ["aspirants", "Visible par les aspirants", "case"]] }),
  res: () => ({ titre: (x) => (x ? "Modifier la ressource" : "Nouvelle ressource"), table: "ressources", champs: [
    ["titre", "Titre", "text", { requis: true, large: true }], ["type", "Type", "select", { options: TYPES_RES, requis: true }],
    ["auteur", "Auteur / orateur", "text"], ["categorie", "Catégorie ou thème", "text"], ["date", "Date", "date"],
    ["lien", "Lien (YouTube, Google Drive, fichier audio ou vidéo, site…)", "url", { large: true }], ["description", "Description", "textarea"]] }),
  ann: () => ({ titre: (x) => (x ? "Modifier l'annonce" : "Nouvelle annonce"), table: "annonces", champs: [
    ["titre", "Titre", "text", { requis: true, large: true }], ["date", "Date", "date"], ["epingle", "Épingler sur l'accueil", "case", { defaut: false }], ["texte", "Texte de l'annonce", "textarea", { requis: true }], ["aspirants", "Visible par les aspirants", "case"]] }),
  prog: () => ({ titre: (x) => (x ? "Modifier le programme" : "Nouveau programme"), table: "programmes", champs: [
    ["nom", "Nom", "text", { requis: true, large: true }], ["description", "Description", "textarea"], ["debut", "Début", "date"], ["fin", "Fin", "date"],
    ["responsable", "Responsable", "text"], ["actif", "Programme en cours", "case"]] }),
  struct: () => ({ titre: (x) => (x ? "Modifier" : "Ajouter"), table: "structures", champs: [
    ["type", "Type", "select", { options: [["pole", "Pôle"], ["implantation", "Implantation"]], requis: true }], ["code", "Code (ex. REV, CI)", "text"],
    ["nom", "Nom", "text", { requis: true }], ["responsable_id", "Responsable", "select", { options: optsMembres() }], ["ordre", "Ordre d'affichage", "number", { min: 0 }],
    ["description", "Description", "textarea"]] }),
  op: () => { const f = D.reglages.finances; return { titre: (x) => (x ? "Modifier l'opération" : "Nouvelle opération"), table: "operations", champs: [
    ["sens", "Sens", "select", { options: [["entree", "Entrée d'argent"], ["sortie", "Dépense"]], requis: true }], ["categorie", "Catégorie", "select", { options: [...f.entrees, ...f.sorties], requis: true }],
    ["montant", "Montant", "number", { requis: true, min: 0.01, step: 0.01 }],
    ["devise", "Devise", "select", { options: DEVISES, requis: true }], ["moyen", "Moyen de paiement", "select", { options: f.moyens }],
    ["date", "Date", "date", { requis: true }], ["mois", "Mois concerné (cotisation)", "month"],
    ["membre_id", "Membre", "select", { options: optsMembres() }], ["libelle", "Détail", "text", { large: true }]] }; }
};
const NUL_SI_VIDE = ["date", "time", "month", "number", "select", "email", "tel", "url"];

function champHtml([cle, lib, type, o = {}], v) {
  const id = "x-" + cle; const req = o.requis ? "required" : ""; const val = v ?? "";
  const cls = o.large || type === "textarea" || type === "case" ? ' class="large"' : "";
  if (type === "case") return `<div${cls}><label class="case"><input type="checkbox" name="${cle}" ${val === "" ? (o.defaut === false ? "" : "checked") : val ? "checked" : ""}> ${lib}</label></div>`;
  if (type === "textarea") return `<div${cls}><label for="${id}">${lib}</label><textarea id="${id}" name="${cle}" ${req}${o.maxlength ? ` maxlength="${o.maxlength}"` : ""}>${esc(val)}</textarea></div>`;
  if (type === "select") {
    const opts = (o.options || []).map((x) => (Array.isArray(x) ? x : [x, x]));
    if (val && !opts.some((x) => x[0] === val)) opts.push([val, val]);
    return `<div${cls}><label for="${id}">${lib}</label><select id="${id}" name="${cle}" ${req}><option value="">—</option>${opts.map(([k, l]) => `<option value="${esc(k)}" ${k === val ? "selected" : ""}>${esc(l)}</option>`).join("")}</select></div>`;
  }
  if (type === "anniv") {
    const [m, j] = val ? val.split("-") : ["", ""];
    return `<div${cls}><label for="${id}-j">${lib}</label><div style="display:flex;gap:.4rem">
      <select id="${id}-j" name="anniv_j" aria-label="Jour"><option value="">Jour</option>${Array.from({ length: 31 }, (_, i) => `<option ${Number(j) === i + 1 ? "selected" : ""}>${i + 1}</option>`).join("")}</select>
      <select name="anniv_m" aria-label="Mois"><option value="">Mois</option>${MOIS.map((n, i) => `<option value="${i + 1}" ${Number(m) === i + 1 ? "selected" : ""}>${n}</option>`).join("")}</select></div></div>`;
  }
  const val2 = type === "time" ? String(val).slice(0, 5) : val;
  const extra = ["min", "max", "step", "maxlength"].filter((k) => o[k] !== undefined).map((k) => `${k}="${o[k]}"`).join(" ");
  return `<div${cls}><label for="${id}">${lib}</label><input id="${id}" name="${cle}" type="${type}" value="${esc(val2)}" ${req} ${extra}></div>`;
}

function ouvrirForm(sorte, id, init = {}) {
  const S = SCHEMAS[sorte](); const x = id ? D[S.table].find((e) => e.id === id) : null;
  if(sorte==="membre"&&!x) S.champs.find(c=>c[0]==="statut")[3].options=["Aspirant·e"];
  const depart = (x && sorte === "op" ? { ...x, devise: deviseOperation(x) } : x) || Object.assign(["evt", "ann", "res"].includes(sorte) ? { date: isoJour(aujourdhui()) } : sorte === "membre" ? { statut: "Aspirant·e" } : sorte === "op" ? { devise: deviseDefaut(), date: isoJour(aujourdhui()) } : {}, init);
  $("#fenetre-titre").textContent = S.titre(x);
  $("#fenetre-corps").innerHTML = `<div class="champs">${S.champs.map((c) => `${S.groupes?.[c[0]] ? `<h3 class="large champs-groupe">${S.groupes[c[0]]}</h3>` : ""}${champHtml(c, depart[c[0]])}`).join("")}</div>${sorte === "res" ? formulaireFichier(depart) : ""}`;
  if (sorte === "res") {
    $("#res-fichier").addEventListener("change", () => {
      const f = $("#res-fichier").files[0]; if (!f) return;
      try { const info = infoFichier(f); $("#x-type").value = info.type; $("#res-etat").textContent = f.name + " · " + formatTaille(f.size); }
      catch(e) { $("#res-fichier").value = ""; $("#res-etat").textContent = e.message; }
    });
  }
  $("#fenetre-ok").textContent = "Enregistrer"; $("#fenetre-suppr").hidden = !x;
  fenetre(async (form) => {
    const fd = new FormData(form); const obj = {};
    for (const [cle, , type] of S.champs) {
      if (type === "case") obj[cle] = form.elements[cle].checked;
      else if (type === "anniv") { const j = fd.get("anniv_j"), m = fd.get("anniv_m"); if (Boolean(j) !== Boolean(m)) { toast("Indiquez le jour et le mois de naissance."); return false; } obj.anniv = j && m ? `${pad(m)}-${pad(j)}` : null; }
      else {
        const v = String(fd.get(cle) || "").trim();
        obj[cle] = type === "number" ? (v === "" ? null : Number(v)) : v === "" ? (cle === "prenoms" ? "" : null) : v;
      }
    }
    if (obj.anniv) { const [m, j] = obj.anniv.split("-").map(Number); if (j > new Date(obj.annee || 2024, m, 0).getDate()) { toast(`Le ${j} ${MOIS[m - 1]} n'existe pas.`); return false; } }
    if (sorte === "op" && obj.categorie === "Cotisation") {
      if (obj.devise !== "XOF" || obj.sens !== "entree" || !obj.membre_id) {
        toast("Une cotisation doit être une entrée en FCFA liée à un membre.");
        return false;
      }
      obj.mois ||= String(obj.date).slice(0, 7);
    }
    if (sorte === "op" && ["Don spécial", "Cotisation exceptionnelle"].includes(obj.categorie) && (obj.sens !== "entree" || !obj.membre_id)) {
      toast(`${obj.categorie} : choisissez « Entrée d'argent » et le membre concerné.`);
      return false;
    }
    if (sorte === "membre") { obj.maj = new Date().toISOString(); obj.maj_par = session.user.id; }
    if (sorte === "objectif") { obj.fait = Math.min(obj.fait || 0, obj.cible); obj.termine_le = obj.fait >= obj.cible ? x?.termine_le || isoJour(aujourdhui()) : null; }
    if (sorte === "note" && obj.type !== "Prière") obj.exaucee_le = null;
    if (sorte === "res") { if (await enregistrerRessource(obj,x,form) === false) return false; }
    else await enregistrer(S.table, obj, x && x.id);
    rendre(); toast("Enregistré.");
  }, x ? async () => {
    if (sorte === "membre") { if (!confirm(`Archiver « ${nomComplet(x)} » ? (la fiche est conservée, décochez « Membre actif » pour la même chose)`)) return false; await enregistrer("membres", { actif: false }, x.id); rendre(); toast("Membre archivé."); return; }
    if (!confirm(`Supprimer définitivement « ${x.titre || x.nom || x.libelle || x.categorie || x.type} » ?`)) return false;
    await supprimer(S.table, x.id);
    if (sorte === "res" && x.fichier) await nettoyerFichier("bibliotheque", [x.fichier]);
    rendre(); toast("Supprimé.");
  } : null);
  if (sorte === "membre" && x) $("#fenetre-suppr").textContent = "Archiver";
}

function fenetre(onOk, onSuppr) {
  const dlg = $("#fenetre"), form = $("#fenetre-form");
  $("#fenetre-suppr").textContent = "Supprimer";
  let enCours = false;
  dlg.oncancel = ev => { if (enCours) ev.preventDefault(); };
  const occupe = async (fn) => {
    if (enCours) return;
    if (!navigator.onLine) { horsLigne = true; afficherReseau(); toast("Hors ligne : votre saisie est conservée. Réessayez au retour de la connexion."); return; }
    enCours = true;
    const btns = form.querySelectorAll(".fenetre-actions button"); btns.forEach((b) => { b.disabled = true; });
    try { const r = await fn(); if (r !== false) dlg.close(); }
    catch (e) { erreur(e, "Enregistrement"); }
    finally { enCours = false; btns.forEach((b) => { b.disabled = false; }); }
  };
  form.onsubmit = (ev) => { ev.preventDefault(); if ($("#fenetre-ok").textContent === "Fermer") { dlg.close(); return; } if (!form.reportValidity()) return; occupe(() => onOk(form)); };
  $("#fenetre-suppr").onclick = () => { if (onSuppr) occupe(onSuppr); };
  $("#fenetre-annuler").onclick = () => dlg.close();
  $("#fenetre-annuler").textContent = "Annuler"; $("#fenetre-annuler").hidden = !onSuppr && $("#fenetre-ok").textContent === "Fermer";
  // Longs formulaires : plein écran sur téléphone. Le titre et les boutons restent toujours visibles.
  dlg.classList.toggle("plein", $("#fenetre-corps").querySelectorAll("input, select, textarea").length > 6);
  if (!dlg.open) dlg.showModal();
  $("#fenetre-corps").scrollTop = 0;
  const premier = form.querySelector("#fenetre-corps input:not([type=checkbox]), #fenetre-corps select, #fenetre-corps textarea"); if (premier) premier.focus();
}
function fenetreInfo(titre, html, apres) {
  $("#fenetre-titre").textContent = titre; $("#fenetre-corps").innerHTML = html;
  $("#fenetre-suppr").hidden = true; $("#fenetre-ok").textContent = "Fermer";
  fenetre(() => true, null); if (apres) apres();
}

/* ---------- Fiche d'un membre ---------- */
const estAspirantFiche=m=>norm(m?.statut).startsWith("aspirant");
function passageRecruePossible(m) {
  if (!m.admission_debut || !m.participation_validee || !m.formation_base_validee || !m.entretien_comite) return false;
  const d = parseISO(m.admission_debut), jour = d.getDate();
  d.setDate(1); d.setMonth(d.getMonth()+4);
  d.setDate(Math.min(jour,new Date(d.getFullYear(),d.getMonth()+1,0).getDate()));
  return m.entretien_comite >= isoJour(d) && m.entretien_comite <= isoJour(aujourdhui());
}
function ouvrirAdmission(id) {
  if (!peut("admin")) return;
  const m=membre(id);if(!m)return;
  $("#fenetre-titre").textContent="Parcours d’admission — "+nomComplet(m);
  const historique=!estAspirantFiche(m);
  $("#fenetre-corps").innerHTML=`<p class="aide">${historique?"Pour une fiche historique, saisissez uniquement une date attestée de validation, jamais la simple date d’entrée.":"Renseigner les validations réelles. Le passage Nouvelle recrue nécessite quatre mois, participation, formation de base et entretien du comité."}</p><div class="champs"><div><label for="ad-debut">Début du parcours</label><input id="ad-debut" name="debut" type="date" value="${esc(m.admission_debut||"")}"></div><div><label for="ad-entretien">Entretien du comité</label><input id="ad-entretien" name="entretien" type="date" value="${esc(m.entretien_comite||"")}" max="${isoJour(aujourdhui())}"></div><label class="case"><input type="checkbox" name="participation" ${m.participation_validee?"checked":""}> Participation validée</label><label class="case"><input type="checkbox" name="formation" ${m.formation_base_validee?"checked":""}> Formation de base validée</label><div><label for="ad-validation">Date attestée de décision du comité (facultative)</label><input id="ad-validation" name="validation" type="date" value="${esc(m.date_validation_recrue||"")}" max="${isoJour(aujourdhui())}"></div></div>`;
  $("#fenetre-ok").textContent="Enregistrer le parcours";$("#fenetre-suppr").hidden=true;
  fenetre(async f=>{
    const obj={admission_debut:f.elements.debut.value||null,entretien_comite:f.elements.entretien.value||null,participation_validee:f.elements.participation.checked,formation_base_validee:f.elements.formation.checked,date_validation_recrue:f.elements.validation.value||null};
    if(obj.date_validation_recrue&&!historique){if(!passageRecruePossible(obj)||obj.date_validation_recrue<obj.entretien_comite){toast("Quatre mois, formation, participation et entretien sont requis.");return false;}if(!confirm("Confirmer la décision réelle du comité et passer cette fiche au statut Nouvelle recrue ?")) return false;obj.statut="Nouvelle recrue";}
    await enregistrer("membres",obj,id);rendre();toast("Parcours enregistré.");
  });
}

function ficheMembre(id) {
  const m = membre(id); if (!m) return;
  const a = assiduite(m.id); const ins = D.inscriptions.filter((i) => i.membre_id === m.id).map((i) => (D.programmes.find((p) => p.id === i.programme_id) || {}).nom).filter(Boolean);
  const infos = [["Statut", m.statut], ["Validation nouvelle recrue",m.date_validation_recrue&&dateFr(m.date_validation_recrue)], ["Fonction", m.fonction], ["Matricule", m.matricule], ["Anniversaire", m.anniv && `${jourMois(m.anniv)}${m.annee ? " " + m.annee : ""}`], ["Lieu de naissance", m.lieu_naissance],
    ["Sexe", m.sexe], ["Téléphone", m.telephone], ["E-mail", m.email], ["Implantation", m.implantation], ["Pôle", m.pole], ["Entrée dans le mouvement", m.adhesion && dateFr(m.adhesion)],
    ["Église d'origine", m.eglise], ["Ville / quartier", m.quartier], ["Assiduité", (peut("membres") || profil.membre_id === m.id) && a.texte], ["Programmes", ins.join(", ")], ["Notes", peut("membres") && m.notes]].filter((x) => x[1]);
  fenetreInfo(nomComplet(m), `
    <div class="fiche-tete">${urlPhoto(m) ? `<img src="${esc(urlPhoto(m))}" alt="Photo de ${esc(nomComplet(m))}" class="fiche-photo">` : `<span class="pastille fiche-photo">${esc(initiales(m))}</span>`}
      <div>${m.actif === false ? '<span class="etiquette gris">Archivé</span>' : ""}<p class="ligne-sous">${esc(m.implantation || "")}</p></div></div>
    <dl class="fiche">${infos.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join("")}</dl>
    <p style="display:flex;gap:.4rem;flex-wrap:wrap;margin-top:1rem">
      ${m.telephone ? `<a class="btn btn-sm btn-wa" href="${lienWa(m.telephone, "")}" target="_blank" rel="noopener">WhatsApp</a><a class="btn btn-sm btn-ghost" href="tel:${esc(String(m.telephone).replace(/\s/g, ""))}">${icone("telephone")} Appeler</a>` : ""}
      <button type="button" class="btn btn-sm btn-ghost" data-act="affiche" data-id="${m.id}">${icone("anniversaires")} Affiche</button>
      ${peut("membres") || profil.membre_id === m.id ? `<button type="button" class="btn btn-sm btn-ghost" data-act="carte-membre" data-id="${m.id}">${icone("carte")} Carte</button>` : ""}
      ${peut("admin")?`<button type="button" class="btn btn-sm" data-act="admission" data-id="${m.id}">Parcours d’admission</button>`:""}
      ${peut("membres") ? `<button type="button" class="btn btn-sm btn-ghost" data-act="photo" data-id="${m.id}">${icone("image")} Photo</button>
        <button type="button" class="btn btn-sm btn-ghost" data-act="lien-fiche" data-id="${m.id}">${icone("lien")} Lien « Complète ta fiche »</button>
        <button type="button" class="btn btn-sm" data-act="edit-membre" data-id="${m.id}">Modifier</button>` : ""}
    </p>`);
}

async function choisirPhoto(id) {
  const input = document.createElement("input"); input.type = "file"; input.accept = "image/*";
  input.onchange = async () => {
    const f = input.files[0]; if (!f) return;
    try {
      toast("Envoi de la photo…");
      const img = await createImageBitmap(f); const t = 600; const r = Math.min(1, t / Math.max(img.width, img.height));
      const cv = document.createElement("canvas"); cv.width = Math.round(img.width * r); cv.height = Math.round(img.height * r);
      cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height);
      const blob = await new Promise((ok) => cv.toBlob(ok, "image/jpeg", 0.85));
      const chemin = `${id}-${Date.now()}.jpg`;
      const up = await sb.storage.from("photos").upload(chemin, blob, { contentType: "image/jpeg", upsert: true }); if (up.error) throw up.error;
      const ancien = (membre(id) || {}).photo;
      await enregistrer("membres", { photo: chemin }, id);
      if (ancien) sb.storage.from("photos").remove([ancien]);
      rendre(); ficheMembre(id); toast("Photo enregistrée.");
    } catch (e) { erreur(e, "Envoi de la photo"); }
  };
  input.click();
}

async function lienFiche(id) {
  const m = membre(id); if (!m) return;
  try {
    const { data, error } = await sb.from("liens_fiche").insert({ membre_id: id }).select("jeton").single(); if (error) throw error;
    const url = `${location.origin}${location.pathname}#fiche/${data.jeton}`;
    const texte = `Bonjour ${prenom(m)} ! Le ${C().nomCourt} met à jour son registre des membres. Merci de vérifier et compléter ta fiche (date et lieu de naissance…) en ouvrant ce lien (valable 7 jours, une seule fois) :\n${url}`;
    fenetreInfo(`Lien pour ${nomComplet(m)}`, `<p>Ce lien personnel permet à ${esc(prenom(m))} de compléter sa fiche sans compte. Il est valable 7 jours et ne sert qu’une fois.</p>
      <div class="message-apercu">${esc(texte)}</div>
      <p style="display:flex;gap:.5rem;flex-wrap:wrap;margin-top:.8rem">${m.telephone ? `<a class="btn btn-wa" href="${lienWa(m.telephone, texte)}" target="_blank" rel="noopener">Envoyer sur WhatsApp</a>` : ""}<button type="button" class="btn btn-ghost" id="lf-copier">Copier</button></p>`,
    () => { $("#lf-copier").onclick = () => copier(texte); });
  } catch (e) { erreur(e, "Création du lien"); }
}

/* ---------- Comptes ---------- */
function gererCompte(id) {
  const p = D.profils.find((x) => x.id === id); if (!p) return;
  const attente = p.role === "attente", moi = p.id === session.user.id;
  const sensible = ["admin", "tresorier"];
  if (sensible.includes(p.role) && !moi && !peut("superAdmin")) { toast("Seuls le Leader et la SG / TG gèrent ce compte."); return; }
  const lies = new Set(D.profils.filter((x) => x.membre_id && x.id !== id).map((x) => x.membre_id));
  const homonyme = D.membres.find((m) => m.email && p.email && m.email.toLowerCase() === p.email.toLowerCase());
  const roles = Object.entries(ROLES).filter(([k]) => !sensible.includes(k) || k === p.role || peut("superAdmin"));
  $("#fenetre-titre").textContent = attente ? "Valider la demande" : "Modifier le compte";
  $("#fenetre-corps").innerHTML = `<p><b>${esc(p.nom || "(sans nom)")}</b><br><span class="aide">${esc(p.email)} · inscrit le ${dateCourte(p.cree)}</span></p>
    <p>${p.email_verifie ? '<span class="etiquette">E-mail vérifié</span>' : '<span class="etiquette or">E-mail non vérifié</span>'}</p>
    ${!p.email_verifie && attente ? `<div class="message-apercu">N'importe qui peut saisir cette adresse. ${homonyme ? `Elle figure sur la fiche de <b>${esc(nomComplet(homonyme))}</b>, ce qui ne prouve pas que la demande vient de cette personne.` : "Elle ne figure sur aucune fiche."} Appelez la personne au numéro de sa fiche, pas à un numéro donné par le demandeur.</div>` : ""}
    <label for="cp-role">Rôle</label><select id="cp-role" name="role">${roles.map(([k, l]) => `<option value="${k}" ${k === (attente ? "membre" : p.role) ? "selected" : ""}>${l}</option>`).join("")}</select>
    <label for="cp-m">Fiche de membre correspondante</label><select id="cp-m" name="membre"><option value="">— aucune —</option>${actifs().sort(triNom).map((m) => `<option value="${m.id}" ${m.id === p.membre_id ? "selected" : ""} ${lies.has(m.id) ? "disabled" : ""}>${esc(nomComplet(m))}${lies.has(m.id) ? " (déjà reliée)" : ""}</option>`).join("")}</select>
    <p id="cp-tel"></p>
    <label class="case" id="cp-verif-bloc"><input type="checkbox" name="verifie" id="cp-verif"> <span>J'ai appelé la personne et confirmé son identité</span></label>
    <p class="aide">« Aspirant » ouvre un espace réduit : accueil, espace personnel, agenda, programmes et annonces. « En attente » retire l'accès.</p>
    ${!attente && !moi ? `<p><button type="button" class="btn btn-sm btn-ghost" id="cp-mdp">Donner un mot de passe provisoire</button></p>` : ""}`;
  $("#fenetre-ok").textContent = attente ? "Valider" : "Enregistrer";
  $("#fenetre-suppr").hidden = moi;
  fenetre(async (form) => {
    const verifie = form.elements.verifie.checked;
    const { error } = await sb.rpc("valider_compte", { p_id: id, p_role: form.elements.role.value, p_membre: form.elements.membre.value || null, p_identite_verifiee: verifie }); if (error) throw error;
    await relire(["profils"]); rendre(); toast("Compte mis à jour.");
  }, moi ? null : async () => {
    if (!confirm(`Supprimer le compte de ${p.nom || p.email} ? La personne ne pourra plus se connecter (sa fiche de membre est conservée).`)) return false;
    const { error } = await sb.rpc("supprimer_compte", { p_id: id }); if (error) throw error;
    await relire(["profils"]); rendre(); toast("Compte supprimé.");
  });
  $("#fenetre-suppr").textContent = attente ? "Refuser" : "Supprimer le compte";
  const suivre = (choix) => {
    const m = membre($("#cp-m").value), change = $("#cp-m").value !== (p.membre_id || "");
    const requis = !moi && $("#cp-role").value !== "attente" && (attente || (change && !!m));
    $("#cp-verif-bloc").hidden = !requis; $("#cp-verif").required = requis; $("#cp-verif").checked = false;
    if (choix && attente && m && /^aspirant/i.test(m.statut || "")) $("#cp-role").value = "aspirant";
    $("#cp-tel").innerHTML = !requis || !m ? "" : m.telephone
      ? `<a class="btn btn-sm btn-ghost" href="tel:${esc(String(m.telephone).replace(/\s/g, ""))}">Appeler ${esc(prenom(m))} : ${esc(m.telephone)}</a>` : `<span class="aide">Aucun numéro sur cette fiche. Vérifiez l'identité en personne.</span>`;
  };
  $("#cp-m").onchange = () => suivre(true); $("#cp-role").onchange = () => suivre(false); suivre(false);
  const bm = $("#cp-mdp");
  if (bm) bm.onclick = async () => {
    const mdp = Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => "ABCDEFGHJKMNPQRSTUVWXYZ23456789"[b % 31]).join("") + "-" + String(1000 + (crypto.getRandomValues(new Uint16Array(1))[0] % 9000));
    if (!confirm(`Remplacer le mot de passe de ${p.nom || p.email} par un mot de passe provisoire ?`)) return;
    const { error } = await sb.rpc("mot_de_passe_provisoire", { p_id: id, p_mdp: mdp });
    if (error) return erreur(error, "Changement");
    prompt(`Mot de passe provisoire de ${p.nom || p.email} (à lui transmettre en privé ; il pourra le changer dans Réglages) :`, mdp);
  };
}

/* ---------- Programmes : inscriptions ---------- */
function inscrits(pid) {
  const p = D.programmes.find((x) => x.id === pid); if (!p) return;
  const ins = D.inscriptions.filter((i) => i.programme_id === pid);
  const dispo = actifs().filter((m) => !ins.some((i) => i.membre_id === m.id)).sort(triNom);
  $("#fenetre-titre").textContent = `${p.nom} — inscriptions`;
  $("#fenetre-corps").innerHTML = `
    <div style="display:flex;gap:.4rem;align-items:end"><div style="flex:1"><label for="in-m">Inscrire un membre</label><select id="in-m"><option value="">—</option>${dispo.map((m) => `<option value="${m.id}">${esc(nomComplet(m))}</option>`).join("")}</select></div><button type="button" class="btn" id="in-ajout">Inscrire</button></div>
    <ul class="liste" style="margin-top:.8rem">${ins.map((i) => { const m = membre(i.membre_id); return `<li class="ligne"><div class="ligne-corps"><p class="ligne-titre">${esc(nomComplet(m) || "?")}</p>
      <div style="display:flex;gap:.4rem;flex-wrap:wrap"><select data-ins="${i.membre_id}" data-k="statut" aria-label="Statut">${["inscrit", "en cours", "terminé", "abandon"].map((s) => `<option ${s === i.statut ? "selected" : ""}>${s}</option>`).join("")}</select>
      <input type="number" min="0" max="100" data-ins="${i.membre_id}" data-k="progression" value="${i.progression || 0}" style="max-width:6rem" aria-label="Progression en %"> %</div></div>
      <button type="button" class="btn btn-sm btn-ghost" data-desins="${i.membre_id}">Retirer</button></li>`; }).join("") || `<li class="vide">Aucun inscrit.</li>`}</ul>`;
  fenetreInfo($("#fenetre-titre").textContent, $("#fenetre-corps").innerHTML, () => {
    $("#in-ajout").onclick = async () => { const m = $("#in-m").value; if (!m) return; try { const { error } = await sb.from("inscriptions").insert({ programme_id: pid, membre_id: m }); if (error) throw error; await relire(["inscriptions"]); rendre(); inscrits(pid); } catch (e) { erreur(e, "Inscription"); } };
    document.querySelectorAll("[data-ins]").forEach((el) => { el.onchange = async () => { try { const v = el.dataset.k === "progression" ? Math.max(0, Math.min(100, Number(el.value) || 0)) : el.value; const { error } = await sb.from("inscriptions").update({ [el.dataset.k]: v }).eq("programme_id", pid).eq("membre_id", el.dataset.ins); if (error) throw error; await relire(["inscriptions"]); rendre(); toast("Enregistré."); } catch (e) { erreur(e, "Enregistrement"); } }; });
    document.querySelectorAll("[data-desins]").forEach((el) => { el.onclick = async () => { try { const { error } = await sb.from("inscriptions").delete().eq("programme_id", pid).eq("membre_id", el.dataset.desins); if (error) throw error; await relire(["inscriptions"]); rendre(); inscrits(pid); } catch (e) { erreur(e, "Retrait"); } }; });
  });
}

/* ---------- Bibliothèque : lecteurs ---------- */
function lecteur(lien) {
  let u; try { u = new URL(lien); } catch (e) { return null; }
  if (!["http:", "https:"].includes(u.protocol)) return null;
  const yt = u.hostname.includes("youtu.be") ? u.pathname.slice(1) : u.hostname.includes("youtube.com") ? (u.searchParams.get("v") || (u.pathname.match(/\/(embed|shorts|live)\/([\w-]+)/) || [])[2]) : null;
  if (yt && /^[\w-]{6,}$/.test(yt)) return `<iframe class="lecteur" src="https://www.youtube-nocookie.com/embed/${yt}" title="Vidéo" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
  const drive = u.hostname === "drive.google.com" && ((u.pathname.match(/\/file\/d\/([\w-]+)/) || [])[1] || u.searchParams.get("id"));
  if (drive) return `<iframe class="lecteur" src="https://drive.google.com/file/d/${drive}/preview" title="Document" allow="autoplay; fullscreen" allowfullscreen></iframe>`;
  if (/\.(mp3|m4a|ogg|wav|aac)$/i.test(u.pathname)) return `<audio class="lecteur-audio" controls preload="metadata" src="${esc(lien)}"></audio>`;
  if (/\.(mp4|webm|mov)$/i.test(u.pathname)) return `<video class="lecteur" controls playsinline preload="metadata" src="${esc(lien)}"></video>`;
  if (/\.(jpe?g|png|webp|gif)$/i.test(u.pathname)) return `<img class="lecteur-img" src="${esc(lien)}" alt="">`;
  return null;
}
async function lire(id) {
  const r = D.ressources.find((x) => x.id === id); if (!r) return;
  if (r.fichier) {
    try {
      const bucket = sb.storage.from("bibliotheque");
      const [lecture, dl] = await Promise.all([bucket.createSignedUrl(r.fichier, 3600), bucket.createSignedUrl(r.fichier, 3600, {download:r.fichier_nom || "ressource"})]);
      if (lecture.error || dl.error) throw lecture.error || dl.error;
      const url = lecture.data.signedUrl, down = dl.data.signedUrl;
      fenetreInfo(r.titre, `${lecteurFichier(r.fichier_mime,url)}${r.description ? `<p>${avecRefs(esc(r.description))}</p>` : ""}
        <div class="actions-media"><a class="btn" href="${esc(down)}" target="_blank" rel="noopener noreferrer">Télécharger le fichier</a><a class="btn btn-ghost" href="${esc(url)}" target="_blank" rel="noopener noreferrer">Ouvrir le fichier</a></div><p class="aide">Accès temporaire. Rouvrez la ressource pour renouveler le lien.</p>`);
      $("#fenetre").addEventListener("close", () => { $("#fenetre-corps").innerHTML = ""; }, { once: true });
    } catch(e) { erreur(e,"Lecture du fichier"); }
    return;
  }
  if (!r.lien || !lienWeb(r.lien)) { toast("Lien non disponible."); return; }
  const l = lecteur(r.lien);
  if (!l) { window.open(r.lien, "_blank", "noopener"); return; }
  fenetreInfo(r.titre, `${l}${r.description ? `<p>${avecRefs(esc(r.description))}</p>` : ""}<p><a href="${esc(r.lien)}" target="_blank" rel="noopener">Ouvrir dans une nouvelle fenêtre</a></p>`);
  $("#fenetre").addEventListener("close", () => { $("#fenetre-corps").innerHTML = ""; }, { once: true });
}


/* ---------- Fichiers locaux privés ---------- */
const LIMITE_MEDIA = 50_000_000;
const FORMATS_MEDIA = {
  mp3:["audio/mpeg","Audio",["audio/mp3","audio/x-mpeg"]],
  mp4:["video/mp4","Vidéo",[]], webm:["video/webm","Vidéo",[]],
  mov:["video/quicktime","Vidéo",[]],
  pdf:["application/pdf","Livre",[]], epub:["application/epub+zip","Livre",["application/zip"]]
};
function formatTaille(n) { return n ? (n >= 1e6 ? (n/1e6).toFixed(1)+" Mo" : Math.max(1,Math.round(n/1000))+" Ko") : ""; }
function infoFichier(f) {
  const ext = String(f.name || "").split(".").pop().toLowerCase();
  const spec = FORMATS_MEDIA[ext];
  if (!spec || !f.size || f.size > LIMITE_MEDIA) throw Error("Choisissez un MP3, MP4, WebM, MOV, PDF ou EPUB non vide de 50 Mo maximum.");
  if (f.type && f.type !== "application/octet-stream" && f.type !== spec[0] && !spec[2].includes(f.type)) throw Error("Le format du fichier ne correspond pas à son extension.");
  return {ext,mime:spec[0],type:spec[1]};
}
function lienWeb(lien) { try { return ["https:","http:"].includes(new URL(lien).protocol); } catch (_) { return false; } }
function formulaireFichier(r) {
  return `<section class="import-local"><h3>Importer un fichier depuis cet appareil</h3>
    <label for="res-fichier">Document, audio ou vidéo</label>
    <input id="res-fichier" name="fichier_local" type="file" accept=".mp3,.mp4,.webm,.mov,.pdf,.epub,audio/mpeg,video/mp4,video/webm,video/quicktime,application/pdf,application/epub+zip">
    <p class="aide">MP3 · MP4 · WebM · MOV · PDF · EPUB — maximum 50 Mo. Le lien externe est facultatif si vous ajoutez un fichier.</p>
    ${r.fichier ? `<p class="aide">Fichier actuel : ${esc(r.fichier_nom || "document")}</p><label class="case"><input type="checkbox" name="retirer_fichier"> Retirer le fichier joint</label>` : ""}
    <progress id="res-progression" aria-label="Envoi du fichier" hidden></progress><p id="res-etat" class="aide" role="status"></p></section>`;
}
const fichiersANettoyer = new Map();
async function nettoyerFichier(bucket, paths) {
  if (!session) return;
  const cle = `${session.user.id}:${bucket}`;
  const attente = fichiersANettoyer.get(cle) || new Set();
  fichiersANettoyer.set(cle, attente);
  paths.forEach(chemin => attente.add(chemin));
  const lot = [...attente];
  try {
    const { error } = await sb.storage.from(bucket).remove(lot);
    if (!error) lot.forEach(chemin => attente.delete(chemin));
  } catch (_) { /* Réessai au retour de la connexion. */ }
  if (!attente.size) fichiersANettoyer.delete(cle);
}
async function enregistrerRessource(obj,x,form) {
  if (!peut("contenu") || !session) throw Error("Action réservée aux responsables autorisés.");
  const input = form.elements.fichier_local, f = input && input.files[0], retirer = !!form.elements.retirer_fichier?.checked;
  if (obj.lien && !lienWeb(obj.lien)) { $("#res-etat").textContent = "Saisissez un lien HTTP ou HTTPS."; return false; }
  if (retirer && f) { $("#res-etat").textContent = "Choisissez soit de remplacer le fichier, soit de le retirer."; return false; }
  let nouveau = null;
  const progression = $("#res-progression", form);
  if (f) {
    let info; try { info = infoFichier(f); } catch(e) { $("#res-etat").textContent = e.message; return false; }
    obj.type = info.type;
    nouveau = `${session.user.id}/${crypto.randomUUID()}.${info.ext}`;
    $("#res-etat", form).textContent = "Téléversement en cours…";
    progression.hidden = false;
    try {
      const { error } = await sb.storage.from("bibliotheque").upload(nouveau, f, { contentType: info.mime, upsert: false, cacheControl: "3600" });
      if (error) throw error;
    } catch (_) {
      await nettoyerFichier("bibliotheque", [nouveau]);
      $("#res-etat", form)?.replaceChildren("Envoi interrompu. Vérifiez la connexion, puis réessayez.");
      return false;
    } finally {
      progression.hidden = true;
    }
    Object.assign(obj,{fichier:nouveau,fichier_nom:f.name,fichier_mime:info.mime,fichier_taille:f.size});
  } else if (retirer) Object.assign(obj,{fichier:null,fichier_nom:null,fichier_mime:null,fichier_taille:null});
  const ancien = x?.fichier;
  // Ne supprimez l'ancien objet qu'après confirmation explicite du changement de fiche.
  const q = x ? sb.from("ressources").update(obj).eq("id",x.id) : sb.from("ressources").insert(obj);
  try {
    const { data, error } = await q.select("id").single();
    if (error || !data) throw error || Error("Fiche non enregistrée.");
  } catch (_) {
    // La règle Storage préserve un objet déjà rattaché si la réponse du serveur a été perdue.
    if (nouveau) await nettoyerFichier("bibliotheque", [nouveau]);
    $("#res-etat", form)?.replaceChildren("Enregistrement à confirmer. Vérifiez la bibliothèque avant de réessayer.");
    return false;
  }
  if (ancien && (nouveau || retirer)) await nettoyerFichier("bibliotheque", [ancien]);
  await relire(["ressources"]);
  return true;
}
function lecteurFichier(mime,url) {
  const s = esc(url);
  if (mime === "audio/mpeg") return `<audio class="lecteur-audio" controls preload="metadata" src="${s}"></audio>`;
  if (["video/mp4","video/webm","video/quicktime"].includes(mime)) return `<video class="lecteur" controls playsinline preload="metadata" src="${s}"></video>`;
  if (mime === "application/pdf") return `<iframe class="lecteur-pdf" title="Livre PDF" src="${s}"></iframe><p class="aide">Si l'aperçu n'est pas disponible sur votre téléphone, utilisez Ouvrir ou Télécharger.</p>`;
  return '<p class="aide">Téléchargez le livre EPUB pour le lire dans une application compatible.</p>';
}
async function actualiserPhotoProfil() {
  photoProfilUrl = "";
  if (!profil?.photo_profil || !session || role() === "attente") return;
  const version = versionDonnees;
  const chemin = profil.photo_profil;
  try {
    const { data, error } = await sb.storage.from("avatars-profil").createSignedUrl(chemin, 600);
    if (!error && version === versionDonnees && profil?.photo_profil === chemin) photoProfilUrl = data.signedUrl;
  } catch (_) {}
}
async function changerPhotoProfil(file) {
  if (!session || !profil || role() === "attente") throw Error("Compte non validé.");
  if (!["image/jpeg","image/png","image/webp"].includes(file.type) || !file.size || file.size > 15_000_000) throw Error("Choisissez une photo JPEG, PNG ou WebP de 15 Mo maximum.");
  const id = session.user.id, ancien = profil.photo_profil;
  const img = await createImageBitmap(file);
  let blob;
  try {
    const ratio=Math.min(1,800/Math.max(img.width,img.height)), cv=document.createElement("canvas");
    cv.width=Math.max(1,Math.round(img.width*ratio)); cv.height=Math.max(1,Math.round(img.height*ratio));
    const ctx=cv.getContext("2d");ctx.fillStyle="#fff";ctx.fillRect(0,0,cv.width,cv.height);ctx.drawImage(img,0,0,cv.width,cv.height);
    blob=await new Promise(ok=>cv.toBlob(ok,"image/jpeg",.86));
  } finally { img.close?.(); }
  if (!blob || blob.size>3145728) throw Error("Impossible de préparer la photo.");
  const chemin=`${id}/${crypto.randomUUID()}.jpg`;
  const version = versionDonnees;
  try {
    const up = await sb.storage.from("avatars-profil").upload(chemin, blob, { contentType: "image/jpeg", upsert: false, cacheControl: "3600" });
    if (up.error) throw up.error;
    if (version !== versionDonnees || session?.user.id !== id) throw Error("Session modifiée pendant l’envoi.");
    const r = await sb.from("profils").update({ photo_profil: chemin }).eq("id", id).select("photo_profil").single();
    if (r.error || r.data?.photo_profil !== chemin) throw r.error || Error("Photo non enregistrée.");
  } catch (e) {
    if (session?.user.id === id) await nettoyerFichier("avatars-profil", [chemin]);
    throw e;
  }
  if (version !== versionDonnees || session?.user.id !== id) return;
  profil = { ...profil, photo_profil: chemin };
  await actualiserPhotoProfil();
  if(ancien && ancien.startsWith(id+"/")) await nettoyerFichier("avatars-profil",[ancien]);
}

/* ---------- Images : affiche d'anniversaire et carte de membre ---------- */
let logoImg = null;
async function chargerLogo() { if (logoImg) return logoImg; logoImg = await createImageBitmap(await (await fetch("logo-sde.png")).blob()); return logoImg; }
async function chargerPhotoBitmap(m) { const u = m && profil && m.id === profil.membre_id && photoProfilUrl ? photoProfilUrl : urlPhoto(m); if (!u) return null; try { return await createImageBitmap(await (await fetch(u)).blob()); } catch (e) { return null; } }
async function polices() { try { await Promise.all([document.fonts.load('700 80px "Cormorant Garamond"'), document.fonts.load('600 40px "Cormorant Garamond"')]); } catch (e) { /* police de secours */ } }
function lignes(ctx, texte, largeur) {
  const mots = String(texte).split(/\s+/); const out = []; let l = "";
  for (const w of mots) { const t = l ? l + " " + w : w; if (ctx.measureText(t).width > largeur && l) { out.push(l); l = w; } else l = t; }
  if (l) out.push(l); return out;
}
function rond(ctx, img, x, y, r, m) {
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.closePath();
  if (img) { ctx.clip(); const s = Math.max((2 * r) / img.width, (2 * r) / img.height); ctx.drawImage(img, x - (img.width * s) / 2, y - (img.height * s) / 2, img.width * s, img.height * s); }
  else { ctx.fillStyle = "#6B4FA0"; ctx.fill(); ctx.fillStyle = "#FBF8F1"; ctx.font = `700 ${Math.round(r * 0.8)}px "Cormorant Garamond", Georgia, serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(initiales(m), x, y + r * 0.05); }
  ctx.restore(); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.lineWidth = Math.max(4, r * 0.04); ctx.strokeStyle = "#D4AF37"; ctx.stroke();
}
async function dessinerAffiche(m) {
  await polices(); const [logo, photo] = await Promise.all([chargerLogo(), chargerPhotoBitmap(m)]);
  const W = 1080, H = 1350; const cv = document.createElement("canvas"); cv.width = W; cv.height = H; const ctx = cv.getContext("2d");
  const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, "#14112B"); g.addColorStop(0.6, "#4a3573"); g.addColorStop(1, "#6B4FA0"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const rg = ctx.createRadialGradient(W * 0.85, H * 1.05, 10, W * 0.85, H * 1.05, 700); rg.addColorStop(0, "rgba(139,58,58,.7)"); rg.addColorStop(1, "rgba(139,58,58,0)"); ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 60; i++) { ctx.fillStyle = `rgba(212,175,55,${0.15 + ((i * 37) % 50) / 100})`; ctx.beginPath(); ctx.arc((i * 211) % W, (i * 389) % H, 2 + (i % 4), 0, Math.PI * 2); ctx.fill(); }
  ctx.strokeStyle = "#D4AF37"; ctx.lineWidth = 3; ctx.strokeRect(30, 30, W - 60, H - 60);
  const lw = 150; ctx.drawImage(logo, (W - lw) / 2, 60, lw, lw * (logo.height / logo.width));
  ctx.textAlign = "center"; ctx.textBaseline = "alphabetic"; ctx.fillStyle = "#D4AF37"; ctx.font = '700 104px "Cormorant Garamond", Georgia, serif'; ctx.fillText("Joyeux anniversaire", W / 2, 330);
  rond(ctx, photo, W / 2, 590, 210, m);
  ctx.fillStyle = "#FBF8F1"; ctx.font = '700 78px "Cormorant Garamond", Georgia, serif';
  let y = 900; for (const l of lignes(ctx, nomComplet(m), W - 160).slice(0, 2)) { ctx.fillText(l, W / 2, y); y += 80; }
  const p = prochaine(m.anniv || ""); ctx.fillStyle = "#D4AF37"; ctx.font = '600 44px "Cormorant Garamond", Georgia, serif';
  if (p) ctx.fillText(`${p.date.getDate()} ${MOIS[p.date.getMonth()]} ${p.date.getFullYear()}`, W / 2, y + 10);
  ctx.fillStyle = "#FBF8F1"; ctx.font = 'italic 32px Georgia, serif'; y += 90;
  for (const l of lignes(ctx, `« ${VERSET_ANNIV[1]} »`, W - 200)) { ctx.fillText(l, W / 2, y); y += 44; }
  ctx.fillStyle = "#D4AF37"; ctx.font = '600 30px "Cormorant Garamond", Georgia, serif'; ctx.fillText(VERSET_ANNIV[0], W / 2, y + 6);
  ctx.fillStyle = "rgba(251,248,241,.85)"; ctx.font = '24px Georgia, serif'; ctx.fillText(`${C().nom} · mouvement-sde.org`, W / 2, H - 60);
  return cv;
}
async function dessinerCarte(m, cible) {
  await polices(); const [logo, photo] = await Promise.all([chargerLogo(), chargerPhotoBitmap(m)]);
  const W = 1016, H = 640; const cv = cible || document.createElement("canvas"); cv.width = W; cv.height = H; const ctx = cv.getContext("2d");
  const r = 36; ctx.save(); ctx.beginPath(); ctx.roundRect(0, 0, W, H, r); ctx.clip();
  const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, "#14112B"); g.addColorStop(1, "#6B4FA0"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#FBF8F1"; ctx.fillRect(0, 150, W, H - 210);
  ctx.fillStyle = "#D4AF37"; ctx.fillRect(0, 146, W, 6); ctx.fillRect(0, H - 64, W, 4);
  ctx.drawImage(logo, 36, 22, 104, 104 * (logo.height / logo.width));
  ctx.textAlign = "left"; ctx.fillStyle = "#D4AF37"; ctx.font = '700 46px "Cormorant Garamond", Georgia, serif'; ctx.fillText("CARTE DE MEMBRE", 160, 80);
  ctx.fillStyle = "#FBF8F1"; ctx.font = '22px Georgia, serif'; ctx.fillText("Mouvement Prophético-Apostolique Soldats de l'Éternel", 160, 118);
  ctx.save(); ctx.beginPath(); ctx.roundRect(40, 190, 220, 270, 18); ctx.clip();
  if (photo) { const s = Math.max(220 / photo.width, 270 / photo.height); ctx.drawImage(photo, 150 - (photo.width * s) / 2, 325 - (photo.height * s) / 2, photo.width * s, photo.height * s); }
  else { ctx.fillStyle = "#6B4FA0"; ctx.fillRect(40, 190, 220, 270); ctx.fillStyle = "#FBF8F1"; ctx.font = '700 100px "Cormorant Garamond", Georgia, serif'; ctx.textAlign = "center"; ctx.fillText(initiales(m), 150, 360); ctx.textAlign = "left"; }
  ctx.restore(); ctx.strokeStyle = "#D4AF37"; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(40, 190, 220, 270, 18); ctx.stroke();
  ctx.fillStyle = "#4a3573"; ctx.font = '700 46px "Cormorant Garamond", Georgia, serif';
  let y = 232; for (const l of lignes(ctx, nomComplet(m).toUpperCase(), 420).slice(0, 2)) { ctx.fillText(l, 290, y); y += 48; }
  const info = [["Matricule", m.matricule], ["Statut", [m.statut, m.fonction].filter(Boolean).join(" · ")], ["Implantation", m.implantation], ["Membre depuis", m.adhesion && dateCourte(m.adhesion)]].filter((x) => x[1]);
  y += 2; for (const [k, v] of info) { ctx.fillStyle = "#6a6478"; ctx.font = '17px Georgia, serif'; ctx.fillText(k.toUpperCase(), 290, y); ctx.fillStyle = "#241f33"; ctx.font = 'bold 23px Georgia, serif'; ctx.fillText(lignes(ctx, v, 420)[0], 290, y + 25); y += 54; }
  const qr = qrcode(0, "M"); qr.addData(`SDE · ${m.matricule || m.id} · ${nomComplet(m)}`); qr.make();
  const n = qr.getModuleCount(); const taille = 200; const c = taille / (n + 4); const qx = W - taille - 40, qy = 200;
  ctx.fillStyle = "#fff"; ctx.fillRect(qx, qy, taille, taille); ctx.fillStyle = "#14112B";
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (qr.isDark(i, j)) ctx.fillRect(qx + (j + 2) * c, qy + (i + 2) * c, Math.ceil(c), Math.ceil(c));
  ctx.fillStyle = "#FBF8F1"; ctx.font = 'italic 19px Georgia, serif'; ctx.textAlign = "center"; ctx.fillText("« Je vais faire entrer en vous un esprit, et vous vivrez. » Ézéchiel 37.5 · mouvement-sde.org", W / 2, H - 24);
  ctx.restore(); return cv;
}
async function exporterImage(cv, nom, partage) {
  const blob = await new Promise((ok) => cv.toBlob(ok, "image/png"));
  const fichier = new File([blob], nom, { type: "image/png" });
  if (partage && navigator.canShare && navigator.canShare({ files: [fichier] })) { try { await navigator.share({ files: [fichier], title: nom }); return; } catch (e) { if (e.name === "AbortError") return; } }
  telecharger(nom, blob); toast("Image téléchargée.");
}
async function voirAffiche(id) {
  const m = membre(id); if (!m) return;
  fenetreInfo(`Affiche — ${nomComplet(m)}`, `<p class="vide">Création de l'affiche…</p>`);
  try {
    const cv = await dessinerAffiche(m); cv.className = "apercu-affiche";
    const nom = `Anniversaire-${(m.prenoms || "").split(" ")[0]}-${m.nom}.png`.replace(/\s+/g, "-");
    $("#fenetre-corps").innerHTML = ""; $("#fenetre-corps").appendChild(cv);
    $("#fenetre-corps").insertAdjacentHTML("beforeend", `<p style="display:flex;gap:.5rem;flex-wrap:wrap;margin-top:.8rem"><button type="button" class="btn btn-wa" id="af-part">Partager (WhatsApp…)</button><button type="button" class="btn btn-ghost" id="af-dl">${icone("telecharger")} Télécharger</button></p><p class="aide">Sur téléphone, « Partager » ouvre WhatsApp avec l'image. Sinon, téléchargez-la puis envoyez-la.</p>`);
    $("#af-part").onclick = () => exporterImage(cv, nom, true); $("#af-dl").onclick = () => exporterImage(cv, nom, false);
  } catch (e) { erreur(e, "Création de l'affiche"); }
}
async function voirCarte(id) {
  const m = membre(id); if (!m) return;
  fenetreInfo(`Carte — ${nomComplet(m)}`, `<canvas id="cv-fen" class="apercu-carte"></canvas><p style="display:flex;gap:.5rem;flex-wrap:wrap;margin-top:.8rem"><button type="button" class="btn btn-or" id="ca-dl">${icone("telecharger")} Télécharger</button><button type="button" class="btn btn-ghost" id="ca-part">Partager</button></p>`);
  const cv = await dessinerCarte(m, $("#cv-fen")); const nom = `Carte-SDE-${m.matricule || m.nom}.png`.replace(/\s+/g, "-");
  $("#ca-dl").onclick = () => exporterImage(cv, nom, false); $("#ca-part").onclick = () => exporterImage(cv, nom, true);
}

/* ---------- Vœux ---------- */
function voirVoeu(id) {
  const m = membre(id); if (!m) return;
  fenetreInfo(`Vœux pour ${nomComplet(m)}`, `<label for="voeu-txt">Message (modifiable)</label><textarea id="voeu-txt" style="min-height:9rem">${esc(messageAnniv(m))}</textarea>
    <p style="display:flex;gap:.5rem;flex-wrap:wrap;margin-top:.8rem">${m.telephone ? `<button type="button" class="btn btn-wa" id="voeu-wa">Envoyer sur WhatsApp</button>` : `<span class="aide">Pas de numéro enregistré.</span>`}<button type="button" class="btn btn-ghost" id="voeu-part">Partager / copier</button></p>`, () => {
    const txt = () => $("#voeu-txt").value;
    const wa = $("#voeu-wa"); if (wa) wa.onclick = () => { marquerVoeu(id); window.open(lienWa(m.telephone, txt()), "_blank", "noopener"); };
    $("#voeu-part").onclick = () => { marquerVoeu(id); partager("Joyeux anniversaire", txt()); };
  });
}
function marquerVoeu(id) {
  const k = isoJour(aujourdhui()); Object.keys(prefs.voeux).sort().slice(0, -60).forEach((j) => delete prefs.voeux[j]);
  prefs.voeux[k] = [...new Set([...(prefs.voeux[k] || []), id])]; sauverPrefs();
}

/* ---------- Agenda (.ics) ---------- */
const icsEchap = (s) => String(s || "").replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
function icsPlie(l) { const out = []; while (l.length > 74) { out.push(l.slice(0, 74)); l = " " + l.slice(74); } out.push(l); return out.join("\r\n"); }
function ics(evts) {
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
  const l = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//SDE//SDE Gestion//FR", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "X-WR-CALNAME:" + icsEchap(C().nomCourt)];
  for (const e of evts) {
    l.push("BEGIN:VEVENT", "UID:" + e.uid, "DTSTAMP:" + stamp, ...e.lignes, "SUMMARY:" + icsEchap(e.titre));
    if (e.description) l.push("DESCRIPTION:" + icsEchap(e.description));
    if (e.lieu) l.push("LOCATION:" + icsEchap(e.lieu));
    l.push("BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:" + icsEchap(e.titre), "TRIGGER:" + e.alarme, "END:VALARM", "END:VEVENT");
  }
  l.push("END:VCALENDAR"); return l.map(icsPlie).join("\r\n") + "\r\n";
}
const jourIcs = (d) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
function exporterIcsAnniv() {
  const evts = [];
  for (const m of actifs().filter((x) => x.anniv)) {
    const p = prochaine(m.anniv); if (!p) continue; const fin = new Date(p.date); fin.setDate(fin.getDate() + 1);
    evts.push({ uid: `anniv-${m.id}@sde-gestion`, titre: `🎂 Anniversaire de ${nomComplet(m)}`, description: (m.telephone ? `Téléphone : ${m.telephone}\n` : "") + `Message suggéré :\n${messageAnniv(m)}`,
      lignes: [`DTSTART;VALUE=DATE:${jourIcs(p.date)}`, `DTEND;VALUE=DATE:${jourIcs(fin)}`, m.anniv === "02-29" ? "RRULE:FREQ=YEARLY;BYMONTH=2;BYMONTHDAY=-1" : "RRULE:FREQ=YEARLY", "TRANSP:TRANSPARENT"], alarme: "PT8H" });
  }
  const f = fondationInfo();
  if (f) {
    const fin = new Date(f.p.date); fin.setDate(fin.getDate() + 1); const l = [`DTSTART;VALUE=DATE:${jourIcs(f.p.date)}`, `DTEND;VALUE=DATE:${jourIcs(fin)}`, "RRULE:FREQ=YEARLY", "TRANSP:TRANSPARENT"];
    evts.push({ uid: "fondation@sde-gestion", titre: `🔥 Anniversaire du mouvement ${C().nomCourt}`, description: `${fondTxt()}.\n${messageFondation()}`, lignes: l, alarme: "-P6DT16H" });
    evts.push({ uid: "fondation-jour@sde-gestion", titre: `🔥 ${C().nomCourt} : anniversaire du mouvement aujourd'hui`, description: messageFondation(), lignes: l, alarme: "PT8H" });
  }
  if (!evts.length) { toast("Aucune date d'anniversaire à exporter."); return; }
  telecharger("SDE-anniversaires.ics", ics(evts), "text/calendar"); toast("Fichier créé : ouvrez-le pour l'ajouter à votre agenda.");
}
function lignesIcsEvt(e) {
  const [y,m,d] = e.date.split("-").map(Number);
  const jour = new Date(Date.UTC(y,m-1,d));
  const dateTxt = x => x.toISOString().slice(0,10).replace(/-/g,"");
  if (!e.heure) {
    const fin = new Date(jour.getTime()+86400000);
    return [`DTSTART;VALUE=DATE:${dateTxt(jour)}`,`DTEND;VALUE=DATE:${dateTxt(fin)}`];
  }
  const heure = h => { const [hh,mm] = h.split(":").map(Number); return (hh*60+mm)*60000; };
  const deb = new Date(jour.getTime()+heure(e.heure));
  const fin = e.fin ? new Date(jour.getTime()+heure(e.fin)) : new Date(deb.getTime()+7200000);
  if (fin <= deb) fin.setUTCDate(fin.getUTCDate()+1);
  const utc = x => x.toISOString().replace(/[-:]/g,"").replace(/\.\d+/,"");
  return [`DTSTART:${utc(deb)}`,`DTEND:${utc(fin)}`];
}
function exporterIcsEvt() {
  const iso = isoJour(aujourdhui());
  const evts = D.evenements.filter((e) => e.date >= iso).map((e) => {
    const lignes = lignesIcsEvt(e);
    return { uid: `evt-${e.id}@sde-gestion`, titre: e.titre, description: e.description, lieu: e.lieu, lignes, alarme: e.heure ? "-PT2H" : "-PT16H" };
  });
  if (!evts.length) { toast("Aucun événement à venir."); return; }
  telecharger("SDE-agenda.ics", ics(evts), "text/calendar"); toast("Fichier créé : ouvrez-le pour l'ajouter à votre agenda.");
}

/* ---------- Exports ---------- */
function csvCell(v) { let s = String(v ?? ""); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return /[";\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; }
function csv(nom, cols, lignes) { telecharger(nom, "\ufeff" + [cols.map((c) => c[1]).join(";"), ...lignes.map((x) => cols.map(([k]) => csvCell(typeof k === "function" ? k(x) : x[k])).join(";"))].join("\r\n"), "text/csv"); }
function exporterCsv(selection = false) {
  if (!peut("membres")) return;
  csv(`SDE-membres-${selection === true ? "selection-" : ""}${isoJour(new Date())}.csv`, [["matricule", "Matricule"], ["nom", "Nom"], ["prenoms", "Prénoms"], [(m) => jourMois(m.anniv), "Anniversaire"], ["annee", "Année"], ["lieu_naissance", "Lieu de naissance"], ["sexe", "Sexe"], ["telephone", "Téléphone"], ["email", "E-mail"], ["statut", "Statut"], ["fonction", "Fonction"], ["implantation", "Implantation"], ["pole", "Pôle"], ["adhesion", "Entrée"], ["eglise", "Église"], ["quartier", "Quartier"]], selection === true ? membresFiltres() : actifs().sort(triNom));
}
function exporterOps() {
  if (!peut("finances")) return;
  const a = filtres.finances.mois.slice(0, 4);
  csv(`SDE-finances-${a}.csv`, [["date", "Date"], [(o) => (o.sens === "entree" ? "Entrée" : "Dépense"), "Sens"], ["categorie", "Catégorie"], ["montant", "Montant"], [(o) => deviseOperation(o) || "", "Devise"], ["moyen", "Moyen"], ["mois", "Mois concerné"], [(o) => nomComplet(membre(o.membre_id)), "Membre"], ["libelle", "Détail"]],
    D.operations.filter((o) => String(o.date).startsWith(a)).sort((x, y) => String(x.date).localeCompare(y.date)));
}
function exporter() {
  if (!peut("admin") || horsLigne) return;
  const d = { application: "SDE Gestion", exporteLe: new Date().toISOString(), ...D }; delete d.profils; delete d.bilans; delete d.comptages; delete d.demandes_assistance; delete d.objectifs_personnels; delete d.carnet_personnel; delete d.parcours;
  telecharger(`SDE-export-donnees-${isoJour(new Date())}.json`, JSON.stringify(d, null, 2), "application/json"); toast("Export téléchargé. Gardez-le en lieu sûr, car il contient des données personnelles.");
}
async function importerAncien() {
  let d; try { d = JSON.parse(localStorage.getItem("sde-gestion-v1") || "{}"); } catch (e) { d = {}; }
  const cle = (x) => norm(x.titre) + (x.date || "");
  const ev = (d.evenements || []).filter((e) => e.date && !D.evenements.some((x) => cle(x) === cle(e)));
  const rs = (d.ressources || []).filter((r) => !D.ressources.some((x) => norm(x.titre) === norm(r.titre)));
  const an = (d.annonces || []).filter((a) => !D.annonces.some((x) => norm(x.titre) === norm(a.titre)));
  if (!ev.length && !rs.length && !an.length) { toast("Rien de nouveau à reprendre de l'ancienne version."); return; }
  if (!confirm(`Ajouter en ligne : ${pluriel(ev.length, "événement")}, ${pluriel(rs.length, "ressource")}, ${pluriel(an.length, "annonce")} de l'ancienne version ?`)) return;
  const h = (v) => (v ? String(v).slice(0, 5) : null);
  try {
    if (ev.length) { const r = await sb.from("evenements").insert(ev.map((e) => ({ titre: e.titre || "Événement", date: e.date, heure: h(e.heure), fin: h(e.fin), lieu: e.lieu || null, type: e.type || null, description: e.description || null }))); if (r.error) throw r.error; }
    if (rs.length) { const r = await sb.from("ressources").insert(rs.map((x) => ({ titre: x.titre || "Ressource", type: x.type || "Lien", auteur: x.auteur || null, categorie: x.categorie || null, lien: x.lien || null, description: x.description || null, date: x.date || null }))); if (r.error) throw r.error; }
    if (an.length) { const r = await sb.from("annonces").insert(an.map((a) => ({ titre: a.titre || "Annonce", texte: a.texte || "", date: a.date || isoJour(new Date()) }))); if (r.error) throw r.error; }
    await relire(["evenements", "ressources", "annonces"]); rendre(); toast("Données de l'ancienne version reprises.");
  } catch (e) { erreur(e, "Reprise"); }
}

/* ---------- Notifications ---------- */
/* Notifications envoyées par le serveur, même quand l'application est fermée. */
let push = { etat: "inconnu", matin: true, rencontres: true };
const pushPossible = () => "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
const octets = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
const abonnementLocal = async () => pushPossible() ? (await navigator.serviceWorker.getRegistration())?.pushManager.getSubscription() : null;
async function lireEtatPush() {
  if (!pushPossible()) { push = { ...push, etat: "impossible" }; return; }
  try {
    const s = await abonnementLocal();
    if (!s) { push = { ...push, etat: "inactif" }; return; }
    const { data, error } = await sb.from("push_abonnements").select("matin,rencontres").eq("endpoint", s.endpoint).maybeSingle();
    if (error) throw error;
    push = data ? { etat: "actif", matin: data.matin, rencontres: data.rencontres } : { ...push, etat: "inactif" };
  } catch (e) { console.error(e); push = { ...push, etat: "inconnu" }; }
}
async function enregistrerPush(s) {
  const c = s.toJSON();
  const { error } = await sb.rpc("push_abonner", { p_endpoint: c.endpoint, p_p256dh: c.keys.p256dh, p_auth: c.keys.auth, p_matin: push.matin, p_rencontres: push.rencontres });
  if (error) throw error;
}
async function appelRappels(action) {
  const { data, error } = await sb.functions.invoke("rappels", { body: { action } });
  if (error) throw error;
  return data;
}
async function activerNotifs() {
  if (!pushPossible()) { toast("Cet appareil ne permet pas les notifications ici. Voir Réglages › Rappels."); return; }
  const permission = await Notification.requestPermission();
  if (permission !== "granted") { toast("Notifications refusées. Autorisez-les dans les réglages du téléphone."); rendre(); return; }
  try {
    const { cle } = await appelRappels("cle");
    const reg = await navigator.serviceWorker.ready;
    const ancien = await reg.pushManager.getSubscription(); if (ancien) await ancien.unsubscribe();
    await enregistrerPush(await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: octets(cle) }));
    push.etat = "actif"; rendre(); toast("Notifications activées sur cet appareil.");
  } catch (e) { erreur(e, "Activation"); }
}
async function reglerNotifs() {
  push.matin = $("#notif-matin").checked; push.rencontres = $("#notif-rencontres").checked;
  try { const s = await abonnementLocal(); if (s) { await enregistrerPush(s); toast("Enregistré."); } }
  catch (e) { erreur(e, "Enregistrement"); await lireEtatPush(); rendre(); }
}
async function essayerNotifs() {
  try { const r = await appelRappels("essai"); toast(r.ok ? "Essai envoyé : la notification arrive." : "Aucun appareil n'a reçu l'essai. Désactivez puis réactivez les notifications."); }
  catch (e) { erreur(e, "Essai"); }
}
/** À l'arrêt et à la déconnexion : l'appareil ne reçoit plus rien pour ce compte. */
async function arreterNotifs() {
  const s = await abonnementLocal(); if (!s) return;
  await Promise.allSettled([sb.rpc("push_desabonner", { p_endpoint: s.endpoint }), s.unsubscribe()]);
  push = { etat: "inactif", matin: true, rencontres: true };
}
function reglagesNotifs() {
  const iphone = /iPhone|iPad/.test(navigator.userAgent);
  if (push.etat === "impossible") return `<p class="message-apercu">${iphone ? "Sur iPhone : ouvrez gestion.mouvement-sde.org dans Safari, touchez Partager puis « Sur l'écran d'accueil », et ouvrez l'application depuis cette icône." : "Cette version ne reçoit pas les notifications. Ouvrez gestion.mouvement-sde.org dans Chrome, puis choisissez « Installer l'application » dans le menu."}</p>`;
  if (push.etat !== "actif") return `${Notification.permission === "denied" ? `<p class="message-apercu">Les notifications sont bloquées pour ce site. Autorisez-les dans les réglages du navigateur, puis revenez ici.</p>` : ""}<p><button class="btn" data-act="notifs">Activer les notifications</button></p>`;
  return `<p><span class="etiquette mission">Actives sur cet appareil</span></p>
    <label class="case"><input type="checkbox" id="notif-matin" ${push.matin ? "checked" : ""}> Résumé du matin, à 7 h GMT : ${role() === "aspirant" ? "rencontres du jour" : "anniversaires et rencontres du jour"}</label>
    <label class="case"><input type="checkbox" id="notif-rencontres" ${push.rencontres ? "checked" : ""}> Rappel 30 minutes avant chaque rencontre</label>
    <p class="aide">Pour ALPHA 12, le rappel de la matinale arrive à 4 h GMT.</p>
    <p class="actions-media"><button class="btn btn-ghost" data-act="notif-essai">Envoyer un essai</button><button class="btn btn-ghost" data-act="notif-arret">Désactiver sur cet appareil</button></p>`;
}
async function verifierRappels(force) {
  if (!("Notification" in window) || Notification.permission !== "granted" || !D.membres.length) return;
  const k = isoJour(aujourdhui()); if (!force && prefs.notifDernier === k) return;
  const msgs = []; const auj = anniversairesAVenir(0).map((x) => nomComplet(x.m));
  if (auj.length) msgs.push(`🎂 Anniversaire : ${auj.join(", ")}`);
  const f = fondationInfo();
  if (f && f.p.dans === 0) msgs.push(`🔥 Le mouvement fête ses ${f.annees} ans aujourd'hui !`);
  else if (f && f.p.dans <= 7) msgs.push(`🔥 Anniversaire du mouvement ${dansTexte(f.p.dans)} (${f.annees} ans)`);
  const evts = D.evenements.filter((e) => e.date === k).map((e) => e.titre + (e.heure ? ` à ${e.heure.slice(0, 5)}` : ""));
  if (evts.length) msgs.push(`📅 Aujourd'hui : ${evts.join(", ")}`);
  if (!msgs.length) { if (force) msgs.push("Rien de prévu aujourd'hui. Vous serez prévenu des prochains anniversaires."); else return; }
  prefs.notifDernier = k; sauverPrefs();
  const opts = { body: msgs.join("\n"), icon: "icone-192.png", badge: "icone-192.png", tag: "sde-" + k };
  try { const reg = navigator.serviceWorker && await navigator.serviceWorker.getRegistration(); if (reg) reg.showNotification(`${C().nomCourt} — rappels du jour`, opts); else new Notification(`${C().nomCourt} — rappels du jour`, opts); } catch (e) { /* non affichable */ }
}

/* ---------- Authentification ---------- */
async function chargerProfil() {
  const version = versionDonnees;
  const { data, error } = await sb.from("profils").select("*").eq("id", session.user.id).maybeSingle();
  if (version !== versionDonnees) return;
  if (error) throw error;
  if (data && data.role !== "attente") {
    const d = await sb.rpc("mes_droits");
    if (version !== versionDonnees) return;
    if (d.error) throw d.error;
    droits = { ...SANS_DROIT, ...d.data };
  } else droits = SANS_DROIT;
  profil = data;
  await actualiserPhotoProfil();
}
async function demarrerSession(s) {
  viderDonnees(); mfaAttente=s && sb.auth.mfa ? {verification:true}:null;
  session = s;
  horsLigne = false;
  rendre();
  if (!session) return;
  if (sb.auth.mfa) {
    const identite=s.user.id;
    try {
      const {data,error}=await sb.auth.mfa.getAuthenticatorAssuranceLevel(); if(error)throw error;
      if(session?.user.id!==identite)return;
      if(data.nextLevel==="aal2"&&data.currentLevel!=="aal2"){
        const {data:facteurs,error:err}=await sb.auth.mfa.listFactors();if(err)throw err;
        if(session?.user.id!==identite)return;
        mfaAttente={facteur:facteurs.totp?.find(f=>f.status==="verified")?.id||null}; rendre();return;
      }
      mfaAttente=null;
    }catch(e){if(session?.user.id===identite){mfaAttente={facteur:null};rendre();}return;}
  }
  await synchroniser(true);
  if (profil && !horsLigne && role() !== "attente") { await lireEtatPush(); if (push.etat !== "actif") verifierRappels(); if (["accueil", "reglages"].includes(vue) && !saisieEnCours) rendre(); }
}
async function soumettreAuth(form) {
  const msg = $("#auth-msg"); const f = form.elements; msg.textContent = "Veuillez patienter…";
  const bouton = form.querySelector("button[type=submit]"); bouton.disabled = true;
  try {
    if (modeAuth === "connexion") {
      const { error } = await sb.auth.signInWithPassword({ email: f.email.value.trim(), password: f.mdp.value });
      if (error) throw error; msg.textContent = "";
    } else if (modeAuth === "inscription") {
      const email = f.email.value.trim(), nom = f.nom.value.trim();
      const { data: etat, error } = await sb.rpc("demander_compte", { p_email: email, p_mdp: f.mdp.value, p_nom: nom });
      if (error) throw error;
      if (etat === "confirmer_par_email") {
        const r = await sb.auth.signUp({ email, password: f.mdp.value, options: { data: { nom }, emailRedirectTo: location.origin + location.pathname } });
        if (r.error) throw r.error;
        if (r.data.session) return;
        modeAuth = "connexion"; rendre();
        $("#auth-msg").innerHTML = "<b>Compte créé.</b> Ouvrez le lien de confirmation reçu par e-mail (pensez aux courriers indésirables). Revenez ensuite ici et connectez-vous : si la page ouverte par le lien affiche une erreur, ce n'est pas grave, l'adresse est bien confirmée.";
        return;
      }
      modeAuth = "connexion"; rendre();
      $("#auth-msg").innerHTML = "<b>Demande envoyée.</b> Un responsable du mouvement doit maintenant valider votre compte. Vous pourrez ensuite vous connecter ici avec votre adresse et votre mot de passe.";
    } else if (modeAuth === "oubli") {
      const { error } = await sb.auth.resetPasswordForEmail(f.email.value.trim(), { redirectTo: location.origin + location.pathname });
      if (error) throw error; msg.textContent = "Si un compte existe pour cette adresse, un lien de réinitialisation vient d'être envoyé. Rien reçu ? Un administrateur peut vous donner un mot de passe provisoire.";
    } else if (modeAuth === "nouveau") {
      const { error } = await sb.auth.updateUser({ password: f.mdp.value }); if (error) throw error;
      modeAuth = "connexion"; toast("Mot de passe enregistré."); await demarrerSession((await sb.auth.getSession()).data.session);
    }
  } catch (e) {
    const t = String(e.message || e);
    msg.textContent = /Invalid login/i.test(t) ? "Adresse e-mail ou mot de passe incorrect."
      : /not confirmed/i.test(t) ? "Votre compte n'est pas encore validé par un responsable du mouvement. Réessayez plus tard."
      : /invalide/i.test(t) ? "Adresse e-mail invalide."
      : /trop court/i.test(t) ? "Mot de passe trop court : 8 caractères minimum."
      : /trop de demandes/i.test(t) ? "Trop de demandes en ce moment. Réessayez dans une heure."
      : /already registered|compte existant/i.test(t) ? "Un compte existe déjà avec cette adresse. Connectez-vous ou utilisez « Mot de passe oublié »."
      : /rate limit|too many/i.test(t) ? "Trop de tentatives. Réessayez dans quelques minutes."
      : /password/i.test(t) && /characters|weak|short/i.test(t) ? "Mot de passe trop faible : 8 caractères minimum."
      : /fetch|network/i.test(t) ? "Pas de connexion Internet." : t;
  } finally { if (document.body.contains(bouton)) bouton.disabled = false; }
}

/* ---------- Événements de l'interface ---------- */
document.addEventListener("click", async (ev) => {
  const onglet = ev.target.closest("#onglets button, #barre-bas button[data-vue], #panneau-plus button[data-vue]"); if (onglet) return aller(onglet.dataset.vue);
  if (ev.target.closest("#btn-plus")) return ouvrirPlus(true);
  if (ev.target.closest("#plus-fermer") || ev.target.id === "panneau-plus") return ouvrirPlus(false);
  document.querySelectorAll("details.menu-actions[open]").forEach((d) => { if (!d.contains(ev.target) || ev.target.closest(".menu-liste button, .menu-liste a")) d.open = false; });
  const el = ev.target.closest("[data-act]"); if (!el) return;
  if (el.tagName === "LI" && (ev.target.closest("summary") || ev.target.closest("a, button") && !ev.target.closest("a, button").dataset.act)) return;
  const id = el.dataset.id;
  const A = {
    "mfa-reessayer": () => demarrerSession(session),
    "mfa-config": async () => {
      if(!sb.auth.mfa)return toast("Double authentification indisponible.");
      const {data,error}=await sb.auth.mfa.listFactors();if(error)throw error;
      if(data.totp?.some(f=>f.status==="verified"))return fenetreInfo("Double authentification","<p>Votre application d’authentification est déjà associée. Gardez-en l’accès pour vos prochaines connexions.</p>");
      if(!confirm("Associer une application d’authentification à votre propre compte ? Après vérification, les autres sessions seront déconnectées."))return;
      const {data:inscription,error:err}=await sb.auth.mfa.enroll({factorType:"totp",friendlyName:"SDE Gestion "+new Date().toISOString().slice(0,10)});if(err)throw err;
      const secret=inscription.totp.secret, qr=String(inscription.totp.qr_code||"");
      $("#fenetre-titre").textContent="Activer la double authentification";
      $("#fenetre-corps").innerHTML=`<p>Scannez le QR avec votre application d’authentification ou saisissez la clé manuellement. Ne partagez pas cette clé.</p>${qr.startsWith("data:image/")?`<img src="${esc(qr)}" width="180" height="180" alt="QR de configuration confidentiel">`:""}<p class="message-apercu" style="overflow-wrap:anywhere">${esc(secret)}</p><label for="mfa-enroll-code">Code à 6 chiffres</label><input id="mfa-enroll-code" name="code" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" required>`;
      $("#fenetre-ok").textContent="Activer";$("#fenetre-suppr").hidden=true;
      fenetre(async f=>{const {error}=await sb.auth.mfa.challengeAndVerify({factorId:inscription.id,code:f.elements.code.value});if(error)throw Error("Code invalide. Réessayez.");$("#fenetre-corps").replaceChildren();toast("Double authentification activée.");});
      const dlg=$("#fenetre");dlg.addEventListener("close",()=>{if($("#mfa-enroll-code"))$("#fenetre-corps").replaceChildren();},{once:true});
    },
    admission: () => ouvrirAdmission(id),
    "decision-assistance": () => {
      if(!peut("finances")) return;
      const d=D.demandes_assistance.find(x=>x.id===id);if(!d)return;
      $("#fenetre-titre").textContent="Examiner la demande";
      $("#fenetre-corps").innerHTML=`<p>${esc(d.type)} · ${argent(d.montant_indicatif)}.</p><p class="aide">Le barème n’est pas une décision. Vérifiez la règle d’assistance et les justificatifs. Aucune opération n’est créée.</p><label for="aide-decision">Décision</label><select name="decision" id="aide-decision">${["À examiner","En cours","Acceptée","Refusée","Annulée"].map(v=>`<option ${v===d.statut?"selected":""}>${v}</option>`).join("")}</select>`;
      $("#fenetre-ok").textContent="Enregistrer";$("#fenetre-suppr").hidden=true;
      fenetre(async f=>{if(!confirm("Enregistrer cette décision sans créer de versement ?"))return false;await enregistrer("demandes_assistance",{statut:f.elements.decision.value},id);rendre();toast("Décision enregistrée.");});
    },
    aller: () => { if ($("#fenetre").open) $("#fenetre").close(); if (el.dataset.onglet) filtres.reglages.onglet = el.dataset.onglet; if (el.dataset.completude) filtres.membres = { ...filtres.membres, q: "", statut: "", implantation: "", archives: false, completude: el.dataset.completude, ouvert: true }; if (el.dataset.espace) filtres.espace.onglet = el.dataset.espace; aller(el.dataset.v); },
    "onglet-espace": () => ouvrirOngletEspace(el.dataset.v),
    "jour-espace": () => { filtres.espace.jour = el.dataset.v; $('[data-bloc="semaine"]').outerHTML = blocSemaine(); $(`[data-act="jour-espace"][data-v="${el.dataset.v}"]`)?.focus({ preventScroll: true }); },
    "voir-domaine": () => voirDomaine(el.dataset.v), personnaliser: personnaliserApercu, "modifier-ma-fiche": modifierMaFiche, "telecharger-espace": telechargerMonEspace,
    "ajout-objectif": () => ouvrirForm("objectif", null, { domaine: el.dataset.v || "", cible: 10, fait: 0 }), "edit-objectif": () => ouvrirForm("objectif", id),
    "idee-objectif": () => { const [titre, domaine, cible, unite] = IDEES_OBJECTIFS[el.dataset.v]; ouvrirForm("objectif", null, { titre, domaine, cible, unite, fait: 0 }); },
    "objectif-plus": () => avancerObjectif(id, 1), "objectif-moins": () => avancerObjectif(id, -1),
    "suppr-objectif": async () => { if (!confirm("Supprimer cet objectif ?")) return; try { await supprimer("objectifs_personnels", id); rendre(); toast("Objectif supprimé."); } catch (e) { erreur(e, "Suppression"); } },
    "ajout-note": () => ouvrirForm("note", null, { type: filtres.espace.type || "Méditation", jour: isoJour(aujourdhui()) }), "edit-note": () => ouvrirForm("note", id),
    "note-epingle": () => { const n = D.carnet_personnel.find((x) => x.id === id); return n && changerNote(id, { epingle: !n.epingle }, n.epingle ? "Note désépinglée." : "Note épinglée."); },
    "note-exaucee": () => { const n = D.carnet_personnel.find((x) => x.id === id); return n && changerNote(id, { exaucee_le: n.exaucee_le ? null : isoJour(aujourdhui()) }, n.exaucee_le ? "Remise en prière." : "Gloire à Dieu !"); },
    "suppr-note": async () => { if (!confirm("Supprimer cette note ?")) return; try { await supprimer("carnet_personnel", id); rendre(); toast("Note supprimée."); } catch (e) { erreur(e, "Suppression"); } },
    "type-carnet": () => { filtres.espace.type = el.dataset.v; filtrerCarnet(); },
    "periode-espace": () => { filtres.espace.periode = Number(el.dataset.v); rendre(); $(`[data-act="periode-espace"][data-v="${el.dataset.v}"]`)?.focus({ preventScroll: true }); },
    "semaine-bilan": () => { if (bilanNonEnregistre() && !confirm("Votre bilan n'est pas enregistré. Changer de semaine quand même ?")) return; const s = plusJours(filtres.espace.semaine || lundi(), Number(el.dataset.v)); filtres.espace.semaine = s >= lundi() ? null : s; filtres.espace.etape = 0; rendre(); ($(`[data-act="semaine-bilan"][data-v="${el.dataset.v}"]:not(:disabled)`) || $('[data-act="semaine-bilan"]:not(:disabled)'))?.focus({ preventScroll: true }); },
    "effacer-semaine": () => effacerSemaine(el.dataset.v),
    "effacer-filtres": () => { Object.assign(filtres.membres, { statut: "", implantation: "", completude: "", archives: false }); rendre(); $("#f-filtres")?.focus(); },
    "basculer-filtres": () => { filtres.membres.ouvert = !filtres.membres.ouvert; rendre(); $("#f-filtres")?.focus(); },
    "parcours-jour": () => basculerJour(id, el.dataset.v),
    "notif-essai": essayerNotifs, "notif-arret": async () => { await arreterNotifs(); rendre(); toast("Notifications arrêtées sur cet appareil."); },
    "onglet-reglages": () => { filtres.reglages.onglet = el.dataset.v; rendre(); $(`[data-act="onglet-reglages"][data-v="${el.dataset.v}"]`)?.focus(); },
    "auth-mode": () => { modeAuth = el.dataset.v; rendre(); },
    "toggle-mdp": () => {
      const input = $("#a-mdp"); if (!input) return;
      const visible = input.type === "password"; input.type = visible ? "text" : "password";
      el.textContent = visible ? "Masquer le mot de passe" : "Afficher le mot de passe";
      el.setAttribute("aria-pressed", String(visible));
    },
    deconnexion: async () => { localStorage.removeItem("sde-bible-compte"); bibleDonnees = null;
      await arreterNotifs().catch(() => {});
      await demarrerSession(null);
      const { error } = await sb.auth.signOut({ scope: "local" });
      if (error) throw error;
    },
    "actualiser-profil": async () => { try { await chargerProfil(); if (role() !== "attente") demarrerSession(session); else toast("Votre compte n'est pas encore validé."); } catch (e) { erreur(e, "Vérification"); } },
    synchro: async () => { await synchroniser(); if (!horsLigne) toast("Données à jour."); },
    "fiche-membre": () => ficheMembre(id),
    "ajout-membre": () => ouvrirForm("membre"), "edit-membre": () => ouvrirForm("membre", id),
    "ajout-evt": () => ouvrirForm("evt"), "edit-evt": () => ouvrirForm("evt", id), pointer: () => pointer(id),
    "ajout-res": () => ouvrirForm("res"), "edit-res": () => ouvrirForm("res", id),
    "ajout-ann": () => ouvrirForm("ann"), "edit-ann": () => ouvrirForm("ann", id),
    "ajout-prog": () => ouvrirForm("prog"), "edit-prog": () => ouvrirForm("prog", id), inscrits: () => inscrits(id),
    "ajout-struct": () => ouvrirForm("struct", null, { type: el.dataset.v }), "edit-struct": () => ouvrirForm("struct", id),
    "voir-struct": () => { const s = D.structures.find((x) => x.id === id); const l = membresDe(s).sort(triNom); fenetreInfo(s.nom, (s.type === "pole" && LOGOS_POLES[s.code] ? `<img class="pole-logo grand" src="${LOGOS_POLES[s.code]}" alt="Logo du pôle" width="110" height="110">` : "") + (l.length ? `<ul class="liste">${l.map((m) => `<li class="ligne cliquable" data-act="fiche-membre" data-id="${m.id}">${pastille(m)}<div class="ligne-corps"><p class="ligne-titre">${esc(nomComplet(m))}</p><p class="ligne-sous">${esc(m.fonction || m.statut || "")}</p></div></li>`).join("")}</ul>` : `<p class="vide">Aucun membre rattaché pour l'instant. Renseignez le pôle ou l'implantation dans les fiches.</p>`)); },
    "ajout-op": () => ouvrirForm("op", null, { sens: el.dataset.v, date: isoJour(aujourdhui()), mois: filtres.finances.mois }), "edit-op": () => ouvrirForm("op", id),
    "ajout-cotis": () => ouvrirForm("op", null, { sens: "entree", devise: "XOF", categorie: "Cotisation", membre_id: id, date: isoJour(aujourdhui()), mois: filtres.finances.mois,
      montant: Math.max(0, (cotisationAttendue(membre(id),filtres.finances.mois)||0) - cotisationPayee(id, filtres.finances.mois)) || "" }),
    "historique-cotis": () => {
      if (!peut("finances")) return;
      const operations = D.operations.filter(o => o.membre_id === id && o.categorie === "Cotisation");
      fenetreInfo("Historique des cotisations", `<p>${esc(nomComplet(membre(id)))}</p>${operations.length
        ? `<ul class="liste">${operations.map(o => ligneOp(o, false)).join("")}</ul>`
        : '<p class="vide">Aucune cotisation enregistrée.</p>'}`);
    },
    "export-ops": exporterOps, "journal-ops": voirJournal,
    "effacer-bilans": effacerBilans,
    voeu: () => { marquerVoeu(id); setTimeout(rendre, 300); }, "voir-voeu": () => voirVoeu(id),
    affiche: () => voirAffiche(id), "carte-membre": () => voirCarte(id), photo: () => choisirPhoto(id), "lien-fiche": () => lienFiche(id),
    "carte-telecharger": async () => exporterImage($("#canvas-carte"), `Carte-SDE-${(membre(id) || {}).matricule || "membre"}.png`, false),
    "carte-partager": async () => exporterImage($("#canvas-carte"), `Carte-SDE-${(membre(id) || {}).matricule || "membre"}.png`, true),
    "partager-verset": () => { const [r, v] = versetDuJour(); partager("Verset du jour", `📖 « ${v} »\n— ${r} (LSG)\n\n${C().nom}`); },
    "partager-ann": () => { const a = D.annonces.find((x) => x.id === id); if (a) partager(a.titre, texteAnnonce(a)); },
    "wa-res": () => { const r = D.ressources.find((x) => x.id === id); if (r) window.open(lienWaLibre(texteRes(r)), "_blank", "noopener"); },
    "wa-prog": () => { const p = D.programmes.find((x) => x.id === id); if (p) window.open(lienWaLibre([`🎓 ${p.nom}`, p.description, p.debut && `Début : ${dateFr(p.debut)}`, `— ${C().nom}`].filter(Boolean).join("\n")), "_blank", "noopener"); },
    lire: () => lire(id),
    film: () => { prefs.film = !prefs.film; sauverPrefs(); if (!prefs.film) Object.values(films).forEach((v) => { v.pause(); v.remove(); }); document.querySelectorAll(".film-pause").forEach((b) => { b.outerHTML = boutonFilm(); }); poserFilms(); $(".film-pause")?.focus(); },
    "etape-bilan": () => montrerEtape(Number(el.dataset.v)),
    "voir-passes": () => { filtres.agenda.passes = true; rendre(); }, "voir-avenir": () => { filtres.agenda.tout = true; rendre(); },
    "onglet-page": () => { const { p, v } = el.dataset; filtres[p].onglet = v; rendre(); $(`[data-act="onglet-page"][data-v="${v}"]`)?.focus(); },
    "mois-agenda": () => { filtres.agenda.mois = decalerMois(filtres.agenda.mois, Number(el.dataset.v)); rendre(); $(`[data-act="mois-agenda"][data-v="${el.dataset.v}"]`)?.focus(); },
    "jour-agenda": () => { const v = el.dataset.v; filtres.agenda.jour = filtres.agenda.jour === v ? null : v || null; rendre(); $(v ? `[data-act="jour-agenda"][data-v="${v}"]` : '[data-act="onglet-page"]')?.focus(); },
    "mois-fin": () => { filtres.finances.mois = decalerMois(filtres.finances.mois, Number(el.dataset.v)); rendre(); $(`[data-act="mois-fin"][data-v="${el.dataset.v}"]`)?.focus(); },
    "groupe-cotis": () => { filtres.finances.groupe = el.dataset.v; rendre(); $(`[data-act="groupe-cotis"][data-v="${el.dataset.v}"]`)?.focus(); },
    "mois-anniv": () => { filtres.anniversaires.mois = Number(el.dataset.v); rendre(); $(`[data-act="mois-anniv"][data-v="${el.dataset.v}"]`)?.focus(); },
    "type-biblio": () => { filtres.biblio.type = el.dataset.v; rendre(); $(`[data-act="type-biblio"][data-v="${CSS.escape(el.dataset.v)}"]`)?.focus(); },
    "basculer-priere": () => { const o = filtres.prieres.ouvert = !filtres.prieres.ouvert; $("#depot-priere").hidden = !o; el.setAttribute("aria-expanded", String(o)); if (o) $("#pr-sujet").focus(); },
    "je-prie": async () => {
      const moi = D.priants.some((x) => x.priere_id === id && x.compte === session.user.id);
      try { const r = moi ? await sb.from("priants").delete().eq("priere_id", id).eq("compte", session.user.id) : await sb.from("priants").insert({ priere_id: id }); if (r.error) throw r.error; await relire(["priants"]); rendre(); if (!moi) toast("Merci ! Que Dieu exauce. 🙏"); } catch (e) { erreur(e, "Enregistrement"); }
    },
    exaucee: async () => { const t = prompt("Gloire à Dieu ! Voulez-vous ajouter un témoignage ? (facultatif)"); if (t === null) return; try { const { error } = await sb.from("prieres").update({ exaucee: true, temoignage: t.trim() || null }).eq("id", id); if (error) throw error; await relire(["prieres"]); rendre(); } catch (e) { erreur(e, "Enregistrement"); } },
    "suppr-priere": async () => { if (!confirm("Supprimer ce sujet de prière ?")) return; try { await supprimer("prieres", id); rendre(); } catch (e) { erreur(e, "Suppression"); } },
    "gerer-compte": () => gererCompte(id),
    "mon-nom": async () => { const n = prompt("Votre prénom et nom :", profil.nom || ""); if (n === null) return; try { const { error } = await sb.from("profils").update({ nom: n.trim() }).eq("id", profil.id); if (error) throw error; await chargerProfil(); rendre(); toast("Enregistré."); } catch (e) { erreur(e, "Enregistrement"); } },
    "changer-mdp": async () => { const n = prompt("Nouveau mot de passe (8 caractères minimum) :"); if (!n) return; if (n.length < 8) { toast("8 caractères minimum."); return; } const { error } = await sb.auth.updateUser({ password: n }); if (error) erreur(error, "Changement"); else toast("Mot de passe changé."); },
    "export-ics-anniv": exporterIcsAnniv, "export-ics-evt": exporterIcsEvt, "export-csv": () => exporterCsv(), "export-selection": () => exporterCsv(true), exporter, "importer-ancien": importerAncien, notifs: activerNotifs
  };
  Object.assign(A, actionsBible(el));
  if (A[el.dataset.act]) { if (el.tagName === "BUTTON" || el.tagName === "LI") ev.preventDefault(); A[el.dataset.act](); }
});
document.addEventListener("input", (ev) => {
  const t = ev.target;
  if (t.closest("#contenu form")) saisieEnCours = true;
  if (t.closest("#form-bilan")) t.closest("#form-bilan").dataset.sale = "1";
  const maj = (obj, k, v) => { obj[k] = v; const pos = t.selectionStart; rendre(); const n = document.getElementById(t.id); if (n) { n.focus(); if (pos != null && n.setSelectionRange) n.setSelectionRange(pos, pos); } };
  if (t.id === "carnet-q") { filtres.espace.q = t.value; filtrerCarnet(); }
  if (t.id === "f-q") maj(filtres.membres, "q", t.value);
  if (t.id === "r-q") maj(filtres.biblio, "q", t.value);
});
document.addEventListener("keydown", (ev) => { const d = ev.key === "Escape" && ev.target.closest?.("details.menu-actions[open]"); if (d) { d.open = false; d.querySelector("summary").focus(); } });
document.addEventListener("change", (ev) => {
  const t = ev.target;
  if (t.id === "photo-profil") {
    const apercu = $("#photo-profil-apercu");
    const fichier = t.files[0];
    apercu.hidden = true;
    apercu.removeAttribute("src");
    const etat = $("#photo-profil-etat");
    etat.textContent = "";
    if (!fichier) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(fichier.type) || !fichier.size || fichier.size > 15_000_000) {
      t.value = "";
      etat.textContent = "Choisissez une photo JPEG, PNG ou WebP de 15 Mo maximum.";
      return;
    }
    const url = URL.createObjectURL(fichier);
    apercu.onload = apercu.onerror = () => URL.revokeObjectURL(url);
    apercu.src = url;
    apercu.hidden = false;
    etat.textContent = fichier.name + " · " + formatTaille(fichier.size);
  }
  if (t.id === "f-completude") { filtres.membres.completude = t.value; rendre(); $("#"+t.id)?.focus(); }
  if (t.id === "f-statut") { filtres.membres.statut = t.value; rendre(); $("#"+t.id)?.focus(); }
  if (t.id === "f-impl") { filtres.membres.implantation = t.value; rendre(); $("#"+t.id)?.focus(); }
  if (t.id === "f-archives") { filtres.membres.archives = t.checked; rendre(); $("#"+t.id)?.focus(); }
  if (t.id === "esp-annee") { filtres.espace.annee = t.value; rendre(); }
  if (t.id === "fin-mois" && t.value) { filtres.finances.mois = t.value; rendre(); }
  if (t.id === "notif-matin" || t.id === "notif-rencontres") reglerNotifs();
  if (t.id === "pref-jours") { prefs.rappelJours = Number(t.value); sauverPrefs(); toast("Enregistré."); }
  if (t.id === "x-sens") {
    const f = D.reglages.finances; const sel = $("#x-categorie"); const liste = t.value === "sortie" ? f.sorties : f.entrees;
    sel.innerHTML = `<option value="">—</option>` + liste.map((c) => `<option>${esc(c)}</option>`).join("");
  }
});
document.addEventListener("submit", async (ev) => {
  const f = ev.target;
  if (f.id === "form-auth") { ev.preventDefault(); return soumettreAuth(f); }
  if (f.id === "form-photo-profil") {
    ev.preventDefault(); const b = f.querySelector("button[type=submit]"); if (b.disabled) return;
    const file = f.elements.photo.files[0]; if (!file) return;
    const progression = $("#photo-profil-progression", f);
    b.disabled = true; progression.hidden = false;
    $("#photo-profil-etat").textContent = "Envoi de votre photo…";
    try { await changerPhotoProfil(file); rendre(); toast("Photo de profil enregistrée."); }
    catch(e) { if (f.isConnected) $("#photo-profil-etat").textContent = e.message || "Envoi impossible. Réessayez."; erreur(e,"Photo de profil"); }
    finally { b.disabled = false; progression.hidden = true; }
    return;
  }
  if (f.id === "form-fiche") {
    ev.preventDefault(); const e = f.elements; const msg = $("#fiche-msg");
    const anniv = e.j.value && e.m.value ? `${pad(e.m.value)}-${pad(e.j.value)}` : "";
    if ((e.j.value && !e.m.value) || (!e.j.value && e.m.value)) { msg.textContent = "Indiquez le jour et le mois."; return; }
    if (anniv) { const [m, j] = anniv.split("-").map(Number); if (j > new Date(Number(e.annee.value) || 2024, m, 0).getDate()) { msg.textContent = `Le ${j} ${MOIS[m - 1]} n'existe pas.`; return; } }
    msg.textContent = "Envoi…";
    const { data, error } = await sb.rpc("completer_fiche", { p_jeton: ficheEtat.jeton, p: { anniv, annee: e.annee.value, lieu_naissance: e.lieu_naissance.value.trim(), sexe: e.sexe.value, email: e.email ? e.email.value.trim() : "", quartier: e.quartier.value.trim() } });
    if (error || !data) { msg.textContent = error ? "Envoi impossible : vérifiez votre connexion et réessayez." : "Ce lien n'est plus valable."; return; }
    ficheEtat.etat = "merci"; rendre(); return;
  }
  if (f.id === "form-mfa") {
    ev.preventDefault();const b=f.querySelector("button");if(b.disabled||!mfaAttente?.facteur)return;
    b.disabled=true;try{const {error}=await sb.auth.mfa.challengeAndVerify({factorId:mfaAttente.facteur,code:f.elements.code.value});if(error)throw error;const {data}=await sb.auth.getSession();await demarrerSession(data.session);}catch(e){if(f.isConnected)$("#mfa-message").textContent="Code incorrect ou expiré. Réessayez.";}finally{b.disabled=false;}return;
  }
  if (f.id === "form-assistance") {
    ev.preventDefault(); const m=membre(profil?.membre_id),b=f.querySelector("button[type=submit]"); if(!m||b.disabled)return;
    if(!confirm("Transmettre cette demande à la direction habilitée ?"))return;
    b.disabled=true;try{await enregistrer("demandes_assistance",{membre_id:m.id,type:f.elements.type.value,date_evenement:f.elements.date.value});rendre();toast("Demande transmise à la direction.");}catch(e){erreur(e,"Demande");}finally{b.disabled=false;}return;
  }
  if (f.id === "form-note-rapide") {
    ev.preventDefault(); const texte = f.elements.texte.value.trim(); if (!texte) return;
    if (!navigator.onLine) { horsLigne = true; afficherReseau(); toast("Hors ligne : votre saisie est conservée."); return; }
    const b = f.querySelector("button"); b.disabled = true;
    try { await enregistrer("carnet_personnel", { type: "Note", texte, jour: isoJour(aujourdhui()) }); f.reset(); rendre(); toast("Ajouté à votre carnet."); } catch (e) { erreur(e, "Enregistrement"); } finally { b.disabled = false; }
    return;
  }
  if (f.id === "form-bilan") { ev.preventDefault(); return enregistrerBilan(f); }
  if (f.id === "form-priere") {
    ev.preventDefault(); const sujet = f.elements.sujet.value.trim(); if (!sujet) return;
    try {
      const { error } = await sb.from("prieres").insert({ sujet, nom_affiche: f.elements.anonyme.checked ? null : (profil.nom || nomComplet(membre(profil.membre_id)) || "Un membre") }); if (error) throw error;
      await relire(["prieres"]); Object.assign(filtres.prieres, { ouvert: false, onglet: "cours" }); rendre(); toast("Votre sujet a été déposé. La famille prie avec vous. 🙏");
    } catch (e) { erreur(e, "Dépôt"); }
  }
  if (f.id === "form-mouvement") {
    ev.preventDefault(); const fd = Object.fromEntries(new FormData(f).entries());
    const mouvement = { ...C(), nom: fd.nom.trim(), nomCourt: fd.nomCourt.trim(), fondation: fd.fondation, fondationTexte: fd.fondationTexte.trim(), indicatif: fd.indicatif.replace(/\D/g, ""), devise: fd.devise.trim() };
    const messages = { anniv: fd.m_anniv, fondation: fd.m_fondation, cotisation: fd.m_cotisation };
    const finances = { ...D.reglages.finances, devise: fd.f_devise, cotisationMensuelle: Number(fd.f_cotisation) || 0, moyens: fd.f_moyens.split(",").map((s) => s.trim()).filter(Boolean) };
    try {
      const { error } = await sb.from("reglages").upsert([{ cle: "mouvement", valeur: mouvement }, { cle: "messages", valeur: messages }, { cle: "finances", valeur: finances }]); if (error) throw error;
      await relire(["reglages"]); rendre(); toast("Réglages enregistrés.");
    } catch (e) { erreur(e, "Enregistrement"); }
  }
});

/* ---------- Démarrage ---------- */
let invite = null;
$("#panneau-plus").addEventListener("close", () => $("#btn-plus")?.setAttribute("aria-expanded", "false"));
window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); invite = e; $("#btn-installer").hidden = false; });
$("#btn-installer").addEventListener("click", async () => { if (!invite) return; invite.prompt(); await invite.userChoice; invite = null; $("#btn-installer").hidden = true; });
if ("serviceWorker" in navigator && location.protocol !== "file:") navigator.serviceWorker.register("sw.js").catch(() => {});

window.addEventListener("hashchange", () => {
  const h = location.hash;
  if (h.startsWith("#fiche/")) return chargerFichePublique();
  const v = h.slice(1); if (VUES[v] && v !== vue) aller(v);
});
/* Une vidéo filmée en hauteur s'affiche en hauteur ; l'événement ne remonte pas, il est donc capté à la descente. */
document.addEventListener("loadedmetadata", (ev) => { const v = ev.target; if (v.matches?.("video.lecteur") && v.videoHeight > v.videoWidth) v.classList.add("vertical"); }, true);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden && session && Date.now() - derniereSynchro > 60000) synchroniser(true);
});
window.addEventListener("online", () => {
  if (!session) return;
  horsLigne = false;
  afficherReseau();
  synchroniser(true).then(() => {
    if (!session || horsLigne || role() === "attente") return;
    for (const bucket of ["bibliotheque", "avatars-profil"]) {
      const attente = fichiersANettoyer.get(`${session.user.id}:${bucket}`);
      if (attente?.size) nettoyerFichier(bucket, [...attente]);
    }
  });
});
window.addEventListener("offline", () => {
  if (!session) return;
  horsLigne = true;
  afficherReseau();
});

const depart = location.hash.slice(1);
if (VUES[depart]) vue = depart;
if (location.hash.startsWith("#fiche/")) chargerFichePublique();
sb.auth.onAuthStateChange((evt, s) => {
  if (evt === "PASSWORD_RECOVERY") { session = s; modeAuth = "nouveau"; profil = null; history.replaceState(null, "", location.pathname); $("#contenu").innerHTML = PAGES.connexion(); return; }
  if (evt === "INITIAL_SESSION" || evt === "SIGNED_IN" || evt === "SIGNED_OUT") {
    if (modeAuth === "nouveau" && evt !== "SIGNED_OUT") return;
    if (evt === "SIGNED_IN" && session && s && session.user.id === s.user.id && profil) { session = s; return; }
    if (/access_token|error_description/.test(location.hash)) history.replaceState(null, "", location.pathname + "#" + vue);
    setTimeout(() => demarrerSession(s), 0);
  }
  if (evt === "TOKEN_REFRESHED") session = s;
});
rendre();
