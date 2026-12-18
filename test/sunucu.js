// Yalnızca denemek için: web klasörünü bu bilgisayarda açar.
const http = require('http'), fs = require('fs'), path = require('path');
const kok = path.join(__dirname, '../web');
const tip = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
http.createServer((q, r) => {
  const ad = path.basename(q.url.split('?')[0]) || 'index.html';
  fs.readFile(path.join(kok, ad), (e, v) => { r.writeHead(e ? 404 : 200, { 'Content-Type': (tip[path.extname(ad)] || 'text/plain') + '; charset=utf-8', 'Cache-Control': 'no-store' }); r.end(e ? '' : v); });
}).listen(4173, '127.0.0.1');
