// Rattrapage du PC après du travail au téléphone (Claude Code dans le cloud), en une seule action (22/12).
// Depuis PowerShell (lancé depuis Git Bash, Edge ne produit pas les PDF) :
//   node outils/rattrapage.mjs
// 1. s'arrête, sans rien changer, si le PC n'est pas sur main, a un travail non commité ou des commits absents de GitHub ;
// 2. avance main jusqu'à GitHub, sans réécriture (avance rapide seulement), et liste les branches non fusionnées ;
// 3. une seule fois, pour l'état final : SUIVI.pdf, SEANCES.pdf, envoi au NAS, copie de secours (bundle), SUIVI-PROJETS.pdf.
// Rien n'est commité, jamais de --force. Se relance sans risque : tout est refait pour l'état du moment.
// Seule modification acceptée au départ : l'entrée « sauvegarde de la clôture » du journal, que /cloture laisse
// toujours non commitée ; elle est gardée, et remise à la fin du fichier si le journal a aussi changé sur GitHub.
// Options (essai sur une copie : outils/essai_rattrapage.mjs) : --projet= --projets= --depots= --bundle= --scripts=
// Codes de sortie : 0 = tout est fait ; 1 = arrêt, rien n'a changé ; 3 = main avancée, mais une étape a échoué (voir le résumé).
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const DEPOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const opt = { projet: "N:\\10_PROJETS\\Tickets", projets: "N:\\10_PROJETS\\SUIVI-PROJETS.pdf", depots: "N:\\70_DEPOTS",
  bundle: path.join(os.homedir(), "OneDrive", "Sauvegardes-git", "tickets.bundle"), scripts: path.join(os.homedir(), ".claude", "skills", "cloture") };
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
const arret = t => { console.error("\nARRÊT, rien n'a changé : " + t); process.exit(1); };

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
const avant = git("rev-parse", "HEAD"), cible = git("rev-parse", "origin/main");
if (!essaie("git", ["merge-base", "--is-ancestor", avant, cible]).ok) arret("main de GitHub ne contient pas la main du PC : historique réécrit ? Le dire à Claude Code.");

// ---------- 2. Avancer main ----------
console.log("Rattrapage du PC, début " + hDebut);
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

// ---------- 3. PDF, NAS, copie de secours : une fois, pour l'état final ----------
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
