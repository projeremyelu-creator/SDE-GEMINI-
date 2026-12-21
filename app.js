/* SDE Gestion — application autonome du Mouvement Prophético-Apostolique Soldats de l'Éternel.
   Toutes les données restent sur l'appareil (localStorage). Sauvegarde et partage par fichier JSON. */
"use strict";

const CLE = "sde-gestion-v1";
const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
const MOIS_COURT = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
const JOURS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];

const POLES = ["REV — Réveil et Évangélisation", "ISH — Impact Social et Humanitaire", "LO — Logistique et Organisation", "CMR — Communication, Médias et Relations Extérieures", "FDE — Formation, Développement et Entrepreneuriat"];
const IMPLANTATIONS = ["Côte d'Ivoire (siège)", "Tunisie", "Burkina Faso", "Italie", "Canada", "USA"];
const STATUTS = ["Leader", "Co-leader", "Responsable", "Membre", "Aspirant·e", "Membre d'honneur"];
const TYPES_EVT = ["Culte", "Prière et intercession", "Formation", "Conférence", "Évangélisation", "Réunion", "Social", "Autre"];
const TYPES_RES = ["Enseignement", "Livre", "Document", "Audio", "Vidéo", "Image", "Lien", "Chant"];

const DEFAUT = () => ({
  application: "SDE Gestion",
  version: 1,
  config: {
    nom: "Mouvement Prophético-Apostolique Soldats de l'Éternel",
    nomCourt: "SDE",
    fondation: "2014-12-31",
    fondationTexte: "Reçu en vision en décembre 2014",
    indicatif: "225",
    rappelJours: 7,
    messageAnniv: "Joyeux anniversaire, {prenom} ! 🎂\nToute la famille {mouvement} rend grâce à Dieu pour ta vie. Que cette nouvelle année soit remplie de Sa présence, de Sa faveur et de Son feu. 🔥",
    messageFondation: "🔥 Aujourd'hui, le {mouvement} célèbre {annees} ans d'existence !\nGloire à Dieu pour Sa fidélité. « Fils de l'homme, ces os pourront-ils revivre ? » — Ézéchiel 37.3",
    notifDernier: "",
    codeListe: "",
    versionListe: "",
    listeIgnoree: false
  },
  membres: [],
  evenements: [],
  ressources: [],
  annonces: [],
  voeux: {}
});

/* ---------- Stockage ---------- */
let D = charger();
function charger() {
  try {
    const brut = localStorage.getItem(CLE);
    if (!brut) return DEFAUT();
    const d = JSON.parse(brut);
    const base = DEFAUT();
    const r = { ...base, ...d, config: { ...base.config, ...(d.config || {}) } };
    if (!r.config.fondation) r.config.fondation = base.config.fondation;
    return r;
  } catch (e) { return DEFAUT(); }
}
function sauver() {
  try { localStorage.setItem(CLE, JSON.stringify(D)); }
  catch (e) { toast("Enregistrement impossible : mémoire de l'appareil pleine."); }
}
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

/* ---------- Outils ---------- */
const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const pad = (n) => String(n).padStart(2, "0");
const isoJour = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const aujourdhui = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
const parseISO = (s) => { const [y, m, j] = String(s).split("-").map(Number); return new Date(y, (m || 1) - 1, j || 1); };
const bissextile = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
const dateFr = (s) => { if (!s) return ""; const d = parseISO(s); return `${JOURS[d.getDay()]} ${d.getDate()} ${MOIS[d.getMonth()]} ${d.getFullYear()}`; };
const jourMois = (mmjj) => { if (!mmjj) return ""; const [m, j] = mmjj.split("-").map(Number); return `${j} ${MOIS[m - 1]}`; };
const nomComplet = (m) => [m.prenoms, m.nom].filter(Boolean).join(" ");
const initiales = (m) => ((m.prenoms || "?")[0] + (m.nom || "")[0] || "").toUpperCase();
const pluriel = (n, s, p) => `${n} ${n > 1 ? (p || s + "s") : s}`;
const dansTexte = (n) => n === 0 ? "aujourd'hui" : n === 1 ? "demain" : `dans ${n} jours`;

/** Prochaine occurrence d'une date annuelle « MM-JJ » à partir d'aujourd'hui. */
function prochaine(mmjj, ref = aujourdhui()) {
  if (!/^\d{2}-\d{2}$/.test(mmjj || "")) return null;
  const [m, j] = mmjj.split("-").map(Number);
  const pour = (y) => new Date(y, m - 1, m === 2 && j === 29 && !bissextile(y) ? 28 : j);
  let d = pour(ref.getFullYear());
  if (d < ref) d = pour(ref.getFullYear() + 1);
  return { date: d, dans: Math.round((d - ref) / 86400000) };
}

function anniversairesAVenir(jours) {
  return D.membres
    .filter((m) => m.actif !== false && m.anniv)
    .map((m) => ({ m, p: prochaine(m.anniv) }))
    .filter((x) => x.p && x.p.dans <= jours)
    .sort((a, b) => a.p.dans - b.p.dans || nomComplet(a.m).localeCompare(nomComplet(b.m)));
}

const fondTxt = () => D.config.fondationTexte || `Fondé le ${dateFr(D.config.fondation)}`;
function fondationInfo() {
  const f = D.config.fondation;
  if (!f) return null;
  const fd = parseISO(f);
  const p = prochaine(f.slice(5));
  if (!p) return null;
  const annees = p.date.getFullYear() - fd.getFullYear();
  return { fd, p, annees, ageActuel: annees - (p.dans === 0 ? 0 : 1) };
}

function remplir(modele, v) {
  return String(modele || "").replace(/\{(\w+)\}/g, (t, k) => (v[k] !== undefined ? v[k] : t));
}
function messageAnniv(m) {
  return remplir(D.config.messageAnniv, { prenom: (m.prenoms || "").split(" ")[0] || m.nom, nom: m.nom || "", mouvement: D.config.nomCourt });
}
function messageFondation() {
  const f = fondationInfo();
  return remplir(D.config.messageFondation, { mouvement: D.config.nom, annees: f ? f.annees : "?" });
}

/** Numéro au format international pour wa.me. */
function numeroWa(tel) {
  if (!tel) return "";
  const brut = String(tel).trim();
  let n = brut.replace(/[^\d]/g, "");
  if (brut.startsWith("+")) return n;
  if (brut.startsWith("00")) return n.slice(2);
  if (D.config.indicatif && !n.startsWith(D.config.indicatif)) n = D.config.indicatif + n;
  return n;
}
const lienWa = (tel, texte) => `https://wa.me/${numeroWa(tel)}?text=${encodeURIComponent(texte)}`;
const lienWaLibre = (texte) => `https://wa.me/?text=${encodeURIComponent(texte)}`;

async function partager(titre, texte) {
  if (navigator.share) {
    try { await navigator.share({ title: titre, text: texte }); return; }
    catch (e) { if (e.name === "AbortError") return; }
  }
  copier(texte);
}
async function copier(texte) {
  try { await navigator.clipboard.writeText(texte); toast("Texte copié. Collez-le où vous voulez."); }
  catch (e) { window.prompt("Copiez ce texte :", texte); }
}

let minuterieToast;
function toast(t) {
  const el = $("#toast"); el.textContent = t; el.classList.add("visible");
  clearTimeout(minuterieToast); minuterieToast = setTimeout(() => el.classList.remove("visible"), 3200);
}

function telecharger(nom, contenu, type) {
  const url = URL.createObjectURL(new Blob([contenu], { type }));
  const a = document.createElement("a"); a.href = url; a.download = nom; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 500);
}

/* ---------- Navigation ---------- */
let vue = "accueil";
const filtres = { membres: { q: "", statut: "", implantation: "", archives: false }, ressources: { q: "", type: "" }, agenda: { passes: false } };

