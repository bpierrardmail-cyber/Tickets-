#!/bin/sh
# Lance le banc dans le cloud (Claude Code au téléphone), avec ce que outils/cloud-installation.sh a installé.
#   sh outils/banc-cloud.sh            banc complet (en arrière-plan : il dépasse les 10 minutes d'une commande)
#   sh outils/banc-cloud.sh unit       tests rapides ; sh outils/banc-cloud.sh t94 t95 : seulement ceux-là
# Tout passe par tests/run.sh (un seul relais local). Sur le PC, le banc reste dans WSL (tests/README.md).
# Essai ailleurs que dans le cloud : TK_VENV=… et TK_NAVIGATEURS=… donnent les dossiers à prendre.
cd "$(dirname "$0")/.." || exit 1
V=${TK_VENV:-/opt/tickets-banc}
# le cloud règle déjà PLAYWRIGHT_BROWSERS_PATH, vers un Chromium d'une autre version que celle des tests : ne pas la reprendre
export PLAYWRIGHT_BROWSERS_PATH="${TK_NAVIGATEURS:-/opt/tickets-navigateurs}"
non(){ echo "Banc pas lancé : $1"; [ -f /opt/tickets-installation.log ] && grep -E 'ÉCHEC|ATTENTION' /opt/tickets-installation.log; exit 2; }
[ -x "$V/bin/python3" ] || non "rien d'installé dans $V (script d'installation de l'environnement absent ou en échec ; à défaut : bash outils/cloud-installation.sh)"
[ -x /opt/node24/bin/node ] && PATH="/opt/node24/bin:$PATH"
export PATH="$V/bin:$PATH"
node -e 'const [a,b]=process.versions.node.split(".").map(Number);process.exit(a>22||(a===22&&b>=13)?0:1)' 2>/dev/null || non "il faut Node 22.13 ou plus ($(node -v 2>/dev/null || echo absent))"
# versions de tests/requirements.txt changées depuis l'installation : les reprendre
python3 - <<'PY' || { pip install -q --disable-pip-version-check -r tests/requirements.txt && playwright install --only-shell chromium; } || non "versions de tests/requirements.txt pas installées"
import sys
from importlib.metadata import version, PackageNotFoundError
for l in open("tests/requirements.txt", encoding="utf-8"):
    if "==" not in l or l.startswith("#"): continue
    n, v = l.strip().split("==")
    try: ok = version(n) == v
    except PackageNotFoundError: ok = False
    if not ok: print("à installer :", l.strip()); sys.exit(1)
PY
# les tests ne sortent pas sur Internet : sans le mandataire du cloud, localhost répond directement ; même fuseau que sur le PC
unset HTTP_PROXY HTTPS_PROXY ALL_PROXY http_proxy https_proxy all_proxy
export TZ=Europe/Paris PDFJS_DIR="$PWD/beta/pdfjs"
python3 -c 'from playwright.sync_api import sync_playwright as s
with s() as p: p.chromium.launch().close()' >/dev/null 2>&1 || non "Chromium ne démarre pas (les deux domaines playwright sont-ils dans « Allowed domains » de l environnement ?)"
fc-list 2>/dev/null | grep -qi roboto || echo "ATTENTION : police Roboto absente, t76 et t141 vont échouer"
exec sh tests/run.sh "$@"
