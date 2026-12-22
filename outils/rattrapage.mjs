// Rattrapage du PC après du travail au téléphone (Claude Code dans le cloud), en une seule action (22/12).
// Depuis PowerShell (lancé depuis Git Bash, Edge ne produit pas les PDF) :
//   node outils/rattrapage.mjs
// 1. s'arrête, sans rien changer, si le PC n'est pas sur main, a un travail non commité ou des commits absents de GitHub ;
// 2. propose les séances closes du téléphone (branches claude/*) : une fiche, puis O ou N, une seule fois pour des branches qui se
//    suivent ; si oui, vrai commit de fusion envoyé sur GitHub, puis suppression des claude/* entièrement dans main ;
// 3. avance main jusqu'à GitHub, sans réécriture (avance rapide seulement), et liste les branches non fusionnées ;
// 4. une seule fois, pour l'état final : SUIVI.pdf, SEANCES.pdf, envoi au NAS, copie de secours (bundle), SUIVI-PROJETS.pdf.
// Seuls commits : ces fusions. Jamais de --force. Sans clavier, la réponse est non. Se relance sans risque : tout est refait pour l'état du moment.
// Seule modification acceptée au départ : l'entrée « sauvegarde de la clôture » du journal, que /cloture laisse
// toujours non commitée ; elle est gardée, et remise à la fin du fichier si le journal a aussi changé sur GitHub.
// Options (essai sur une copie : outils/essai_rattrapage.mjs) : --projet= --projets= --depots= --bundle= --scripts= --reponses=
// Codes de sortie : 0 = tout est fait ; 1 = arrêt, le PC n'a pas changé (le message dit si une fusion est déjà sur GitHub) ; 3 = main avancée, mais une étape a échoué (voir le résumé).
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import readline from "node:readline";
import { fileURLToPath, pathToFileURL } from "node:url";

const DEPOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const opt = { projet: "N:\\10_PROJETS\\Tickets", projets: "N:\\10_PROJETS\\SUIVI-PROJETS.pdf", depots: "N:\\70_DEPOTS",
  bundle: path.join(os.homedir(), "OneDrive", "Sauvegardes-git", "tickets.bundle"), scripts: path.join(os.homedir(), ".claude", "skills", "cloture"), reponses: "" };
for (const a of process.argv.slice(2)) {
  const m = a.match(/^--(\w+)=(.+)$/);
  if (!m || !(m[1] in opt)) { console.error("Option inconnue : " + a); process.exit(1); }
  opt[m[1]] = m[2];
}

const ENV = { ...process.env, LC_ALL: "C", GIT_TERMINAL_PROMPT: "0" };
const essaie = (cmd, args) => { const r = spawnSync(cmd, args, { cwd: DEPOT, env: ENV, encoding: "utf8", maxBuffer: 1 << 28 }); return { ok: r.status === 0, code: r.status, out: r.stdout || "", tout: ((r.stdout || "") + (r.stderr || "") + (r.error ? String(r.error) : "")).trim() }; };
const git = (...a) => execFileSync("git", ["-c", "core.quotepath=false", ...a], { cwd: DEPOT, env: ENV, encoding: "utf8", maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "pipe"] }).replace(/\n$/, "");
const lignes = t => t.split("\n").filter(Boolean);
const heure = () => new Date().toLocaleTimeString("fr-FR", { timeZone: "Europe/Paris", hour12: false });
const debut = Date.now(), hDebut = heure(), resume = []; let incidents = 0;
const dit = t => { console.log(t); resume.push(t); };
const envois = []; let incertain = false;      // fusions déjà reçues par GitHub ; envoi dont l'arrivée n'est pas connue
const arret = t => {
  console.error("\nARRÊT, " + (envois.length ? "le PC n'a pas changé, mais GitHub a déjà reçu la fusion de " + envois.join(", ") : incertain ? "le PC n'a pas changé" : "rien n'a changé") + " : " + t);
  if (resume.length) console.error("\nÀ garder pour le journal :\n" + resume.join("\n"));
  process.exit(1);
};

