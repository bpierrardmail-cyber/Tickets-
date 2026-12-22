#!/bin/bash
# Installation du banc de Tickets dans le cloud (Claude Code au téléphone), à coller dans « Setup script » de l'environnement.
# Réglages à faire dans le même environnement :
#   Network access : Limited, « Allow package managers » coché, et dans « Allowed domains », un par ligne :
#     cdn.playwright.dev
#     playwright.download.prss.microsoft.com
#   Environment variables : TZ=Europe/Paris
# Lancé en root sur Ubuntu 24.04 avant Claude Code ; le résultat est gardé environ deux jours s'il finit en moins de 5 minutes.
# Versions : les mêmes que tests/requirements.txt (à changer aux deux endroits ; outils/banc-cloud.sh rattrape un écart).
# Ne bloque jamais la session : finit toujours par « exit 0 », le détail est dans /opt/tickets-installation.log.
{
  echo "Début : $(date '+%d/%m/%Y %H:%M:%S %Z')"
  export DEBIAN_FRONTEND=noninteractive PLAYWRIGHT_BROWSERS_PATH=/opt/tickets-navigateurs
  apt-get update -q || echo "ATTENTION : apt-get update incomplet"
  apt-get install -y -q --no-install-recommends python3-venv fonts-roboto fontconfig libatomic1 tzdata curl || echo "ÉCHEC : paquets Ubuntu"
  /usr/bin/python3 -m venv /opt/tickets-banc || echo "ÉCHEC : environnement Python"
  /opt/tickets-banc/bin/pip install -q --disable-pip-version-check \
    playwright==1.65.3 numpy==2.5.5 opencv-python-headless==5.1.0.95 pillow==13.0.0 || echo "ÉCHEC : paquets Python (pypi.org)"
  /opt/tickets-banc/bin/playwright install-deps chromium || echo "ÉCHEC : bibliothèques de Chromium"
  /opt/tickets-banc/bin/playwright install --only-shell chromium || echo "ÉCHEC : Chromium (les deux domaines playwright sont-ils dans « Allowed domains » ?)"
  echo "Fin : $(date '+%d/%m/%Y %H:%M:%S %Z')"
} > /opt/tickets-installation.log 2>&1
grep -E 'ÉCHEC|ATTENTION' /opt/tickets-installation.log || echo "Banc de Tickets installé"
exit 0
