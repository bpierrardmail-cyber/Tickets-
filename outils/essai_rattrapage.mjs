// Essai de rattrapage.mjs sur une copie (22/12) : trois semaines de travail au téléphone imitées, jamais le vrai GitHub,
// ni N:, ni la vraie copie de secours. Depuis PowerShell : node outils/essai_rattrapage.mjs [nombre de séances, 20 par défaut]
// Dans un dossier temporaire : « GitHub » et « NAS » (dépôts nus), le téléphone et le PC (clones). Chaque séance = une branche,
// 5 commits et un compte rendu, fusionnée dans main. Vérifie les arrêts, l'avance, la durée, les PDF, le NAS et la copie de secours.
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const DEPOT = path.dirname(path.dirname(fileURLToPath(import.meta.url))), N = Number(process.argv[2] || 20);
const base = fs.mkdtempSync(path.join(os.tmpdir(), "essai-rattrapage-")), p = (...a) => path.join(base, ...a);
let date = Date.parse("2026-12-22T18:00:00+01:00"), ko = 0;
const git = (d, ...a) => execFileSync("git", ["-c", "user.name=Essai", "-c", "user.email=essai@example.invalid", "-C", d, ...a],
  { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], env: { ...process.env, GIT_AUTHOR_DATE: new Date(date).toISOString(), GIT_COMMITTER_DATE: new Date(date).toISOString() } }).trim();
const ok = (c, t, detail) => { console.log((c ? "OK   " : "FAIL ") + t); if (!c) { ko++; if (detail) console.log(detail); } };
const lit = (...a) => fs.readFileSync(p(...a), "utf8").replace(/\r\n/g, "\n"), ecrit = (f, t) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, t); };
const jour = () => new Date(date + 3600000).toISOString().slice(0, 10), hm = () => new Date(date + 3600000).toISOString().slice(11, 16);   // heure d'hiver

// ---------- Le monde imité ----------
console.log("Dossier de l'essai : " + base);
fs.mkdirSync(p("N", "10_PROJETS", "Tickets"), { recursive: true }); fs.mkdirSync(p("N", "70_DEPOTS"), { recursive: true }); fs.mkdirSync(p("tmp"));
execFileSync("git", ["clone", "-q", "--bare", "--no-hardlinks", DEPOT, p("github.git")], { stdio: "pipe" });
for (const b of git(p("github.git"), "branch", "--format=%(refname:short)").split("\n")) if (b !== "main") git(p("github.git"), "branch", "-D", b);
execFileSync("git", ["clone", "-q", p("github.git"), p("tel")], { stdio: "pipe" });
for (const f of ["rattrapage.mjs", "essai_rattrapage.mjs"]) fs.copyFileSync(path.join(DEPOT, "outils", f), p("tel", "outils", f));   // version de travail
git(p("tel"), "add", "outils"); if (git(p("tel"), "status", "--porcelain")) { git(p("tel"), "commit", "-qm", "essai : scripts de travail"); git(p("tel"), "push", "-q", "origin", "main"); }
execFileSync("git", ["clone", "-q", "--bare", p("github.git"), p("N", "70_DEPOTS", "tickets.git")], { stdio: "pipe" });
execFileSync("git", ["clone", "-q", p("github.git"), p("pc")], { stdio: "pipe" });
git(p("pc"), "remote", "add", "nas", p("N", "70_DEPOTS", "tickets.git")); const depart = git(p("pc"), "rev-parse", "HEAD");
const J0 = "docs/journal/" + jour() + ".md", SAUV = "## 17:59 : sauvegarde de la clôture\n- Durée de la clôture : essai.\n- Bundle OneDrive : « is okay ».";
if (!fs.existsSync(p("pc", J0))) { console.error("Il faut " + J0 + " dans le dépôt."); process.exit(1); }

