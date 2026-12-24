// Copy the game (repo root) into desktop/app so electron-builder packages it.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..', '..'), dest = path.join(__dirname, '..', 'app');
fs.rmSync(dest, { recursive: true, force: true });
fs.mkdirSync(dest, { recursive: true });
for (const f of ['3d.html', 'index.html', 'style.css', 'sw.js'])
  fs.copyFileSync(path.join(root, f), path.join(dest, f));
fs.cpSync(path.join(root, 'js'), path.join(dest, 'js'), { recursive: true });
console.log('Game copied to desktop/app');
