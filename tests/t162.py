# Déménagement, répétition à blanc (22/12, ticket 2/6) : sauvegarde complète chiffrée à l'ancienne adresse, restauration à la nouvelle, vide.
# Un seul téléphone (même navigateur, appli Perso) et deux adresses, servies ici sans réseau : les données de l'une ne sont pas visibles de l'autre,
# mais la partie Android (faux TicketsNative, tenu par le test) garde ses réglages, Drive compris. Suit l'étape 5 du plan du 27/11.
# 1. ancienne adresse : foyer (Marie en modification), 3 comptes, Bourse, photos d'origine, tous les réglages ; sauvegarde ZIP chiffrée ;
# 2. nouvelle adresse vide : aucune sauvegarde Drive (driveStage) avant la restauration, même en quittant l'appli ;
# 3. restauration : mêmes tickets, photos d'origine (octet pour octet ; les petites sont refaites), soldes, épargne et Bourse ; toutes les clés comparées à PERDUES ;
# 4. foyer revenu avec le code de secours : Marie, sans nouveau QR code, reçoit un ticket ajouté, et le sien arrive.
# 5. secours : sauvegarde complète « Sans chiffrement », code de Drive différent de celui du foyer, restaurée sur une autre appli vide :
#    aucun code pour l'ouvrir ; pour le foyer, le code de Drive est refusé, celui du foyer accepté.
# Une clé perdue qui n'est pas dans PERDUES fait échouer le test (parmi celles posées ici ou créées par l'appli : une nouvelle clé est à ajouter aux données). Données inventées, relais local.
import sys, os, json, hashlib, subprocess, tempfile, urllib.request, zipfile
HERE=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.dirname(HERE)
SP=(sys.argv[1] if len(sys.argv)>1 else HERE)
src=open(os.path.join(HERE,'foyer_base.py'),encoding='utf-8').read()
exec(src.split("with sync_playwright() as p:")[0])
TMP=tempfile.mkdtemp(); PAGE=os.path.join(TMP, "index.html")   # copie de test : expose les calculs de l'appli (window.__tkEval)
subprocess.check_call([sys.executable, os.path.join(ROOT, "outils", "build.py"), "--test", PAGE], stdout=subprocess.DEVNULL)
OLD="https://bpierrardmail-cyber.github.io/Tickets-/beta/"; NEW="https://app.bpierrard.fr/"