// ---------- 1. Le PC est-il propre ? ----------
if (process.platform !== "win32") arret("ce script est celui du PC (Windows) ; dans le cloud, la commande est /cloture-cloud.");
if (process.env.MSYSTEM) arret("lancé depuis Git Bash, où les PDF échouent. Le lancer depuis PowerShell : node outils/rattrapage.mjs");
const branche = essaie("git", ["symbolic-ref", "--short", "HEAD"]).out.trim();
if (branche !== "main") arret("le PC est sur « " + (branche || "aucune branche") + " », pas sur main.");
const modifs = git("status", "--porcelain", "--untracked-files=all", "-z").split("\0").filter(Boolean);
const lf = t => t.replace(/\r\n/g, "\n");
const gardes = [], autres = [];        // gardes : entrées « sauvegarde de la clôture » ; autres : un vrai travail non commité
for (const m of modifs) {
  const f = m.slice(3), ajout = /^( M|\?\?)/.test(m) && /^docs\/journal\/\d{4}-\d\d-\d\d\.md$/.test(f) ? ajoutSauvegarde(f) : null;
  if (ajout) gardes.push({ f, ajout }); else autres.push(m);
}
function ajoutSauvegarde(f) {
  const la = lf(fs.readFileSync(path.join(DEPOT, f), "utf8")), r = essaie("git", ["show", "HEAD:" + f]), avant = r.ok ? lf(r.out) : "";
  if (!la.startsWith(avant)) return null;
  const a = la.slice(avant.length).trim();
  return /^## \d\d:\d\d : sauvegarde de la clôture\n/.test(a + "\n") && (a.match(/^## /gm) || []).length === 1 && !/^Début de séance/m.test(a) ? a : null;
}
if (autres.length) arret("travail non commité sur le PC :\n  " + autres.join("\n  ") + "\nLe clôturer d'abord (/cloture), ou demander à Claude Code quoi en faire.");

const f = essaie("git", ["fetch", "origin"]);
if (!f.ok) arret("GitHub injoignable ou refusé :\n" + f.tout);
const absents = lignes(git("log", "--branches", "--not", "--remotes=origin", "--format=%h %ci %s"));
if (absents.length) arret(absents.length + " commit(s) du PC absents de GitHub :\n  " + absents.slice(0, 10).join("\n  ") + "\nLes pousser d'abord ; si l'envoi est refusé, le dire à Claude Code (jamais de --force).");
const avant = git("rev-parse", "HEAD"); let cible = git("rev-parse", "origin/main");
if (!essaie("git", ["merge-base", "--is-ancestor", avant, cible]).ok) arret("main de GitHub ne contient pas la main du PC : historique réécrit ? Le dire à Claude Code.");

