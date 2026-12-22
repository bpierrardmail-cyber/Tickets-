#!/usr/bin/env python3
# Assemble l'appli : src/page.html + src/app.css + src/js/*.js (dans l'ordre des numéros) → beta/index.html,
# puis met l'empreinte du script dans la CSP. Copie aussi sw.js (racine) → beta/sw.js : seul beta/ est publié à la nouvelle adresse.
#   python3 outils/build.py            assemble beta/index.html et copie beta/sw.js
#   python3 outils/build.py --stamp    met d'abord l'étiquette de version (heure de Paris) dans src/page.html (avant chaque commit)
#   python3 outils/build.py --test F   écrit en plus une copie de test dans F (jamais servie) : à la fin du script,
#                                      window.__tkEval(code) exécute du code DANS l'appli (tests/unit appelle ses fonctions)
#   python3 outils/build.py --check    vérifie que beta/index.html est bien l'assemblage de src/ (code de sortie 1 sinon :
#                                      quelqu'un a modifié beta/index.html directement, ou oublié d'assembler) et que beta/sw.js est la copie de sw.js
# On ne modifie JAMAIS beta/index.html à la main : on modifie src/, puis on assemble.
import os, re, sys, glob, hashlib, base64, subprocess
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC, OUT = os.path.join(ROOT, "src"), os.path.join(ROOT, "beta", "index.html")
SW, SW_OUT = os.path.join(ROOT, "sw.js"), os.path.join(ROOT, "beta", "sw.js")   # on modifie sw.js à la racine, jamais la copie
def rd(p): return open(p, encoding="utf-8").read()
HOOK = "    window.__tkEval=function(code){ return eval(code); };   // copie de test seulement (outils/build.py --test)\n"
def assemble(test=False):
    page = rd(os.path.join(SRC, "page.html"))
    js = "".join(rd(f) for f in sorted(glob.glob(os.path.join(SRC, "js", "*.js"))))
    if test:
        k = js.rindex("  })();"); js = js[:k] + HOOK + js[k:]
    s = page.replace("/*@CSS*/", rd(os.path.join(SRC, "app.css")), 1).replace("/*@JS*/", js, 1)
    m = re.search(r"<script>([\s\S]*?)</script>", s)
    h = "'sha256-" + base64.b64encode(hashlib.sha256(m.group(1).encode("utf-8")).digest()).decode() + "'"
    s = re.sub(r"(script-src 'self' )('sha256-[A-Za-z0-9+/=]+'|'unsafe-inline')", lambda x: x.group(1) + h, s, count=1)
    return s
if "--stamp" in sys.argv:
    p = os.path.join(SRC, "page.html"); t = rd(p)
    now = subprocess.check_output(["date", "+%d/%m %H:%M"], env=dict(os.environ, TZ="Europe/Paris")).decode().strip()
    t = re.sub(r'<meta name="build" content="[^"]*" />', '<meta name="build" content="%s" />' % now, t, count=1)
    open(p, "w", encoding="utf-8").write(t); print("étiquette :", now)
s = assemble()
if "--test" in sys.argv:
    tp = sys.argv[sys.argv.index("--test") + 1]
    open(tp, "w", encoding="utf-8").write(assemble(True)); print("copie de test :", tp)
    sys.exit(0)
if "--check" in sys.argv:
    ok = os.path.exists(OUT) and rd(OUT) == s
    print("beta/index.html : " + ("à jour" if ok else "PAS à jour (lancer python3 outils/build.py ; ne pas modifier beta/index.html à la main)"))
    ok_sw = os.path.exists(SW_OUT) and rd(SW_OUT) == rd(SW)
    print("beta/sw.js : " + ("à jour" if ok_sw else "différent de sw.js (lancer python3 outils/build.py ; ne pas modifier beta/sw.js à la main)"))
    sys.exit(0 if ok and ok_sw else 1)
open(OUT, "w", encoding="utf-8").write(s)
open(SW_OUT, "w", encoding="utf-8").write(rd(SW))
print("beta/index.html assemblé (%d lignes), beta/sw.js copié" % (s.count("\n") + 1))
