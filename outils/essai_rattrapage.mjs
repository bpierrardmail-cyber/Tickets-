// Essai de rattrapage.mjs sur une copie (22/12) : trois semaines de travail au téléphone imitées, jamais le vrai GitHub,
// ni N:, ni la vraie copie de secours. Depuis PowerShell : node outils/essai_rattrapage.mjs [nombre de séances, 20 par défaut]
// Dans un dossier temporaire : « GitHub » et « NAS » (dépôts nus), le téléphone et le PC (clones). Chaque séance = une branche,
// 5 commits et un compte rendu, fusionnée dans main. Vérifie les arrêts, l'avance, la durée, les PDF, le NAS et la copie de secours ;
// puis la fusion des séances closes, un petit monde par cas (--montrer : affiche la fiche d'une chaîne de trois séances).
// Plus vite, en parallèle : --part=1/4 … --part=4/4, une partie par processus (sans cette option : tout).
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const DEPOT = path.dirname(path.dirname(fileURLToPath(import.meta.url))), N = Number((process.argv[2] || "").match(/^\d+$/) ? process.argv[2] : 20);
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
execFileSync("git", ["clone", "-q", "--bare", p("github.git"), p("base.git")], { stdio: "pipe" });      // départ des essais de la fusion
execFileSync("git", ["clone", "-q", "--bare", p("github.git"), p("N", "70_DEPOTS", "tickets.git")], { stdio: "pipe" });
execFileSync("git", ["clone", "-q", p("github.git"), p("pc")], { stdio: "pipe" });
git(p("pc"), "remote", "add", "nas", p("N", "70_DEPOTS", "tickets.git")); const depart = git(p("pc"), "rev-parse", "HEAD");
const PART = (process.argv.join(" ").match(/--part=(\d+)\/(\d+)/) || [, 1, 1]).slice(1).map(Number); let tours = 0;
const tour = () => tours++ % PART[1] === PART[0] - 1;      // cas de la fusion partagés entre les parties
if (PART[0] === 1) {               // le gros essai : dans la première partie seulement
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
}