// ---------- 2. Fusionner les séances du téléphone ----------
// Rien n'est touché sur le PC : le commit de fusion est fabriqué à part (merge-tree, commit-tree : deux parents, comme --no-ff),
// envoyé sans forcer, et main n'avance qu'ensuite (étape 3). Un arrêt n'a donc rien à défaire.
const distant = () => { const r = essaie("git", ["ls-remote", "--heads", "origin"]); return r.ok ? new Map(lignes(r.out).map(x => x.split("\trefs/heads/").reverse())) : null; };
const contient = (grand, petit) => essaie("git", ["merge-base", "--is-ancestor", petit, grand]).ok;
const net = t => t.replace(/[\x00-\x1f\x7f-\x9f]/g, " ").trim();
const CR = /^docs\/seances\/\d{4}-\d\d-\d\d-\d{4}\.md$/, OUTIL = /^- Outil : Claude Code \(cloud\)\s*$/m;
function compteRendu(c) {              // compte rendu du cloud ajouté par le commit c (rien pour un commit de fusion)
  for (const f of lignes(git("diff-tree", "--root", "--no-commit-id", "-r", "--name-only", "--diff-filter=A", c, "--", "docs/seances/")).filter(f => CR.test(f))) {
    const t = lf(git("show", c + ":" + f)); if (OUTIL.test(t)) return { nom: path.basename(f, ".md"), t };
  }
  return null;
}
function seancesDe(depuis, tete) {     // les séances d'une chaîne : chacune finit au commit qui ajoute son compte rendu
  const l = []; let debut = git("merge-base", depuis, tete), commits = [];
  for (const c of lignes(git("rev-list", "--reverse", "--topo-order", depuis + ".." + tete))) {
    commits.push(c); const cr = compteRendu(c); if (!cr) continue;
    l.push({ ...cr, commits, fin: c, fichiers: lignes(git("diff", "--name-only", debut, c)) }); debut = c; commits = [];
  }
  return l;
}
function lisBanc(c) { try { const j = JSON.parse(git("show", c + ":docs/banc.json")); return Array.isArray(j.suites) && Array.isArray(j.fichiers) ? j : null; } catch (e) { return null; } }
function texteBanc(j) {
  const ko = j.suites.filter(s => s.etat !== "OK");
  return net((ko.length ? `*** ${ko.length} EN ÉCHEC *** : ${ko.map(s => `${s.nom} (${s.reussis} sur ${s.total})`).join(", ")} ; ` : "0 échec, ") + `${j.suites.length} suites, mode ${j.mode}, commit testé ${j.commit}`);
}
function fiche(b, depuis, essaiF, rang) {
  const L = [], S = b.seances, touche = lignes(git("diff", "--name-only", depuis + "..." + b.sha)), va = (...d) => touche.some(f => d.some(x => f.startsWith(x)));
  L.push("", "=".repeat(78), `BRANCHE ${b.noms.join(" = ")}${rang} : ${S.length} séance(s), ${git("rev-list", "--count", depuis + ".." + b.sha)} commit(s)`, "=".repeat(78));
  let dernier = null;
  S.forEach((s, i) => {
    const dit1 = k => net((s.t.match(new RegExp("^" + k + " : (.*)$", "m")) || [, "pas indiqué"])[1]);
    L.push("", `[${i + 1}/${S.length}] ${net(s.t.split("\n")[0].replace(/^#\s*/, ""))}`, "  Objectif : " + dit1("Objectif"), "  Résultat : " + dit1("Résultat"), `  Commits (${s.commits.length}) :`);
    for (const c of s.commits) L.push("    " + net(git("log", "-1", "--format=%h %s", c)));
    L.push(`  Fichiers (${s.fichiers.length}) :`); for (const f of s.fichiers.slice(0, 25)) L.push("    " + net(f));
    if (s.fichiers.length > 25) L.push(`    … et ${s.fichiers.length - 25} autres`);
    const j = s.fichiers.includes("docs/banc.json") ? lisBanc(s.fin) : null; if (j) dernier = j;
    L.push("  Banc : " + (j ? texteBanc(j) : "pas de bilan complet dans cette séance"));
  });
  const ref = dernier || lisBanc(depuis), testes = ref ? ref.fichiers.map(String) : ["src/", "relais/"];
  L.push("", "POUR LA FUSION");
  if (!dernier) L.push("  Banc : *** PAS LANCÉ *** dans ces séances" + (va(...testes) ? ", alors que du code testé a changé" : " ; aucun fichier testé n'a changé"));
  else {
    const connu = /^[0-9a-f]{7,40}$/.test(dernier.commit) && essaie("git", ["cat-file", "-e", dernier.commit + "^{commit}"]).ok;
    const apres = connu ? lignes(git("diff", "--name-only", dernier.commit, b.sha, "--", ...testes)) : [];
    L.push("  Dernier banc : " + texteBanc(dernier), "  Code testé : " + (!connu ? "*** commit testé introuvable, impossible à vérifier ***" : apres.length ? `*** ${apres.length} fichier(s) MODIFIÉ(S) APRÈS LE BANC *** : ${net(apres.slice(0, 5).join(", "))}` : "inchangé depuis ce banc"));
  }
  const parti = git("merge-base", depuis, b.sha);
  if (parti !== depuis && testes.length && git("diff", "--name-only", parti, depuis, "--", ...testes)) L.push("  *** Du code testé a aussi changé dans main depuis le début de ces séances : l'ensemble n'a pas passé le banc ***");
  const oui = (nom, c, effet) => L.push(`  ${nom} : ${c ? "*** CHANGE *** " + effet : "ne change pas"}`);
  oui("beta/", va("beta/"), "l'appli sera publiée sur app.bpierrard.fr et les APK compilés");
  oui("relais/", va("relais/"), "le relais sera mis en ligne"); oui("wrangler.jsonc", va("wrangler.jsonc"), "les réglages du relais seront mis en ligne");
  oui("app-android/", va("app-android/"), "les APK seront compilés");
  L.push("  Conflit avec main : " + (essaiF.conflits.length ? "*** OUI *** (répondre O arrêtera tout) : " + net(essaiF.conflits.join(", ")) : "aucun"), "");
  console.log(L.join("\n"));
}
function essaiFusion(depuis, tete) {
  const r = essaie("git", ["merge-tree", "--write-tree", "--name-only", "--no-messages", depuis, tete]);
  if (r.code !== 0 && r.code !== 1) arret("fusion impossible à préparer :\n" + r.tout);
  const l = lignes(r.out); return { arbre: l[0], conflits: r.code === 1 ? [...new Set(l.slice(1))] : [] };
}
let simule = null;                     // réponses de l'essai : refusées si GitHub n'est pas un dossier de ce PC
if (opt.reponses) {
  for (const a of [[], ["--push"]]) if (!fs.existsSync(git("remote", "get-url", ...a, "origin"))) arret("--reponses ne sert qu'à l'essai sur une copie.");
  simule = (await import(pathToFileURL(opt.reponses))).default;
}
const clavier = !!simule || !!process.stdin.isTTY;
const demande = (q, nom) => simule ? simule(nom) : new Promise(fin => {      // Entrée seule, fin de saisie : non ; Ctrl+C : arrêt
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout }); let t = "";
  rl.on("SIGINT", () => arret("interrompu par Ctrl+C.")); rl.on("close", () => fin(t)); rl.question(q, x => { t = x; rl.close(); });
});