# ----- Ce que la sauvegarde ne garde pas (constaté le 22/12) -----
PERDUES={
  # prévu par le plan du 27/11, étape 5, point 8
  "lockCfg":"plan : code et empreinte", "ecranPrive":"plan : Écran privé", "rappels":"plan : Rappels", "affichage":"plan : Affichage", "driveCfg":"plan : Google Drive",
  # absent du plan
  "driveUndo":"DONNÉES : « Annuler la restauration » Drive (copie d'avant, 30 jours)", "driveSec":"code de Drive (celui du foyer en général ; revient avec le foyer)",
  "corbeille":"DONNÉES : tickets supprimés depuis moins de 30 jours", "lastImport":"« Annuler le dernier import »",
  "personView":"filtre par personne", "recBy":"Analyse : dépenses qui reviennent par…", "avPer":"Analyse avancée : période", "artProd":"Articles : affichage",
  "anChart":"dernier graphique ouvert", "comChart":"dernier graphique ouvert", "cptChart":"dernier graphique ouvert", "comRange":"Foyer : période du graphique",
  "comDet":"Foyer : détail déplié", "comFcOpen":"Foyer : section dépliée", "comPpOpen":"Foyer : section dépliée", "menuSub":"dernier sous-onglet du menu", "pgPos":"page des petits graphiques",
  # refait tout seul ou sans effet
  "lastBackup":"date de la dernière sauvegarde", "lastBackupFull":"date de la dernière sauvegarde", "driveSig":"empreinte du dernier envoi Drive",
  "rappelsBud":"alertes de budget déjà envoyées", "welcomeSeen":"accueil déjà vu",
}
import datetime; M=datetime.date.today().strftime("%Y-%m")   # vraie heure (relais local)
def T(i, d, m, x, qui="Benoit", **k): return dict({"id":i,"date":d,"marchand":m,"montant":x,"categorie":"Alimentation","payePar":qui,"articles":[]}, **k)
GARDEES={
  "devise":"EUR", "personnes":[{"nom":"Marie"},{"nom":"Léa"}],
  "comptes":[{"key":"Benoit","nom":"Compte courant","payer":"Benoit","main":True},{"key":"marie","nom":"Compte Marie","payer":"Marie"},{"key":"lea","nom":"Compte jeune Léa","payer":"Léa"}],
  "entries":[T(101,"2026-10-05","Épicerie inventée",42.5, articles=[{"label":"PATES","prix":2.5,"produit":"Pâtes"},{"label":"DIVERS","prix":40,"produit":"Courses","commun":True}]),
    T(102,"2026-10-06","Pharmacie inventée",18.2,"Marie",categorie="Santé"), T(103,"2026-10-07","Cinéma inventé",12.5,"Léa",categorie="Loisirs"),
    T(104,M+"-01","Marché inventé",31.4), T(105,M+"-01","Boulangerie inventée",6.35,pay="esp",liq={"k":"Benoit","m":M,"a":6.35}), T(106,M+"-01","Garage inventé",120,compte="marie")],
  "virements":[{"id":201,"person":"lea","month":"2026-10","label":"Argent de poche","montant":40,"done":True},{"id":202,"person":"Benoit","month":"2026-10","label":"Salaire","montant":2100,"done":True},{"id":203,"person":"marie","month":M,"label":"Salaire","montant":1800,"done":True}],
  "virRec":[{"id":251,"person":"lea","label":"Argent de poche","note":"","montant":40,"from":M,"to":M,"made":[M]}],
  "epargne":[{"id":301,"nom":"Livret A","vals":{"2026-10":1500,M:1650}},{"id":302,"nom":"Tirelire","owner":"Léa","vals":{"2026-10":80}}],
  "fraisCommuns":[{"id":401,"label":"Loyer","montant":800,"personne":"Commun","recurrent":True,"startMonth":"2026-10","doneMonths":["2026-10"],"jour":5},{"id":402,"label":"Cantine","montant":60,"personne":"Léa","recurrent":True,"startMonth":"2026-10","doneMonths":[]}],
  "provisions":[{"id":451,"nom":"Eau","mensuel":20,"soldeInitial":30,"startMonth":"2026-10","prelevements":[],"noFrais":True}],
  "factures":[{"id":471,"four":"Eau inventée","type":"eau","date":"2026-10-12","montant":61.2,"src":"pdf"}], "factAlias":{"eau inventee":"Eau inventée"}, "factAppris":{"eau inventee":{"amt":{"a":["total","a","payer"]}}},
  "soldeInit":{"lea":{"2026-09":150},"Benoit":{"2026-09":1000},"marie":{"2026-09":420}}, "argentMois":{}, "liquideMois":{"Benoit":{M:50}},
  "bourse":[{"id":501,"nom":"PEA inventé","vals":{"2026-10":{"capital":1000,"valeur":1200},M:{"capital":1100,"valeur":1345.67,"cash":25}}},{"id":502,"nom":"Compte-titres inventé","vals":{M:{"capital":300,"valeur":280.5}}}],
  "bourseHist":[{"t":1790000000000,"v":1200}],
  "budgets":{"Alimentation":400}, "budgetsP":{"Léa":{"Loisirs":30}}, "communParts":{"Benoit":50,"Marie":50,"Léa":0}, "comProd":False, "commRemb":[{"id":601,"month":"2026-10","from":"Marie","to":"Benoit","montant":100,"date":"2026-10-20"}], "commBalFrom":"2026-10",
  "groupes":[{"id":651,"nom":"Week-end inventé","membres":["Benoit","Marie"],"dep":[{"id":1,"date":"2026-10-10","label":"Gîte","montant":90,"payePar":"Benoit"}],"rembs":[]}],
  "releve":[{"d":"2026-10-05","n":"EPICERIE INVENTEE","a":-42.5,"k":"Benoit","c":1,"i":1}], "appris":{"Benoit":{"pates":"Pâtes"}}, "tkAppris":{"epicerie inventee":{"amt":{"a":["total"]}}}, "tkMag":{"t:0100000000":"Épicerie inventée"},
  "photoKeep":5, "simThreshold":20, "cptChartDef":"solde", "comChartDef":"rep", "anChartDef":"cat", "artChartDef":"prod", "bView":"mois", "bChartMode":"val", "cptRange":"12", "adRange":"12", "compteSel":"marie", "homeScope":"moi", "cptLiq":False, "anFrais":True, "ocrKey":"inventee", "offlineReady":True,
}
REGLAGES={"ecranPrive":True, "rappels":{"on":True,"h":19,"frais":True,"vir":False,"bud":True,"bk":True}, "affichage":"detail", "driveCfg":{"on":True,"email":"alex.test@example.com","since":1790000000000},
  "corbeille":[{"e":T(190,"2026-10-09","Ticket jeté inventé",9.9),"at":datetime.datetime.now().isoformat()+"Z","ph":""}], "lastImport":{"id":1,"acct":"Benoit","at":"2026-10-10","file":"releve_invente.csv","n":1},
  "personView":"moi", "recBy":"mag", "avPer":"12", "artProd":False, "anChart":"cat", "comChart":"rep", "cptChart":"solde", "comRange":"12", "comDet":True, "comFcOpen":True, "comPpOpen":True, "menuSub":"sauv", "pgPos":{"x":1}, "rappelsBud":{"x":"2026-10"}, "welcomeSeen":1}