function seance(k, fusion) {
  const b = "claude/essai-" + k, t = p("tel"), id = jour() + "-" + hm().replace(":", ""), j = p("tel", "docs", "journal", jour() + ".md"), d0 = hm();
  git(t, "switch", "-qc", b, "main");
  const h0 = git(t, "rev-parse", "--short", "HEAD");
  for (let c = 1; c <= 5; c++) {
    date += 6 * 60000;
    ecrit(j, (fs.existsSync(j) ? fs.readFileSync(j, "utf8") : "# Journal du " + jour() + "\n") + (c === 1 ? `\nDébut de séance : ${d0} (relevé par date) · HEAD ${h0}\n` : "") + `\n## ${hm()} : essai ${k}, étape ${c}\n- Fait : ligne inventée.\n`);
    if (c < 5) ecrit(p("tel", "docs", "essai", `piece-${(k * 7 + c) % 23}.md`), `Séance ${k}, commit ${c}\n`.repeat(40));
    else ecrit(p("tel", "docs", "seances", id + ".md"), `# Séance du ${jour().split("-").reverse().join("/")}, ${d0}-${hm()} : Tickets\n- Outil : Claude Code (cloud)\n- Début : ${d0} · Fin : ${hm()} · Durée : 0 h 30 min\n- Fuseau : Europe/Paris\n\n## Objectif et résultat\nObjectif : essai ${k}.\nRésultat : atteint : essai.\n## Sauvegarde\nPDF et bundle : en attente du PC.\n`);
    git(t, "add", "docs"); git(t, "commit", "-qm", c < 5 ? `Essai ${k}, commit ${c}` : `Fin de séance du ${jour()} (cloud)`);
  }
  git(t, "push", "-q", "origin", b); git(t, "switch", "-q", "main");
  date += 5 * 60000;
  if (fusion === "fusion") git(t, "merge", "-q", "--no-ff", "-m", "Merge pull request essai " + k, b);
  if (fusion === "ecrasement") { git(t, "merge", "-q", "--squash", b); git(t, "commit", "-qm", "Essai " + k + " (écrasé)"); }
  if (fusion) git(t, "push", "-q", "origin", "main");
  git(t, "branch", "-q", "-D", b); date += 26 * 3600000;
}
for (let k = 1; k <= N; k++) seance(k, "fusion");
seance("ecrasee", "ecrasement"); seance("oubliee", null);
const cible = git(p("tel"), "rev-parse", "main"), retard = Number(git(p("tel"), "rev-list", "--count", depart + "..main"));
ok(retard >= 100 && N >= 20, `retard imité : ${N + 1} séances fusionnées, ${retard} commits`);

const lance = (...plus) => { const t = Date.now(), env = { ...process.env, TEMP: p("tmp"), TMP: p("tmp") }; delete env.MSYSTEM;
  const r = spawnSync(process.execPath, [p("pc", "outils", "rattrapage.mjs"), "--projet=" + p("N", "10_PROJETS", "Tickets"), "--projets=" + p("N", "10_PROJETS", "SUIVI-PROJETS.pdf"),
    "--depots=" + p("N", "70_DEPOTS"), "--bundle=" + p("tickets.bundle"), ...plus], { encoding: "utf8", env }); return { code: r.status, t: (r.stdout || "") + (r.stderr || ""), s: (Date.now() - t) / 1000 }; };
const pcTete = () => git(p("pc"), "rev-parse", "HEAD"), pj = p("pc", J0), jAvant = fs.readFileSync(pj, "utf8");

// ---------- Les arrêts : rien ne doit bouger ----------
const arrete = (nom, mot, r) => ok(r.code === 1 && r.t.includes("ARRÊT") && r.t.includes(mot) && pcTete() === depart && !fs.existsSync(p("tickets.bundle")), "arrêt : " + nom, r.t);
const readme = p("pc", "tests", "README.md"), rAvant = fs.readFileSync(readme);
fs.appendFileSync(readme, "\nessai\n"); arrete("fichier modifié", "tests/README.md", lance()); fs.writeFileSync(readme, rAvant);
ecrit(p("pc", "docs", "brouillon.md"), "essai\n"); arrete("fichier non suivi", "docs/brouillon.md", lance()); fs.rmSync(p("pc", "docs", "brouillon.md"));
fs.writeFileSync(pj, jAvant + "\n## 17:58 : travail pas clôturé\n- Fait : essai.\n\n" + SAUV + "\n"); arrete("journal avec du travail pas clôturé", J0, lance());
fs.writeFileSync(pj, jAvant);
git(p("pc"), "commit", "-q", "--allow-empty", "-m", "commit du PC pas envoyé");
const r0 = lance(); ok(r0.code === 1 && r0.t.includes("commit du PC pas envoyé"), "arrêt : commit absent de GitHub", r0.t); git(p("pc"), "reset", "-q", "--hard", depart);
git(p("pc"), "switch", "-qc", "autre"); arrete("pas sur main", "autre", lance()); git(p("pc"), "switch", "-q", "main"); git(p("pc"), "branch", "-q", "-D", "autre");