console.log("Rattrapage du PC, début " + hDebut);
let gh = distant(); if (!gh) arret("GitHub injoignable : liste des branches illisible.");
const vues = new Map();                // claude/* encore sur GitHub et non fusionnées ; deux noms au même commit = une seule
for (const x of lignes(git("for-each-ref", "--no-merged=" + cible, "--sort=committerdate", "--format=%(objectname) %(refname)", "refs/remotes/origin/claude/"))) {
  const [sha, ref] = x.split(" "), nom = ref.slice("refs/remotes/origin/".length);
  if (gh.has(nom)) vues.set(sha, [...(vues.get(sha) || []), nom]);
}
const tetes = [...vues.keys()].filter(s => ![...vues.keys()].some(o => o !== s && contient(o, s)));      // la dernière de chaque chaîne
const aProposer = [];
for (const sha of tetes) {
  const noms = vues.get(sha), avantElle = [...vues].filter(([s]) => s !== sha && contient(sha, s)).flatMap(([, n]) => n);
  const suite = avantElle.length ? ` (elle contient ${avantElle.join(", ")})` : "", e = essaiFusion(cible, sha);
  if (!e.conflits.length && e.arbre === git("rev-parse", cible + "^{tree}")) dit(`- ${noms.join(" = ")} : contenu déjà dans main, pas proposée.`);
  else if (!compteRendu(sha)) dit(`- ${noms.join(" = ")} : SÉANCE PAS CLOSE, rien n'est fusionné${suite}. Son dernier commit (${net(git("log", "-1", "--format=%h « %s »", sha))}) n'ajoute pas de compte rendu « Claude Code (cloud) » : la finir au téléphone par /cloture-cloud.`);
  else aProposer.push({ sha, noms, suite });
}
let i = 0;
for (const b of aProposer) {
  const nom = b.noms[0], e = essaiFusion(cible, b.sha); b.seances = seancesDe(cible, b.sha);
  const quoi = `${b.noms.join(" = ")}${b.suite}, ${b.seances.length} séance(s) : ${b.seances.map(s => s.nom).join(", ")}`;
  fiche(b, cible, e, aProposer.length > 1 ? ` (${++i} sur ${aProposer.length}, elles ne se suivent pas)` : "");
  if (!clavier) { dit(`- Pas fusionnée (pas de clavier pour répondre) : ${quoi}.`); continue; }
  const rep = String(await demande(`Fusionner ${nom} dans main et publier ? O ou N (Entrée = non) : `, nom)).trim();
  if (!/^o$/i.test(rep)) { dit(`- Pas fusionnée (réponse : non) : ${quoi}.`); continue; }
  if (e.conflits.length) arret(`${nom} est en conflit avec main (${e.conflits.join(", ")}). Le dire à Claude Code.`);
  gh = distant(); if (!gh) arret("GitHub injoignable avant l'envoi.");
  if (gh.get("main") !== cible) arret("main a bougé sur GitHub pendant la question. Relancer le rattrapage.");
  if (b.noms.some(n => gh.get(n) !== b.sha)) arret(`${nom} a changé sur GitHub pendant la question. Relancer le rattrapage.`);
  const c = git("commit-tree", e.arbre, "-p", cible, "-p", b.sha, "-m", `Fusion de ${nom}\n\nSéances : ${b.seances.map(s => s.nom).join(", ")}`);
  const envoi = essaie("git", ["push", "origin", c + ":refs/heads/main"]);
  gh = distant();
  if (!gh) { incertain = true; arret("envoi lancé, mais GitHub ne répond plus : impossible de savoir si la fusion est arrivée. Relancer le rattrapage plus tard.\n" + envoi.tout); }
  if (gh.get("main") !== c) {
    if (envoi.ok) envois.push(nom);
    arret(envoi.ok ? "main a encore bougé juste après l'envoi. Relancer le rattrapage." : "envoi refusé par GitHub ou main qui a bougé (jamais de --force) :\n" + envoi.tout);
  }
  envois.push(nom); cible = c;
  dit(`- Fusion envoyée sur GitHub (${git("rev-parse", "--short", c)}) : ${quoi}.`);
  if (git("rev-parse", "origin/main") !== c) essaie("git", ["fetch", "origin"]);
  const parties = [], restees = [];
  for (const n of [...gh.keys()].filter(n => n.startsWith("claude/"))) {      // relue juste avant : un commit arrivé entre-temps la garde
    const g2 = distant(), s = g2 && g2.get(n); if (g2 && !s) continue;
    if (!s) { restees.push(n + " (GitHub injoignable)"); continue; }
    if (!essaie("git", ["cat-file", "-e", s + "^{commit}"]).ok || !contient(c, s)) continue;
    const r = essaie("git", ["push", "origin", "--delete", "refs/heads/" + n]); (r.ok ? parties : restees).push(n);
  }
  if (parties.length) dit("- Supprimée(s) de GitHub, entièrement dans main : " + parties.join(", ") + ".");
  if (restees.length) { incidents++; dit("- ÉCHEC : pas supprimée(s) de GitHub, à supprimer à la main : " + restees.join(", ") + "."); }
}