function aller(v) {
  vue = v;
  document.querySelectorAll(".onglets button").forEach((b) => b.classList.toggle("actif", b.dataset.vue === v));
  if (location.hash !== "#" + v) history.replaceState(null, "", "#" + v);
  rendre();
  $("#contenu").focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

function rendre() {
  $("#nom-court").textContent = D.config.nomCourt || "SDE";
  const f = VUES[vue] || VUES.accueil;
  $("#contenu").innerHTML = f();
}

/* ---------- Vues ---------- */
const VUES = {
  accueil() {
    const actifs = D.membres.filter((m) => m.actif !== false);
    const auj = anniversairesAVenir(0);
    const bientot = anniversairesAVenir(Number(D.config.rappelJours) || 7).filter((x) => x.p.dans > 0);
    const f = fondationInfo();
    const iso = isoJour(aujourdhui());
    const evts = D.evenements.filter((e) => e.date >= iso).sort((a, b) => (a.date + (a.heure || "")).localeCompare(b.date + (b.heure || ""))).slice(0, 4);
    const moisCourant = pad(new Date().getMonth() + 1);
    const annivMois = actifs.filter((m) => (m.anniv || "").startsWith(moisCourant)).length;

    let heros;
    if (!f) {
      heros = `<h1>Anniversaire du mouvement</h1><p>Indiquez la date de fondation du mouvement pour afficher le compte à rebours et recevoir le rappel chaque année.</p>
        <p style="margin-top:.8rem"><button class="btn btn-or" data-act="aller" data-v="reglages">Indiquer la date de fondation</button></p>`;
    } else if (f.p.dans === 0) {
      heros = `<p>Aujourd'hui, c'est l'anniversaire du mouvement !</p><p class="grand">${f.annees} ans</p><p>${esc(fondTxt())}</p>
        <p style="margin-top:.8rem;display:flex;gap:.5rem;flex-wrap:wrap"><a class="btn btn-wa" href="${lienWaLibre(messageFondation())}" target="_blank" rel="noopener">Partager sur WhatsApp</a><button class="btn btn-or" data-act="partager-fondation">Partager</button></p>`;
    } else {
      heros = `<p>Anniversaire du mouvement</p><p class="grand compte">${f.p.dans === 1 ? "Demain" : `J − ${f.p.dans}`}</p>
        <p>${f.annees} ans le ${dateFr(isoJour(f.p.date))} · ${esc(fondTxt())}</p>`;
    }
    const braises = Array.from({ length: 12 }, (_, i) => `<i style="left:${(i * 83) % 100}%;animation-delay:${(i * 0.53).toFixed(2)}s"></i>`).join("");

    return `
      <section class="heros"><div class="braises" aria-hidden="true">${braises}</div>${heros}</section>
      ${auj.length ? `<section class="carte alerte"><h2>🎂 Anniversaire${auj.length > 1 ? "s" : ""} aujourd'hui</h2><ul class="liste">${auj.map((x) => ligneAnniv(x)).join("")}</ul></section>` : ""}
      <div class="grille" style="margin:1rem 0">
        <div class="carte stat"><b>${actifs.length}</b><span>membres actifs</span></div>
        <div class="carte stat"><b>${annivMois}</b><span>anniversaires en ${MOIS[new Date().getMonth()]}</span></div>
        <div class="carte stat"><b>${D.evenements.filter((e) => e.date >= iso).length}</b><span>événements à venir</span></div>
        <div class="carte stat"><b>${D.ressources.length}</b><span>ressources</span></div>
      </div>
      <div class="grille-2">
        <section class="carte"><h2>Anniversaires à venir</h2>
          ${bientot.length ? `<ul class="liste">${bientot.map((x) => ligneAnniv(x)).join("")}</ul>` : `<p class="vide">Aucun anniversaire dans les ${D.config.rappelJours} prochains jours.</p>`}
          <p><button class="btn btn-ghost btn-sm" data-act="aller" data-v="anniversaires">Tous les anniversaires</button></p>
        </section>
        <section class="carte"><h2>Prochains rendez-vous</h2>
          ${evts.length ? `<ul class="liste">${evts.map(ligneEvt).join("")}</ul>` : `<p class="vide">Aucun événement prévu.</p>`}
          <p><button class="btn btn-ghost btn-sm" data-act="ajout-evt">+ Ajouter un événement</button></p>
        </section>
      </div>
      ${D.membres.length === 0 ? `<section class="carte" style="margin-top:1rem"><h2>Bienvenue</h2><p>Commencez par ajouter les membres, ou importez un fichier de sauvegarde (y compris l'export « S.D.E. DIGITAL ») dans <b>Réglages</b>.</p>
        <p style="display:flex;gap:.5rem;flex-wrap:wrap"><button class="btn" data-act="ajout-membre">+ Ajouter un membre</button><button class="btn btn-ghost" data-act="importer">Importer un fichier</button></p></section>` : ""}
      ${notifBandeau()}`;
  },

  membres() {
    const F = filtres.membres;
    const q = F.q.toLowerCase();
    const liste = D.membres
      .filter((m) => (F.archives ? m.actif === false : m.actif !== false))
      .filter((m) => !F.statut || m.statut === F.statut)
      .filter((m) => !F.implantation || m.implantation === F.implantation)
      .filter((m) => !q || [m.prenoms, m.nom, m.matricule, m.telephone, m.fonction, m.eglise, m.pole].join(" ").toLowerCase().includes(q))
      .sort((a, b) => (a.nom || "").localeCompare(b.nom || "") || (a.prenoms || "").localeCompare(b.prenoms || ""));
    const impl = [...new Set([...IMPLANTATIONS, ...D.membres.map((m) => m.implantation).filter(Boolean)])];
    const stat = [...new Set([...STATUTS, ...D.membres.map((m) => m.statut).filter(Boolean)])];
    return `
      <div class="outils">
        <h1>Membres</h1>
        <input type="search" id="f-q" placeholder="Rechercher un nom, un téléphone, une fonction…" value="${esc(F.q)}" aria-label="Rechercher">
        <select id="f-statut" aria-label="Statut"><option value="">Tous les statuts</option>${stat.map((s) => `<option ${s === F.statut ? "selected" : ""}>${esc(s)}</option>`).join("")}</select>
        <select id="f-impl" aria-label="Implantation"><option value="">Toutes les implantations</option>${impl.map((s) => `<option ${s === F.implantation ? "selected" : ""}>${esc(s)}</option>`).join("")}</select>
        <button class="btn" data-act="ajout-membre">+ Nouveau membre</button>
        <button class="btn btn-ghost" data-act="export-csv">Exporter (CSV)</button>
        <label class="case" style="margin:0"><input type="checkbox" id="f-archives" ${F.archives ? "checked" : ""}> Voir les archivés</label>
      </div>
      <section class="carte">
        <p class="aide">${pluriel(liste.length, "membre")}</p>
        ${liste.length ? `<ul class="liste">${liste.map((m) => `
          <li class="ligne">
            <span class="pastille">${esc(initiales(m))}</span>
            <div class="ligne-corps">
              <p class="ligne-titre">${esc(nomComplet(m))}</p>
              <p class="ligne-sous">${[m.statut && `<span class="etiquette">${esc(m.statut)}</span>`, m.fonction && esc(m.fonction), m.anniv && `🎂 ${jourMois(m.anniv)}${m.annee && Number(m.annee) > 1900 ? " " + m.annee : ""}`, m.lieuNaissance && `né·e à ${esc(m.lieuNaissance)}`, m.implantation && esc(m.implantation)].filter(Boolean).join(" · ")}</p>
            </div>
            <span class="ligne-actions">
              ${m.telephone ? `<a class="btn btn-sm btn-ghost" href="tel:${esc(String(m.telephone).replace(/\s/g, ""))}" aria-label="Appeler">📞</a><a class="btn btn-sm btn-wa" href="${lienWa(m.telephone, "")}" target="_blank" rel="noopener" aria-label="WhatsApp">WA</a>` : ""}
              <button class="btn btn-sm" data-act="edit-membre" data-id="${m.id}">Modifier</button>
            </span>
          </li>`).join("")}</ul>` : `<p class="vide">Aucun membre ne correspond.</p>`}
      </section>`;
  },

  anniversaires() {
    const avecDate = D.membres.filter((m) => m.actif !== false && m.anniv);
    const sansDate = D.membres.filter((m) => m.actif !== false && !m.anniv);
    const prochains = anniversairesAVenir(30);
    const f = fondationInfo();
    const parMois = MOIS.map((nom, i) => ({ nom, liste: avecDate.filter((m) => m.anniv.startsWith(pad(i + 1))).sort((a, b) => a.anniv.localeCompare(b.anniv)) }));
    const debut = new Date().getMonth();
    const ordre = [...parMois.slice(debut), ...parMois.slice(0, debut)];
    return `
      <div class="outils">
        <h1>Anniversaires</h1>
        <button class="btn btn-or" data-act="export-ics-anniv">📅 Ajouter les rappels à mon agenda</button>
        <button class="btn btn-ghost" data-act="notifs">🔔 Activer les notifications</button>
      </div>
      <p class="aide" style="margin-top:-.5rem;margin-bottom:1rem">« Ajouter les rappels à mon agenda » crée un fichier à ouvrir sur le téléphone : chaque anniversaire (et celui du mouvement) revient tous les ans avec une alerte à 8 h, même si l'application est fermée.</p>
      <section class="carte">
        <h2>Anniversaire du mouvement</h2>
        ${f ? `<ul class="liste"><li class="ligne"><span class="pastille rouge">🔥</span><div class="ligne-corps"><p class="ligne-titre">${f.annees} ans — ${dateFr(isoJour(f.p.date))}</p><p class="ligne-sous">${f.p.dans === 0 ? "C'est aujourd'hui !" : dansTexte(f.p.dans)} · ${esc(fondTxt())}</p></div>
          <span class="ligne-actions"><a class="btn btn-sm btn-wa" href="${lienWaLibre(messageFondation())}" target="_blank" rel="noopener">WhatsApp</a><button class="btn btn-sm btn-ghost" data-act="partager-fondation">Partager</button></span></li></ul>`
          : `<p>Date de fondation non renseignée. <button class="btn btn-sm" data-act="aller" data-v="reglages">La renseigner</button></p>`}
      </section>
      <section class="carte"><h2>Les 30 prochains jours</h2>
        ${prochains.length ? `<ul class="liste">${prochains.map((x) => ligneAnniv(x)).join("")}</ul>` : `<p class="vide">Aucun anniversaire dans les 30 prochains jours.</p>`}
      </section>
      <section class="carte"><h2>Calendrier de l'année</h2>
        ${ordre.map((mo) => `<p class="mois-titre">${mo.nom[0].toUpperCase() + mo.nom.slice(1)} <small class="aide">· ${pluriel(mo.liste.length, "anniversaire")}</small></p>
          ${mo.liste.length ? `<ul class="liste">${mo.liste.map((m) => `<li class="ligne"><span class="date-bloc"><b>${Number(m.anniv.slice(3))}</b><small>${MOIS_COURT[Number(m.anniv.slice(0, 2)) - 1]}</small></span><div class="ligne-corps"><p class="ligne-titre">${esc(nomComplet(m))}</p><p class="ligne-sous">${esc(m.fonction || m.statut || "")}</p></div><span class="ligne-actions">${m.telephone ? `<a class="btn btn-sm btn-wa" href="${lienWa(m.telephone, messageAnniv(m))}" target="_blank" rel="noopener">Vœux</a>` : ""}</span></li>`).join("")}</ul>` : ""}`).join("")}
      </section>
      ${sansDate.length ? `<section class="carte"><h2>Date d'anniversaire manquante</h2><p class="aide">Complétez ces fiches pour ne pas oublier leurs anniversaires.</p><ul class="liste">${sansDate.map((m) => `<li class="ligne"><span class="pastille">${esc(initiales(m))}</span><div class="ligne-corps"><p class="ligne-titre">${esc(nomComplet(m))}</p></div><button class="btn btn-sm" data-act="edit-membre" data-id="${m.id}">Compléter</button></li>`).join("")}</ul></section>` : ""}`;
  },

  agenda() {
    const iso = isoJour(aujourdhui());
    const tri = (a, b) => (a.date + (a.heure || "")).localeCompare(b.date + (b.heure || ""));
    const avenir = D.evenements.filter((e) => e.date >= iso).sort(tri);
    const passes = D.evenements.filter((e) => e.date < iso).sort(tri).reverse();
    return `
      <div class="outils">
        <h1>Agenda</h1>
        <button class="btn" data-act="ajout-evt">+ Nouvel événement</button>
        <button class="btn btn-ghost" data-act="export-ics-evt">📅 Exporter vers mon agenda</button>
      </div>
      <section class="carte"><h2>À venir</h2>
        ${avenir.length ? `<ul class="liste">${avenir.map((e) => ligneEvt(e, true)).join("")}</ul>` : `<p class="vide">Aucun événement à venir.</p>`}
      </section>
      <section class="carte"><h2>Passés</h2>
        ${passes.length ? `<ul class="liste">${(filtres.agenda.passes ? passes : passes.slice(0, 5)).map((e) => ligneEvt(e, true)).join("")}</ul>
          ${passes.length > 5 && !filtres.agenda.passes ? `<button class="btn btn-ghost btn-sm" data-act="voir-passes">Voir les ${passes.length} événements passés</button>` : ""}` : `<p class="vide">Aucun événement passé.</p>`}
      </section>`;
  },

  ressources() {
    const F = filtres.ressources;
    const q = F.q.toLowerCase();
    const liste = D.ressources
      .filter((r) => !F.type || r.type === F.type)
      .filter((r) => !q || [r.titre, r.auteur, r.categorie, r.description].join(" ").toLowerCase().includes(q))
      .sort((a, b) => (b.date || "").localeCompare(a.date || ""));
    const ico = { Enseignement: "✝", Livre: "📖", Document: "📄", Audio: "🎧", Vidéo: "🎬", Image: "🖼", Lien: "🔗", Chant: "🎵" };
    return `
      <div class="outils">
        <h1>Ressources</h1>
        <input type="search" id="r-q" placeholder="Rechercher une ressource…" value="${esc(F.q)}" aria-label="Rechercher">
        <select id="r-type" aria-label="Type"><option value="">Tous les types</option>${TYPES_RES.map((t) => `<option ${t === F.type ? "selected" : ""}>${t}</option>`).join("")}</select>
        <button class="btn" data-act="ajout-res">+ Nouvelle ressource</button>
      </div>
      <p class="aide" style="margin-top:-.5rem;margin-bottom:1rem">Enregistrez ici les liens vers vos enseignements, livres, audios et vidéos (Google Drive, YouTube, site du mouvement…) pour les retrouver et les partager en un geste.</p>
      <section class="carte">
        ${liste.length ? `<ul class="liste">${liste.map((r) => `
          <li class="ligne">
            <span class="pastille or">${ico[r.type] || "•"}</span>
            <div class="ligne-corps">
              <p class="ligne-titre">${r.lien ? `<a href="${esc(r.lien)}" target="_blank" rel="noopener">${esc(r.titre)}</a>` : esc(r.titre)}</p>
              <p class="ligne-sous">${[`<span class="etiquette or">${esc(r.type)}</span>`, r.auteur && esc(r.auteur), r.categorie && esc(r.categorie)].filter(Boolean).join(" · ")}</p>
              ${r.description ? `<p class="ligne-sous">${esc(r.description)}</p>` : ""}
            </div>
            <span class="ligne-actions">
              <button class="btn btn-sm btn-wa" data-act="wa-res" data-id="${r.id}">WA</button>
              <button class="btn btn-sm btn-ghost" data-act="partager-res" data-id="${r.id}">Partager</button>
              <button class="btn btn-sm" data-act="edit-res" data-id="${r.id}">Modifier</button>
            </span>
          </li>`).join("")}</ul>` : `<p class="vide">Aucune ressource${q || F.type ? " ne correspond" : " pour le moment"}.</p>`}
      </section>`;
  },

  annonces() {
    const liste = [...D.annonces].sort((a, b) => (b.date || "").localeCompare(a.date || ""));
    return `
      <div class="outils">
        <h1>Annonces</h1>
        <button class="btn" data-act="ajout-ann">+ Nouvelle annonce</button>
      </div>
      <p class="aide" style="margin-top:-.5rem;margin-bottom:1rem">Rédigez une annonce une fois, puis diffusez-la sur WhatsApp (groupe ou contact) ou par tout autre moyen de partage.</p>
      ${liste.length ? liste.map((a) => `
        <section class="carte">
          <h2>${esc(a.titre)}</h2>
          <p class="aide">${dateFr(a.date)}</p>
          <div class="message-apercu">${esc(a.texte)}</div>
          <p style="display:flex;gap:.5rem;flex-wrap:wrap;margin-top:.8rem">
            <a class="btn btn-wa btn-sm" href="${lienWaLibre(texteAnnonce(a))}" target="_blank" rel="noopener">Diffuser sur WhatsApp</a>
            <button class="btn btn-ghost btn-sm" data-act="partager-ann" data-id="${a.id}">Partager</button>
            <button class="btn btn-sm" data-act="edit-ann" data-id="${a.id}">Modifier</button>
          </p>
        </section>`).join("") : `<section class="carte"><p class="vide">Aucune annonce pour le moment.</p></section>`}`;
  },

  reglages() {
    const c = D.config;
    return `
      <h1>Réglages</h1>
      <section class="carte">
        <h2>Le mouvement</h2>
        <form id="form-config">
          <div class="champs">
            <div class="large"><label for="c-nom">Nom officiel</label><input id="c-nom" name="nom" value="${esc(c.nom)}"></div>
            <div><label for="c-court">Sigle</label><input id="c-court" name="nomCourt" value="${esc(c.nomCourt)}"></div>
            <div><label for="c-fond">Date de fondation</label><input id="c-fond" name="fondation" type="date" value="${esc(c.fondation)}"><p class="aide">Sert au rappel annuel de l'anniversaire du mouvement.</p></div>
            <div><label for="c-ft">Texte sur la fondation</label><input id="c-ft" name="fondationTexte" value="${esc(c.fondationTexte || "")}"></div>
            <div><label for="c-ind">Indicatif téléphonique par défaut</label><input id="c-ind" name="indicatif" inputmode="numeric" value="${esc(c.indicatif)}"><p class="aide">225 pour la Côte d'Ivoire. Ajouté aux numéros écrits sans « + ».</p></div>
            <div><label for="c-jours">Afficher les anniversaires à venir sur</label><select id="c-jours" name="rappelJours">${[3, 7, 14, 30].map((n) => `<option value="${n}" ${Number(c.rappelJours) === n ? "selected" : ""}>${n} jours</option>`).join("")}</select></div>
            <div class="large"><label for="c-ma">Message d'anniversaire</label><textarea id="c-ma" name="messageAnniv">${esc(c.messageAnniv)}</textarea><p class="aide">Mots remplacés automatiquement : {prenom}, {nom}, {mouvement}.</p></div>
            <div class="large"><label for="c-mf">Message pour l'anniversaire du mouvement</label><textarea id="c-mf" name="messageFondation">${esc(c.messageFondation)}</textarea><p class="aide">Mots remplacés : {mouvement}, {annees}.</p></div>
          </div>
          <p style="margin-top:1rem"><button class="btn btn-or" type="submit">Enregistrer les réglages</button></p>
        </form>
      </section>
      <section class="carte">
        <h2>Rappels</h2>
        <p>Deux façons de ne rien oublier :</p>
        <ol>
          <li><b>Agenda du téléphone</b> (recommandé) : les rappels sonnent même quand l'application est fermée.</li>
          <li><b>Notifications de l'application</b> : à chaque ouverture, un rappel des anniversaires et événements du jour.</li>
        </ol>
        <p style="display:flex;gap:.5rem;flex-wrap:wrap"><button class="btn btn-or" data-act="export-ics-anniv">📅 Rappels d'anniversaires (agenda)</button><button class="btn btn-ghost" data-act="notifs">🔔 Activer les notifications</button></p>
      </section>
      <section class="carte">
        <h2>Sauvegarde et partage des données</h2>
        <p>Les données sont enregistrées <b>sur cet appareil uniquement</b>. Faites une sauvegarde régulière ; envoyez le fichier à un autre responsable pour qu'il l'importe sur son téléphone.</p>
        <p style="display:flex;gap:.5rem;flex-wrap:wrap">
          <button class="btn" data-act="exporter">⬇ Sauvegarder (fichier)</button>
          <button class="btn btn-ghost" data-act="importer">⬆ Importer un fichier</button>
        </p>
        <p class="aide">L'import accepte les sauvegardes de cette application et l'export « S.D.E. DIGITAL » (membres, événements, annonces).</p>
        <p class="aide">Liste officielle des membres : ${c.versionListe ? `chargée (mise à jour du ${dateFr(c.versionListe.slice(0, 10))})` : "non chargée"}. <button class="btn btn-sm btn-ghost" data-act="deverrouiller">${c.versionListe ? "Recharger" : "Saisir le code d'accès"}</button></p>
        <p class="aide">Contenu actuel : ${pluriel(D.membres.length, "membre")}, ${pluriel(D.evenements.length, "événement")}, ${pluriel(D.ressources.length, "ressource")}, ${pluriel(D.annonces.length, "annonce")}.</p>
        <p style="margin-top:1rem"><button class="btn btn-danger btn-sm" data-act="tout-effacer">Effacer toutes les données de cet appareil</button></p>
      </section>`;
  }
};

function ligneAnniv({ m, p }) {
  const fait = (D.voeux[isoJour(aujourdhui())] || []).includes(m.id) && p.dans === 0;
  const age = m.annee && Number(m.annee) > 1900 ? ` · ${p.date.getFullYear() - Number(m.annee)} ans` : "";
  return `<li class="ligne">
    <span class="date-bloc"><b>${p.date.getDate()}</b><small>${MOIS_COURT[p.date.getMonth()]}</small></span>
    <div class="ligne-corps"><p class="ligne-titre">${esc(nomComplet(m))}</p><p class="ligne-sous">${p.dans === 0 ? "<b>Aujourd'hui</b>" : dansTexte(p.dans)}${age}${fait ? ' · <span class="etiquette">vœux envoyés ✓</span>' : ""}</p></div>
    <span class="ligne-actions">
      ${m.telephone ? `<a class="btn btn-sm btn-wa" href="${lienWa(m.telephone, messageAnniv(m))}" target="_blank" rel="noopener" data-act="voeu" data-id="${m.id}">Vœux WhatsApp</a>` : ""}
      <button class="btn btn-sm btn-ghost" data-act="voir-voeu" data-id="${m.id}">Message</button>
    </span></li>`;
}

function ligneEvt(e, complet) {
  const d = parseISO(e.date);
  return `<li class="ligne">
    <span class="date-bloc"><b>${d.getDate()}</b><small>${MOIS_COURT[d.getMonth()]}</small></span>
    <div class="ligne-corps"><p class="ligne-titre">${esc(e.titre)}</p>
      <p class="ligne-sous">${[e.type && `<span class="etiquette rouge">${esc(e.type)}</span>`, e.heure && esc(e.heure + (e.fin ? " – " + e.fin : "")), e.lieu && esc(e.lieu)].filter(Boolean).join(" · ")}</p></div>
    <span class="ligne-actions">
      <a class="btn btn-sm btn-wa" href="${lienWaLibre(texteEvt(e))}" target="_blank" rel="noopener">WA</a>
      ${complet ? `<button class="btn btn-sm" data-act="edit-evt" data-id="${e.id}">Modifier</button>` : ""}
    </span></li>`;
}

const texteEvt = (e) => [`📅 ${e.titre}`, `🗓 ${dateFr(e.date)}${e.heure ? " à " + e.heure : ""}`, e.lieu && `📍 ${e.lieu}`, e.description, `— ${D.config.nom}`].filter(Boolean).join("\n");
const texteAnnonce = (a) => `📣 ${a.titre}\n\n${a.texte}\n\n— ${D.config.nom}`;
const texteRes = (r) => [`📚 ${r.titre}`, r.auteur && `Par ${r.auteur}`, r.description, r.lien, `— ${D.config.nom}`].filter(Boolean).join("\n");

function notifBandeau() {
  if (!("Notification" in window) || Notification.permission !== "default") return "";
  return `<section class="carte" style="margin-top:1rem"><h3>🔔 Être prévenu des anniversaires</h3><p>Activez les notifications pour recevoir un rappel des anniversaires et rendez-vous du jour à l'ouverture de l'application.</p><button class="btn btn-sm" data-act="notifs">Activer</button></section>`;
}

/* ---------- Formulaires (fenêtre) ---------- */
const SCHEMAS = {
  membre: {
    titre: (x) => (x ? "Modifier le membre" : "Nouveau membre"), coll: "membres",
    champs: [
      ["prenoms", "Prénoms", "text", { requis: true }], ["nom", "Nom", "text", { requis: true }],
      ["anniv", "Date d'anniversaire (jour et mois)", "anniv"], ["annee", "Année de naissance (facultatif)", "number"], ["lieuNaissance", "Lieu de naissance", "text"], ["sexe", "Sexe", "select", { options: ["Homme", "Femme"] }],
      ["telephone", "Téléphone / WhatsApp", "tel"], ["email", "E-mail", "email"],
      ["statut", "Statut", "select", { options: STATUTS }], ["fonction", "Fonction", "text"],
      ["implantation", "Implantation", "select", { options: IMPLANTATIONS }], ["pole", "Pôle", "select", { options: POLES }],
      ["matricule", "Matricule", "text"], ["adhesion", "Date d'adhésion", "date"],
      ["eglise", "Église d'origine", "text"], ["quartier", "Ville / quartier", "text"],
      ["notes", "Notes", "textarea", { large: true }], ["actif", "Membre actif", "case"]
    ]
  },
  evt: {
    titre: (x) => (x ? "Modifier l'événement" : "Nouvel événement"), coll: "evenements",
    champs: [
      ["titre", "Titre", "text", { requis: true, large: true }], ["date", "Date", "date", { requis: true }],
      ["type", "Type", "select", { options: TYPES_EVT }], ["heure", "Heure de début", "time"], ["fin", "Heure de fin", "time"],
      ["lieu", "Lieu", "text", { large: true }], ["description", "Description", "textarea", { large: true }]
    ]
  },
  res: {
    titre: (x) => (x ? "Modifier la ressource" : "Nouvelle ressource"), coll: "ressources",
    champs: [
      ["titre", "Titre", "text", { requis: true, large: true }], ["type", "Type", "select", { options: TYPES_RES, requis: true }],
      ["auteur", "Auteur / orateur", "text"], ["categorie", "Catégorie ou thème", "text"], ["date", "Date", "date"],
      ["lien", "Lien (Drive, YouTube, site…)", "url", { large: true }], ["description", "Description", "textarea", { large: true }]
    ]
  },
  ann: {
    titre: (x) => (x ? "Modifier l'annonce" : "Nouvelle annonce"), coll: "annonces",
    champs: [["titre", "Titre", "text", { requis: true, large: true }], ["date", "Date", "date"], ["texte", "Texte de l'annonce", "textarea", { requis: true, large: true }]]
  }
};

let fermerFenetre = null;
function champHtml([cle, lib, type, o = {}], v) {
  const id = "f-" + cle; const req = o.requis ? "required" : ""; const val = v ?? "";
  const cls = o.large || type === "textarea" ? ' class="large"' : "";
  if (type === "case") return `<div class="large"><label class="case"><input type="checkbox" name="${cle}" ${val !== false ? "checked" : ""}> ${lib}</label></div>`;
  if (type === "textarea") return `<div${cls}><label for="${id}">${lib}</label><textarea id="${id}" name="${cle}" ${req}>${esc(val)}</textarea></div>`;
  if (type === "select") {
    const opts = [...new Set([...(o.options || []), ...(val ? [val] : [])])];
    return `<div${cls}><label for="${id}">${lib}</label><select id="${id}" name="${cle}" ${req}><option value="">—</option>${opts.map((x) => `<option ${x === val ? "selected" : ""}>${esc(x)}</option>`).join("")}</select></div>`;
  }
  if (type === "anniv") {
    const [m, j] = val ? val.split("-") : ["", ""];
    return `<div${cls}><label for="${id}-j">${lib}</label><div style="display:flex;gap:.4rem">
      <select id="${id}-j" name="anniv_j" aria-label="Jour"><option value="">Jour</option>${Array.from({ length: 31 }, (_, i) => `<option ${Number(j) === i + 1 ? "selected" : ""}>${i + 1}</option>`).join("")}</select>
      <select name="anniv_m" aria-label="Mois"><option value="">Mois</option>${MOIS.map((n, i) => `<option value="${i + 1}" ${Number(m) === i + 1 ? "selected" : ""}>${n}</option>`).join("")}</select></div></div>`;
  }
  return `<div${cls}><label for="${id}">${lib}</label><input id="${id}" name="${cle}" type="${type}" value="${esc(val)}" ${req} ${type === "number" ? 'min="1900" max="2100"' : ""}></div>`;
}

function ouvrirForm(sorte, id) {
  const S = SCHEMAS[sorte]; const coll = D[S.coll];
  const x = id ? coll.find((e) => e.id === id) : null;
  const init = x || (sorte === "evt" || sorte === "ann" || sorte === "res" ? { date: isoJour(aujourdhui()) } : { actif: true, statut: "Membre" });
  $("#fenetre-titre").textContent = S.titre(x);
  $("#fenetre-corps").innerHTML = `<div class="champs">${S.champs.map((c) => champHtml(c, init[c[0]])).join("")}</div>`;
  $("#fenetre-ok").textContent = "Enregistrer";
  $("#fenetre-suppr").hidden = !x;
  fenetre((form) => {
    const fd = new FormData(form); const obj = x ? { ...x } : { id: uid(), cree: Date.now() };
    for (const [cle, , type] of S.champs) {
      if (type === "case") obj[cle] = form.elements[cle].checked;
      else if (type === "anniv") {
        const j = fd.get("anniv_j"), m = fd.get("anniv_m");
        obj.anniv = j && m ? `${pad(m)}-${pad(j)}` : "";
      } else obj[cle] = String(fd.get(cle) || "").trim();
    }
    if (sorte === "membre" && obj.anniv) {
      const [m, j] = obj.anniv.split("-").map(Number);
      if (j > new Date(2024, m, 0).getDate()) { toast(`Le ${j} ${MOIS[m - 1]} n'existe pas.`); return false; }
    }
    obj.modifie = Date.now();
    if (x) coll[coll.indexOf(x)] = obj; else coll.push(obj);
    sauver(); rendre(); toast("Enregistré."); return true;
  }, x ? () => {
    if (!confirm(`Supprimer définitivement « ${x.titre || nomComplet(x)} » ?`)) return false;
    D[S.coll] = coll.filter((e) => e !== x); sauver(); rendre(); toast("Supprimé."); return true;
  } : null);
}

