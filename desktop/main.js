// Armyverse: No Limits — Windows desktop app (Electron). Original code.
const { app, BrowserWindow, Menu } = require('electron');
const path = require('path');
const fs = require('fs');
function gameEntry() {
  const packaged = path.join(__dirname, 'app', '3d.html');
  return fs.existsSync(packaged) ? packaged : path.join(__dirname, '..', '3d.html');
}
function createWindow() {
  const win = new BrowserWindow({
    width: 1280, height: 800, backgroundColor: '#87b7e8',
    title: 'Armyverse: No Limits',
    autoHideMenuBar: true,
    webPreferences: { contextIsolation: true, nodeIntegration: false }
  });
  Menu.setApplicationMenu(null);
  win.loadFile(gameEntry());
}
app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