// ---------- La fusion des séances du téléphone : un monde neuf par cas ----------
// Les réponses viennent d'un module (--reponses, refusé par rattrapage.mjs si GitHub n'est pas un dossier local) :
// il est appelé à la place de la question, et peut donc faire bouger GitHub « pendant » qu'elle est posée.
console.log("\nFusion");
let nm = 0;
function monde() {
  const m = p("m" + ++nm); fs.mkdirSync(m); const q = (...a) => path.join(m, ...a);
  execFileSync("git", ["clone", "-q", "--bare", p("base.git"), q("github.git")], { stdio: "pipe" });
  for (const c of ["tel", "pc"]) execFileSync("git", ["clone", "-q", q("github.git"), q(c)], { stdio: "pipe" });
  for (const [k, v] of [["user.name", "Essai"], ["user.email", "essai@example.invalid"]]) git(q("pc"), "config", k, v);
  const w = { q, base: git(q("pc"), "rev-parse", "HEAD"), gh: () => git(q("github.git"), "rev-parse", "main"), pc: () => git(q("pc"), "rev-parse", "HEAD"),
    br: () => git(q("github.git"), "branch", "--format=%(refname:short)", "--list", "claude/*").split("\n").filter(Boolean).join(" ") };
  // Une séance : o.suite = repartir de la dernière close comme le dit CLAUDE.md ; o.close = false : pas de compte rendu
  w.seance = (b, o = {}) => {
    const t = q("tel"), id = jour() + "-" + hm().replace(":", ""), d0 = hm(), j = path.join(t, "docs", "journal", o.journal || "essai-" + b.replace(/\W/g, "-") + ".md");
    git(t, "fetch", "-q", "--prune", "origin");
    if (!o.meme) git(t, "switch", "-qc", b, "origin/main");
    if (o.suite) git(t, "merge", "-q", "--ff-only", "origin/" + o.suite);
    const h0 = git(t, "rev-parse", "--short", "HEAD"); date += 7 * 60000;
    ecrit(j, (fs.existsSync(j) ? fs.readFileSync(j, "utf8") : "# Journal\n") + `\nDébut de séance : ${d0} (relevé par date) · HEAD ${h0}\n\n## ${hm()} : ${b}\n- Fait : ligne inventée de ${b}.\n`);
    for (const f of o.code || []) { fs.mkdirSync(path.dirname(path.join(t, f)), { recursive: true }); fs.appendFileSync(path.join(t, f), "\n"); }
    git(t, "add", "."); git(t, "commit", "-qm", "Travail de " + b);
    if (o.banc) { const f = path.join(t, "docs", "banc.json"), bj = JSON.parse(fs.readFileSync(f, "utf8")); bj.commit = git(t, "rev-parse", "--short", "HEAD");
      bj.suites = bj.suites.map(s => ({ ...s, etat: "OK", reussis: s.total })); if (o.banc === "ko") Object.assign(bj.suites.find(s => s.nom === "t154"), { etat: "ÉCHEC", reussis: 9, total: 14 });
      fs.writeFileSync(f, JSON.stringify(bj, null, 2) + "\n"); git(t, "add", "."); }
    for (const f of o.apres || []) { fs.appendFileSync(path.join(t, f), "\n"); git(t, "add", "."); }
    date += 7 * 60000;
    if (o.close !== false) ecrit(path.join(t, "docs", "seances", id + ".md"), `# Séance du ${jour().split("-").reverse().join("/")}, ${d0}-${hm()} : Tickets\n- Outil : ${o.outil || "Claude Code (cloud)"}\n- Branche : ${b}\n\n## Objectif et résultat\nObjectif : objectif de ${b}.\nRésultat : atteint : essai.\n`);
    git(t, "add", "."); git(t, "commit", "-q", "--allow-empty", "-m", o.close === false ? "Travail en cours de " + b : "Fin de séance (cloud)");
    git(t, "push", "-q", "origin", "HEAD:refs/heads/" + (o.meme || b)); date += 30 * 60000; return id;
  };
  w.lance = (corps, ...plus) => {      // corps : fonction de réponse, exécutée dans le script (nom de la branche → réponse) ; null = pas de clavier
    const f = q("reponses.mjs"), env = { ...process.env, TEMP: p("tmp"), TMP: p("tmp") }; delete env.MSYSTEM;
    if (corps) fs.writeFileSync(f, `import { execFileSync } from "node:child_process"; import fs from "node:fs";\nconst git = (d, ...a) => execFileSync("git", ["-c", "user.name=Essai", "-c", "user.email=essai@example.invalid", "-C", d, ...a], { encoding: "utf8", stdio: "pipe" }).trim();\nconst M = ${JSON.stringify(m)};\nlet n = 0; const note = nom => { n++; fs.appendFileSync(M + "/questions.txt", nom + "\\n"); };\nexport default nom => { note(nom); return (${corps})(nom, n); };\n`);
    fs.rmSync(q("questions.txt"), { force: true });
    const r = spawnSync(process.execPath, [q("pc", "outils", "rattrapage.mjs"), "--depots=" + p("absent"), "--bundle=" + q("tickets.bundle"), ...(corps ? ["--reponses=" + f] : []), ...plus], { encoding: "utf8", env, input: "O\nO\n" });
    return { code: r.status, t: (r.stdout || "") + (r.stderr || ""), q: fs.existsSync(q("questions.txt")) ? fs.readFileSync(q("questions.txt"), "utf8").trim().split("\n") : [] };
  };
  // intact : ni GitHub (main, branches) ni le PC (main, fichiers) n'ont changé
  w.photo = () => [w.gh(), w.pc(), git(q("github.git"), "for-each-ref"), git(q("pc"), "status", "--porcelain")].join("|");
  return w;
}
const fini = r => r.code === 3 && r.t.includes("N: injoignable") && /Copie de secours : OK/.test(r.t);      // NAS volontairement absent : pas de PDF, plus rapide
if (tour()) { // Une branche close, banc en échec, code publié : oui
  const w = monde(); w.seance("claude/une", { code: ["beta/essai.txt", "relais/essai.txt"], banc: "ko" }); const tip = git(w.q("tel"), "rev-parse", "HEAD");
  const r = w.lance(`() => "O"`), par = git(w.q("github.git"), "rev-list", "--parents", "-1", "main").split(" ");
  ok(fini(r) && par.length === 3 && par[1] === w.base && par[2] === tip, "oui : vrai commit de fusion, deux parents", r.t);
  ok(w.pc() === w.gh() && git(w.q("pc"), "status", "--porcelain") === "" && w.br() === "", "oui : PC au commit de fusion, propre ; branche supprimée de GitHub", r.t);
  ok(/1 EN ÉCHEC.*t154 \(9 sur 14\)/.test(r.t) && /beta\/ : \*\*\* CHANGE/.test(r.t) && /relais\/ : \*\*\* CHANGE/.test(r.t) && /app-android\/ : ne change pas/.test(r.t) && r.t.includes("Objectif : objectif de claude/une."), "fiche : objectif, banc en échec, beta/ et relais/ signalés", r.t);
  const r2 = w.lance(`() => "O"`); ok(fini(r2) && !r2.q.length && r2.t.includes("Rien de nouveau"), "relancé : aucune question", r2.t);
}
for (const [nom, corps] of [["N", `() => "N"`], ["réponse vide", `() => ""`], ["autre réponse (oui)", `() => "oui"`], ["pas de clavier (« O » dans un tuyau)", null]]) {
  if (!tour()) continue;
  const w = monde(); w.seance("claude/une", {}); const a = w.photo(), r = w.lance(corps);
  ok(fini(r) && w.photo() === a && r.t.includes("Pas fusionnée"), nom + " : rien de fusionné, le rattrapage continue", r.t);
}
if (tour()) { const w = monde(); w.seance("claude/une", { banc: "ok", apres: ["relais/foyer.js"] }); const r = w.lance(`() => "N"`); ok(/1 fichier\(s\) MODIFIÉ\(S\) APRÈS LE BANC/.test(r.t) && r.t.includes("0 échec"), "fiche : code modifié après le banc", r.t); }
if (tour()) { const w = monde(); w.seance("claude/une", { code: ["src/app.css"] }); const r = w.lance(`() => "N"`); ok(/PAS LANCÉ \*\*\* dans ces séances, alors que du code testé a changé/.test(r.t), "fiche : banc pas lancé alors que src/ change", r.t); }
if (tour()) { // Jamais proposées : autre nom, pas close, autre outil
  const w = monde(); w.seance("wip-autre", {}); w.seance("claude/encours", { close: false }); w.seance("claude/outil", { outil: "Claude Code" }); const a = w.photo(), r = w.lance(`() => "O"`);
  ok(fini(r) && !r.q.length && w.photo() === a && /claude\/encours : SÉANCE PAS CLOSE/.test(r.t) && /claude\/outil : SÉANCE PAS CLOSE/.test(r.t), "autre nom, séance pas close, autre outil : jamais proposées", r.t);
}
if (tour()) { // Chaîne de trois séances
  const w = monde(), ids = [w.seance("claude/s1", { journal: "commun.md", banc: "ko" }), w.seance("claude/s2", { journal: "commun.md", suite: "claude/s1", code: ["beta/essai.txt"] }), w.seance("claude/s3", { journal: "commun.md", suite: "claude/s2", banc: "ok" })];
  const tip = git(w.q("tel"), "rev-parse", "HEAD"), r = w.lance(`() => "O"`);
  if (process.argv.includes("--montrer")) console.log(r.t);
  ok(r.q.join() === "claude/s3", "chaîne de trois : une seule question, sur la dernière", r.t);
  ok([1, 2, 3].every(k => r.t.includes(`[${k}/3] Séance du`) && r.t.includes(`Objectif : objectif de claude/s${k}.`)) && r.t.includes(ids.join(", ")), "chaîne de trois : la fiche des trois séances", r.t);
  ok((r.t.match(/  Commits \(2\) :/g) || []).length === 3, "chaîne de trois : chaque séance avec ses seuls commits", r.t);
  ok(fini(r) && git(w.q("github.git"), "rev-parse", "main^2") === tip && w.pc() === w.gh() && w.br() === "", "chaîne de trois : une fusion, les trois branches supprimées", r.t);
}
if (tour()) { // Chaîne dont la dernière n'est pas close
  const w = monde(); w.seance("claude/s1"); w.seance("claude/s2", { suite: "claude/s1" }); w.seance("claude/s3", { suite: "claude/s2", close: false }); const a = w.photo(), r = w.lance(`() => "O"`);
  ok(fini(r) && !r.q.length && w.photo() === a && /claude\/s3 : SÉANCE PAS CLOSE, rien n'est fusionné \(elle contient claude\/s1, claude\/s2\)/.test(r.t), "chaîne dont la dernière n'est pas close : rien de fusionné, dit", r.t);
}
if (tour()) { // Deux séances sur la même branche, puis une troisième pas close
  const w = monde(); w.seance("claude/meme", { banc: "ko" }); w.seance("claude/meme", { meme: "claude/meme" }); const r = w.lance(`() => "O"`);
  ok(fini(r) && r.q.join() === "claude/meme" && r.t.includes("[2/2] Séance du") && w.br() === "" && w.pc() === w.gh(), "deux séances sur la même branche : une question, deux fiches", r.t);
  w.seance("claude/meme", { meme: "claude/meme" }); const r2 = w.lance(`() => "O"`);
  ok(fini(r2) && r2.q.join() === "claude/meme" && r2.t.includes("[1/1] Séance du") && w.br() === "" && w.pc() === w.gh(), "même conversation reprise après la fusion : seulement la nouvelle séance", r2.t);
  w.seance("claude/meme", { meme: "claude/meme" }); w.seance("claude/meme", { meme: "claude/meme", close: false }); const a = w.photo(), r3 = w.lance(`() => "O"`);
  ok(!r3.q.length && w.photo() === a && r3.t.includes("SÉANCE PAS CLOSE"), "même branche, reprise mais pas close : rien de fusionné", r3.t);
}
if (tour()) { // Branches qui ne se suivent pas
  const w = monde(); w.seance("claude/a"); w.seance("claude/b"); const r = w.lance(`nom => nom === "claude/a" ? "N" : "O"`);
  ok(fini(r) && r.q.join() === "claude/a,claude/b" && w.br() === "claude/a" && w.pc() === w.gh(), "deux branches séparées : une question chacune, non puis oui", r.t);
  const r2 = w.lance(`() => "O"`); ok(fini(r2) && w.br() === "" && w.pc() === w.gh(), "la branche refusée est reproposée et fusionnée ensuite", r2.t);
}
if (tour()) { // Conflit
  const w = monde(); w.seance("claude/a", { journal: "commun.md" }); w.seance("claude/b", { journal: "commun.md" }); const r = w.lance(`() => "O"`);
  ok(r.code === 1 && /a déjà reçu la fusion de claude\/a/.test(r.t) && r.t.includes("en conflit") && w.pc() === w.base && w.br() === "claude/b", "conflit à la seconde : arrêt, la première est dite publiée, PC intact", r.t);
  const a = w.photo(), r2 = w.lance(`() => "O"`); ok(r2.code === 1 && r2.t.includes("rien n'a changé") && /Conflit avec main : \*\*\* OUI/.test(r2.t) && w.photo() === a, "conflit : arrêt, tout comme avant", r2.t);
  const r3 = w.lance(`() => "N"`); ok(fini(r3) && w.pc() === w.gh() && w.br() === "claude/b", "conflit, réponse non : le rattrapage continue", r3.t);
}
const crochet = (w, nom, t) => fs.writeFileSync(path.join(nom === "pre-push" ? w.q("pc", ".git") : w.q("github.git"), "hooks", nom), "#!/bin/sh\n" + t + "\n", { mode: 0o755 });
if (tour()) { const w = monde(); w.seance("claude/a"); crochet(w, "pre-receive", "echo refus imite; exit 1"); const a = w.photo(), r = w.lance(`() => "O"`);
  ok(r.code === 1 && r.t.includes("refus imite") && r.t.includes("rien n'a changé") && w.photo() === a, "envoi refusé : arrêt, tout comme avant, branche gardée", r.t); }
const bouge = `git(M + "/tel", "switch", "-q", "main"); git(M + "/tel", "commit", "-q", "--allow-empty", "-m", "ailleurs"); git(M + "/tel", "push", "-q", "origin", "main");`;
if (tour()) { const w = monde(); w.seance("claude/a"); const r = w.lance(`() => { ${bouge} return "O"; }`);
  ok(r.code === 1 && r.t.includes("main a bougé") && w.pc() === w.base && w.br() === "claude/a" && git(w.q("github.git"), "log", "-1", "--format=%s", "main") === "ailleurs", "main bouge pendant la question : arrêt, rien d'écrasé", r.t); }
if (tour()) { const w = monde(); w.seance("claude/a"); git(w.q("tel"), "switch", "-q", "main"); git(w.q("tel"), "commit", "-q", "--allow-empty", "-m", "ailleurs");
  crochet(w, "pre-push", `unset GIT_DIR; git -C "${w.q("tel").replace(/\\/g, "/")}" push -q origin main`); const r = w.lance(`() => "O"`);
  ok(r.code === 1 && r.t.includes("envoi refusé") && w.pc() === w.base && w.br() === "claude/a" && git(w.q("github.git"), "log", "-1", "--format=%s", "main") === "ailleurs", "main bouge au moment de l'envoi : refusé par GitHub, jamais forcé", r.t); }
const ajoute = `git(M + "/tel", "commit", "-q", "--allow-empty", "-m", "encore"); git(M + "/tel", "push", "-q", "origin", "HEAD:refs/heads/claude/a");`;
if (tour()) { const w = monde(); w.seance("claude/a"); const r = w.lance(`() => { ${ajoute} return "O"; }`);
  ok(r.code === 1 && r.t.includes("claude/a a changé") && w.gh() === w.base && w.pc() === w.base, "branche qui change pendant la question : arrêt", r.t); }
if (tour()) { const w = monde(); w.seance("claude/a"); git(w.q("tel"), "commit", "-q", "--allow-empty", "-m", "encore");
  crochet(w, "pre-push", `unset GIT_DIR; git -C "${w.q("tel").replace(/\\/g, "/")}" push -q origin HEAD:refs/heads/claude/a`); const r = w.lance(`() => "O"`);
  ok(fini(r) && w.pc() === w.gh() && w.gh() !== w.base && w.br() === "claude/a", "commit arrivé sur la branche pendant l'envoi : fusion faite, branche gardée", r.t); }
if (tour()) { const w = monde(); w.seance("claude/a"); git(w.q("github.git"), "config", "receive.denyDeletes", "true"); const r = w.lance(`() => "O"`);
  ok(fini(r) && /ÉCHEC : pas supprimée\(s\) de GitHub.*claude\/a/.test(r.t) && w.pc() === w.gh(), "suppression refusée : dite, le rattrapage continue", r.t); }
if (tour()) { // Déjà fusionnée sur GitHub par Benoît
  const w = monde(); w.seance("claude/a"); const t = w.q("tel"); git(t, "switch", "-q", "main"); git(t, "merge", "-q", "--no-ff", "-m", "Merge pull request", "claude/a"); git(t, "push", "-q", "origin", "main"); const g0 = w.gh(), r = w.lance(`() => "O"`);
  ok(fini(r) && !r.q.length && w.gh() === g0 && w.pc() === g0, "déjà fusionnée sur GitHub : comme avant, aucune question", r.t); }
if (tour()) { const w = monde(); w.seance("claude/a"); git(w.q("pc"), "remote", "set-url", "origin", "https://example.invalid/x.git"); const f = w.q("r.mjs"); fs.writeFileSync(f, "export default () => 'O';\n");
  const src = fs.readFileSync(w.q("pc", "outils", "rattrapage.mjs"), "utf8"); ok(src.indexOf("if (opt.reponses)") < src.indexOf("await import("), "--reponses : contrôlé avant d'être chargé");
  git(w.q("pc"), "remote", "set-url", "origin", w.q("github.git")); git(w.q("pc"), "remote", "set-url", "--push", "origin", "https://example.invalid/x.git"); const r = w.lance(null, "--reponses=" + f);
  ok(r.code === 1 && r.t.includes("ne sert qu'à l'essai"), "--reponses refusé si GitHub n'est pas un dossier local", r.t); }

if (tour()) { // Départ d'une conversation dans le cloud : les commandes de CLAUDE.md, « Suite des conversations »
  const depart = t => {
    git(t, "fetch", "-q", "--prune", "origin", "+refs/heads/*:refs/remotes/origin/*");
    const l = git(t, "branch", "-r", "--no-merged", "origin/main", "--list", "origin/claude/*", "--sort=-committerdate", "--format=%(refname:short)").split("\n").filter(Boolean);
    const dans = (a, b) => spawnSync("git", ["-C", t, "merge-base", "--is-ancestor", a, b]).status === 0;
    if (!l.length) return "main";
    const d = l.find(x => l.every(y => dans(y, x))); if (!d) return "demander : ne se suivent pas";
    const cr = git(t, "show", "--format=", "--name-only", "--diff-filter=A", d, "--", "docs/seances/"); if (!cr || !git(t, "show", d + ":" + cr).includes("- Outil : Claude Code (cloud)")) return "demander : pas close";
    if (!dans("origin/main", d)) return "demander : main a avancé";
    git(t, "merge", "-q", "--ff-only", d); return d;
  };
  const w = monde(), t = w.q("tel"), neuve = b => git(t, "switch", "-qc", b, "origin/main"), dit = [];
  neuve("claude/x0"); dit.push(depart(t)); w.seance("claude/s1"); neuve("claude/x1"); dit.push(depart(t));
  const h = git(t, "rev-parse", "HEAD"); ok(dit.join() === "main,origin/claude/s1" && h === git(t, "rev-parse", "origin/claude/s1"), "départ du cloud : rien → main ; branche close → repart de son dernier commit", dit.join());
  w.seance("claude/s2", { suite: "claude/s1", close: false }); neuve("claude/x2"); ok(depart(t) === "demander : pas close", "départ du cloud : dernière pas close → demander");
  git(t, "switch", "-q", "claude/s2"); w.seance("claude/s2", { meme: "claude/s2" }); w.seance("claude/s2", { meme: "claude/s2" }); neuve("claude/x3"); ok(depart(t) === "origin/claude/s2", "départ du cloud : chaîne, même branche close deux fois → la dernière");
  git(t, "switch", "-q", "main"); git(t, "commit", "-q", "--allow-empty", "-m", "ailleurs"); git(t, "push", "-q", "origin", "main"); neuve("claude/x4"); ok(depart(t) === "demander : main a avancé", "départ du cloud : main a avancé → demander");
  w.seance("claude/z"); neuve("claude/x5"); ok(depart(t) === "demander : ne se suivent pas", "départ du cloud : branches séparées → demander");
}

if (ko) console.log("Dossier gardé : " + base); else fs.rmSync(base, { recursive: true, force: true, maxRetries: 5 });
console.log(ko ? ko + " échec(s)" : "0 échec"); process.exit(ko ? 1 : 0);
