const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.resolve(__dirname, '../index.html'), 'utf8');

// Match src and href attributes
const regex = /(?:src|href)="([^"#:]+)"/g;
let match;
const missing = [];
const found = [];

while ((match = regex.exec(html)) !== null) {
  const relPath = match[1];
  const fullPath = path.resolve(__dirname, '..', relPath);
  if (!fs.existsSync(fullPath)) {
    missing.push(relPath);
  } else {
    found.push(relPath);
  }
}

console.log('Encontrados (' + found.length + '):', [...new Set(found)]);
if (missing.length > 0) {
  console.error('FALTANTES (' + missing.length + '):', [...new Set(missing)]);
  process.exit(1);
} else {
  console.log('TODOS LOS RECURSOS EXISTEN CORRECTAMENTE EN DISCO.');
}
