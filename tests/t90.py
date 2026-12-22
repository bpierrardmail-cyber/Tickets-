# Hors ligne : appli Store complète (servie en https://localhost, aucune requête ailleurs), appli Perso (pas de service worker
# avec TkOff), navigateur (service worker + ménage des index.html?v=), Tesseract seulement à la demande ; déménagement : APK sans
# les fichiers du site, copie beta/sw.js, puis l'appli à l'ancienne adresse (/Tickets-/beta/) et à la racine d'un site imité
import sys, os, json, re, shutil, mimetypes, subprocess, tempfile, threading, time, urllib.parse
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler
HERE=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.dirname(HERE)
from playwright.sync_api import sync_playwright
import horloge
SP=(sys.argv[1] if len(sys.argv)>1 else HERE); fails=[]
BETA=ROOT+'/beta/'; PJ=os.environ.get('PDFJS_DIR','/opt/npm-tools/node_modules/pdfjs-dist/legacy/build/').rstrip('/')+'/'
GH='https://bpierrardmail-cyber.github.io/Tickets-/'
def check(c, m):
    print(("OK   " if c else "FAIL ")+m)
    if not c: fails.append(m)
def norm(t): return t.replace(" "," ").replace("\xa0"," ")

# www de l'appli Store, comme le fait la compilation
W=os.path.join(SP,"offline","www"); shutil.rmtree(W, ignore_errors=True); os.makedirs(W+"/pdfjs")
shutil.copytree(BETA, W, dirs_exist_ok=True)   # comme l'APK : tout le dossier beta (captures de vitrine/ comprises)
for f in ["pdf.min.mjs","pdf.worker.min.mjs"]: shutil.copy(PJ+f, W+"/pdfjs/")
# les fichiers du site retirés par la compilation : la ligne « rm -f » est lue dans le workflow
YML=open(ROOT+'/.github/workflows/apk-beta.yml', encoding="utf-8").read().splitlines()
SITE=["_headers","404.html","sw.js"]
cp=[i for i,l in enumerate(YML) if l.strip().startswith("cp -r ../beta/. www/")]
rm=[(i,l.split("#")[0].split()[2:]) for i,l in enumerate(YML) if l.strip().startswith("rm -f www/")]
rm=[(i,a) for i,a in rm if all("www/"+f in a for f in SITE)]
check(len(cp)==1 and len(rm)==1, "APK Store : apk-beta.yml retire _headers, 404.html et sw.js de www %s"%[a for _,a in rm])
check(len(cp)==1 and len(rm)==1 and rm[0][0]>cp[0], "APK Store : ils sont retirés après la copie de beta/")
absent=[f for f in SITE if not os.path.isfile(os.path.join(W,f))]
check(not absent, "APK Store : les trois fichiers étaient dans la copie de beta/ (manquants : %s)"%absent)
for f in (rm[0][1] if rm else []):
    if f.startswith("www/") and os.path.isfile(os.path.join(W,f[4:])): os.remove(os.path.join(W,f[4:]))
left=[f for f in SITE if os.path.exists(os.path.join(W,f))]
check(not left, "APK Store : l'imitation de www ne contient plus ces fichiers %s"%left)
series=[{"m":"2025-%02d"%m,"v":120+m*0.1} for m in range(9,13)]+[{"m":"2026-%02d"%m,"v":121.5+m*0.1} for m in range(1,10)]
json.dump({"ok":True,"yoy":1.2,"last":"2026-09","title":"IPC","series":series}, open(W+"/insee.json","w"))

