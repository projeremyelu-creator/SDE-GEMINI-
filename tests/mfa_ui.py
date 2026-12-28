"""MFA UI challenge simulation; never contacts actual Supabase."""
import pathlib, threading, http.server, os
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path(__file__).resolve().parents[1]
mock=(ROOT/'tests/audit_ui.py').read_text().split('mock = r"""',1)[1].split('"""',1)[0]
mock+="""
const origClient=window.supabase.createClient;
let verified=false;
window.supabase.createClient=(...args)=>{const sb=origClient(...args);
 sb.auth.mfa={getAuthenticatorAssuranceLevel:async()=>({data:{currentLevel:verified?'aal2':'aal1',nextLevel:'aal2'},error:null}),
 listFactors:async()=>({data:{totp:[{id:'factor1',status:'verified'}]},error:null}),
 challengeAndVerify:async({code})=>{if(code!=='123456')return {error:{message:'Code incorrect'}};verified=true;return {data:{},error:null}}};
 return sb;};
"""
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(self,*a,**kw):super().__init__(*a,directory=str(ROOT),**kw)
    def log_message(self,*a):pass
server=http.server.ThreadingHTTPServer(("127.0.0.1",0),H)
threading.Thread(target=server.serve_forever,daemon=True).start();base=f"http://127.0.0.1:{server.server_port}/"
with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=os.environ.get("SDE_CHROMIUM"),args=["--no-sandbox"])
  page=browser.new_page(viewport={"width":390,"height":844})
  page.route("**/*",lambda r:r.fulfill(status=200,content_type="text/javascript",body=mock) if r.request.url.endswith("/lib/supabase.js") else r.continue_() if r.request.url.startswith(base) else r.abort())
  page.goto(base+"?connecte#accueil")
  page.get_by_role("heading",name="Vérification en deux étapes").wait_for(timeout=2500)
  assert page.get_by_text("membres actifs",exact=True).count()==0
  page.locator("#mfa-code").fill("000000");page.get_by_role("button",name="Vérifier le code").click()
  page.get_by_text("Code incorrect",exact=False).wait_for()
  page.locator("#mfa-code").fill("123456");page.get_by_role("button",name="Vérifier le code").click()
  page.get_by_text("membres actifs",exact=True).wait_for()
  print("PASS défi MFA obligatoire pour facteur déjà vérifié, refus du mauvais code")
  browser.close()
server.shutdown()
