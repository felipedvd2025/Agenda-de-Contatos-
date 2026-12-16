// main.js — processo principal: cria a janela, o menu e recebe os pedidos da tela
const { app, BrowserWindow, ipcMain, Menu, dialog } = require('electron');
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

// Menu nativo da aplicação
function criarMenu() {
  const modelo = [
    {
      label: 'Arquivo',
      submenu: [
        {
          label: 'Novo contato',
          accelerator: 'CmdOrCtrl+N',
          // avisa a tela (processo principal -> renderer)
          click: (item, janela) => {
            if (janela) janela.webContents.send('menu:novo-contato');
          },
        },
        { type: 'separator' },
        { label: 'Sair', role: 'quit' },
      ],
    },
    { label: 'Editar', role: 'editMenu' },
    {
      label: 'Exibir',
      submenu: [
        { label: 'Recarregar', role: 'reload' },
        { label: 'Ferramentas do desenvolvedor', role: 'toggleDevTools' },
      ],
    },
  ];

  Menu.setApplicationMenu(Menu.buildFromTemplate(modelo));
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

  ipcMain.handle('contatos:excluir', async (evento, contato) => {
    // Caixa de confirmação nativa do sistema, presa à janela do app
    const janela = BrowserWindow.fromWebContents(evento.sender);
    const { response } = await dialog.showMessageBox(janela, {
      type: 'warning',
      buttons: ['Excluir', 'Cancelar'],
      defaultId: 1,
      cancelId: 1,
      noLink: true,
      title: 'Excluir contato',
      message: `Excluir ${contato.nome}?`,
      detail: 'Essa ação não pode ser desfeita.',
    });

    if (response !== 0) {
      return { ok: false, cancelado: true };
    }

    try {
      return await service.excluirContato(contato.telefone);
    } catch (erro) {
      console.error(erro);
      return { ok: false, mensagem: 'Não foi possível excluir o contato.' };
    }
  });

  console.log('Contatos salvos em:', repositorio.caminhoArquivo());

  criarMenu();
  criarJanela();
});

// Fechar todas as janelas encerra o app (no macOS o app continua aberto)
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});