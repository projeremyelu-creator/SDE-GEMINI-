"""Recette du parcours aspirant et du journal, sans appels réseau réels."""
import contextlib, pathlib, threading, http.server, os
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path(__file__).resolve().parents[1]
source=(ROOT/'tests/audit_ui.py').read_text()
mock=source.split('mock = r"""',1)[1].split('"""',1)[0]
mock += """
const fixtureAspirant = new URLSearchParams(location.search).has('aspirant');
if(fixtureAspirant) {profile.membre_id='m2'; profile.nom='Alex Démo';} else profile.nom='Camille Démo';
data.journal_personnel=[{id:'j1',jour:'2026-12-01',spirituel:3,physique:2,mental:4,academique:4},{id:'j2',jour:'2026-12-15',spirituel:4,physique:3,mental:4,academique:5}];
const client=window.supabase.createClient;
window.supabase.createClient=(...a)=>{const sb=client(...a);const rpc=sb.rpc;sb.rpc=(name,...args)=>name==='lire_seances_pointees_sde'?Promise.resolve({data:[{evenement_id:'e2'}],error:null}):rpc(name,...args);return sb};
"""
class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self,*a,**kw):super().__init__(*a,directory=str(ROOT),**kw)
    def log_message(self,*a):pass
server=http.server.ThreadingHTTPServer(("127.0.0.1",0),Handler)
threading.Thread(target=server.serve_forever,daemon=True).start()
base=f"http://127.0.0.1:{server.server_port}/"
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get("SDE_CHROMIUM"),args=["--no-sandbox"])
    for w in [320,390,768,1440]:
        for aspirant in [False,True]:
            ctx=browser.new_context(viewport={"width":w,"height":900},service_workers="block")
            page=ctx.new_page()
            page.route("**/*",lambda r:r.fulfill(status=200,content_type="text/javascript",body=mock) if r.request.url.endswith("/lib/supabase.js") else r.continue_() if r.request.url.startswith(base) else r.abort())
            page.goto(base+"?connecte&membre"+("&aspirant" if aspirant else "")+"#accueil")
            page.get_by_role("heading",name="Mon espace personnel",exact=True).wait_for(timeout=2500)
            assert page.locator("#contenu").get_by_text("Journal personnel",exact=True).count()==1
            assert page.locator("svg.courbe-personnelle").count()>=1
            assert page.locator("#contenu").get_by_text("Cotisations mensuelles",exact=True).count()==1
            assert page.locator("#contenu").get_by_text("Autre contribution",exact=True).count()==0
            assert page.locator("#contenu").get_by_text("Points de dons spéciaux",exact=True).count()==1
            assert page.evaluate("document.documentElement.scrollWidth===innerWidth")
            if aspirant:
                assert page.get_by_text("Parcours aspirant",exact=True).count()==1
                assert page.locator("#onglets [data-vue=finances]").count()==0
                page.evaluate("location.hash='finances'")
                page.wait_for_timeout(300)
                assert page.get_by_role("heading",name="Mon espace personnel").count()==1
            else:
                assert page.get_by_text("Assiduité",exact=True).count()==1
            print(f"PASS espace privé {w}px aspirant={aspirant}")
            ctx.close()
    browser.close()
server.shutdown()
