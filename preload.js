// preload.js — expõe com segurança, em window.api, só o que a tela pode chamar
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  // tela -> processo principal (pedido com resposta)
  listarContatos: () => ipcRenderer.invoke('contatos:listar'),
  adicionarContato: (contato) => ipcRenderer.invoke('contatos:adicionar', contato),
});