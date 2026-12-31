"""Tests UI hors production. Python + Playwright, Chromium disponible sur l'appareil.
Exécution : python tests/audit_ui.py [--baseline] ; aucun accès à Supabase réel."""
import contextlib, http.server, pathlib, threading, sys, os
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[1]
BASELINE = "--baseline" in sys.argv
CAPTURES = ROOT / "captures-recette"
CAPTURES.mkdir(exist_ok=True)
mock = r"""
let user = {id:'test-local'}, profile = {id:'test-local',nom:'Admin Démo',email:'demo@example.invalid',role:new URLSearchParams(location.search).has('membre')?'membre':new URLSearchParams(location.search).has('tresorier')?'tresorier':new URLSearchParams(location.search).has('attente')?'attente':new URLSearchParams(location.search).has('aspirant')?'aspirant':'admin',membre_id:'m1',email_verifie:true};
let data={membres:[{id:'m1',nom:'DEMO',prenoms:'Camille',matricule:'SDE-TEST-01',statut:'Membre',date_validation_recrue:'2027-01-01',anniv:'02-29',annee:2000,lieu_naissance:'Abidjan',actif:true,implantation:'Côte d’Ivoire',fonction:'Responsable de démonstration'},{id:'m2',nom:'EXEMPLE',prenoms:'Alex',matricule:'SDE-TEST-02',statut:'Aspirant·e',anniv:'12-15',actif:true}],profils:[profile],reglages:[{cle:"finances",valeur:{cotisationMensuelle:1000}}],operations:[{id:"o1",membre_id:"m1",sens:"entree",categorie:"Cotisation",montant:500,date:new Date().toISOString().slice(0,10),mois:"2027-01",libelle:"Cotisation démo"},{id:"o2",membre_id:"m2",sens:"entree",categorie:"Cotisation",montant:1000,date:new Date().toISOString().slice(0,10),mois:"2027-01",libelle:"Autre contribution"}]};

window.mockCalls=[]; data.ressources=[];
data.operations.push({id:'eur', sens:'entree', categorie:'Don', montant:25, devise:'EUR', date:new Date().toISOString().slice(0,10)});
data.programmes=[{id:'p1',nom:'Aleph 12'}];
data.inscriptions=[{programme_id:'p1',membre_id:'m1',progression:25,statut:'Inscrit'}];
const datePlus = days => new Date(Date.now() + days*86400000).toISOString().slice(0,10);
data.evenements=[
  {id:'e1',programme_id:'p1',titre:'Séance à venir',date:datePlus(2),type:'Réunion'},
  {id:'e2',programme_id:'p1',titre:'Séance passée',date:datePlus(-2),type:'Réunion'}
];
data.presences=[{evenement_id:'e2',membre_id:'m1'}];
data.profils.push({id:'demande',nom:'Demandeur',email:'alex@example.invalid',role:'attente',membre_id:null,email_verifie:false,cree:'2026-12-01'});
data.membres[1].email='alex@example.invalid'; data.membres[1].telephone='+2250100000000';
data.bilans_personnels=[{compte:'test-local',semaine:'2026-12-07',spirituel:3,mental:4},{compte:'test-local',semaine:'2026-12-14',spirituel:4,mental:2,academique:5}];
data.objectifs_personnels=[{id:'ob1',titre:'Lire la Bible',domaine:'spirituel',cible:3,fait:1,unite:'chapitres',echeance:datePlus(3),termine_le:null,cree:'2026-12-01'},{id:'ob2',titre:'Finir mon mémoire',domaine:'academique',cible:1,fait:1,termine_le:'2026-12-20',cree:'2026-12-02'}];
data.carnet_personnel=[{id:'n1',type:'Prière',titre:'Ma famille',texte:'Protection et paix',reference:'Psaume 91',jour:'2026-12-20',epingle:false,exaucee_le:null,cree:'2026-12-20'},{id:'n2',type:'Note',titre:null,texte:'<b>Souffle</b> des quatre vents',jour:'2026-12-22',epingle:true,cree:'2026-12-22'}];
const PRIVEES=['objectifs_personnels','carnet_personnel'];
const empty=()=>({data:[],error:null}); const query=(table)=>{let filter=null, change=null, mode=null; const q={
 select(){return q},order(){return q},eq(k,v){filter=[k,v];return q},
 upsert(obj){change=obj;data[table]=(data[table]||[]).filter(x=>x.semaine!==obj.semaine).concat(obj);window.mockCalls.push({action:'upsert',table,change:obj});return Promise.resolve({data:obj,error:null})},
 delete(){mode='delete';return q},
 insert(obj){change=obj;mode='insert';if(table==='parcours_jours'){(data[table]||=[]).push({...obj,compte:user.id});window.mockCalls.push({action:mode,table,change:obj});}return q},
 update(obj){change=obj;mode='update';return q},
 maybeSingle(){return Promise.resolve({data:table==='push_abonnements'?(data[table]||[])[0]||null:profile,error:null})},
 single(){if(window.echecRessource && table==='ressources')return Promise.resolve({data:null,error:{message:'Échec simulé'}});let row;if(mode==='insert'){row={id:'r'+(data[table].length+1),...change};data[table].push(row);}else if(mode==='update'){row=table==='profils'?profile:data[table].find(x=>x.id===filter[1]);Object.assign(row,change);} window.mockCalls.push({action:mode,table,change}); return Promise.resolve({data:row,error:null})},
 then(ok){if(mode&&PRIVEES.includes(table)){window.mockCalls.push({action:mode,table,change,id:filter?.[1]});if(window.tableEnPanne===table)return Promise.resolve({data:null,error:{message:'erreur serveur'}}).then(ok);if(mode==='insert')data[table].push({id:'x'+data[table].length,compte:user.id,cree:new Date().toISOString(),epingle:false,...change});if(mode==='update')Object.assign(data[table].find(x=>x.id===filter[1]),change);if(mode==='delete')data[table]=data[table].filter(x=>x.id!==filter[1]);return Promise.resolve({data:null,error:null}).then(ok);}if(mode==='delete'&&table==='parcours_jours')data[table].length=0;if(window.tableEnPanne===table)return Promise.resolve({data:null,error:{message:'erreur serveur'}}).then(ok);return Promise.resolve({data:(data[table]||[]).map(x=>PRIVEES.includes(table)?{...x}:x),error:null}).then(ok)}};return q};
const storage=(bucket)=>({createSignedUrls:async()=>empty(),upload:async(path,file,opts)=>{window.mockCalls.push({action:"upload",bucket,path,mime:opts.contentType,size:file.size});return {data:{path},error:null}},createSignedUrl:async(path,seconds,opts)=>({data:{signedUrl:location.origin+"/logo-sde.png?fake="+encodeURIComponent(path)},error:null}),remove:async(paths)=>{window.mockCalls.push({action:"remove",bucket,paths});return {data:[],error:null}}});
window.supabase={createClient:()=>({from:query,rpc:async(name,args)=>{
  window.mockCalls.push({action:'rpc',name,args});
  if(name==='mes_droits'){const chef=profile.role==='admin'&&!location.search.includes('simple');return {data:{finances:chef||profile.role==='tresorier',super_admin:chef},error:null};}
  if(name==='compte_presences') return {data:[{evenement_id:'e2',n:1}],error:null};
  if(name==='lire_journal_operations') return {data:[{id:1,action:'UPDATE',auteur_nom:'Leader Démo',fait_le:'2026-12-01T10:00:00Z',avant:data.operations[0],apres:{...data.operations[0],montant:900}}],error:null};
  if(name==='lire_repertoire_sde') return {data:data.membres.map(m=>m.id===profile.membre_id?m:{id:m.id,nom:m.nom,prenoms:m.prenoms,anniv:m.anniv,actif:m.actif}),error:null};
  if(name==='lire_prieres_sde') return empty();
  if(name==='modifier_ma_fiche'){Object.assign(data.membres[0],args.p);return empty();}
  if(name==='push_abonner'){data.push_abonnements=[{endpoint:args.p_endpoint,matin:args.p_matin,rencontres:args.p_rencontres}];}
  return empty();
},functions:{invoke:async(nom,o)=>{window.mockCalls.push({action:'fonction',nom,body:o.body});return {data:o.body.action==='cle'?{cle:'BA'}:{total:1,ok:1},error:null}}},storage:{from:storage},auth:{onAuthStateChange(fn){setTimeout(()=>fn('INITIAL_SESSION',location.search.includes('connecte')?{user}:null),0)},getSession:async()=>({data:{session:{user}}})}})};
"""
MOCK_ALPHA = r"""
data.programmes=[{id:'p1',nom:'Alpha 12',debut:'2027-01-04',fin:'2027-01-15',actif:true}];
data.evenements=[['a','ALPHA 12 · Matinale','2027-01-06','04:30:00','05:30:00'],['b','ALPHA 12 · Soirée','2027-01-06','20:00:00','21:30:00'],['c','ALPHA 12 · Matinale','2027-01-07','04:30:00','05:30:00']].map(([id,titre,date,heure,fin])=>({id,titre,date,heure,fin,programme_id:'p1',type:'Prière et intercession',lieu:'https://meet.google.com/abc-defg-hij'}));
"""

