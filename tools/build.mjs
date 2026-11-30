// Node port of tools/build.py: inlines local CSS/JS of client/index.html into one HTML file.
// Usage: node tools/build.mjs [srcDir=client] [out=dist/index.html]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export function build(src, out) {
  const rd = f => fs.readFileSync(path.join(src, f), 'utf8');
  let h = rd('index.html');
  h = h.replace('<meta charset="utf-8">\n', '');
  h = h.replace(/<meta name="viewport"[^>]*>\n/, '');
  h = h.replace(/<link rel="stylesheet" href="([^"h][^"]*)">/g, (_, f) => '<style>\n' + rd(f) + '\n</style>');
  h = h.replace(/<script src="([^"h][^"]*)"><\/script>/g, (_, f) => '<script>\n' + rd(f).replaceAll('</script', '<\\/script') + '\n</script>');
  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
  fs.writeFileSync(out, h, 'utf8');
  return h.length;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const src = process.argv[2] || path.join(root, 'client');
  const out = process.argv[3] || path.join(root, 'dist', 'index.html');
  console.log(build(src, out));
}