UA_BASE="Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36"
CAP="""window.__ml=[]; window.Capacitor={ isNativePlatform:function(){ return true; }, Plugins:{ TicketOcr:{ recognize:function(){ return Promise.resolve(window.__ml.shift()||{lines:[]}); } } } };"""
SPY="""(function(){ window.__sw={reg:0, list:0, unreg:0};
  if(!navigator.serviceWorker) return;
  var fake={ update:function(){ return Promise.resolve(); }, unregister:function(){ window.__sw.unreg++; return Promise.resolve(true); } };
  try{ Object.defineProperty(navigator.serviceWorker, "register", { value:function(){ window.__sw.reg++; return Promise.resolve(fake); } });
       Object.defineProperty(navigator.serviceWorker, "getRegistrations", { value:function(){ window.__sw.list++; return Promise.resolve([fake]); } }); }catch(e){ window.__sw.err=String(e); }
})();"""
data={"askName":False,"devise":"EUR","personnes":[{"nom":"Sylvette"}],"plusUnlocked":True,
  "comptes":[{"key":"Benoit","nom":"Compte courant","payer":"Benoit","main":True}],
  "fraisCommuns":[{"id":1,"label":"EDF","montant":60,"personne":"Commun","recurrent":True,"startMonth":"2026-01","jour":12}],
  "entries":[{"id":1,"date":"2026-08-03","marchand":"Intermarché","montant":3.1,"categorie":"Courses","articles":[{"libelle":"LAIT DEMI ECREME","prix":1.0,"produit":"Lait"},{"libelle":"PAIN","prix":2.1,"produit":"Pain"}]},
             {"id":2,"date":"2026-10-03","marchand":"Intermarché","montant":3.3,"categorie":"Courses","articles":[{"libelle":"LAIT DEMI ECREME","prix":1.1,"produit":"Lait"},{"libelle":"PAIN","prix":2.2,"produit":"Pain"}]}]}

def serve_from(root, base):
    def h(r):
        u=r.request.url
        if u.startswith(base):
            path=u[len(base):].split("?")[0].split("#")[0]
            if path=="" or path.endswith("/"): path+="index.html"
            fp=os.path.join(root, path)
            if os.path.isfile(fp):
                ct="text/javascript" if fp.endswith((".js",".mjs")) else (mimetypes.guess_type(fp)[0] or "application/octet-stream")
                return r.fulfill(status=200, body=open(fp,'rb').read(), headers={"Content-Type":ct})
            return r.fulfill(status=404, body="")
        return None
    return h

# Deux vrais serveurs locaux (Playwright n'intercepte pas les requêtes d'un service worker) :
# « ancienne » = le dépôt sous /Tickets-/ comme GitHub Pages ; « nouvelle » = beta/ à la racine comme Cloudflare Pages
# (codes, adresses de redirection, types et en-têtes : ceux relevés par curl sur https://app.bpierrard.fr le 22/12/2026)
def site_headers():   # règle /* de beta/_headers
    h=[]; rule=None
    if os.path.isfile(BETA+"_headers"):
        for l in open(BETA+"_headers", encoding="utf-8").read().splitlines():
            if not l.strip() or l.lstrip().startswith("#"): continue
            if not l[0].isspace(): rule=l.strip()
            elif rule=="/*": k,v=l.strip().split(":",1); h.append((k,v.strip()))
    return h

