// Previzualizarea interactivă (Artifact pe claude.ai): același fișier unic ca pentru jucători (tools/build.mjs), cu:
//  - three.js r128 de pe cdnjs, ca la jucători (implicit); cu --local <three.min.js> se servește o copie locală a
//    aceleiași versiuni (pentru verificarea într-un mediu fără acces la cdnjs);
//  - titlul paginii (din strings.ro.js) pentru galerie;
//  - panoul de test client/devtools.js, adăugat DOAR aici;
//  - proveniența: build-ul se face EXCLUSIV dintr-un commit (git archive), nu din copia de lucru. Commit-ul complet,
//    branch-ul și ora build-ului sunt scrise în pagină (<meta name="veltharis-build">, panoul MOD TEST, consola).
// Nimic nu schimbă modul de salvare: previzualizarea rulează în modul normal (Web Locks, mod strict), în originea ei.
// Rulare: node tools/build-preview.mjs [--commit <ref>=HEAD] [--local <three.min.js r128>] [--allow-dirty] [director-ieșire=dist/preview]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opt = name => { const i = args.indexOf(name); if (i < 0) return null; const v = args[i + 1]; args.splice(i, 2); return v; };
const flag = name => { const i = args.indexOf(name); if (i < 0) return false; args.splice(i, 1); return true; };
const three = opt('--local'), ref = opt('--commit') || 'HEAD', allowDirty = flag('--allow-dirty');
const out = path.resolve(args[0] || path.join(root, 'dist', 'preview'));
if (three !== null && (!three || !fs.existsSync(three))) { console.error('lipsește calea către three.min.js (r128)'); process.exit(1); }
const git = (...a) => execFileSync('git', a, { cwd: root, encoding: 'utf8' }).trim();

const commit = git('rev-parse', '--verify', ref + '^{commit}');
const branch = git('rev-parse', '--abbrev-ref', 'HEAD');
const commitDate = git('show', '-s', '--format=%cI', commit);
// Copia de lucru nu intră în build; avertizăm (sau refuzăm) dacă fișierele jocului diferă de commit, ca să nu existe confuzii.
const dirty = git('status', '--porcelain', '--', 'client', 'tools');
if (dirty && ref === 'HEAD' && !allowDirty) {
  console.error('există modificări necomise în client/ sau tools/; previzualizarea se construiește doar din commit.\n' + dirty + '\nfă commit sau folosește --allow-dirty (build-ul tot din commit se face).');
  process.exit(1);
}

// Extrage commit-ul într-un director temporar și construiește de acolo, cu tools/build.mjs DIN ACEL commit.
const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'veltharis-preview-'));
try {
  const tar = path.join(tmpRoot, 'src.tar');
  execFileSync('git', ['archive', '--format=tar', '-o', tar, commit, 'client', 'tools'], { cwd: root });
  const src = path.join(tmpRoot, 'src'); fs.mkdirSync(src);
  execFileSync('tar', ['-xf', tar, '-C', src]);
  const { build } = await import(pathToFileURL(path.join(src, 'tools', 'build.mjs')).href);

  fs.mkdirSync(out, { recursive: true });
  const tmp = path.join(tmpRoot, 'game.html');
  build(path.join(src, 'client'), tmp);
  let h = fs.readFileSync(tmp, 'utf8');
  const CDN = '<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>';
  if (!h.includes(CDN)) { console.error('nu am găsit scriptul three.js în fișierul construit'); process.exit(1); }
  if (three) h = h.replace(CDN, '<script src="three.min.js"></script>');
  const ctx = {}; ctx.window = ctx; vm.createContext(ctx); vm.runInContext(fs.readFileSync(path.join(src, 'client', 'strings.ro.js'), 'utf8'), ctx);
  const builtAt = new Date().toISOString();
  const info = { branch, commit, commitDate, builtAt, three: three ? 'local r128' : 'cdnjs r128' };
  const meta = `<meta name="veltharis-build" content="${Object.entries(info).map(([k, v]) => `${k}=${v}`).join(';')}">`;
  h = h.replace('<title></title>', `<title>${ctx.STR.ui.title}</title>\n${meta}`);
  const dev = fs.readFileSync(path.join(src, 'client', 'devtools.js'), 'utf8').replaceAll('</script', '<\\/script');
  h = h.trimEnd() + `\n<script>window.VELTHARIS_BUILD=${JSON.stringify(info)};console.info('VELTHARIS preview',window.VELTHARIS_BUILD);</script>\n<script>\n` + dev + '\n</script>\n';
  fs.writeFileSync(path.join(out, 'index.html'), h);
  if (three) fs.copyFileSync(three, path.join(out, 'three.min.js')); else fs.rmSync(path.join(out, 'three.min.js'), { force: true });
  const sha = b => crypto.createHash('sha256').update(b).digest('hex');
  console.log(JSON.stringify({ out, ...info, dirtyWorkingTree: !!dirty, index: sha(h), bytes: h.length }));
} finally {
  fs.rmSync(tmpRoot, { recursive: true, force: true });
}
