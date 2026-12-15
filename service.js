// service.js — regras de negócio da agenda (fica entre o main.js e o repositorio.js)
const repositorio = require('./repositorio');

// "(99) 98888-7777" e "99988887777" viram o mesmo número: 99988887777
function somenteDigitos(telefone) {
  return String(telefone ?? '').replace(/\D/g, '');
}

// Confere as duas regras. Não lê nem grava arquivo, por isso é fácil de testar.
function validarContato(contato, contatosExistentes) {
  const nome = String(contato.nome ?? '').trim();
  const telefone = somenteDigitos(contato.telefone);

  // Regra 1: o nome é obrigatório
  if (nome === '') {
    return { ok: false, mensagem: 'O nome é obrigatório.' };
  }

  // Regra 2: não pode haver dois contatos com o mesmo telefone
  const repetido = contatosExistentes.some(
    (existente) => somenteDigitos(existente.telefone) === telefone
  );
  if (repetido) {
    return { ok: false, mensagem: `Já existe um contato com o telefone ${contato.telefone}.` };
  }

  return { ok: true };
}

async function listarContatos() {
  return repositorio.carregar();
}

// Valida e, se estiver tudo certo, grava o novo contato
async function adicionarContato(dados) {
  const contatos = await repositorio.carregar();

  const resultado = validarContato(dados, contatos);
  if (!resultado.ok) {
    return resultado; // { ok: false, mensagem }
  }

  const novoContato = {
    nome: dados.nome.trim(),
    telefone: dados.telefone.trim(),
  };

  contatos.push(novoContato);
  await repositorio.salvar(contatos);

  return { ok: true, contato: novoContato };
}

module.exports = { validarContato, listarContatos, adicionarContato };