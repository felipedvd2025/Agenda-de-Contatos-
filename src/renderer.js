// renderer.js — controla a tela. Só fala com o processo principal através de window.api
const form = document.getElementById('form-contato');
const campoNome = document.getElementById('nome');
const campoTelefone = document.getElementById('telefone');
const mensagem = document.getElementById('mensagem');
const lista = document.getElementById('lista-contatos');
const listaVazia = document.getElementById('lista-vazia');
const contador = document.getElementById('contador');

function mostrarMensagem(texto, tipo) {
  mensagem.textContent = texto;
  mensagem.className = `aviso aviso-${tipo}`; // aviso-erro ou aviso-sucesso
  mensagem.hidden = false;
}

function esconderMensagem() {
  mensagem.hidden = true;
}

// "Maria Souza" -> "MS"; "Ana" -> "A"; nome vazio -> "?"
function iniciais(nome) {
  const partes = nome.trim().split(/\s+/).filter(Boolean);
  if (partes.length === 0) return '?';
  const primeira = partes[0][0];
  const ultima = partes.length > 1 ? partes[partes.length - 1][0] : '';
  return (primeira + ultima).toUpperCase();
}

// Letra do grupo sem acento: "Ângela" fica em "A". Número ou símbolo fica em "#"
function letraDoGrupo(nome) {
  const primeira = nome.trim()[0];
  if (!primeira) return '#';
  const letra = primeira.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();
  return /[A-Z]/.test(letra) ? letra : '#';
}

// A mesma pessoa sempre recebe a mesma cor (uma das 5 do style.css)
function corDoAvatar(nome) {
  let soma = 0;
  for (const caractere of nome) soma += caractere.charCodeAt(0);
  return `avatar-${soma % 5}`;
}

function criarItemContato(contato) {
  const item = document.createElement('li');
  item.className = 'contato';

  const avatar = document.createElement('span');
  avatar.className = `avatar ${corDoAvatar(contato.nome)}`;
  avatar.setAttribute('aria-hidden', 'true');
  avatar.textContent = iniciais(contato.nome);

  const info = document.createElement('div');
  info.className = 'contato-info';

  const nome = document.createElement('span');
  nome.className = 'contato-nome';
  nome.textContent = contato.nome; // textContent: o texto nunca vira HTML

  const telefone = document.createElement('span');
  telefone.className = 'contato-telefone';
  telefone.textContent = contato.telefone;

    info.append(nome, telefone);

  const botaoExcluir = document.createElement('button');
  botaoExcluir.type = 'button';
  botaoExcluir.className = 'botao-excluir';
  botaoExcluir.textContent = 'Excluir';
  botaoExcluir.setAttribute('aria-label', `Excluir ${contato.nome}`);
  botaoExcluir.addEventListener('click', () => excluirContato(contato));

  item.append(avatar, info, botaoExcluir);
  return item;
}

async function excluirContato(contato) {
  const resultado = await window.api.excluirContato({
    nome: contato.nome,
    telefone: contato.telefone,
  });

  if (resultado.cancelado) return; // clicou em Cancelar na confirmação

  if (!resultado.ok) {
    mostrarMensagem(resultado.mensagem, 'erro');
    return;
  }

  mostrarMensagem(`Contato excluído: ${resultado.contato.nome}.`, 'sucesso');
  await carregarContatos();
}

// Desenha a lista em ordem alfabética, separada por letra.
// telefoneNovo (opcional) destaca o contato que acabou de ser adicionado.
function mostrarContatos(contatos, telefoneNovo) {
  lista.replaceChildren(); // limpa a lista antes de desenhar de novo

  const ordenados = [...contatos].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
  let letraAtual = '';

  for (const contato of ordenados) {
    const letra = letraDoGrupo(contato.nome);
    if (letra !== letraAtual) {
      const cabecalho = document.createElement('li');
      cabecalho.className = 'letra';
      cabecalho.setAttribute('aria-hidden', 'true');
      cabecalho.textContent = letra;
      lista.append(cabecalho);
      letraAtual = letra;
    }

    const item = criarItemContato(contato);
    if (contato.telefone === telefoneNovo) {
      item.classList.add('recem-adicionado');
    }
    lista.append(item);
  }

  listaVazia.hidden = contatos.length > 0;
  contador.textContent = contatos.length === 1 ? '1 contato' : `${contatos.length} contatos`;

  const novo = lista.querySelector('.recem-adicionado');
  if (novo) novo.scrollIntoView({ block: 'nearest' });
}

async function carregarContatos(telefoneNovo) {
  const contatos = await window.api.listarContatos();
  mostrarContatos(contatos, telefoneNovo);
}

form.addEventListener('submit', async (evento) => {
  evento.preventDefault(); // não deixa o formulário recarregar a página

  const resultado = await window.api.adicionarContato({
    nome: campoNome.value,
    telefone: campoTelefone.value,
  });

  if (!resultado.ok) {
    mostrarMensagem(resultado.mensagem, 'erro');
    return;
  }

  form.reset();
  mostrarMensagem(`Contato adicionado: ${resultado.contato.nome}.`, 'sucesso');
  campoNome.focus();
  await carregarContatos(resultado.contato.telefone);
});

// Menu Arquivo > Novo contato (Ctrl+N): limpa o formulário e põe o cursor no nome
window.api.aoNovoContato(() => {
  form.reset();
  esconderMensagem();
  campoNome.focus();
});

carregarContatos();