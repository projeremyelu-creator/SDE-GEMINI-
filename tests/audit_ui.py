"""Tests UI hors production. Python + Playwright, Chromium disponible sur l'appareil.
Exécution : python tests/audit_ui.py [--baseline] ; aucun accès à Supabase réel."""
import contextlib, http.server, pathlib, threading, sys, os
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[1]
BASELINE = "--baseline" in sys.argv
CAPTURES = ROOT / "captures-recette"
CAPTURES.mkdir(exist_ok=True)
mock = r"""
let user = {id:'test-local'}, profile = {id:'test-local',nom:'Admin Démo',email:'demo@example.invalid',role:location.search.includes('membre')?'membre':'admin',membre_id:'m1'};
let data={membres:[{id:'m1',nom:'DEMO',prenoms:'Camille',matricule:'SDE-TEST-01',statut:'Membre',anniv:'02-29',annee:2000,lieu_naissance:'Abidjan',actif:true,implantation:'Côte d’Ivoire',fonction:'Responsable de démonstration'},{id:'m2',nom:'EXEMPLE',prenoms:'Alex',matricule:'SDE-TEST-02',statut:'Aspirant·e',anniv:'12-15',actif:true}],profils:[profile],reglages:[{cle:"finances",valeur:{cotisationMensuelle:1000}}],operations:[{id:"o1",membre_id:"m1",sens:"entree",categorie:"Cotisation",montant:500,date:new Date().toISOString().slice(0,10),mois:new Date().toISOString().slice(0,7),libelle:"Cotisation démo"},{id:"o2",membre_id:"m2",sens:"entree",categorie:"Cotisation",montant:1000,date:new Date().toISOString().slice(0,10),mois:new Date().toISOString().slice(0,7),libelle:"Autre contribution"}]};
const empty=()=>({data:[],error:null}); const query=(table)=>{let filter=null; const q={select(){return q},order(){return q},eq(k,v){filter=[k,v];return q},maybeSingle(){return Promise.resolve({data:profile,error:null})},then(ok){return Promise.resolve({data:data[table]||[],error:null}).then(ok)}};return q};
window.supabase={createClient:()=>({from:query,storage:{from:()=>({createSignedUrls:async()=>empty()})},auth:{onAuthStateChange(fn){setTimeout(()=>fn('INITIAL_SESSION',location.search.includes('connecte')?{user}:null),0)},getSession:async()=>({data:{session:{user}}})}})};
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
        for asset in ["styles.css?v=6", "app.js?v=6"]:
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
                elif w < 900: page.locator("#nav-rubrique").select_option(section)
                else: page.locator(f'#onglets button[data-vue="{section}"]').click()
                page.wait_for_timeout(120)
                check(f"Rubrique {section} sans débordement {w}",page.evaluate("document.documentElement.scrollWidth===innerWidth"))
            if not BASELINE:
                page.evaluate("location.hash='finances'")
                page.get_by_text("Partiel : 500 FCFA",exact=True).wait_for()
                check(f"Cotisation partielle non à jour {w}",page.get_by_text("1 sur 2 membres à jour",exact=False).count()==1)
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
            ctx,page=new_page(390); page.goto(base+"?connecte&membre#finances")
            page.get_by_role("heading",name="Mes contributions").wait_for()
            check("Contribution personnelle limitée au membre connecté",page.get_by_text("Autre contribution",exact=False).count()==0)
            ctx.close()
        browser.close()
        print(f"{sum(v for _,v in checks)}/{len(checks)} vérifications réussies.")
        if not BASELINE and not all(v for _,v in checks):sys.exit(1)