function fenetre(onOk, onSuppr) {
  const dlg = $("#fenetre"), form = $("#fenetre-form");
  form.onsubmit = (ev) => { ev.preventDefault(); if (!form.reportValidity()) return; if (onOk(form) !== false) dlg.close(); };
  $("#fenetre-suppr").onclick = () => { if (onSuppr && onSuppr() !== false) dlg.close(); };
  $("#fenetre-annuler").onclick = () => dlg.close();
  dlg.showModal();
  const premier = form.querySelector("input:not([type=checkbox]), select, textarea"); if (premier) premier.focus();
}

function voirVoeu(id) {
  const m = D.membres.find((x) => x.id === id); if (!m) return;
  $("#fenetre-titre").textContent = `Vœux pour ${nomComplet(m)}`;
  $("#fenetre-corps").innerHTML = `<label for="voeu-txt">Message (modifiable)</label><textarea id="voeu-txt" style="min-height:9rem">${esc(messageAnniv(m))}</textarea>
    <p style="display:flex;gap:.5rem;flex-wrap:wrap;margin-top:.8rem">${m.telephone ? `<button type="button" class="btn btn-wa" id="voeu-wa">Envoyer sur WhatsApp</button>` : `<span class="aide">Pas de numéro enregistré pour ce membre.</span>`}
    <button type="button" class="btn btn-ghost" id="voeu-part">Partager / copier</button></p>`;
  $("#fenetre-suppr").hidden = true; $("#fenetre-ok").textContent = "Fermer";
  fenetre(() => true, null);
  const txt = () => $("#voeu-txt").value;
  const wa = $("#voeu-wa"); if (wa) wa.onclick = () => { marquerVoeu(id); window.open(lienWa(m.telephone, txt()), "_blank", "noopener"); };
  $("#voeu-part").onclick = () => { marquerVoeu(id); partager("Joyeux anniversaire", txt()); };
}
function marquerVoeu(id) {
  const k = isoJour(aujourdhui());
  // Ne garder que les 60 derniers jours de suivi
  Object.keys(D.voeux).sort().slice(0, -60).forEach((j) => delete D.voeux[j]);
  D.voeux[k] = [...new Set([...(D.voeux[k] || []), id])]; sauver();
}

