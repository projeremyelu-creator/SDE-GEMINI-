"""Tests UI hors production. Python + Playwright, Chromium disponible sur l'appareil.
Exécution : python tests/audit_ui.py [--baseline] ; aucun accès à Supabase réel."""
import contextlib, http.server, pathlib, threading, sys, os
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[1]
BASELINE = "--baseline" in sys.argv
CAPTURES = ROOT / "captures-recette"
CAPTURES.mkdir(exist_ok=True)
mock = r"""
let user = {id:'test-local'}, profile = {id:'test-local',nom:'Admin Démo',email:'demo@example.invalid',role:new URLSearchParams(location.search).has('membre')?'membre':new URLSearchParams(location.search).has('tresorier')?'tresorier':new URLSearchParams(location.search).has('attente')?'attente':'admin',membre_id:'m1'};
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
const empty=()=>({data:[],error:null}); const query=(table)=>{let filter=null, change=null, mode=null; const q={
 select(){return q},order(){return q},eq(k,v){filter=[k,v];return q},
 insert(obj){change=obj;mode='insert';return q},
 update(obj){change=obj;mode='update';return q},
 maybeSingle(){return Promise.resolve({data:profile,error:null})},
 single(){if(window.echecRessource && table==='ressources')return Promise.resolve({data:null,error:{message:'Échec simulé'}});let row;if(mode==='insert'){row={id:'r'+(data[table].length+1),...change};data[table].push(row);}else if(mode==='update'){row=table==='profils'?profile:data[table].find(x=>x.id===filter[1]);Object.assign(row,change);} window.mockCalls.push({action:mode,table,change}); return Promise.resolve({data:row,error:null})},
 then(ok){return Promise.resolve({data:data[table]||[],error:null}).then(ok)}};return q};
const storage=(bucket)=>({createSignedUrls:async()=>empty(),upload:async(path,file,opts)=>{window.mockCalls.push({action:"upload",bucket,path,mime:opts.contentType,size:file.size});return {data:{path},error:null}},createSignedUrl:async(path,seconds,opts)=>({data:{signedUrl:location.origin+"/logo-sde.png?fake="+encodeURIComponent(path)},error:null}),remove:async(paths)=>{window.mockCalls.push({action:"remove",bucket,paths});return {data:[],error:null}}});
window.supabase={createClient:()=>({from:query,rpc:async(name)=>{
  if(name==='lire_repertoire_sde') return {data:data.membres.map(m=>m.id===profile.membre_id?m:{id:m.id,nom:m.nom,prenoms:m.prenoms,anniv:m.anniv,actif:m.actif}),error:null};
  if(name==='lire_prieres_sde') return empty();
  return empty();
},storage:{from:storage},auth:{onAuthStateChange(fn){setTimeout(()=>fn('INITIAL_SESSION',location.search.includes('connecte')?{user}:null),0)},getSession:async()=>({data:{session:{user}}})}})};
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
        def check(name,success):
            checks.append((name,bool(success))); print(("PASS " if success else "FAIL ")+name)
        html = (ROOT / "index.html").read_text(encoding="utf-8")
        worker = (ROOT / "sw.js").read_text(encoding="utf-8")
        for asset in ["styles.css?v=12", "app.js?v=12"]:
            check(f"Ressource versionnée et précachée {asset}", asset in html and asset in worker)
        for w in [320,390,768,1440]:
            ctx,page=new_page(w)
            page.goto(base); page.get_by_role("heading",name="Connexion").wait_for()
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
            for section in ["accueil","membres","anniversaires","agenda","prieres","finances","bibliotheque","programmes","annonces","organisation","carte","reglages"]:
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
                check(f"Décembre 2026 : aucune échéance {w}", page.get_by_text("0 sur 0 membres exigibles",exact=False).count()==1)
                page.locator("#fin-mois").fill("2027-01")
                page.get_by_text("Partiel : 500 FCFA",exact=True).wait_for()
                check(f"Cotisation partielle non à jour et aspirant exclu {w}",page.get_by_text("0 sur 1 membres exigibles à jour",exact=False).count()==1)
            page.evaluate("location.hash='membres'");page.locator("#f-q").wait_for()
            check(f"accès fiche au clavier {w}",page.get_by_role("button",name="Voir la fiche de Camille DEMO").count()==1)
            if not BASELINE:
                page.get_by_role("button",name="Voir la fiche de Camille DEMO").focus()
                page.keyboard.press("Enter")
                page.get_by_role("dialog",name="Camille DEMO").wait_for()
                page.get_by_role("button",name="Fermer",exact=True).click()
                page.locator("#f-completude").select_option("incomplete")
                page.screenshot(path=str(CAPTURES / f"membres-{w}.png"),full_page=True)
                check(f"Filtre fiches incomplètes {w}",page.locator("#contenu").get_by_role("button",name="Voir la fiche de Alex EXEMPLE",exact=True).count()==1 and page.locator("#contenu").get_by_role("button",name="Voir la fiche de Camille DEMO",exact=True).count()==0)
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
            page.get_by_role("button",name="Historique",exact=True).first.click()
            check("Historique individuel des cotisations",page.get_by_role("dialog",name="Historique des cotisations").count()==1)
            page.get_by_role("button",name="Fermer",exact=True).click()
            with page.expect_download() as csv:
                page.get_by_role("button",name="Exporter "+str(__import__("datetime").date.today().year)+" (CSV)").click()
            lignes=pathlib.Path(csv.value.path()).read_text(encoding="utf-8-sig")
            check("CSV financier avec devises ISO",";Devise;" in lignes and ";EUR;" in lignes and ";XOF;" in lignes)
            ctx.close()
            ctx,page=new_page(390); page.goto(base+"?connecte&membre#finances")
            page.get_by_role("heading",name="Mes contributions",exact=True).wait_for()
            check("Contribution personnelle limitée au membre connecté",page.get_by_text("Autre contribution",exact=False).count()==0)
            check("Données métier exclues du stockage local",page.evaluate("!Object.keys(localStorage).some(k=>/^sde-(cache|profil)-/.test(k))"))
            page.evaluate("location.hash='programmes'")
            page.get_by_role("heading",name="ALPHA 12").wait_for()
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
            page.get_by_role("button",name="▶ Lire / télécharger",exact=True).first.click()
            page.get_by_role("link",name="Télécharger le fichier",exact=True).wait_for()
            check("Lecture privée et téléchargement disponibles",page.get_by_role("link",name="Ouvrir le fichier",exact=True).count()==1)
            page.get_by_role("button",name="Fermer",exact=True).click()
            ctx.close()
        browser.close()
        print(f"{sum(v for _,v in checks)}/{len(checks)} vérifications réussies.")
        if not BASELINE and not all(v for _,v in checks):sys.exit(1)
