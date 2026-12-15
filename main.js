// main.js — processo principal: cria a janela e recebe os pedidos da tela
const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const service = require('./service');
const repositorio = require('./repositorio');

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
  // Handlers de IPC: recebem o pedido da tela e delegam ao service
  ipcMain.handle('contatos:listar', () => service.listarContatos());

  ipcMain.handle('contatos:adicionar', async (evento, contato) => {
    try {
      return await service.adicionarContato(contato);
    } catch (erro) {
      console.error(erro);
      return { ok: false, mensagem: 'Não foi possível salvar o contato.' };
    }
  });

  console.log('Contatos salvos em:', repositorio.caminhoArquivo());

  criarJanela();
});

// Fechar todas as janelas encerra o app (no macOS o app continua aberto)
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});