// ---------- 3. Avancer main ----------
const n = Number(git("rev-list", "--count", avant + ".." + cible));
if (n) {
  const touches = new Set(lignes(git("diff", "--name-only", avant, cible)));
  const aRemettre = gardes.filter(g => touches.has(g.f));
  const copie = aRemettre.length ? fs.mkdtempSync(path.join(os.tmpdir(), "rattrapage-journal-")) : "";
  for (const g of aRemettre) {        // le journal du PC est copié à part, puis remis à l'état commité le temps d'avancer
    const p = path.join(DEPOT, g.f); g.copie = path.join(copie, path.basename(g.f)); fs.copyFileSync(p, g.copie);
    if (essaie("git", ["cat-file", "-e", "HEAD:" + g.f]).ok) git("checkout", "--", g.f); else fs.rmSync(p);
  }
  const r = essaie("git", ["merge", "--ff-only", "origin/main"]);
  if (!r.ok) {
    for (const g of aRemettre) fs.copyFileSync(g.copie, path.join(DEPOT, g.f));
    arret("main n'a pas pu avancer :\n" + r.tout);
  }
  for (const g of aRemettre) {
    const p = path.join(DEPOT, g.f), t = fs.readFileSync(p, "utf8"), nl = t.includes("\r\n") ? "\r\n" : "\n";
    fs.writeFileSync(p, t.replace(/\s*$/, "") + nl + nl + g.ajout.replace(/\n/g, nl) + nl);
    dit("- Journal : l'entrée « sauvegarde de la clôture » du PC est remise à la fin de " + g.f + ", non commitée (copie : " + g.copie + ").");
  }
}
const court = git("rev-parse", "--short", "HEAD");
if (git("rev-parse", "HEAD") !== cible) { dit("- ÉCHEC : main n'est pas au commit de GitHub."); process.exit(3); }
const cr = lignes(git("diff", "--name-only", "--diff-filter=A", avant, cible, "--", "docs/seances/")).map(x => path.basename(x, ".md")).sort();
dit(n ? `- main avancée de ${git("rev-parse", "--short", avant)} à ${court} : ${n} commit(s), ${cr.length} compte(s) rendu(s)${cr.length ? " (" + cr[0] + (cr.length > 1 ? " à " + cr[cr.length - 1] : "") + ")" : ""}.`
      : `- Rien de nouveau sur GitHub : main déjà à ${court}.`);