class Site(BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def send(self, code, body=b"", ct="text/html; charset=utf-8", loc=None):
        s=self.server; s.log.append((self.path, code))
        self.send_response(code)
        for k,v in s.headers_: self.send_header(k,v)
        if s.pages:   # ajoutés par Cloudflare Pages à toutes les réponses, nosniff sauf aux redirections
            self.send_header("Access-Control-Allow-Origin", "*"); self.send_header("Referrer-Policy", "strict-origin-when-cross-origin")
            if not loc: self.send_header("X-Content-Type-Options", "nosniff")
        if loc: self.send_header("Location", loc)
        if not (s.pages and loc): self.send_header("Content-Type", ct)
        self.send_header("Content-Length", str(len(body)))
        if not s.pages: self.send_header("Cache-Control", "public, max-age=0, must-revalidate")
        elif not loc: self.send_header("Cache-Control", "no-store" if code==404 else "public, max-age=0, must-revalidate")   # rien sur une redirection
        self.end_headers(); self.wfile.write(body)
    def file(self, fp, code=200):
        body=open(fp,'rb').read()
        if self.server.label and fp.endswith("index.html"):
            body=re.sub(rb'<meta name="build" content="[^"]*"', ('<meta name="build" content="%s"'%self.server.label).encode(), body, count=1)
        ct="text/javascript" if fp.endswith((".js",".mjs")) else "application/manifest+json" if fp.endswith(".webmanifest") else (mimetypes.guess_type(fp)[0] or "application/octet-stream")
        if self.server.pages: ct={"text/javascript":"application/javascript", "text/html":"text/html; charset=utf-8", "text/plain":"text/plain; charset=utf-8"}.get(ct, ct)
        if self.server.pages and fp.endswith(".gz"): ct="application/gzip"
        self.send(code, body, ct)
    def do_GET(self):
        s=self.server
        if s.cut:   # « pas de réseau » : la connexion est fermée sans réponse
            s.log.append((self.path, 0)); self.close_connection=True; return
        u=urllib.parse.urlsplit(self.path); path=urllib.parse.unquote(u.path); q="?"+u.query if u.query else ""
        if not path.startswith(s.prefix) or ".." in path: return self.send(404, b"404")
        rel=path[len(s.prefix):]; fp=os.path.join(s.root, rel)
        if not s.pages:   # GitHub Pages
            if rel=="" or rel.endswith("/"): fp=os.path.join(fp,"index.html")
            return self.file(fp) if os.path.isfile(fp) else self.send(404, b"404")
        # Cloudflare Pages : …/index.html → son dossier, autre …html → sans l'extension (/404 : la page, code 200), absent → 404.html
        if rel=="index.html" or rel.endswith("/index.html"): return self.send(308, loc=path[:-len("index.html")]+q)
        if rel.endswith(".html"): return self.send(308, loc=path[:-len(".html")]+q)
        if rel=="" or rel.endswith("/"): fp=os.path.join(fp,"index.html")
        if rel!="_headers":
            if os.path.isfile(fp): return self.file(fp)
            if os.path.isfile(fp+".html"): return self.file(fp+".html")
        nf=os.path.join(s.root,"404.html")
        return self.file(nf, 404) if os.path.isfile(nf) else self.send(404, b"404")

def serveur(root, prefix, pages):
    s=ThreadingHTTPServer(("127.0.0.1",0), Site); s.daemon_threads=True
    s.root=root; s.prefix=prefix; s.pages=pages; s.log=[]; s.cut=False; s.label=None
    s.headers_=site_headers() if pages else []
    s.origin="http://localhost:%d"%s.server_address[1]
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return s

def attendre(pg, cond, delai=20):   # cond() vraie avant « delai » secondes ? (la page continue pendant ce temps)
    fin=time.time()+delai
    while time.time()<fin:
        try:
            if cond(): return True
        except Exception: pass   # la page est en train de se recharger
        pg.wait_for_timeout(200)
    return False

with sync_playwright() as p:
    b=p.chromium.launch()
    # ---------- 1. appli Store : tout depuis l'APK ----------
    ctx=b.new_context(viewport={'width':412,'height':900}, user_agent=UA_BASE+" TicketsApp/store")
    ctx.add_init_script(CAP); ctx.add_init_script(SPY)
    ext=[]; local=[]
    loc=serve_from(W, "https://localhost/")
    def r1(r):
        u=r.request.url
        if u.startswith("https://localhost/"): local.append(u); return loc(r)
        ext.append(u); return r.abort()
    ctx.route("**/*", r1)
    pg=ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto("https://localhost/"); pg.wait_for_timeout(300)
    pg.evaluate("d=>{localStorage.clear(); for(const k in d) localStorage.setItem(k, JSON.stringify(d[k]));}", data); pg.reload(); pg.wait_for_timeout(1200)
    foot=pg.evaluate("()=>{ var t=''; document.querySelectorAll('.beta-tag').forEach(x=>t+=x.textContent); return t; }")
    tabs=pg.evaluate("()=>[].map.call(document.querySelectorAll('#nav .navi'), b=>b.textContent)")
    check(tabs==["Accueil","Opérations","Budget","À venir","Foyer"], "Store : 5 onglets, sans Bourse %s"%tabs)
    for v in ["list","articles","commun","compte","factures","analyse"]:
        loc_=pg.locator('#nav .navi[data-view="%s"]'%v)
        if loc_.count(): loc_.click(); pg.wait_for_timeout(350)
    pg.locator('#nav .navi[data-view="depenses"]').click(); pg.wait_for_timeout(300); pg.locator('.avtabs .dpsub[data-dp="analyse"]').click(); pg.wait_for_timeout(300)
    print("  goAvancee :", pg.locator("#goAvancee").count(), "vue :", pg.evaluate("()=>document.querySelector('.htitle')&&document.querySelector('.htitle').textContent"))
    if pg.locator("#goAvancee").count(): pg.locator("#goAvancee").click(); pg.wait_for_timeout(800)
    print("  après :", pg.evaluate("()=>document.querySelector('.htitle')&&document.querySelector('.htitle').textContent"), pg.locator("#app").inner_text()[:200].replace("\n"," | "))
    ins=pg.evaluate("()=>JSON.parse(localStorage.getItem('inseeIpc')||'null')")
    check(ins and ins.get("yoy")==1.2 and ins.get("last")=="2026-09", "Store : inflation INSEE lue dans l'APK (insee.json) %s"%(ins and {k:ins[k] for k in ['yoy','last']}))
    t=norm(pg.locator("#app").inner_text())
    check("INSEE sur 12 mois : +1,2" in t or "INSEE sur 12 mois : 1,2" in t, "Store : Analyse avancée compare à l'INSEE")
    # facture PDF : lecteur PDF de l'APK
    pg.locator('#nav .navi[data-view="factures"]').click(); pg.wait_for_timeout(400)
    pg.locator('.avtabs button[data-av="fact"]').click(); pg.wait_for_timeout(400)   # « Importer une facture » : dans le sous-onglet Factures
    pg.locator("#fctImp").click(); pg.wait_for_timeout(300)
    with pg.expect_file_chooser() as fc: pg.locator(".sheet-overlay button", has_text=re.compile("PDF")).first.click()
    fc.value.set_files([os.path.join(HERE,"donnees","facture_edf_fictive.pdf")])
    try: pg.wait_for_selector("#fp-mt", timeout=30000)
    except Exception as e: print("  attente :", e)
    mt=pg.locator("#fp-mt").input_value() if pg.locator("#fp-mt").count() else ""
    check(mt!="" and pg.locator("#fp-four").input_value()=="EDF", "Store : facture PDF lue avec le lecteur de l'APK (EDF, %s €)"%mt)
    check(any("/pdfjs/pdf.min.mjs" in u for u in local) and any("/pdfjs/pdf.worker.min.mjs" in u for u in local), "Store : pdf.js et son worker pris dans l'APK")
    # ticket : ML Kit vide → pas de Tesseract téléchargé
    pg.locator('#nav .navi[data-view="list"]').click(); pg.wait_for_timeout(300)
    fi=pg.locator("input[type=file]#filein, input#filein")
    if fi.count()==0: fi=pg.locator("input[type=file][accept^='image']").first
    pg.evaluate("()=>{ window.__ml.push({lines:[]}); }")
    fi.set_input_files(os.path.join(HERE,"donnees","images","ticket_fictif.jpg"))
    pg.wait_for_timeout(2500)
    check(pg.evaluate("()=>typeof Tesseract")=="undefined", "Store : ML Kit sans résultat → Tesseract n'est pas téléchargé")
    pg.wait_for_timeout(9000)   # la vérification de version partirait à 8 s
    sw=pg.evaluate("()=>window.__sw")
    check(sw["reg"]==0, "Store : pas de service worker %s"%sw)
    check(not any("index.html?v=" in u for u in local), "Store : pas de vérification de version en ligne")
    check(ext==[], "Store : AUCUNE requête hors de l'APK %s"%ext[:6])
    check(not errs, "Store : pas d'erreur %s"%errs[:3])
    pg.screenshot(path=os.path.join(SP,"t90_store.png"))
    ctx.close()

    # ---------- 2. Perso, ancien APK (sans TkOff) : comme avant ----------
    def perso(ua, cap):
        ctx=b.new_context(viewport={'width':412,'height':900}, user_agent=ua)
        if cap: ctx.add_init_script(CAP)
        ctx.add_init_script(SPY)
        reqs=[]; gh=serve_from(ROOT+"/", GH)
        def r2(r):
            u=r.request.url; reqs.append(u)
            return gh(r) if u.startswith(GH) else r.abort()
        ctx.route("**/*", r2)
        pg=ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(GH+"beta/"); pg.wait_for_timeout(300)
        pg.evaluate("d=>{localStorage.clear(); for(const k in d) localStorage.setItem(k, JSON.stringify(d[k]));}", data)
        return ctx, pg, reqs, errs
    ctx, pg, reqs, errs = perso(UA_BASE+" TicketsApp/perso", True)
    pg.reload(); pg.wait_for_timeout(1500)
    sw=pg.evaluate("()=>window.__sw")
    check(sw["reg"]==1 and sw["unreg"]==0, "Perso ancien APK : service worker gardé %s"%sw)
    check(not any("tesseract" in u for u in reqs), "Perso : Tesseract plus chargé au démarrage")
    check(not errs, "Perso ancien APK : pas d'erreur %s"%errs[:3]); ctx.close()

    # ---------- 3. Perso, nouvel APK (TkOff) : pas de service worker, caches vidés ----------
    ctx, pg, reqs, errs = perso(UA_BASE+" TicketsApp/perso TkOff/1", True)
    pg.evaluate("""async()=>{ const c=await caches.open('tickets-shell-v4'); await c.put('%sbeta/', new Response('x')); const d=await caches.open('tickets-cdn-v3'); await d.put('https://cdn.jsdelivr.net/x.js', new Response('y')); }"""%GH)
    pg.reload(); pg.wait_for_timeout(1500)
    sw=pg.evaluate("()=>window.__sw"); ks=pg.evaluate("async()=>await caches.keys()")
    check(sw["reg"]==0 and sw["list"]>=1 and sw["unreg"]>=1, "Perso nouvel APK : service worker retiré %s"%sw)
    check(ks==[], "Perso nouvel APK : anciennes copies du service worker supprimées %s"%ks)
    check(not errs, "Perso nouvel APK : pas d'erreur %s"%errs[:3]); ctx.close()

    # ---------- 4. Navigateur : service worker + ménage des vérifications de version ----------
    ctx, pg, reqs, errs = perso(UA_BASE, False)
    pg.evaluate("""async()=>{ const c=await caches.open('tickets-shell-v4'); await c.put('%sbeta/', new Response('page'));
      for(let i=0;i<5;i++) await c.put('%sbeta/index.html?v='+(1700000000000+i), new Response('v')); await c.put('%sindex.html?v=17', new Response('v')); }"""%(GH,GH,GH))
    pg.reload(); pg.wait_for_timeout(6000)
    sw=pg.evaluate("()=>window.__sw")
    left=pg.evaluate("async()=>{ const c=await caches.open('tickets-shell-v4'); return (await c.keys()).map(k=>k.url); }")
    check(sw["reg"]==1, "Navigateur : service worker enregistré %s"%sw)
    check(left==[GH+"beta/"], "Navigateur : les index.html?v=… retirés de la copie, la page gardée %s"%left)
    pg.wait_for_timeout(4000)
    check(any("index.html?v=" in u for u in reqs), "Navigateur : la vérification de version continue %s"%[u for u in reqs if "localhost" not in u][-8:])
    print("  filein :", pg.evaluate("()=>{ var f=document.getElementById('filein'); return f? (f.outerHTML.slice(0,160)) : 'absent'; }"))
    # ticket dans un navigateur : Tesseract chargé à la demande
    pg.evaluate("()=>{ window.__tess=0; }")
    fi=pg.locator("input#filein")
    if fi.count()==0: fi=pg.locator("input[type=file][accept^='image']").first
    fi.set_input_files(os.path.join(HERE,"donnees","images","ticket_fictif.jpg"))
    pg.wait_for_timeout(2500)
    check(any("tesseract.min.js" in u for u in reqs), "Navigateur : Tesseract téléchargé au premier scan")
    check(pg.locator("#app").inner_text()!="" and not errs, "Navigateur : la fiche s'ouvre malgré le lecteur absent %s"%errs[:3])
    ctx.close()
    b.close()

    # ---------- 5. assemblage : --check voit une copie beta/sw.js différente de sw.js ----------
    with tempfile.TemporaryDirectory() as T:
        for f in ["outils/build.py","sw.js","beta/index.html","beta/sw.js"]:
            os.makedirs(os.path.dirname(os.path.join(T,f)), exist_ok=True); shutil.copy(os.path.join(ROOT,f), os.path.join(T,f))
        shutil.copytree(os.path.join(ROOT,"src"), os.path.join(T,"src"))
        def verif(): return subprocess.run([sys.executable, os.path.join(T,"outils","build.py"), "--check"], capture_output=True, text=True)
        r=verif()
        check(r.returncode==0, "build.py --check : réussit sur le dépôt tel quel (code %d) %s"%(r.returncode, r.stdout.strip().replace("\n"," | ")))
        with open(os.path.join(T,"beta","sw.js"),"a",encoding="utf-8") as f: f.write("\n// copie modifiée\n")
        r=verif()
        check(r.returncode==1 and "beta/sw.js : différent" in r.stdout, "build.py --check : échoue si beta/sw.js diffère de sw.js (code %d) %s"%(r.returncode, r.stdout.strip().replace("\n"," | ")))

    old=serveur(ROOT, "/Tickets-/", False); new=serveur(BETA, "/", True)
    b=p.chromium.launch(args=["--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE localhost"])   # aucune requête ne sort
    NAVS="()=>document.querySelectorAll('#nav .navi').length"
    INJECT="d=>{localStorage.clear(); for(const k in d) localStorage.setItem(k, JSON.stringify(d[k]));}"
    BUILD="()=>(document.querySelector('meta[name=build]')||{}).content"

    # ---------- 6. Perso (TkOff) à la nouvelle adresse : version lue à travers la redirection, pas de boucle ----------
    ctx=b.new_context(viewport={'width':412,'height':900}, user_agent=UA_BASE+" TicketsApp/perso TkOff/1")
    ctx.add_init_script(CAP); ctx.add_init_script(SPY)
    pg=ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(new.origin+"/"); pg.wait_for_selector("#nav .navi")
    pg.evaluate(INJECT, data)
    n0=len(new.log); pg.reload(); pg.wait_for_selector("#nav .navi")
    def pages(): return [u for u,c in new.log[n0:] if u=="/" or (u.startswith("/?") and not u.startswith("/?v="))]   # ouvertures de la page
    def verifs(code, debut): return [u for u,c in new.log[n0:] if u.startswith(debut) and c==code]
    ok=attendre(pg, lambda: verifs(200,"/?v="), 30)
    check(ok and verifs(308,"/index.html?v="), "Perso nouvelle adresse : index.html?v=… redirigé (308) puis lu (200) %s"%new.log[n0:][-4:])
    pg.evaluate("()=>{ window.__meme=1; }"); pg.wait_for_timeout(4000)
    check(len(pages())==1 and pg.evaluate("()=>window.__meme")==1, "Perso nouvelle adresse : même étiquette, aucun rechargement %s"%pages())
    def revenir():   # plus d'une minute après, retour dans l'appli : nouvelle vérification
        k=len(verifs(200,"/?v=")); pg.clock.fast_forward("01:05"); pg.evaluate("()=>window.dispatchEvent(new Event('focus'))")
        return k
    avant=pg.evaluate(BUILD); new.label="31/12 23:59"; revenir()
    ok=attendre(pg, lambda: pg.evaluate(BUILD)==new.label and not pg.evaluate("()=>window.__meme||0") and pg.evaluate(NAVS)>0)
    check(ok and len(pages())==2, "Perso nouvelle adresse : nouvelle étiquette (%s → %s), un rechargement %s"%(avant, new.label, pages()))
    k=len(verifs(200,"/?v="))
    pg.evaluate("()=>{ window.__meme=2; }")
    ok=attendre(pg, lambda: len(verifs(200,"/?v="))>k, 30)   # celle de 8 s après le rechargement
    k=revenir(); ok2=attendre(pg, lambda: len(verifs(200,"/?v="))>k)
    pg.wait_for_timeout(4000)
    check(ok and ok2 and len(pages())==2 and pg.evaluate("()=>window.__meme")==2, "Perso nouvelle adresse : deux vérifications de plus, aucun autre rechargement %s"%pages())
    sw=pg.evaluate("()=>window.__sw")
    check(sw["reg"]==0 and not ctx.service_workers and not any(u.startswith("/sw.js") for u,c in new.log), "Perso nouvelle adresse : aucun service worker enregistré %s"%sw)
    check(not errs, "Perso nouvelle adresse : pas d'erreur %s"%errs[:3])
    ctx.close(); new.label=None

    # ---------- 7. le site : en-têtes et page introuvable ----------
    ctx=b.new_context(viewport={'width':412,'height':900}, user_agent=UA_BASE)
    pg=ctx.new_page()
    h=pg.goto(new.origin+"/").headers
    hsts=h.get("strict-transport-security","")
    check(hsts.startswith("max-age=") and int(re.match(r"max-age=(\d+)",hsts).group(1))>0 and "includesubdomains" not in hsts.lower(), "Site : HTTPS obligatoire sans includeSubDomains (%s)"%hsts)
    check("frame-ancestors 'none'" in h.get("content-security-policy",""), "Site : pas d'affichage dans le cadre d'un autre site (%s)"%h.get("content-security-policy"))
    check("noindex" in h.get("x-robots-tag",""), "Site : pas d'indexation (%s)"%h.get("x-robots-tag"))
    r=pg.goto(new.origin+"/fichier-invente.txt"); html=r.text()
    check(os.path.isfile(BETA+"404.html") and r.status==404 and "Page introuvable" in html, "Site : fichier absent → 404.html avec le code 404 (%d)"%r.status)
    check('name="build"' not in html and "<script" not in html.lower(), "Site : la page 404 n'est pas l'appli et n'a pas de script")
    ctx.close()

    # ---------- 8. navigateur, vrai service worker : ouverture et réouverture sans réseau aux deux adresses ----------
    start=json.load(open(BETA+"manifest.webmanifest", encoding="utf-8"))["start_url"]
    for nom, srv, base in [("ancienne adresse", old, old.origin+"/Tickets-/beta/"), ("nouvelle adresse", new, new.origin+"/")]:
        ctx=b.new_context(viewport={'width':412,'height':900}, user_agent=UA_BASE)
        ctx.add_init_script("try{ sessionStorage.setItem('ouvertures', +sessionStorage.getItem('ouvertures')+1); }catch(e){}")   # la fausse horloge masque performance.getEntries
        pg=ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(base)
        # à la première visite, la prise en main par le service worker recharge la page
        ok=attendre(pg, lambda: pg.evaluate("()=>!!navigator.serviceWorker.controller && +sessionStorage.getItem('ouvertures')>=2 && document.querySelectorAll('#nav .navi').length>0"), 30)
        check(ok, "Navigateur, %s : service worker actif et appli rechargée"%nom)
        pg.evaluate(INJECT, data); pg.reload(); pg.wait_for_selector("#nav .navi")
        attendre(pg, lambda: pg.evaluate("async()=>!!(await caches.match(location.href))"), 10)
        lire="""async()=>{ const out=[]; for(const n of await caches.keys()){ const c=await caches.open(n); for(const k of await c.keys()){ const r=await c.match(k); out.push([new URL(k.url).pathname, r.redirected]); } } return out; }"""
        cache=pg.evaluate(lire)
        check(cache and not [u for u,red in cache if red], "Navigateur, %s : aucune réponse redirigée dans la copie %s"%(nom, cache))
        srv.cut=True; k=len(srv.log)
        check(pg.evaluate("()=>fetch('./absent-de-la-copie.txt').then(()=>false, ()=>true)"), "Navigateur, %s : le réseau est bien coupé"%nom)
        start_url=urllib.parse.urljoin(base+"manifest.webmanifest", start)
        for quoi, go in [("rechargement", lambda: pg.reload()), ("start_url du manifeste (%s)"%start, lambda: pg.goto(start_url)), ("index.html", lambda: pg.goto(base+"index.html"))]:
            vu=None
            try:
                pg.evaluate("()=>{ window.__vieux=1; }"); go()
                pg.wait_for_selector("#nav .navi", timeout=10000)
                vu=pg.evaluate("()=>({neuf:!window.__vieux, tabs:document.querySelectorAll('#nav .navi').length, n:(JSON.parse(localStorage.getItem('entries')||'[]')).length})")
            except Exception as e: vu=str(e).split("\n")[0]
            check(isinstance(vu,dict) and vu["neuf"] and vu["tabs"]>=5 and vu["n"]==2, "Navigateur, %s : sans réseau, %s rouvre l'appli et ses données %s"%(nom, quoi, vu))
        # ancienne installation : seule …/index.html est dans la copie (la start_url d'avant le 22/12)
        pg.evaluate("""async(b)=>{ for(const n of await caches.keys()){ const c=await caches.open(n), r=await c.match(b); if(r){ await c.put(b+'index.html', r); await c.delete(b); } } }""", base)
        try: pg.evaluate("()=>{ window.__vieux=1; }"); pg.goto(base); pg.wait_for_selector("#nav .navi", timeout=10000); vu=pg.evaluate("()=>!window.__vieux")
        except Exception as e: vu=str(e).split("\n")[0]
        check(vu is True, "Navigateur, %s : sans réseau, copie d'index.html seule, l'adresse du dossier s'ouvre %s"%(nom, vu))
        check(any(c==0 for u,c in srv.log[k:]), "Navigateur, %s : le serveur a bien refusé les requêtes"%nom)
        check(not errs, "Navigateur, %s : pas d'erreur %s"%(nom, errs[:3]))
        ctx.close(); srv.cut=False
    b.close()
    old.shutdown(); new.shutdown()
print("\n%d échec(s)"%len(fails))
for f in fails: print(" -", f)
