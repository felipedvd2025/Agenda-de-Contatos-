// main.js — processo principal: cria a janela e recebe os pedidos da tela
const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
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
  // Handlers de IPC: recebem o pedido da tela e respondem
  ipcMain.handle('contatos:listar', () => repositorio.carregar());

  ipcMain.handle('contatos:adicionar', async (evento, contato) => {
    try {
      const contatos = await repositorio.carregar();
      contatos.push(contato);
      await repositorio.salvar(contatos);
      return { ok: true, contato };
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