NATIF="""(function(){ function py(k, v){ try{ return window.__natif(k, location.origin, v||null); }catch(e){} }
  var st={ on:true, email:'alex.test@example.com', wifi:false, keepD:30, keepM:12, keepY:5, lastOk:0, lastSize:0, pendingSince:0, count:1, err:'' };
  window.Capacitor={ isNativePlatform:function(){ return true; }, Plugins:{ TicketsNative:{
    driveConnect:function(){ py('connect'); return Promise.reject({ message:'pas dans ce test' }); }, driveSetup:function(o){ py('setup', o); return Promise.resolve(st); },
    driveStatus:function(){ return Promise.resolve(st); }, driveStage:function(o){ py('stage', { n:o.n }); return Promise.resolve(st); }, driveSendNow:function(){ py('send'); return Promise.resolve(st); },
    widgetData:function(){ return Promise.resolve(); }, launchTarget:function(){ return Promise.resolve({ target:null }); } } } }; })();"""
TOUT="()=>{ const o={}; for(let i=0;i<localStorage.length;i++){ const k=localStorage.key(i); o[k]=JSON.parse(localStorage.getItem(k)); } return o; }"
MET_PHOTOS="""async L=>{ const db=await new Promise((r,j)=>{ const q=indexedDB.open('ticketsdb'); q.onsuccess=()=>r(q.result); q.onerror=()=>j(q.error); });
  const blob=async u=>await (await fetch(u)).blob(); const R=[]; for(const x of L) R.push([x.id, x.mini, await Promise.all(x.pages.map(blob))]);
  await new Promise((r,j)=>{ const tx=db.transaction(['photos','orig'],'readwrite'); for(const [id,m,b] of R){ tx.objectStore('photos').put(m, id); if(b.length) tx.objectStore('orig').put({ b:b, s:b.reduce((n,x)=>n+x.size,0) }, id); } tx.oncomplete=r; tx.onerror=()=>j(tx.error); }); db.close(); }"""
LIT_PHOTOS="""async ()=>{ const db=await new Promise((r,j)=>{ const q=indexedDB.open('ticketsdb'); q.onsuccess=()=>r(q.result); q.onerror=()=>j(q.error); });
  const lit=s=>new Promise((r,j)=>{ const o={}, q=db.transaction(s).objectStore(s).openCursor(); q.onsuccess=()=>{ const c=q.result; if(c){ o[c.key]=c.value; c.continue(); } else r(o); }; q.onerror=()=>j(q.error); });
  const mini=await lit('photos'), orig=await lit('orig'), out={ mini:Object.keys(mini).sort(), orig:{} }; db.close();
  for(const k in orig) out.orig[k]=await Promise.all(orig[k].b.map(async b=>b.type+':'+[...new Uint8Array(await crypto.subtle.digest('SHA-256', await b.arrayBuffer()))].map(x=>x.toString(16).padStart(2,'0')).join('')));
  return out; }"""
CHIFFRES="""(function(){ var o={ tickets:state.entries.length, soldes:{}, epargne:{}, bourse:bourseTotalLive(), photos:photoEntries().length };
  ['2026-10','%s'].forEach(function(m){ comptes.forEach(function(c){ o.soldes[c.nom+' '+m]=acctFigures(c.key, m); }); o.epargne[m]=epTotalAtM(m); }); return o; })()""" % M
