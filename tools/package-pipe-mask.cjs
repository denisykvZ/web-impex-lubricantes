const fs = require('node:fs');
const path = require('node:path');

const imgPath = path.resolve(__dirname, '../assets/img/tuberia-normal.webp');
const outPath = path.resolve(__dirname, '../assets/css/pipe-mask.css');

if (!fs.existsSync(imgPath)) {
  console.error('No se encontro:', imgPath);
  process.exit(1);
}

const webp = fs.readFileSync(imgPath).toString('base64');
fs.writeFileSync(outPath, '.ba-before img{--local-pipe-mask:url("data:image/webp;base64,' + webp + '");-webkit-mask-image:var(--local-pipe-mask);mask-image:var(--local-pipe-mask)}\n');
console.log('Generado correctamente assets/css/pipe-mask.css');