/* ---------- Agenda (.ics) ---------- */
function icsEchap(s) { return String(s || "").replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n"); }
function icsPlie(l) { const out = []; while (l.length > 74) { out.push(l.slice(0, 74)); l = " " + l.slice(74); } out.push(l); return out.join("\r\n"); }
function ics(evts) {
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
  const lignes = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//SDE//SDE Gestion//FR", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "X-WR-CALNAME:" + icsEchap(D.config.nomCourt)];
  for (const e of evts) {
    lignes.push("BEGIN:VEVENT", "UID:" + e.uid, "DTSTAMP:" + stamp, ...e.lignes, "SUMMARY:" + icsEchap(e.titre));
    if (e.description) lignes.push("DESCRIPTION:" + icsEchap(e.description));
    if (e.lieu) lignes.push("LOCATION:" + icsEchap(e.lieu));
    lignes.push("BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:" + icsEchap(e.titre), "TRIGGER:" + e.alarme, "END:VALARM", "END:VEVENT");
  }
  lignes.push("END:VCALENDAR");
  return lignes.map(icsPlie).join("\r\n") + "\r\n";
}
function jourIcs(d) { return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`; }
function exporterIcsAnniv() {
  const evts = [];
  for (const m of D.membres.filter((x) => x.actif !== false && x.anniv)) {
    const p = prochaine(m.anniv); if (!p) continue;
    const fin = new Date(p.date); fin.setDate(fin.getDate() + 1);
    const feb29 = m.anniv === "02-29";
    evts.push({
      uid: `anniv-${m.id}@sde-gestion`, titre: `🎂 Anniversaire de ${nomComplet(m)}`,
      description: (m.telephone ? `Téléphone : ${m.telephone}\n` : "") + `Message suggéré :\n${messageAnniv(m)}`,
      lignes: [`DTSTART;VALUE=DATE:${jourIcs(p.date)}`, `DTEND;VALUE=DATE:${jourIcs(fin)}`, feb29 ? "RRULE:FREQ=YEARLY;BYMONTH=2;BYMONTHDAY=-1" : "RRULE:FREQ=YEARLY", "TRANSP:TRANSPARENT"],
      alarme: "PT8H"
    });
  }
  const f = fondationInfo();
  if (f) {
    const fin = new Date(f.p.date); fin.setDate(fin.getDate() + 1);
    evts.push({ uid: "fondation@sde-gestion", titre: `🔥 Anniversaire du mouvement ${D.config.nomCourt}`, description: `${fondTxt()}.\n${messageFondation()}`,
      lignes: [`DTSTART;VALUE=DATE:${jourIcs(f.p.date)}`, `DTEND;VALUE=DATE:${jourIcs(fin)}`, "RRULE:FREQ=YEARLY", "TRANSP:TRANSPARENT"], alarme: "-P6DT16H" });
    // Second rappel le jour même
    evts.push({ uid: "fondation-jour@sde-gestion", titre: `🔥 ${D.config.nomCourt} : ${f.annees} ans aujourd'hui`, description: messageFondation(),
      lignes: [`DTSTART;VALUE=DATE:${jourIcs(f.p.date)}`, `DTEND;VALUE=DATE:${jourIcs(fin)}`, "RRULE:FREQ=YEARLY", "TRANSP:TRANSPARENT"], alarme: "PT8H" });
  }
  if (!evts.length) { toast("Aucune date d'anniversaire à exporter."); return; }
  telecharger("SDE-anniversaires.ics", ics(evts), "text/calendar");
  toast("Fichier créé : ouvrez-le pour l'ajouter à votre agenda.");
}
function exporterIcsEvt() {
  const iso = isoJour(aujourdhui());
  const evts = D.evenements.filter((e) => e.date >= iso).map((e) => {
    const d = parseISO(e.date);
    let lignes;
    if (e.heure) {
      const [h, mi] = e.heure.split(":"); const deb = `${jourIcs(d)}T${h}${mi}00`;
      const [hf, mf] = (e.fin || "").split(":"); const fin = e.fin ? `${jourIcs(d)}T${hf}${mf}00` : `${jourIcs(d)}T${pad(Math.min(23, Number(h) + 2))}${mi}00`;
      lignes = [`DTSTART:${deb}`, `DTEND:${fin}`];
    } else { const f = new Date(d); f.setDate(f.getDate() + 1); lignes = [`DTSTART;VALUE=DATE:${jourIcs(d)}`, `DTEND;VALUE=DATE:${jourIcs(f)}`]; }
    return { uid: `evt-${e.id}@sde-gestion`, titre: e.titre, description: e.description, lieu: e.lieu, lignes, alarme: e.heure ? "-PT2H" : "-PT16H" };
  });
  if (!evts.length) { toast("Aucun événement à venir."); return; }
  telecharger("SDE-agenda.ics", ics(evts), "text/calendar");
  toast("Fichier créé : ouvrez-le pour l'ajouter à votre agenda.");
}

