// Copy game into android assets (for local/manual APK builds without Gradle).
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const dest = path.join(root, 'android/app/src/main/assets/game');
fs.rmSync(dest, { recursive: true, force: true });
fs.mkdirSync(dest, { recursive: true });
for (const f of ['3d.html', 'index.html', 'style.css', 'sw.js'])
  fs.copyFileSync(path.join(root, f), path.join(dest, f));
fs.cpSync(path.join(root, 'js'), path.join(dest, 'js'), { recursive: true });
console.log('Game copied to android assets');
