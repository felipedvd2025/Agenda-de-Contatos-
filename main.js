// main.js — processo principal: cria a janela e controla o ciclo de vida do app
const { app, BrowserWindow } = require('electron');
const path = require('path');

function criarJanela() {
  const janela = new BrowserWindow({
    width: 900,
    height: 620,
    minWidth: 720,
    minHeight: 480,
    title: 'Agenda de Contatos',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  janela.loadFile(path.join(__dirname, 'src', 'index.html'));
}

app.whenReady().then(() => {
  criarJanela();
});

// Fechar todas as janelas encerra o app (no macOS o app continua aberto)
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});