/* ---------- Import / export ---------- */
function exporter() {
  const d = { ...D, exporteLe: new Date().toISOString() };
  telecharger(`SDE-sauvegarde-${isoJour(new Date())}.json`, JSON.stringify(d, null, 2), "application/json");
  toast("Sauvegarde téléchargée.");
}
function csvCell(v) { let s = String(v ?? ""); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return /[";\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; }
function exporterCsv() {
  const cols = [["matricule", "Matricule"], ["nom", "Nom"], ["prenoms", "Prénoms"], ["anniv", "Anniversaire"], ["telephone", "Téléphone"], ["email", "E-mail"], ["statut", "Statut"], ["fonction", "Fonction"], ["implantation", "Implantation"], ["pole", "Pôle"], ["eglise", "Église"]];
  const lignes = [cols.map((c) => c[1]).join(";"), ...D.membres.filter((m) => m.actif !== false).map((m) => cols.map(([k]) => csvCell(k === "anniv" ? jourMois(m.anniv) : m[k])).join(";"))];
  telecharger(`SDE-membres-${isoJour(new Date())}.csv`, "\ufeff" + lignes.join("\r\n"), "text/csv");
}

function importer(texte) {
  let d;
  try { d = JSON.parse(texte); } catch (e) { toast("Ce fichier n'est pas une sauvegarde valide."); return; }
  if (d && d.application === "SDE Gestion") {
    if (!confirm(`Remplacer les données de cet appareil par la sauvegarde ?\n(${(d.membres || []).length} membres, ${(d.evenements || []).length} événements, ${(d.ressources || []).length} ressources)`)) return;
    const base = DEFAUT();
    D = { ...base, ...d, config: { ...base.config, ...(d.config || {}) } }; delete D.exporteLe;
    sauver(); rendre(); toast("Sauvegarde importée."); return;
  }
  if (d && d.docs && typeof d.docs === "object") return importerSdeDigital(d.docs);
  toast("Format de fichier non reconnu.");
}

/** Import de l'export de l'application « S.D.E. DIGITAL » : ajoute ce qui n'existe pas encore. */
function importerSdeDigital(docs) {
  const par = (col) => Object.entries(docs).filter(([k]) => k.split("/")[0] === col).map(([k, v]) => ({ _id: k.split("/").slice(1).join("/"), ...v }));
  const garn = Object.fromEntries(par("garnisons").map((g) => [g._id, g]));
  const implDe = (m) => {
    const g = garn[m.garnisonId]; const pays = (g && (g.pays || "")) || m.implantation || "";
    if (/ivoire/i.test(pays) || g && g.type === "Siège") return "Côte d'Ivoire (siège)";
    if (/unis|usa/i.test(pays)) return "USA";
    return IMPLANTATIONS.find((i) => i.toLowerCase() === pays.toLowerCase()) || pays;
  };
  const cles = new Set(D.membres.map((m) => m.matricule || nomComplet(m).toLowerCase()));
  let nm = 0, ne = 0, na = 0;
  for (const m of par("membres")) {
    const k = m.matricule || nomComplet(m).toLowerCase(); if (cles.has(k)) continue; cles.add(k);
    D.membres.push({
      id: uid(), cree: Date.now(), prenoms: m.prenoms || "", nom: m.nom || "", anniv: /^\d{2}-\d{2}$/.test(m.anniv || "") ? m.anniv : "",
      annee: m.annee ? String(m.annee) : "", telephone: m.telephone || "", email: m.email || "", statut: m.statut || "", fonction: m.fonction || "",
      implantation: implDe(m), pole: m.pole || "", matricule: m.matricule || "", adhesion: m.adhesion || "", eglise: m.eglise || "",
      quartier: m.quartier || "", lieuNaissance: m.lieuNaissance || "", notes: [m.notes, m.telephone2 && `Autre numéro : ${m.telephone2}`].filter(Boolean).join("\n"), actif: m.actif !== false
    }); nm++;
  }
  const evtCles = new Set(D.evenements.map((e) => e.titre + e.date));
  for (const e of par("evenements")) {
    if (!e.date || evtCles.has(e.titre + e.date)) continue; evtCles.add(e.titre + e.date);
    D.evenements.push({ id: uid(), cree: Date.now(), titre: e.titre || "Événement", date: e.date, heure: e.heure || "", fin: e.fin || "", lieu: e.lieu || "", type: e.type || "", description: e.description || "" }); ne++;
  }
  const annCles = new Set(D.annonces.map((a) => a.titre));
  for (const a of par("annonces")) {
    if (annCles.has(a.titre)) continue;
    D.annonces.push({ id: uid(), cree: Date.now(), titre: a.titre || "Annonce", texte: a.texte || "", date: a.creeLe ? isoJour(new Date(a.creeLe)) : isoJour(new Date()) }); na++;
  }
  const cfg = (par("config").find((c) => c._id === "general")) || {};
  if (cfg.nomOfficiel && D.config.nom === DEFAUT().config.nom) D.config.nom = cfg.nomOfficiel;
  sauver(); rendre();
  toast(`Import terminé : ${pluriel(nm, "membre ajouté", "membres ajoutés")}, ${pluriel(ne, "événement")}, ${pluriel(na, "annonce")}.`);
}

/* ---------- Notifications ---------- */
async function activerNotifs() {
  if (!("Notification" in window)) { toast("Ce navigateur ne gère pas les notifications. Utilisez plutôt l'export vers l'agenda."); return; }
  const r = await Notification.requestPermission();
  if (r === "granted") { D.config.notifDernier = ""; sauver(); verifierRappels(true); toast("Notifications activées."); }
  else toast("Notifications refusées. Utilisez l'export vers l'agenda.");
  rendre();
}
async function verifierRappels(force) {
  if (!("Notification" in window) || Notification.permission !== "granted") return;
  const k = isoJour(aujourdhui());
  if (!force && D.config.notifDernier === k) return;
  const msgs = [];
  const auj = anniversairesAVenir(0).map((x) => nomComplet(x.m));
  if (auj.length) msgs.push(`🎂 Anniversaire : ${auj.join(", ")}`);
  const f = fondationInfo();
  if (f && f.p.dans === 0) msgs.push(`🔥 Le mouvement fête ses ${f.annees} ans aujourd'hui !`);
  else if (f && f.p.dans <= 7) msgs.push(`🔥 Anniversaire du mouvement ${dansTexte(f.p.dans)} (${f.annees} ans)`);
  const evts = D.evenements.filter((e) => e.date === k).map((e) => e.titre + (e.heure ? ` à ${e.heure}` : ""));
  if (evts.length) msgs.push(`📅 Aujourd'hui : ${evts.join(", ")}`);
  if (!msgs.length) { if (force) msgs.push("Rien de prévu aujourd'hui. Vous serez prévenu des prochains anniversaires."); else return; }
  D.config.notifDernier = k; sauver();
  const opts = { body: msgs.join("\n"), icon: "icone-192.png", badge: "icone-192.png", tag: "sde-" + k };
  try {
    const reg = navigator.serviceWorker && await navigator.serviceWorker.getRegistration();
    if (reg) reg.showNotification(`${D.config.nomCourt} — rappels du jour`, opts); else new Notification(`${D.config.nomCourt} — rappels du jour`, opts);
  } catch (e) { /* notification non affichable */ }
}

/* ---------- Liste officielle des membres (chiffrée, code d'accès) ---------- */
const b64u8 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
async function dechiffrer(pack, code) {
  const enc = new TextEncoder();
  const base = await crypto.subtle.importKey("raw", enc.encode(code.trim().toUpperCase()), "PBKDF2", false, ["deriveKey"]);
  const cle = await crypto.subtle.deriveKey({ name: "PBKDF2", salt: b64u8(pack.sel), iterations: pack.iter, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
  const clair = await crypto.subtle.decrypt({ name: "AES-GCM", iv: b64u8(pack.iv) }, cle, b64u8(pack.donnees));
  return JSON.parse(new TextDecoder().decode(clair));
}
async function lirePack() {
  try { const r = await fetch("membres.enc.json", { cache: "no-cache" }); if (!r.ok) return null; return await r.json(); }
  catch (e) { return null; }
}
/** Ajoute les nouveaux membres officiels et met à jour ceux qui n'ont pas été modifiés sur cet appareil. */
function fusionnerOfficiels(liste) {
  let ajout = 0, maj = 0;
  const parId = new Map(D.membres.map((m) => [m.id, m]));
  const matricules = new Set(D.membres.filter((m) => !m.officiel && m.matricule).map((m) => m.matricule));
  for (const o of liste) {
    const loc = parId.get(o.id);
    if (loc) {
      if (!loc.modifie || loc.modifie <= (loc.recu || 0)) { Object.assign(loc, o, { recu: Date.now() }); delete loc.modifie; maj++; }
    } else if (!o.matricule || !matricules.has(o.matricule)) { D.membres.push({ ...o, recu: Date.now() }); ajout++; }
  }
  // Membres officiels retirés du registre : archivés (jamais supprimés), sauf s'ils ont été modifiés sur cet appareil.
  const ids = new Set(liste.map((o) => o.id));
  let archives = 0;
  for (const m of D.membres) {
    if (m.officiel && !ids.has(m.id) && m.actif !== false && (!m.modifie || m.modifie <= (m.recu || 0))) { m.actif = false; archives++; }
  }
  return { ajout, maj, archives };
}
async function chargerListeOfficielle(forcer) {
  const pack = await lirePack();
  if (!pack) { if (forcer) toast("Liste officielle introuvable : une connexion Internet est nécessaire."); return; }
  if (!forcer && pack.version === D.config.versionListe) return;
  if (D.config.codeListe) {
    try { return appliquerListe(await dechiffrer(pack, D.config.codeListe), pack); }
    catch (e) { D.config.codeListe = ""; sauver(); }
  }
  if (!forcer && D.config.listeIgnoree) return;
  demanderCode(pack);
}
function appliquerListe(charge, pack) {
  const r = fusionnerOfficiels(charge.membres || []);
  D.config.versionListe = pack.version; D.config.listeIgnoree = false; sauver(); rendre();
  toast(`Liste des membres chargée : ${pluriel(r.ajout, "membre ajouté", "membres ajoutés")}${r.maj ? `, ${r.maj} à jour` : ""}${r.archives ? `, ${r.archives} archivé${r.archives > 1 ? "s" : ""}` : ""}.`);
}
function demanderCode(pack) {
  const dlg = $("#fenetre"), form = $("#fenetre-form");
  if (dlg.open) return;
  $("#fenetre-titre").textContent = "Liste des membres";
  $("#fenetre-corps").innerHTML = `<p>La liste officielle des membres du ${esc(D.config.nomCourt)} est protégée. Saisissez le <b>code d'accès</b> transmis par la direction du mouvement.</p>
    <label for="code-acces">Code d'accès</label><input id="code-acces" type="password" autocomplete="off" autocapitalize="characters" required>
    <p class="aide" id="code-err" role="alert"></p>`;
  $("#fenetre-suppr").hidden = true; $("#fenetre-ok").textContent = "Déverrouiller"; $("#fenetre-annuler").textContent = "Plus tard";
  form.onsubmit = async (ev) => {
    ev.preventDefault();
    const code = $("#code-acces").value; $("#code-err").textContent = "Vérification…";
    try { const charge = await dechiffrer(pack, code); D.config.codeListe = code.trim(); dlg.close(); appliquerListe(charge, pack); }
    catch (e) { $("#code-err").textContent = "Code incorrect. Vérifiez auprès de la direction du mouvement."; }
  };
  $("#fenetre-annuler").onclick = () => { D.config.listeIgnoree = true; sauver(); dlg.close(); };
  dlg.addEventListener("close", () => { $("#fenetre-annuler").textContent = "Annuler"; }, { once: true });
  dlg.showModal(); $("#code-acces").focus();
}

/* ---------- Événements de l'interface ---------- */
document.addEventListener("click", (ev) => {
  const onglet = ev.target.closest(".onglets button"); if (onglet) return aller(onglet.dataset.vue);
  const el = ev.target.closest("[data-act]"); if (!el) return;
  const id = el.dataset.id;
  const actions = {
    aller: () => aller(el.dataset.v),
    "ajout-membre": () => ouvrirForm("membre"), "edit-membre": () => ouvrirForm("membre", id),
    "ajout-evt": () => ouvrirForm("evt"), "edit-evt": () => ouvrirForm("evt", id),
    "ajout-res": () => ouvrirForm("res"), "edit-res": () => ouvrirForm("res", id),
    "ajout-ann": () => ouvrirForm("ann"), "edit-ann": () => ouvrirForm("ann", id),
    voeu: () => { marquerVoeu(id); setTimeout(rendre, 300); },
    "voir-voeu": () => voirVoeu(id),
    "partager-fondation": () => partager("Anniversaire du mouvement", messageFondation()),
    "partager-res": () => { const r = D.ressources.find((x) => x.id === id); if (r) partager(r.titre, texteRes(r)); },
    "wa-res": () => { const r = D.ressources.find((x) => x.id === id); if (r) window.open(lienWaLibre(texteRes(r)), "_blank", "noopener"); },
    "partager-ann": () => { const a = D.annonces.find((x) => x.id === id); if (a) partager(a.titre, texteAnnonce(a)); },
    "voir-passes": () => { filtres.agenda.passes = true; rendre(); },
    "export-ics-anniv": exporterIcsAnniv, "export-ics-evt": exporterIcsEvt, "export-csv": exporterCsv,
    exporter, importer: () => $("#fichier-import").click(), notifs: activerNotifs, deverrouiller: () => chargerListeOfficielle(true),
    "tout-effacer": () => {
      if (!confirm("Effacer toutes les données de cet appareil ? Faites d'abord une sauvegarde.")) return;
      if (prompt('Tapez EFFACER pour confirmer') !== "EFFACER") return;
      D = DEFAUT(); sauver(); rendre(); toast("Données effacées.");
    }
  };
  if (actions[el.dataset.act]) { if (el.tagName === "BUTTON") ev.preventDefault(); actions[el.dataset.act](); }
});

document.addEventListener("input", (ev) => {
  const t = ev.target;
  const maj = (obj, k, v) => { obj[k] = v; const pos = t.selectionStart; rendre(); const n = document.getElementById(t.id); if (n) { n.focus(); if (pos != null && n.setSelectionRange) n.setSelectionRange(pos, pos); } };
  if (t.id === "f-q") maj(filtres.membres, "q", t.value);
  if (t.id === "r-q") maj(filtres.ressources, "q", t.value);
});
document.addEventListener("change", (ev) => {
  const t = ev.target;
  if (t.id === "f-statut") { filtres.membres.statut = t.value; rendre(); }
  if (t.id === "f-impl") { filtres.membres.implantation = t.value; rendre(); }
  if (t.id === "f-archives") { filtres.membres.archives = t.checked; rendre(); }
  if (t.id === "r-type") { filtres.ressources.type = t.value; rendre(); }
  if (t.id === "fichier-import" && t.files[0]) { const r = new FileReader(); r.onload = () => importer(r.result); r.readAsText(t.files[0]); t.value = ""; }
});
document.addEventListener("submit", (ev) => {
  if (ev.target.id !== "form-config") return;
  ev.preventDefault();
  const fd = new FormData(ev.target);
  for (const [k, v] of fd.entries()) D.config[k] = k === "rappelJours" ? Number(v) : String(v).trim();
  D.config.indicatif = (D.config.indicatif || "").replace(/\D/g, "");
  sauver(); rendre(); toast("Réglages enregistrés.");
});

/* ---------- Installation (PWA) ---------- */
let invite = null;
window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); invite = e; $("#btn-installer").hidden = false; });
$("#btn-installer").addEventListener("click", async () => { if (!invite) return; invite.prompt(); await invite.userChoice; invite = null; $("#btn-installer").hidden = true; });
if ("serviceWorker" in navigator && location.protocol !== "file:") navigator.serviceWorker.register("sw.js").catch(() => {});

window.addEventListener("hashchange", () => { const v = location.hash.slice(1); if (VUES[v] && v !== vue) aller(v); });
window.addEventListener("storage", (e) => { if (e.key === CLE) { D = charger(); rendre(); } });
document.addEventListener("visibilitychange", () => { if (!document.hidden) { rendre(); verifierRappels(); } });

const depart = location.hash.slice(1);
aller(VUES[depart] ? depart : "accueil");
verifierRappels();
chargerListeOfficielle();