def jpg(txt, ext=".jpg"):
    im=np.full((900, 600, 3), 235, np.uint8); cv2.putText(im, txt, (30, 450), cv2.FONT_HERSHEY_SIMPLEX, 1.6, (30, 30, 30), 3)
    return "data:image/%s;base64,"%("png" if ext==".png" else "jpeg")+base64.b64encode(cv2.imencode(ext, im)[1].tobytes()).decode()
def quitte(pg):   # l'appli passe en arrière-plan, puis revient
    for h in (True, False):
        pg.evaluate("h=>{ Object.defineProperty(document,'hidden',{configurable:true,get:()=>h}); Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>h?'hidden':'visible'}); document.dispatchEvent(new Event('visibilitychange')); }", h); pg.wait_for_timeout(1500)
    unlock(pg)
def sheet(pg): return pg.locator(".sheet-overlay").last.inner_text() if pg.locator(".sheet-overlay").count() else ""
def menu_sauv(pg): pg.locator("#hmenu").click(); pg.wait_for_timeout(400); pg.locator('.mnsub[data-ms="sauv"]').click(); pg.wait_for_timeout(400)

with sync_playwright() as p:
    # le relais local remplace le vrai, public : sans cette option, Chromium interdit à ces deux adresses de joindre localhost
    b=p.chromium.launch(args=["--disable-features=LocalNetworkAccessChecks"]); errs=[]; natif=[]; dehors=[]; msgs=[]
    urllib.request.urlopen(API+"/__test/reset").read()
    ctx=b.new_context(viewport={'width':412,'height':900}, accept_downloads=True, user_agent="Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/130 Mobile TicketsApp/perso TkOff/1")
    ctx.expose_function("__natif", lambda k, o, v: natif.append((k, o, v))); ctx.add_init_script(NATIF)
    def sert(r):
        u=r.request.url.split("?")[0].split("#")[0]
        if u.startswith(API): return r.continue_()
        base=OLD if u.startswith(OLD) else (NEW if u.startswith(NEW) else None)
        if u.startswith(("data:","blob:")): return r.continue_()
        if not base: dehors.append(u); return r.abort()
        n=u[len(base):] or "index.html"; f=PAGE if n=="index.html" else os.path.join(ROOT, "beta", n)
        if not os.path.isfile(f): return r.fulfill(status=404, body="")
        ct={".html":"text/html; charset=utf-8",".js":"application/javascript",".jpg":"image/jpeg"}.get(os.path.splitext(f)[1], "application/octet-stream")
        r.fulfill(status=200, body=open(f,"rb").read(), headers={"Content-Type":ct})
    ctx.route("**/*", sert)
    def restauree(pg, tag, d):   # aucune clé laissée de côté, et le réglage « Articles partagés » désactivé reste désactivé
        m=[x for t, x in msgs if t==tag and "Sauvegarde restaurée" in x]
        check(len(m)==1 and "laissé de côté" not in m[0], tag+" : restaurée sans « Illisible, laissé de côté »"+("" if len(m)==1 and "laissé de côté" not in m[0] else " : %s"%m))
        check(d.get("comProd") is False and pg.evaluate("()=>window.__tkEval('commProdOn()')") is False, tag+" : « Articles partagés » revient désactivé")
    def tel(url, tag, c=None):
        pg=(c or ctx).new_page(); pg.on('pageerror', lambda e: errs.append(tag+": "+str(e))); pg.on('dialog', lambda d: (msgs.append((tag, d.message)), d.accept())); pg.goto(url); pg.wait_for_timeout(1500); return pg
    # ---------- 1. ancienne adresse
    O=tel(OLD, "ancienne")
    O.evaluate("d=>{ localStorage.clear(); for(const k in d) localStorage.setItem(k, JSON.stringify(d[k])); }", dict(GARDEES, askName=False, foyerApi=API)); O.reload(); O.wait_for_timeout(1500)
    open_foyer(O); O.locator("#fyNew").click(); O.wait_for_timeout(300); O.locator(".ui-yes").click(); setup_lock(O)
    code=O.locator(".sheet-overlay .fy-code").inner_text().strip(); btn(O, "Je l'ai noté"); O.wait_for_timeout(800)
    if O.locator(".sheet-overlay button", has_text="Plus tard").count(): O.locator(".sheet-overlay button", has_text="Plus tard").click(); O.wait_for_timeout(300)
    open_foyer(O); O.locator("#fyAdd").click(); O.wait_for_timeout(300); O.locator('[data-n="Marie"]').click(); O.wait_for_timeout(150)
    O.locator('[data-q="w"]').click(); O.wait_for_timeout(150); O.locator("#fyOk").click(); O.wait_for_timeout(1500)
    inv=read_qr(O, "t162_qr.png"); O.locator(".ui-no").last.click(); O.wait_for_timeout(300)
    F=new_page(b, errs, "Marie"); F.on('dialog', lambda d: d.accept())
    F.evaluate("a=>{ localStorage.clear(); localStorage.setItem('foyerApi', JSON.stringify(a)); }", API); F.reload(); F.wait_for_timeout(1200); btn(F, "Rejoindre un foyer (QR code)")
    F.locator("#fyPaste").fill(inv); F.locator("#fyGo").click(); F.wait_for_timeout(1500); setup_lock(F); F.wait_for_timeout(1500)
    if F.locator(".ui-no").count(): F.locator(".ui-no").last.click()
    O.evaluate("d=>{ for(const k in d) localStorage.setItem(k, JSON.stringify(d[k])); }", dict(REGLAGES, driveSec=ls(O,"fyCfg")["sec"], driveUndo={"at":int(time.time()*1000),"dump":{"_app":"tickets","_version":1,"data":{"entries":[]}}}))
    O.evaluate(MET_PHOTOS, [{"id":"101","mini":jpg("mini"),"pages":[jpg("page 1"),jpg("page 2")]},{"id":"104","mini":jpg("mini"),"pages":[jpg("page", ".png")]},{"id":"102","mini":jpg("ancienne"),"pages":[]}])
    reload(O, 3500); reload(F, 3000)
    mid=(ls(F,"fyCfg") or {}).get("mid"); km=(ls(F,"fyCfg") or {}).get("km")
    check(len(ls(F,"entries") or [])>=1 and mid, "Marie a rejoint le foyer")
    quitte(O); check([x for x in natif if x[0]=="stage" and x[1] in OLD], "ancienne adresse : en quittant l'appli, une sauvegarde Drive part (le faux Android marche)")
    menu_sauv(O); O.locator(".mn-pg .dr-row", has_text="Sauvegarde complète").first.click(); O.wait_for_timeout(500)
    with O.expect_download(timeout=30000) as dl: O.locator(".sheet-overlay button", has_text="Chiffrée avec mon code").first.click()
    ZIP=os.path.join(TMP, dl.value.suggested_filename); dl.value.save_as(ZIP); O.wait_for_timeout(1000)
    A=O.evaluate(TOUT); phA=O.evaluate(LIT_PHOTOS); cA=O.evaluate("c=>window.__tkEval(c)", CHIFFRES)
    check(ZIP.endswith("-chiffree.zip") and cA["tickets"]==6 and cA["photos"]==3, "sauvegarde complète chiffrée faite : 6 tickets, 3 tickets avec photo")
    # 2e sauvegarde, sans chiffrement, avec un autre code pour Drive (activé avec le code d'anciennes sauvegardes)
    SEC2=bytes(range(1, 17)); CODE2=base64.b32encode(SEC2).decode().rstrip("="); put(O, "driveSec", base64.urlsafe_b64encode(SEC2).decode().rstrip("="))
    menu_sauv(O); O.locator(".mn-pg .dr-row", has_text="Sauvegarde complète").first.click(); O.wait_for_timeout(500)
    with O.expect_download(timeout=30000) as dl: O.locator(".sheet-overlay button", has_text="Sans chiffrement").first.click()
    CLAIR=os.path.join(TMP, "clair-"+dl.value.suggested_filename); dl.value.save_as(CLAIR); O.wait_for_timeout(500)
    dj=json.loads(zipfile.ZipFile(CLAIR).read("data.json")); check(not dj.get("_enc") and len(dj["data"]["entries"])==6 and "driveSec" not in dj["data"], "2e sauvegarde complète, sans chiffrement : lisible, sans le code de Drive")
    O.close()   # le nouvel APK remplace l'ancien : l'ancienne adresse ne s'ouvre plus
    # ---------- 2. nouvelle adresse, vide
    n0=len(natif); N=tel(NEW, "nouvelle")
    check(not N.evaluate(TOUT).get("entries") and "Je commence" in sheet(N), "nouvelle adresse : l'appli s'ouvre vide, comme au premier démarrage")
    N.evaluate("a=>localStorage.setItem('foyerApi', JSON.stringify(a))", API); quitte(N); N.reload(); N.wait_for_timeout(1500)
    btn(N, "Je commence"); N.locator(".sheet-overlay input").last.fill("Benoit"); N.locator('.sheet-overlay button[type="submit"]').last.click(); N.wait_for_timeout(1500)
    quitte(N); N.reload(); N.wait_for_timeout(1500); quitte(N)
    check(not [x for x in natif[n0:] if x[0] in ("stage","setup","send")], "appli vide, quittée trois fois : aucune sauvegarde Drive envoyée, réglages Drive d'Android intacts")
    # ---------- 3. restauration
    menu_sauv(N)
    with N.expect_file_chooser() as fc: N.locator('.mn-pg .dr-row[data-k="restore"]').click()
    fc.value.set_files(ZIP); N.wait_for_timeout(1500); check("code de secours" in sheet(N), "restaurer le ZIP : le code de secours est demandé")
    N.locator(".sheet-overlay input").last.fill(code); N.locator('.sheet-overlay button[type="submit"]').last.click()
    setup_lock(N); N.wait_for_timeout(2500)
    check("Ton foyer est revenu" in sheet(N), "le foyer revient avec le code de secours")
    if N.locator(".sheet-overlay .ui-yes").count(): N.locator(".sheet-overlay .ui-yes").last.click(); N.wait_for_timeout(500)
    B=N.evaluate(TOUT); phB=N.evaluate(LIT_PHOTOS); cB=N.evaluate("c=>window.__tkEval(c)", CHIFFRES)
    check(cA["tickets"]==cB["tickets"] and A["entries"]==B["entries"], "mêmes tickets (%d et %d)"%(cA["tickets"], cB["tickets"]))
    check({k:len(v) for k,v in phA["orig"].items()}=={"101":2,"104":1} and cA["photos"]==cB["photos"] and phA["mini"]==phB["mini"] and phA["orig"]==phB["orig"], "mêmes photos : 3 pages d'origine octet pour octet, petites photos présentes"+("" if phA==phB else " : %s / %s"%(phA, phB)))
    check(cA["soldes"]==cB["soldes"] and len(cA["soldes"])==6, "mêmes soldes des 3 comptes, en octobre et ce mois-ci"+("" if cA["soldes"]==cB["soldes"] else " : %s / %s"%(cA["soldes"], cB["soldes"])))
    check(cA["epargne"]==cB["epargne"], "même total d'épargne %s"%cB["epargne"]); check(cA["bourse"]==cB["bourse"] and abs(cB["bourse"]-1651.17)<0.01, "même valeur de la Bourse (%s)"%cB["bourse"])
    restauree(N, "nouvelle", B)
    # clés
    perdues=[k for k in A if k not in B]; chg=[k for k in A if k in B and A[k]!=B[k]]
    print("  clés avant : %d · perdues : %s"%(len(A), ", ".join(sorted(perdues)))); print("  différentes : "+", ".join(sorted(chg))); print("  nouvelles : "+", ".join(sorted(k for k in B if k not in A)))
    refaites={"lockCfg","menuSub"}   # perdues, mais déjà refaites ici : nouveau code choisi, menu ouvert pour restaurer
    check(set(PERDUES)<=set(A), "toutes les clés de la liste PERDUES existaient avant"+"".join(" · "+k for k in PERDUES if k not in A))
    check(set(perdues)==set(PERDUES)-refaites, "clés perdues : exactement la liste écrite"+"".join(" · "+k for k in set(perdues)^(set(PERDUES)-refaites)))
    check(set(chg)<={"fyBk","fyCfg","fyPubH"}|refaites, "toutes les autres clés reviennent identiques (sauf l'état technique du foyer)"+"".join(" · "+k for k in chg))
    # ---------- 4. foyer
    c=B.get("fyCfg") or {}; m=(c.get("members") or {}).get(mid) or {}
    check(c.get("role")=="owner" and c.get("fid")==A["fyCfg"]["fid"] and m.get("km")==km, "même foyer, Marie dans les membres avec la même clé")
    m0=A["fyCfg"]["members"][mid]; check(all(m.get(k)==m0.get(k) for k in ("name","role","tabs","ed","accts","tk")), "Marie garde ses droits (onglets, comptes, modification)")
    N.evaluate("e=>{ const L=JSON.parse(localStorage.getItem('entries')); L.push(e); localStorage.setItem('entries', JSON.stringify(L)); }", T(900, M+"-02", "Librairie inventée", 14.2)); reload(N, 4000); reload(F, 3500)
    check(900 in [x["id"] for x in ls(F,"entries")] and (ls(F,"fyCfg") or {}).get("km")==km, "Marie, sans nouveau QR code, reçoit le ticket ajouté à la nouvelle adresse")
    F.evaluate("e=>{ const L=JSON.parse(localStorage.getItem('entries')); L.push(e); localStorage.setItem('entries', JSON.stringify(L)); }", T(901, M+"-02", "Fleuriste inventé", 22, "Marie")); reload(F, 4000); reload(N, 4000)
    check(901 in [x["id"] for x in ls(N,"entries")], "un ticket de Marie arrive à la nouvelle adresse")
    quitte(N); check(not [x for x in natif[n0:] if x[0]=="stage"], "après la restauration, Drive reste arrêtée : à réactiver à la main (plan, étape 5, point 8)")
    N.evaluate("()=>window.Capacitor.Plugins.TicketsNative.driveStage({ n:0 })"); N.wait_for_timeout(300)
    check([x for x in natif[n0:] if x[0]=="stage" and x[1] in NEW], "témoin : un envoi Drive à la nouvelle adresse aurait bien été vu")
    # ---------- 5. secours : la sauvegarde sans chiffrement
    N.close(); c2=b.new_context(viewport={'width':412,'height':900}, user_agent="Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/130 Mobile TicketsApp/perso TkOff/1")
    c2.expose_function("__natif", lambda k, o, v: natif.append((k, o, v))); c2.add_init_script(NATIF); c2.route("**/*", sert); S=tel(NEW, "secours", c2)
    S.evaluate("a=>localStorage.setItem('foyerApi', JSON.stringify(a))", API); S.reload(); S.wait_for_timeout(1500)
    btn(S, "Je commence"); S.locator(".sheet-overlay input").last.fill("Benoit"); S.locator('.sheet-overlay button[type="submit"]').last.click(); S.wait_for_timeout(1500); S.reload(); S.wait_for_timeout(1500)
    menu_sauv(S)
    with S.expect_file_chooser() as fc: S.locator('.mn-pg .dr-row[data-k="restore"]').click()
    fc.value.set_files(CLAIR); S.wait_for_timeout(3000); t=sheet(S)
    check("ton foyer partagé" in t.lower() and "Sauvegarde chiffrée" not in t, "sans chiffrement : aucun code pour l'ouvrir, un code seulement pour le foyer")
    S.locator(".sheet-overlay input").last.fill(CODE2); S.locator('.sheet-overlay button[type="submit"]').last.click(); S.wait_for_timeout(1200)
    check("n'ouvre pas ce foyer" in sheet(S), "le code de Drive, différent, est refusé pour le foyer")
    S.locator(".sheet-overlay input").last.fill(code); S.locator('.sheet-overlay button[type="submit"]').last.click(); setup_lock(S); S.wait_for_timeout(2500)
    D=S.evaluate(TOUT); phD=S.evaluate(LIT_PHOTOS); cD=S.evaluate("c=>window.__tkEval(c)", CHIFFRES); fc2=D.get("fyCfg") or {}
    check(cD==cA and D["entries"]==A["entries"], "sans chiffrement : mêmes tickets, soldes, épargne et Bourse"+("" if cD==cA else " : %s / %s"%(cA, cD)))
    restauree(S, "secours", D)
    check(phD["orig"]==phA["orig"] and phD["mini"]==phA["mini"], "sans chiffrement : mêmes photos d'origine, octet pour octet")
    check(fc2.get("role")=="owner" and fc2.get("fid")==A["fyCfg"]["fid"] and ((fc2.get("members") or {}).get(mid) or {}).get("km")==km, "avec le code du foyer : même foyer, Marie avec la même clé")
    p2=[k for k in A if k not in D]; check(set(p2)==set(PERDUES)-refaites, "sans chiffrement : mêmes clés perdues"+"".join(" · "+k for k in set(p2)^(set(PERDUES)-refaites)))
    errs=[e for e in errs if "Failed to load resource" not in e and "URL scheme \"file\"" not in e and "ERR_FAILED" not in e]
    check(not errs, "pas d'erreur %s"%errs[:3]); print("  adresses bloquées :", sorted(set(dehors)))
    b.close()
print("\n%d échec(s)"%len(fails)); sys.exit(1 if fails else 0)
