const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');

const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8'
};

const server = http.createServer((req, res) => {
  const urlObj = new URL(req.url, 'http://localhost');
  let pathname = decodeURIComponent(urlObj.pathname);
  if (pathname === '/') pathname = '/index.html';

  const file = path.resolve(root, '.' + pathname);

  if (!file.startsWith(root + path.sep) && file !== root) {
    res.writeHead(403);
    res.end('Acceso denegado');
    return;
  }

  if (!fs.existsSync(file) || !fs.statSync(file).isFile()) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('404 No encontrado: ' + pathname);
    return;
  }

  const ext = path.extname(file).toLowerCase();
  const contentType = types[ext] || 'application/octet-stream';

  res.writeHead(200, {
    'Content-Type': contentType,
    'Cache-Control': 'no-store'
  });

  fs.createReadStream(file).pipe(res);
});

const port = Number(process.argv[2] || 4173);
server.listen(port, '127.0.0.1', () => {
  console.log(`\n======================================================`);
  console.log(` Web corporativa IMPEX Lubricantes lista:`);
  console.log(` Local: http://127.0.0.1:${port}/`);
  console.log(` Presiona Ctrl+C para detener el servidor.`);
  console.log(`======================================================\n`);
});
