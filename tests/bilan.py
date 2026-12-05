# Bilan du banc pour SUIVI.pdf (05/12, format : § 3 de N:\00_SYSTEME\SPEC-SUIVI.md).
# Appelé par run.sh à la fin, avec le dossier de ses sorties (<test>.out / <test>.rc, unit.out / unit.rc) :
#   python3 bilan.py <dossier> <complet|rapide> <heure du début, secondes depuis 1970> <tests d'écran…>
# Écrit tests/resultats/bilan.json (complet) ou bilan-rapide.json (rapide), ignorés par git.
# /cloture copie bilan.json (jamais bilan-rapide.json) dans docs/banc.json. Python seul, sans dépendance.
import sys, os, json, subprocess, datetime

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
FICHIERS = ["src/", "relais/", "outils/build.py", "beta/lib/", "wrangler.jsonc"]   # ce que le banc couvre (alerte « non relancé »)

def lire(d, nom, ext, defaut=""):
    try:
        with open(os.path.join(d, nom + ext), encoding="utf-8", errors="replace") as f: return f.read()
    except OSError: return defaut

def court(t, n=160):
    t = " ".join(t.split()); return t if len(t) <= n else t[:n - 1] + "…"

def compte(lignes):
    ok = sum(1 for l in lignes if l.startswith("OK"))
    ko = [l[5:].strip() for l in lignes if l.startswith("FAIL")]
    return ok, ko

def suite(nom, lignes, rc, err):
    ok, ko = compte(lignes)
    s = {"nom": nom, "etat": "OK", "reussis": ok, "total": ok + len(ko), "detail": ""}
    if rc == 124: s.update(etat="ÉCHEC", detail="délai dépassé (400 s)")
    elif err: s.update(etat="ÉCHEC", detail="erreur Python" + (" · " + court(ko[0]) if ko else ""))
    elif ko: s.update(etat="ÉCHEC", detail=court(("%d échec(s) : " % len(ko)) + " ; ".join(ko[:3])))
    elif rc != 0: s.update(etat="ÉCHEC", detail="code de sortie %d" % rc)
    return s

def rc_de(d, nom):
    try: return int(lire(d, nom, ".rc", "1").strip() or 1)
    except ValueError: return 1

def suites_unit(d):
    texte = lire(d, "unit", ".out"); rc = rc_de(d, "unit"); err = "Traceback" in texte
    blocs, cur, glob_ko = [], None, []
    for l in texte.splitlines():
        if l.startswith("— "): cur = [l[2:].strip().replace(".js", ""), []]; blocs.append(cur)
        elif l.startswith("FAIL erreurs JS"): glob_ko.append(l)        # erreurs de la page, après tous les fichiers
        elif cur and (l.startswith("OK") or l.startswith("FAIL")): cur[1].append(l)
    out = [suite("unit/" + n, ls, 0, False) for n, ls in blocs]
    if glob_ko or err or not blocs or (rc != 0 and all(s["etat"] == "OK" for s in out)):
        out.append(suite("unit", glob_ko, rc if rc else 1, err))
    return out

def commit():
    try:
        h = subprocess.check_output(["git", "-C", ROOT, "rev-parse", "--short", "HEAD"], text=True).strip()
        m = subprocess.check_output(["git", "-C", ROOT, "status", "--porcelain", "--"] + FICHIERS, text=True).strip()
        return h + ("+modifs" if m else "")
    except Exception: return "inconnu"

def main():
    d, mode, debut = sys.argv[1], sys.argv[2], int(sys.argv[3]); ecran = sys.argv[4:]
    suites = suites_unit(d)
    for t in ecran:
        texte = lire(d, t, ".out")
        suites.append(suite(t, texte.splitlines(), rc_de(d, t), "Traceback" in texte))
    b = {"date": datetime.datetime.fromtimestamp(debut).astimezone().isoformat(timespec="seconds"),
         "commit": commit(), "mode": mode, "fichiers": FICHIERS, "suites": suites}
    rd = os.path.join(HERE, "resultats"); os.makedirs(rd, exist_ok=True)
    cible = os.path.join(rd, "bilan.json" if mode == "complet" else "bilan-rapide.json")
    with open(cible + ".tmp", "w", encoding="utf-8", newline="\n") as f: json.dump(b, f, ensure_ascii=False, indent=2); f.write("\n")
    os.replace(cible + ".tmp", cible)
    n = len(suites); e = sum(s["etat"] == "ÉCHEC" for s in suites)
    print("Bilan : %s (%d suites, %d en échec)" % (os.path.relpath(cible, ROOT).replace(os.sep, "/"), n, e))

if __name__ == "__main__":
    main()
