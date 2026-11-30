'use strict';
// Server HTTP static minim pentru testele E2E de salvări: pe file:// Chromium headless poate pierde localStorage
// între reîncărcări (verificat la P1.4), iar găzduirea reală e pe http(s). Servește rădăcina repo-ului.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml' };
function startServer(root) {
  const srv = http.createServer((req, res) => {
    // pagină goală pe aceeași origine: pentru citirea localStorage fără să pornească jocul
    if (req.url === '/__blank') { res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); res.end('<!doctype html><title>gol</title>'); return; }
    const p = path.normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^([/\\])+/, '');
    const file = path.join(root, p);
    if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });
  return new Promise(r => srv.listen(0, '127.0.0.1', () => r({ srv, base: `http://127.0.0.1:${srv.address().port}` })));
}
module.exports = { startServer };
