// repositorio.js — todo o código de ler e gravar o arquivo JSON
const { app } = require('electron');
const fs = require('fs/promises');
const path = require('path');

// Caminho do arquivo: pasta de dados do app + contatos.json
function caminhoArquivo() {
  return path.join(app.getPath('userData'), 'contatos.json');
}

// Lê os contatos salvos. Na primeira execução o arquivo não existe: devolve lista vazia.
async function carregar() {
  try {
    const conteudo = await fs.readFile(caminhoArquivo(), 'utf-8');
    return JSON.parse(conteudo);
  } catch (erro) {
    if (erro.code === 'ENOENT') {
      return [];
    }
    throw erro;
  }
}

// Grava a lista inteira no arquivo
async function salvar(contatos) {
  const texto = JSON.stringify(contatos, null, 2);
  await fs.writeFile(caminhoArquivo(), texto, 'utf-8');
}

module.exports = { caminhoArquivo, carregar, salvar };