class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self,*a,**kw): super().__init__(*a,directory=str(ROOT),**kw)
    def log_message(self,*a): pass
with contextlib.ExitStack() as stack:
    server=http.server.ThreadingHTTPServer(("127.0.0.1",0),Handler); stack.callback(server.server_close)
    threading.Thread(target=server.serve_forever,daemon=True).start(); stack.callback(server.shutdown)
    base=f"http://127.0.0.1:{server.server_port}/"
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=os.environ.get("SDE_CHROMIUM") or None,headless=True,args=["--no-sandbox"])
        checks=[]
        def new_page(width,height=830):
            ctx=browser.new_context(viewport={"width":width,"height":height},service_workers="block")
            page=ctx.new_page()
            page.route("**/*", lambda route: route.fulfill(status=200,content_type="text/javascript",body=mock) if route.request.url.endswith("/lib/supabase.js") else route.continue_() if route.request.url.startswith(base) else route.abort())
            return ctx,page
        def check(name,success,detail=""):
            checks.append((name,bool(success))); print(("PASS " if success else f"FAIL {detail} ")+name)
        html = (ROOT / "index.html").read_text(encoding="utf-8")
        worker = (ROOT / "sw.js").read_text(encoding="utf-8")
        for asset in ["styles.css?v=16.1", "app.js?v=16.1"]:
            check(f"Ressource versionnée et précachée {asset}", asset in html and asset in worker)
        for w in [320,390,768,1440]:
            ctx,page=new_page(w)
            page.goto(base); page.get_by_role("heading",name="Entrez, Soldat").wait_for()
            page.screenshot(path=str(CAPTURES / f"connexion-{w}.png"))
            check(f"Connexion sans débordement {w}",page.evaluate("document.documentElement.scrollWidth===innerWidth"))
            check(f"Mot de passe affichable {w}",page.get_by_role("button",name="Afficher le mot de passe").count()==1)
            if not BASELINE:
                page.locator("#a-mdp").fill("exemple")
                page.get_by_role("button",name="Afficher le mot de passe").click()
                check(f"Bascule mot de passe {w}",page.locator("#a-mdp").get_attribute("type")=="text")
                page.get_by_role("button",name="Masquer le mot de passe").click()
                check(f"Mot de passe remasqué {w}",page.locator("#a-mdp").get_attribute("type")=="password")
            page.goto(base+"?connecte#accueil")
            page.get_by_text("membres actifs",exact=True).wait_for()
            page.screenshot(path=str(CAPTURES / f"accueil-{w}.png"),full_page=True)
            if not BASELINE:
                check(f"Accueil : salutation et prochain rendez-vous {w}",page.get_by_role("heading",name="Bonjour Admin",level=1).count()==1 and "Séance à venir" in page.locator(".heros").inner_text())
                check(f"Accueil : prénom du compte, sans nom de famille {w}",page.evaluate("()=>{const m={prenoms:'Romaric Octave',nom:'GLAZAÏ'};return [prenomUsuel(\"Jérémy L'élu\",m),prenomUsuel('GLAZAI Amy',m),prenomUsuel('GLAZAÏ',m),prenomUsuel('',null),prenomUsuel('a@b.ci',m)].join('|')}")=="Jérémy|Amy|Romaric||Romaric")
                check(f"Accueil : zones tactiles d'au moins 44 px {w}",page.evaluate("[...document.querySelectorAll('.accueil button,.accueil a')].every(e=>e.getBoundingClientRect().height>=43.5)"))
                page.get_by_role("button",name="Compléter 1 fiche").click()
                check(f"Accueil : les fiches à compléter ouvrent la liste filtrée {w}",page.locator("#f-completude").input_value()=="incomplete")
                page.evaluate("filtres.membres.completude='';filtres.membres.ouvert=false;aller('accueil')")
            for section in ["accueil","espace","membres","anniversaires","agenda","prieres","finances","bibliotheque","programmes","annonces","organisation","carte","reglages"]:
                if BASELINE: page.evaluate("(v)=>location.hash=v",section)
                elif w < 900:
                    if section in ["accueil","membres","agenda","finances"]: page.locator(f'#barre-bas button[data-vue="{section}"]').click()
                    else:
                        page.locator("#btn-plus").click()
                        page.locator(f'#panneau-plus button[data-vue="{section}"]').click()
                        check(f"Panneau Plus refermé après {section} {w}",page.evaluate("!document.querySelector('#panneau-plus').open"))
                else: page.locator(f'#onglets button[data-vue="{section}"]').click()
                if not BASELINE: check(f"Rubrique {section} marquée active {w}",page.evaluate("(v)=>location.hash==='#'+v && !!document.querySelector(`[data-vue='${v}'][aria-current='page']`)",section))
                page.wait_for_timeout(120)
                check(f"Rubrique {section} sans débordement {w}",page.evaluate("document.documentElement.scrollWidth===innerWidth"))
            if not BASELINE:
                page.evaluate("location.hash='finances'")
                page.locator("#fin-mois").fill("2026-12")
                check(f"Décembre 2026 : aucune échéance {w}",page.get_by_text("0 sur 0 membres exigibles",exact=False).count()==1)
                page.locator("#fin-mois").fill("2027-01")
                page.get_by_role("button",name="Cotisations",exact=True).click(); page.get_by_text("Partiel : 500 FCFA",exact=True).wait_for()
                check(f"Cotisation partielle non à jour {w}",page.get_by_text("0 sur 1 membres exigibles à jour",exact=False).count()==1)
            page.evaluate("location.hash='membres'");page.locator("#f-q").wait_for()
            check(f"accès fiche au clavier {w}",page.get_by_role("button",name="Voir la fiche de Camille DEMO").count()==1)
            if not BASELINE:
                page.get_by_role("button",name="Voir la fiche de Camille DEMO").focus()
                page.keyboard.press("Enter")
                page.get_by_role("dialog",name="Camille DEMO").wait_for()
                page.get_by_role("button",name="Fermer",exact=True).click()
                check(f"Membres : filtres repliés, premier nom visible {w}",page.locator("#f-corps").is_hidden() and page.locator(".nom-fiche").first.bounding_box()["y"]<(500 if w<350 else 420 if w<400 else 360))
                page.locator("#f-filtres").click()
                page.locator("#f-completude").select_option("incomplete")
                check(f"Membres : compteur de filtres et focus gardé {w}",page.locator("#f-filtres .compteur").inner_text().startswith("1") and page.evaluate("document.activeElement.id")=="f-completude")
                page.screenshot(path=str(CAPTURES / f"membres-{w}.png"),full_page=True)
                check(f"Filtre fiches incomplètes {w}",page.locator("#contenu").get_by_role("button",name="Voir la fiche de Alex EXEMPLE",exact=True).count()==1 and page.locator("#contenu").get_by_role("button",name="Voir la fiche de Camille DEMO",exact=True).count()==0)
                page.locator(".tete-page .menu-actions summary").click()
                check(f"Menu Exporter entièrement à l'écran {w}",page.evaluate("()=>{const r=document.querySelector('.menu-liste').getBoundingClientRect();return r.left>=0&&r.right<=innerWidth}"))
                with page.expect_download() as d: page.get_by_role("button",name="Exporter la sélection").click()
                txt=pathlib.Path(d.value.path()).read_text(encoding="utf-8-sig")
                check(f"Export sélection {w}","EXEMPLE" in txt and "DEMO" not in txt and "Lieu de naissance" in txt)
            page.evaluate("location.hash='carte'"); page.locator("#canvas-carte").wait_for()
            if not BASELINE:page.wait_for_function("document.querySelector('#canvas-carte').dataset.ready==='true'")
            page.screenshot(path=str(CAPTURES / f"carte-{w}.png"),full_page=True)
            check(f"Carte numérique effectivement dessinée {w}",page.locator("#canvas-carte").evaluate("c=>c.getContext('2d').getImageData(50,50,1,1).data[3]>0"))
            ctx.close()
        if not BASELINE:
            ctx,page=new_page(390)
            page.goto(base+"installer.html")
            telechargement=page.get_by_role("link",name="Télécharger l’APK Android")
            check("Lien direct APK Android",telechargement.get_attribute("href")=="android/SDE-Gestion-v1.0.0.apk")
            with page.expect_download() as apk:
                telechargement.click()
            check("Octets de l’APK téléchargés",pathlib.Path(apk.value.path()).read_bytes()==(ROOT/"android/SDE-Gestion-v1.0.0.apk").read_bytes())
            ctx.close()
            ctx,page=new_page(390); page.goto(base+"?connecte&tresorier#accueil")
            page.locator('#barre-bas button[data-vue="finances"]').click()
            check("Soldes séparés par devise",page.get_by_role("heading",name="Bilan EUR").count()==1 and page.get_by_role("heading",name="Bilan FCFA").count()==1)
            page.get_by_role("button",name="Cotisations",exact=True).click(); page.get_by_role("button",name="Historique",exact=True).first.click()
            check("Historique individuel des cotisations",page.get_by_role("dialog",name="Historique des cotisations").count()==1)
            page.get_by_role("button",name="Fermer",exact=True).click()
            page.locator(".tete-page .menu-actions summary").click()
            with page.expect_download() as csv:
                page.get_by_role("button",name="Exporter "+str(__import__("datetime").date.today().year)+" (CSV)").click()
            lignes=pathlib.Path(csv.value.path()).read_text(encoding="utf-8-sig")
            check("CSV financier avec devises ISO",";Devise;" in lignes and ";EUR;" in lignes and ";XOF;" in lignes)
            ctx.close()
            ctx,page=new_page(390); page.goto(base+"?connecte&membre#finances")
            page.get_by_role("heading",name="Mon espace",exact=True).wait_for()
            check("Finances fermées au membre, renvoi vers son espace",page.evaluate("location.hash==='#espace'") and page.locator('[data-vue="finances"]').count()==0)
            check("Contribution du membre visible",page.locator("#contenu").get_by_text("500 FCFA").count()>=1)
            check("Cinq courbes et un anneau",page.locator(".graph.mini").count()==5 and page.locator(".anneau").count()==1)
            check("Alerte d'écoute si le mental est bas",page.locator("#esp-bilan").get_by_text("Vous n'êtes pas seul",exact=False).count()==1 and page.locator("#esp-apercu").get_by_text("Vous n'êtes pas seul",exact=False).count()==1)
            page.locator("#esp-contributions .g-mark").first.focus()
            check("Valeur lisible au clavier",page.get_by_text("Janvier :",exact=False).count()==1)
            check("Contributions ouvertes en premier, bilan masqué",page.locator("#esp-contributions").is_visible() and page.locator("#esp-bilan").is_hidden())
            page.get_by_role("button",name="Bilan",exact=True).click()
            page.get_by_role("button",name="Physique",exact=True).click()
            page.locator('input[name="physique"][value="4"]').check(force=True)
            page.evaluate("synchroniser(true)"); page.wait_for_timeout(200)
            check("Bilan non effacé par l'actualisation",page.locator('input[name="physique"][value="4"]').is_checked())
            page.screenshot(path=str(CAPTURES/"espace-390.png"),full_page=True)
            page.get_by_role("button",name="Enregistrer mon bilan").click()
            page.get_by_text("Bilan enregistré.",exact=True).wait_for()
            check("Bilan envoyé pour son auteur",page.evaluate("window.mockCalls.some(x=>x.table==='bilans_personnels'&&x.change.compte==='test-local'&&x.change.physique===4)"))
            page.evaluate("location.hash='agenda'"); page.get_by_role("heading",name="Agenda et présences").wait_for()
            check("Aucune liste d'absents pour un membre",page.get_by_text("À recontacter").count()==0)
            page.evaluate("ficheMembre('m2')")
            check("Assiduité d'autrui masquée",page.get_by_text("Assiduité").count()==0)
            page.get_by_role("button",name="Fermer",exact=True).click()
            check("Contribution personnelle limitée au membre connecté",page.get_by_text("Autre contribution",exact=False).count()==0)
            check("Données métier exclues du stockage local",page.evaluate("!Object.keys(localStorage).some(k=>/^sde-(cache|profil)-/.test(k))"))
            page.evaluate("location.hash='programmes'")
            page.get_by_role("heading",name="ALPHA 12").wait_for()
            # L'image est lazy-loaded ; attendre son décodage réel avant l'assertion.
            page.locator(".alpha12-programme-logo").scroll_into_view_if_needed()
            page.wait_for_function("() => { const img=document.querySelector('.alpha12-programme-logo'); return img && img.complete && img.naturalWidth > 0; }", timeout=10000)
            check("Logo officiel ALPHA 12 visible et chargé",page.locator(".alpha12-programme-logo").is_visible() and page.locator(".alpha12-programme-logo").evaluate("(img)=>img.complete && img.naturalWidth > 0"))
            check("Séances et présence personnelles",page.get_by_text("Séance à venir",exact=True).count()==1 and page.get_by_text("Vos présences : 1 / 1 séances pointées.",exact=True).count()==1)
            page.evaluate("location.hash='bibliotheque'")
            page.get_by_role("heading",name="Bibliothèque").wait_for()
            check("Membre normal ne peut pas publier un fichier",page.get_by_role("button",name="+ Nouvelle ressource",exact=True).count()==0)
            page.evaluate("location.hash='reglages'")
            page.locator("#photo-profil").wait_for()
            page.locator("#photo-profil").set_input_files(str(ROOT/"logo-sde.png"))
            check("Aperçu de la photo locale",page.get_by_role("img",name="Aperçu de la photo choisie").is_visible())
            page.get_by_role("button",name="Enregistrer ma photo").click()
            page.locator(".mon-profil-photo > img.avatar-profil").wait_for()
            check("Membre change sa propre photo",page.evaluate("window.mockCalls.some(x=>x.action==='upload' && x.bucket==='avatars-profil' && x.path.startsWith('test-local/')) && window.mockCalls.some(x=>x.table==='profils' && x.change.photo_profil.startsWith('test-local/'))"))
            page.screenshot(path=str(CAPTURES/"profil-390.png"),full_page=True)
            ctx.close()
            ctx,page=new_page(390);page.goto(base+"?connecte#bibliotheque")
            page.get_by_role("button",name="+ Nouvelle ressource",exact=True).wait_for()
            for i,(ext,mime,expected) in enumerate([("mp3","audio/mpeg","Audio"),("mp4","video/mp4","Vidéo"),("pdf","application/pdf","Livre"),("epub","application/epub+zip","Livre")]):
                page.get_by_role("button",name="+ Nouvelle ressource",exact=True).click()
                page.locator("#x-titre").fill("Démo "+ext)
                page.locator("#res-fichier").set_input_files({"name":"demo."+ext,"mimeType":mime,"buffer":b"demo"})
                check("Type automatique "+ext,page.locator("#x-type").input_value()==expected)
                page.get_by_role("button",name="Enregistrer",exact=True).click()
                page.get_by_text("Démo "+ext,exact=True).wait_for()
                check("Fichier local "+ext,page.evaluate("(m)=>window.mockCalls.some(x=>x.action==='upload' && x.bucket==='bibliotheque' && x.mime===m)",mime))
            page.get_by_role("button",name="+ Nouvelle ressource",exact=True).click()
            page.locator("#x-titre").fill("Enregistrement interrompu")
            page.locator("#res-fichier").set_input_files({"name":"test.mp3","mimeType":"audio/mpeg","buffer":b"demo"})
            page.evaluate("window.echecRessource=true")
            page.get_by_role("button",name="Enregistrer",exact=True).click()
            page.get_by_text("Enregistrement à confirmer.",exact=False).wait_for()
            check("Nettoyage du fichier après échec de la fiche",page.evaluate("window.mockCalls.some(x=>x.action==='remove' && x.bucket==='bibliotheque')"))
            page.get_by_role("button",name="Annuler",exact=True).click()
            page.screenshot(path=str(CAPTURES/"bibliotheque-390.png"),full_page=True)
            page.get_by_role("button",name="Lire / télécharger",exact=True).first.click()
            page.get_by_role("link",name="Télécharger le fichier",exact=True).wait_for()
            check("Lecture privée et téléchargement disponibles",page.get_by_role("link",name="Ouvrir le fichier",exact=True).count()==1)
            page.get_by_role("button",name="Fermer",exact=True).click()
            ctx.close()
            # Parcours ALPHA 12 et notifications, horloge fixée au 6 janvier 2027
            for (w,fuseau) in ((390,"Africa/Abidjan"),(1280,"America/Toronto")):
                ctx=browser.new_context(viewport={"width":w,"height":830},service_workers="block",timezone_id=fuseau); page=ctx.new_page()
                page.route("**/lib/supabase.js*",lambda route:route.fulfill(body=mock+MOCK_ALPHA,content_type="text/javascript"))
                page.route("**/fonts.googleapis.com/**",lambda route:route.abort())
                page.clock.set_fixed_time("2027-01-06T12:00:00Z")
                page.goto(base+"?connecte&membre#accueil"); page.locator(".parcours").wait_for()
                texte=page.locator(".parcours").inner_text()
                check(f"ALPHA 12 : jour 3 sur 12, matinale terminée {w}","Jour 3 sur 12" in texte and "terminée" in texte and page.locator(".parcours-jours li").count()==12 and page.locator(".jour.futur").count()==9)
                check(f"ALPHA 12 : heure locale {w}",("20:00 GMT, 15:00 chez vous" in texte)==(fuseau!="Africa/Abidjan"))
                check(f"Bandeau : la séance terminée laisse place à la suivante {w}","Soirée" in page.locator(".heros").inner_text() and "Matinale" not in page.locator(".heros-titre").inner_text())
                page.get_by_role("button",name="J'ai participé aujourd'hui").click(); page.get_by_role("button",name="Participation enregistrée").wait_for()
                check(f"ALPHA 12 : participation enregistrée {w}",page.locator(".jour.fait").count()==1 and page.evaluate("window.mockCalls.some(x=>x.table==='parcours_jours'&&x.change.jour==='2027-01-06')"))
                check(f"ALPHA 12 : sans débordement, zones de 44 px {w}",page.evaluate("document.documentElement.scrollWidth===innerWidth && [...document.querySelectorAll('.parcours button')].every(e=>e.getBoundingClientRect().height>=43.5&&e.getBoundingClientRect().width>=43.5)"))
                page.screenshot(path=str(CAPTURES/f"alpha12-{w}.png"),full_page=True)
                page.get_by_role("button",name="Participation enregistrée").click(); page.get_by_role("button",name="J'ai participé aujourd'hui").wait_for()
                check(f"ALPHA 12 : participation retirée {w}",page.locator(".jour.fait").count()==0)
                page.evaluate("push={etat:'actif',matin:true,rencontres:false};filtres.reglages.onglet='rappels';aller('reglages')")
                check(f"Notifications : réglages par appareil {w}",page.locator("#notif-matin").is_checked() and not page.locator("#notif-rencontres").is_checked())
                page.get_by_role("button",name="Envoyer un essai").click(); page.get_by_text("Essai envoyé",exact=False).wait_for()
                page.screenshot(path=str(CAPTURES/f"notifications-{w}.png"),full_page=True); ctx.close()
            # Aspirant : espace réduit
            for w in (360,1280):
                ctx,page=new_page(w); page.goto(base+"?connecte&aspirant#membres"); page.locator(".heros").wait_for()
                vues=page.evaluate("[...new Set([...document.querySelectorAll('[data-vue]')].map(b=>b.dataset.vue))].sort().join()")
                check(f"Aspirant : sept rubriques seulement {w}",vues=="accueil,agenda,annonces,bible,espace,programmes,reglages" and page.evaluate("location.hash==='#accueil'"))
                page.evaluate("aller('espace')"); page.locator(".signaux").wait_for()
                check(f"Aspirant : pas de finances {w}",page.get_by_text("Mes contributions",exact=False).count()==0 and page.evaluate("document.documentElement.scrollWidth===innerWidth"))
                page.screenshot(path=str(CAPTURES/f"aspirant-{w}.png"),full_page=True); ctx.close()
            # Administrateur simple : aucune finance
            ctx,page=new_page(390); page.goto(base+"?connecte&simple#finances"); page.get_by_role("heading",name="Mon espace",exact=True).wait_for()
            check("Administrateur simple sans finances",page.locator('[data-vue="finances"]').count()==0 and page.locator('[data-act="ajout-op"]').count()==0)
            page.evaluate("gererCompte('demande')")
            check("Administrateur simple ne nomme pas de SG / TG",page.locator('#cp-role option[value="tresorier"]').count()==0); ctx.close()
            # Leader : journal, modification, identité, coupure de réseau
            ctx,page=new_page(390); page.goto(base+"?connecte#finances"); page.get_by_role("heading",name="Finances").wait_for()
            check("Chaque opération du mois est modifiable",page.locator('[data-act="edit-op"]').count()==page.evaluate("D.operations.length"))
            page.locator(".tete-page .menu-actions summary").click(); page.get_by_role("button",name="Journal des opérations").click(); page.get_by_text("Modification par Leader Démo").wait_for()
            check("Journal avec avant et après",page.get_by_text("Avant :",exact=False).count()==1); page.get_by_role("button",name="Fermer",exact=True).click()
            page.evaluate("gererCompte('demande')")
            check("E-mail non vérifié signalé, fiche non présélectionnée",page.locator("#fenetre").get_by_text("E-mail non vérifié").count()==1 and page.locator("#cp-m").input_value()=="")
            page.locator("#cp-m").select_option("m2")
            check("Numéro de la fiche et rôle aspirant proposés",page.locator("#cp-tel a").count()==1 and page.locator("#cp-role").input_value()=="aspirant")
            page.screenshot(path=str(CAPTURES/"validation-390.png"))
            page.get_by_role("button",name="Valider",exact=True).click()
            check("Validation refusée sans vérification",page.evaluate("!window.mockCalls.some(x=>x.name==='valider_compte') && document.querySelector('#fenetre').open"))
            page.locator("#cp-verif").check(); page.get_by_role("button",name="Valider",exact=True).click(); page.get_by_text("Compte mis à jour.").wait_for()
            check("Vérification transmise à la base",page.evaluate("window.mockCalls.some(x=>x.name==='valider_compte'&&x.args.p_identite_verifiee===true)"))
            check("Liste des finances : aucun bouton plein",page.evaluate("[...document.querySelectorAll('.liste .btn')].every(b=>getComputedStyle(b).backgroundColor==='rgba(0, 0, 0, 0)')"))
            page.evaluate("ouvrirForm('membre')"); page.wait_for_timeout(100)
            check("Formulaire : titre et Enregistrer toujours visibles",page.evaluate("()=>{const c=document.querySelector('#fenetre-corps');c.scrollTop=c.scrollHeight;const v=e=>{const r=document.querySelector(e).getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight};return c.scrollHeight>c.clientHeight&&v('#fenetre-titre')&&v('#fenetre-ok')}"))
            page.screenshot(path=str(CAPTURES/"formulaire-390.png")); page.locator("#x-prenoms").fill("Saisie en cours"); page.locator("#x-nom").fill("TEST")
            ctx.set_offline(True); page.wait_for_timeout(200)
            check("Coupure : saisie conservée",page.locator("#x-prenoms").input_value()=="Saisie en cours" and page.locator("#fenetre .bandeau-reseau").is_visible())
            page.locator("#fenetre-ok").click(); page.wait_for_timeout(150)
            check("Coupure : aucun envoi, fenêtre ouverte",page.evaluate("document.querySelector('#fenetre').open && !window.mockCalls.some(x=>x.table==='membres'&&x.action==='insert')"))
            page.screenshot(path=str(CAPTURES/"coupure-390.png"))
            ctx.set_offline(False); page.wait_for_timeout(300)
            check("Retour du réseau : saisie toujours là",page.locator("#x-prenoms").input_value()=="Saisie en cours" and not page.locator("#fenetre .bandeau-reseau").is_visible())
            page.get_by_role("button",name="Annuler",exact=True).click()
            page.evaluate("window.tableEnPanne='annonces';synchroniser(true)"); page.wait_for_timeout(300)
            check("Une table en panne ne vide pas l'écran",page.get_by_role("heading",name="Finances").count()==1 and page.get_by_text("Une partie des données",exact=False).first.is_visible())
            ctx.close()
        # V14 : pages, onglets, graphiques et menus de ligne
        for w in [320,390,820,1366]:
            ctx,page=new_page(w); err=[]; page.on("pageerror",lambda e:err.append(str(e))); page.goto(base+"?connecte#agenda"); page.locator(".cal-grille").wait_for()
            large=lambda:page.evaluate("document.documentElement.scrollWidth<=innerWidth")
            petits=lambda:page.evaluate("[...document.querySelectorAll('#contenu button,#contenu a.btn,#contenu summary')].filter(e=>e.offsetParent&&!e.closest('.ligne.cliquable .ligne-corps')&&e.getBoundingClientRect().height<43.5).map(e=>e.outerHTML.slice(0,90))")
            page.locator(".cal-j.plein").first.click(); check(f"V14 agenda : un jour choisi filtre la liste {w}",page.locator('.cal-j[aria-pressed="true"]').count()==1 and page.get_by_role("button",name="Tout afficher").count()==1)
            page.get_by_role("button",name="Tout afficher").click(); titre=page.locator(".cal-tete h2").inner_text(); page.get_by_role("button",name="Mois suivant").click(); check(f"V14 agenda : mois suivant et focus {w}",page.locator(".cal-tete h2").inner_text()!=titre and page.evaluate("document.activeElement.getAttribute('aria-label')")=="Mois suivant")
            page.locator(".evt .menu-actions summary").last.click(); check(f"V14 menu de ligne à l'écran {w}",page.evaluate("(()=>{const r=document.querySelector('details[open] .menu-liste').getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.width>120})()"))
            page.locator("h1").click(); check(f"V14 menu refermé au clic ailleurs {w}",page.locator("details.menu-actions[open]").count()==0)
            for vue,ongs in {"membres":[],"agenda":["avenir","passes"],"anniversaires":[],"prieres":["exaucees","cours"],"annonces":[],"bibliotheque":[],"programmes":[],"organisation":["stats","structure"],"finances":["cotisations","operations","assistance","bilan"],"espace":[],"carte":[],"reglages":[]}.items():
                page.evaluate("v=>aller(v)",vue); page.wait_for_timeout(60)
                for o in ongs or [None]:
                    if o: page.locator(f'[data-act="onglet-page"][data-v="{o}"]').click()
                    check(f"V14 {vue} {o or ''} : largeur, zones de 44 px {w}",large() and not petits())
                    if petits(): print(petits()[:3])
            page.evaluate("aller('prieres')"); page.locator("#btn-priere").click(); check(f"V14 prières : dépôt ouvert et champ prêt {w}",page.locator("#pr-sujet").is_visible() and page.evaluate("document.activeElement.id")=="pr-sujet")
            page.evaluate("aller('anniversaires')"); page.locator('[data-act="mois-anniv"]').first.click(); check(f"V14 anniversaires : mois choisi {w}",page.locator('[data-act="mois-anniv"][aria-pressed="true"]').get_attribute("data-v")=="0" and "Janvier" in page.locator(".duo .mois-titre").inner_text())
            page.evaluate("aller('finances')"); page.locator(".graph.double .g-mark").first.focus(); check(f"V14 finances : valeurs au clavier et tableau {w}",page.locator(".graph.double .g-info").first.inner_text().startswith("Janvier") and page.locator(".graph.double table").count()>=1)
            check(f"V14 aucune erreur JavaScript {w}",not err); print(err[:2]) if err else None; ctx.close()
        ctx,page=new_page(390); page.goto(base+"?connecte&membre#agenda"); page.locator(".cal-grille").wait_for()
        for v in ["agenda","programmes","annonces","bibliotheque","organisation","membres"]:
            page.evaluate("v=>aller(v)",v); check(f"V14 membre sans action de gestion : {v}",page.locator('#contenu [data-act^="edit-"],#contenu [data-act^="ajout-"],#contenu [data-act="pointer"],#contenu [data-act="inscrits"]').count()==0)
        ctx.close()
        # V15 : l'image suit le prochain rendez-vous
        for w in [320,390,820,1366]:
            for quand,moment in {"2027-01-05T12:00:00Z":"vallee","2027-01-06T00:00:00Z":"lampe","2027-01-06T04:45:00Z":"lampe","2027-01-06T12:00:00Z":"vallee","2027-01-06T16:00:00Z":"assemblee","2027-01-06T20:30:00Z":"assemblee"}.items():
                ctx=browser.new_context(viewport={"width":w,"height":800},service_workers="block",timezone_id="Africa/Abidjan"); page=ctx.new_page(); err=[]; page.on("pageerror",lambda e:err.append(str(e)))
                page.route("**/lib/supabase.js*",lambda route:route.fulfill(body=mock+MOCK_ALPHA,content_type="text/javascript")); page.route("**/fonts.googleapis.com/**",lambda route:route.abort())
                page.clock.set_fixed_time(quand); page.goto(base+"?connecte&membre#accueil"); page.locator(".heros").wait_for()
                check(f"V15 accueil {quand[5:16]} : {moment} {w}",page.locator(f".heros.moment-{moment}").count()==1 and page.evaluate("document.documentElement.scrollWidth<=innerWidth") and page.evaluate("[...document.querySelectorAll('.heros a,.heros button')].every(e=>{const r=e.getBoundingClientRect();return r.height>=43.5&&r.right<=innerWidth})") and not err)
                check(f"V15 la marche est réservée aux administrateurs {quand[5:16]} {w}",page.locator(".marche").count()==0)
                ctx.close()
            ctx,page=new_page(w); page.goto(base+"?connecte#accueil"); page.locator(".heros").wait_for()
            check(f"V15 administrateur : la marche {w}",page.locator(".marche").count()==1)
            page.locator('.heros video.pret').wait_for(state="attached",timeout=8000); page.locator(".film-pause").click()
            check(f"V15 pause des images {w}",page.locator("video").count()==0 and page.get_by_role("button",name="Animer les images").count()==1 and page.evaluate("JSON.parse(localStorage.getItem(PREFS_CLE)).film===false"))
            page.get_by_role("button",name="Animer les images").click(); page.locator(".heros video").wait_for(state="attached")
            page.evaluate("filtres.espace.onglet='bilan';aller('espace')"); check(f"V15 bilan : un domaine à la fois {w}",page.locator("#form-bilan .echelle:visible").count()==1 and page.get_by_role("heading",name="Sentinelle, où en êtes-vous ?").count()==1)
            page.locator("#form-bilan .echelle:visible label").nth(3).click(); page.wait_for_timeout(600)
            check(f"V15 bilan : passe au domaine suivant et garde la note {w}",page.locator("#form-bilan .echelle:visible legend").inner_text()=="Physique" and page.locator('input[name="spirituel"][value="4"]').is_checked())
            page.evaluate("aller('organisation')"); check(f"V15 nations {w}",page.locator(".nations h2").is_visible() and page.evaluate("document.documentElement.scrollWidth<=innerWidth"))
            ctx.close()
        ctx=browser.new_context(viewport={"width":390,"height":800},service_workers="block",reduced_motion="reduce"); page=ctx.new_page()
        page.route("**/lib/supabase.js*",lambda route:route.fulfill(body=mock,content_type="text/javascript")); page.route("**/fonts.googleapis.com/**",lambda route:route.abort())
        page.goto(base+"?connecte#accueil"); page.locator(".heros").wait_for(); page.wait_for_timeout(700)
        check("V15 moins d'animations : aucun film chargé",page.locator("video").count()==0 and page.locator(".film-pause").count()==0); ctx.close()
        # V15.1 : prière vidéo et logo du pôle social
        for w in [320,390,1366]:
            ctx=browser.new_context(viewport={"width":w,"height":800},service_workers="block"); page=ctx.new_page(); err=[]; page.on("pageerror",lambda e:err.append(str(e)))
            page.route("**/lib/supabase.js*",lambda route:route.fulfill(body=mock+"\n;data.ressources=[{id:'jd',titre:'Je déclare',auteur:'Jérémy l’Élu',type:'Vidéo',lien:location.origin+'/videos/je-declare.mp4'}];data.structures=[{id:'ish',type:'pole',code:'ISH',nom:'Impact Social et Humanitaire',ordre:1},{id:'rev',type:'pole',code:'REV',nom:'Réveil et Évangélisation',ordre:2}];",content_type="text/javascript")); page.route("**/fonts.googleapis.com/**",lambda route:route.abort())
            page.goto(base+"?connecte&membre#accueil"); page.locator(".declare").wait_for(); page.locator(".declare").click(); page.locator("video.lecteur.vertical").wait_for()
            check(f"V15.1 « Je déclare » : lecture verticale, visible en entier {w}",page.evaluate("(()=>{const r=document.querySelector('video.lecteur').getBoundingClientRect();return r.height>r.width&&r.left>=0&&r.right<=innerWidth&&r.height<=innerHeight})()"))
            page.keyboard.press("Escape"); page.wait_for_timeout(150); check(f"V15.1 la vidéo s'arrête à la fermeture {w}",page.locator("video.lecteur").count()==0)
            page.evaluate("aller('organisation')"); check(f"V15.1 logo du pôle social seulement {w}",page.locator(".pole-logo").count()==1 and page.locator(".pole-code").count()==1 and page.evaluate("document.documentElement.scrollWidth<=innerWidth") and not err); ctx.close()
        # V16 : aperçu, objectifs, carnet, fiche
        for w in [320,390,820,1366]:
            for qui in ["membre","aspirant"]:
                ctx,page=new_page(w,800); err=[]; page.on("pageerror",lambda e:err.append(str(e))); page.on("dialog",lambda d:d.accept())
                page.goto(base+f"?connecte&{qui}#espace"); page.locator(".reperes-espace").wait_for()
                noms=page.evaluate("[...document.querySelectorAll('.onglets-espace button')].map(b=>b.dataset.v)")
                check(f"V16 {qui} : onglets selon les droits {w}",("contributions" in noms)==(qui=="membre") and noms[0]=="apercu")
                for v in noms:
                    page.locator(f'.onglets-espace [data-v="{v}"]').click(); page.wait_for_timeout(260)
                    ok=page.evaluate("""v=>{const z=[...document.querySelectorAll('#esp-'+v+' button, .onglets-espace button')].filter(e=>e.offsetParent&&!e.closest('.menu-liste'));return {d:document.documentElement.scrollWidth<=innerWidth,p:document.querySelectorAll('.espace-partie:not([hidden])').length===1,t:z.filter(e=>e.getBoundingClientRect().height<43.5).map(e=>e.className+'|'+e.textContent)}}""",v)
                    check(f"V16 {qui} {v} : pas de débordement, zones tactiles {w}",ok["d"] and ok["p"] and not ok["t"]); print(ok) if ok["t"] or not ok["d"] else None
                    page.screenshot(path=str(CAPTURES/f"v16-{qui}-{v}-{w}.png"),full_page=True)
                check(f"V16 {qui} : aucune erreur JavaScript {w}",not err); print(err[:3]) if err else None; ctx.close()
        ctx,page=new_page(390,800); err=[]; page.on("pageerror",lambda e:err.append(str(e))); page.on("dialog",lambda d:d.accept())
        page.goto(base+"?connecte&membre#espace"); page.locator(".reperes-espace").wait_for()
        page.locator('.onglets-espace [data-v="bilan"]').click(); page.locator('input[name="spirituel"][value="5"]').check(force=True)
        page.locator('.onglets-espace [data-v="objectifs"]').click(); plus=page.locator('#esp-objectifs [data-act="objectif-plus"][data-id="ob1"]')
        plus.click(); check("V16 objectif : réponse immédiate","2" in page.locator('#esp-objectifs [data-objectif="ob1"] .objectif-prog b').inner_text())
        plus.click(); page.wait_for_timeout(200); check("V16 objectif atteint et daté",page.evaluate("data.objectifs_personnels[0].fait===3&&!!data.objectifs_personnels[0].termine_le") and page.locator('#esp-objectifs .atteint').count()==2)
        check("V16 le bilan non enregistré survit au réaffichage",page.locator('input[name="spirituel"][value="5"]').is_checked())
        page.evaluate("window.tableEnPanne='objectifs_personnels'"); page.locator('#esp-objectifs [data-act="objectif-moins"][data-id="ob1"]').click(); page.wait_for_timeout(200)
        check("V16 échec d'envoi : valeur rétablie",page.evaluate("D.objectifs_personnels.find(o=>o.id==='ob1').fait===3")); page.evaluate("window.tableEnPanne=null")
        page.locator('#esp-objectifs [data-act="idee-objectif"]').nth(1).click(); check("V16 idée : formulaire prérempli",page.locator("#x-titre").input_value()=="Marcher ou faire du sport" and page.locator("#x-domaine").input_value()=="physique")
        page.locator("#fenetre-ok").click(); page.wait_for_timeout(200); check("V16 objectif créé",page.evaluate("data.objectifs_personnels.length===3&&data.objectifs_personnels[2].fait===0"))
        page.locator('.onglets-espace [data-v="carnet"]').click(); check("V16 carnet : épinglée d'abord, texte jamais interprété",page.locator("#esp-carnet .note").first.inner_text().find("<b>Souffle</b>")>=0)
        page.locator("#carnet-q").fill("priere paix"); check("V16 carnet : recherche",page.locator("#esp-carnet .note:visible").count()==0 and page.locator("#carnet-rien").is_visible())
        page.locator("#carnet-q").fill("psaume"); check("V16 carnet : recherche par référence",page.locator("#esp-carnet .note:visible").count()==1); page.locator("#carnet-q").fill("")
        page.locator("#esp-carnet .note",has_text="Ma famille").locator("summary").click(); page.locator('[data-act="note-exaucee"]').click(); page.wait_for_timeout(200); check("V16 prière exaucée",page.locator("#esp-carnet").get_by_text("Exaucée le").count()==1)
        page.locator('#esp-carnet [data-act="ajout-note"]').click(); page.locator("#x-texte").fill("Obéir vite"); page.locator("#fenetre-ok").click(); page.wait_for_timeout(200); check("V16 note ajoutée",page.locator("#esp-carnet .note").count()==3)
        page.locator('.onglets-espace [data-v="fiche"]').click(); page.locator('[data-act="modifier-ma-fiche"]').click(); page.locator("#x-quartier").fill("Cocody"); page.locator("#fenetre-ok").click(); page.wait_for_timeout(200)
        check("V16 fiche modifiée par son titulaire",page.locator("#esp-fiche").get_by_text("Cocody").count()==1 and page.evaluate("!('statut' in mockCalls.find(c=>c.name==='modifier_ma_fiche').args.p)"))
        page.locator('.onglets-espace [data-v="bilan"]').click(); page.locator('[data-act="semaine-bilan"][data-v="-7"]').click(); page.get_by_role("button",name="Mental",exact=True).click(); page.locator('input[name="mental"][value="4"]').check(force=True); page.get_by_role("button",name="Enregistrer mon bilan").or_(page.get_by_role("button",name="Mettre à jour mon bilan")).click(); page.wait_for_timeout(200)
        check("V16 bilan d'une semaine passée",page.evaluate("mockCalls.filter(c=>c.table==='bilans_personnels').at(-1).change.semaine===plusJours(lundi(),-7)"))
        page.locator('.onglets-espace [data-v="apercu"]').click(); page.locator("#nr-texte").fill("Merci Seigneur"); page.locator("#form-note-rapide button").click(); page.wait_for_timeout(200); check("V16 note rapide",page.evaluate("data.carnet_personnel.length===4") and page.locator("#nr-texte").input_value()=="")
        page.locator('[data-act="voir-domaine"][data-v="mental"]').click(); check("V16 détail d'un domaine",page.locator("#fenetre .graph").count()==1); page.keyboard.press("Escape")
        page.locator(".bande-jour").nth(2).click(); check("V16 jour choisi",page.locator(".bande-jour").nth(2).get_attribute("aria-pressed")=="true")
        page.locator('[data-act="personnaliser"]').click(); page.locator('.ordre-blocs .descendre').first.click(); page.locator('.ordre-blocs input[value="signaux"]').uncheck(); page.locator("#fenetre-ok").click(); page.wait_for_timeout(150)
        check("V16 aperçu réorganisé et gardé",page.evaluate("[...document.querySelectorAll('.blocs>[data-bloc]')].map(b=>b.dataset.bloc).join()+'|'+JSON.parse(localStorage.getItem(PREFS_CLE)).apercu.masques")=="equilibre,semaine,objectifs,carnet|signaux")
        with page.expect_download() as d: page.evaluate("telechargerMonEspace()")
        check("V16 export personnel",'CARNET' in pathlib.Path(d.value.path()).read_text(encoding="utf-8")); check("V16 parcours sans erreur JavaScript",not err); print(err[:3]) if err else None; ctx.close()
        ctx,page=new_page(390,800); page.goto(base+"?connecte#reglages"); page.locator("#onglets").wait_for(state="attached"); page.wait_for_timeout(300)
        with page.expect_download() as d: page.evaluate("exporter()")
        brut=pathlib.Path(d.value.path()).read_text(encoding="utf-8"); check("V16 l'export administrateur exclut objectifs et carnet","carnet_personnel" not in brut and "objectifs_personnels" not in brut); ctx.close()
        # V15.2 : la Bible
        def jusqua(page,js):
            for _ in range(200):
                if page.evaluate(js): return
                page.wait_for_timeout(50)
            raise AssertionError(js)
        for w in [320,390,1366]:
            ctx=browser.new_context(viewport={"width":w,"height":800},service_workers="block"); page=ctx.new_page(); err=[]; page.on("pageerror",lambda e:err.append(str(e)))
            page.route("**/lib/supabase.js*",lambda route:route.fulfill(body=mock,content_type="text/javascript")); page.route("**/fonts.googleapis.com/**",lambda route:route.abort())
            page.goto(base+"?connecte&membre#accueil"); page.locator(".verset").wait_for()
            ref=page.locator(".verset-ref cite").inner_text(); page.locator('.verset [data-act="bible-ref"]').click(); page.locator(".bible-chapitre").wait_for(); page.wait_for_timeout(300)
            check(f"V15.2 le verset du jour s'ouvre dans son chapitre {w}",page.locator(".repere-v").count()>=1 and page.evaluate("refTexte(bibleD().livre,bibleD().chap)")==ref.split(".")[0])
            page.evaluate("ouvrirRef('ezk',37,5)"); jusqua(page,"document.querySelector('.bible-chapitre')?.innerText.includes('37')&&document.querySelectorAll('.repere-v').length===1"); page.wait_for_timeout(200)
            check(f"V15.2 Ézéchiel 37 complet, verset 5 visible {w}",page.evaluate("new Set([...document.querySelectorAll('.bv')].map(e=>e.dataset.v)).size===28&&(()=>{const r=document.querySelector('.repere-v').getBoundingClientRect();return r.top>=50&&r.top<innerHeight-120})()"))
            page.locator('.bv[data-v="5"] sup').click(); page.locator('.bible-actions [data-v="or"]').click(); page.reload(); page.locator('.bv.m-or').first.wait_for()
            check(f"V15.2 surlignage et lecture conservés après rechargement {w}",page.locator('.bv.m-or').first.get_attribute("data-v")=="5" and page.evaluate("bibleD().chap===37"))
            big=page.evaluate("(async()=>{bibleD().taille=4;for(const [l,c] of [['psa',119],['1ch',1],['rom',8],['neh',7]]){await chargerLivre(l);ouvrirRef(l,c);if(document.documentElement.scrollWidth>innerWidth)return l}return ''})()")
            check(f"V15.2 grand texte sans débordement {w}",big=="",big)
            page.locator(".bible-ou").click(); page.locator('[data-act="bible-livre"][data-id="jhn"]').click(); page.locator('.bible-chapitres button',has_text="3").first.click(); jusqua(page,"document.querySelector('.bible-chapitre')?.innerText.includes('Jean')")
            check(f"V15.2 choix du livre puis du chapitre {w}",page.evaluate("bibleD().livre+bibleD().chap")=="jhn3" and not page.locator("#fenetre").evaluate("d=>d.open"))
            page.locator('.bible [data-v="chercher"]').click(); page.fill("#bible-q","Souffle"); page.keyboard.press("Enter"); page.locator(".bible-liste li").first.wait_for(timeout=20000)
            check(f"V15.2 recherche par mot {w}",page.evaluate("bibleResultats.l.length>30&&bibleResultats.l.every(x=>/ souffle/.test(x[4]))&&document.querySelectorAll('.bible-liste li').length===30&&document.documentElement.scrollWidth<=innerWidth"))
            page.locator('.bible [data-v="mes"]').click(); check(f"V15.2 versets gardés retrouvés {w}"  ,"Ézéchiel 37.5" in page.locator(".bible-liste").inner_text() and not err,str(err))
            if w==390:
                n=page.evaluate("[BIBLE_LIVRES.length,BIBLE_LIVRES.every(([c,,ch])=>bibleTextes.get(c).length===ch.length&&ch.every((nb,i)=>new Set(versetsDe(c,i+1).map(numV)).size===nb)),BIBLE_LIVRES.reduce((s,x)=>s+x[2].reduce((a,b)=>a+b,0),0)]")
                check("V15.2 66 livres, chaque verset présent",n==[66,True,31170],str(n))
                r=page.evaluate("['Ézéchiel 37','ezechiel 37:5','Jean 3.16-18','1 Cor 13','I Corinthiens 13.4','Ps 23','psaume 46.2','apoc 22','2 tim 1.7','Marc 17','bonjour 3','Mt 5,3','esaie 41.10','Jude 3'].map(t=>{const x=lireRef(t);return x?[x.livre,x.chap,x.v,x.fin].join('.'):'-'}).join(' ')")
                check("V15.2 références comprises",r=="ezk.37.0.0 ezk.37.5.5 jhn.3.16.18 1co.13.0.0 1co.13.4.4 psa.23.0.0 psa.46.2.2 rev.22.0.0 2ti.1.7.7 - - mat.5.3.3 isa.41.10.10 -",r)
                check("V15.2 tous les versets du jour ont leur chapitre",page.evaluate("VERSETS.every(([r])=>lireRef(r)?.v)"))
                l=page.evaluate("avecRefs('Thème : « La Présence de Dieu » (Exode 33.14). Marc 12 ans, 20.30, 1 Jean 4.4')")
                check("V15.2 références des textes cliquables",l.count("<button")==2 and 'data-id="exo.33.14-14"' in l and 'data-id="1jn.4.4-4"' in l,l)
                page.evaluate("copierBible()"); jusqua(page,"bibleComplete"); ctx.set_offline(True); page.evaluate("bibleTextes.clear();ouvrirRef('mal',4)"); jusqua(page,"document.querySelector('.bible-chapitre')?.innerText.includes('Malachie')")
                check("V15.2 lecture sans connexion",page.locator(".bv").count()==6)
                page.evaluate("profil=null;session=null;rendre()"); page.locator('[data-act="bible-hors"]').click(); page.locator(".bible-chapitre").wait_for(); check("V15.2 Bible ouverte sans session ni connexion",page.locator(".bv").count()==6 and not err,str(err))
            ctx.close()
        browser.close()
        print(f"{sum(v for _,v in checks)}/{len(checks)} vérifications réussies.")
        if not BASELINE and not all(v for _,v in checks):sys.exit(1)