// ---------- Le rattrapage ----------
fs.writeFileSync(pj, jAvant + "\n" + SAUV + "\n");
const r = lance(); console.log(r.t.replace(/^/gm, "    | "));
ok(r.code === 0 && pcTete() === cible, "main du PC au commit de GitHub, tout est fait");
ok(r.s <= 300, `durée : ${r.s.toFixed(1)} s (cible : 5 min au plus)`);
ok(git(p("pc"), "status", "--porcelain") === "M " + J0, "seule modification du PC : le journal");
const g = execFileSync("git", ["-C", p("pc"), "show", "HEAD:" + J0], { encoding: "utf8" });
ok(g.includes("essai 1, étape 5") && lit("pc", J0).trimEnd() === g.trimEnd() + "\n\n" + SAUV, "journal du même jour : entrées du téléphone, puis celle du PC, rien de perdu");
ok(r.t.includes("claude/essai-oubliee : 5 commit(s)") && !/essai-oubliee.*contenu déjà/.test(r.t), "branche oubliée listée");
ok(/claude\/essai-ecrasee.*contenu déjà dans main/.test(r.t), "branche fusionnée par écrasement reconnue"); ok(!r.t.includes("claude/essai-1 "), "branches fusionnées pas listées");
for (const f of ["Tickets/SUIVI.pdf", "Tickets/SEANCES.pdf", "SUIVI-PROJETS.pdf"]) ok(fs.existsSync(p("N", "10_PROJETS", f)) && fs.readFileSync(p("N", "10_PROJETS", f)).subarray(0, 5).toString() === "%PDF-", f);
ok(git(p("N", "70_DEPOTS", "tickets.git"), "rev-parse", "main") === cible, "main du NAS au même commit");
execFileSync("git", ["clone", "-q", "-b", "main", p("tickets.bundle"), p("secours")], { stdio: "pipe" }); ok(git(p("secours"), "rev-parse", "HEAD") === cible, "copie de secours : un clone redonne la même main");

// ---------- Relancer, NAS absent, NAS qui refuse ----------
const r2 = lance(); ok(r2.code === 0 && r2.t.includes("Rien de nouveau") && lit("pc", J0).split("sauvegarde de la clôture\n- Durée de la clôture : essai").length === 2, "relancé : rien de nouveau, pas de doublon", r2.t);
const r3 = lance("--depots=" + p("absent")); ok(r3.code === 3 && r3.t.includes("N: injoignable") && /Copie de secours : OK/.test(r3.t), "NAS injoignable : dit, copie de secours faite quand même", r3.t);
const nas = p("N", "70_DEPOTS", "tickets.git"), pirate = git(nas, "commit-tree", "main^{tree}", "-p", "main", "-m", "commit inconnu"); git(nas, "update-ref", "refs/heads/main", pirate);
const r4 = lance(); ok(r4.code === 3 && /Envoi au NAS : ÉCHEC/.test(r4.t) && git(nas, "rev-parse", "main") === pirate, "NAS qui refuse : signalé, rien n'est forcé", r4.t);

if (ko) console.log("Dossier gardé : " + base); else fs.rmSync(base, { recursive: true, force: true, maxRetries: 5 });
console.log(ko ? ko + " échec(s)" : "0 échec"); process.exit(ko ? 1 : 0);