// ---------- Branches non fusionnées ----------
const surGitHub = new Set(lignes(essaie("git", ["ls-remote", "--heads", "origin"]).out).map(x => x.split("\trefs/heads/")[1]));
const arbre = git("rev-parse", "HEAD^{tree}");
const nonF = lignes(git("for-each-ref", "--no-merged=HEAD", "--sort=-committerdate", "--format=%(refname)", "refs/remotes/origin")).filter(x => !x.endsWith("/HEAD")).map(ref => {
  const nom = ref.slice("refs/remotes/origin/".length), [date, sujet] = git("log", "-1", "--format=%cs%x09%s", ref).split("\t");
  const m = essaie("git", ["merge-tree", "--write-tree", "HEAD", ref]);
  const note = m.ok && m.out.split("\n")[0].trim() === arbre ? " · contenu déjà dans main (fusion par écrasement ?)" : m.code === 1 ? " · CONFLIT avec main" : "";
  return `  - ${nom} : ${git("rev-list", "--count", "HEAD.." + ref)} commit(s), dernier le ${date} « ${sujet} »${note}${surGitHub.has(nom) ? "" : " · supprimée de GitHub"}`;
});
dit(nonF.length ? `- Branches non fusionnées (${nonF.length}), à fusionner ou à laisser par Benoît :\n` + nonF.join("\n") : "- Branches non fusionnées : aucune.");

// ---------- 4. PDF, NAS, copie de secours : une fois, pour l'état final ----------
function etape(nom, fn) {
  const t = Date.now(); let r;
  try { r = fn(); } catch (e) { r = { ok: false, tout: String(e && e.message || e) }; }
  if (!r.ok) incidents++;
  dit(`- ${nom} : ${r.ok ? "OK" : "ÉCHEC"} (${((Date.now() - t) / 1000).toFixed(1)} s)${r.ok ? (r.note ? ", " + r.note : "") : "\n    " + r.tout.split("\n").slice(-6).join("\n    ")}`);
}
const pdf = (script, ...a) => { const r = essaie(process.execPath, [path.join(opt.scripts, script), ...a]); return { ...r, ok: r.ok && /^OK/m.test(r.out) }; };
const nasLa = fs.existsSync(opt.depots) && fs.existsSync(opt.projet);
if (!nasLa) { incidents++; dit("- N: injoignable : PDF et envoi au NAS pas faits. Relancer le rattrapage quand le NAS répond."); }
else {
  etape("SUIVI.pdf", () => pdf("suivi.mjs", DEPOT, path.join(opt.projet, "SUIVI.pdf")));
  etape("SEANCES.pdf", () => pdf("seances.mjs", DEPOT, path.join(opt.projet, "SEANCES.pdf")));
  etape("Envoi au NAS", () => {
    for (const a of ["--all", "--tags"]) { const r = essaie("git", ["push", "nas", a]); if (!r.ok) return { ok: false, tout: r.tout + "\nRefusé ou en panne : le signaler, jamais de --force." }; }
    const la = essaie("git", ["ls-remote", "nas", "refs/heads/main"]).out.split("\t")[0];
    return { ok: la === cible, note: "main du NAS à " + court, tout: "main du NAS est à " + la };
  });
}
etape("Copie de secours", () => {      // faite et vérifiée à part : l'ancienne n'est remplacée que par une bonne
  const d = fs.mkdtempSync(path.join(os.tmpdir(), "rattrapage-bundle-")), p = path.join(d, "tickets.bundle");
  try {
    const c = essaie("git", ["bundle", "create", p, "--all"]); if (!c.ok) return c;
    const bon = q => { const v = essaie("git", ["bundle", "verify", q]); return { ok: v.ok && /is okay/.test(v.tout), note: "« is okay »", tout: v.tout }; };
    const v = bon(p); if (!v.ok) return v;
    fs.copyFileSync(p, opt.bundle); return bon(opt.bundle);
  } finally { fs.rmSync(d, { recursive: true, force: true }); }
});
if (nasLa) etape("SUIVI-PROJETS.pdf", () => pdf("suivi-projets.mjs", opt.depots, opt.projets));

const s = Math.round((Date.now() - debut) / 1000);
dit(`- Durée du rattrapage : ${hDebut} → ${heure()} (${Math.floor(s / 60)} min ${String(s % 60).padStart(2, "0")} s).`);
console.log("\n" + (incidents ? `FAIT, avec ${incidents} étape(s) à revoir.` : "FAIT.") + " À recopier dans le journal de la prochaine séance du PC :\n\n## " + hDebut.slice(0, 5) + " : rattrapage du PC\n" + resume.join("\n"));
process.exit(incidents ? 3 : 0);
