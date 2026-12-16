// Testes das regras do service, com o executor de testes nativo do Node (node:test)
const test = require('node:test');
const assert = require('node:assert/strict');
const repositorio = require('../repositorio');
const { validarContato, excluirContato } = require('../service');

const agenda = [{ nome: 'Maria', telefone: '(99) 98888-7777' }];

test('recusa contato sem nome', () => {
  const resultado = validarContato({ nome: '', telefone: '99 91111-2222' }, agenda);
  assert.deepEqual(resultado, { ok: false, mensagem: 'O nome é obrigatório.' });
});

test('recusa nome preenchido só com espaços', () => {
  const resultado = validarContato({ nome: '   ', telefone: '99 91111-2222' }, agenda);
  assert.equal(resultado.ok, false);
});

test('recusa telefone que já está na agenda, mesmo escrito de outro jeito', () => {
  const resultado = validarContato({ nome: 'João', telefone: '99988887777' }, agenda);
  assert.equal(resultado.ok, false);
  assert.match(resultado.mensagem, /Já existe um contato/);
});

test('aceita contato com nome e telefone novo', () => {
  const resultado = validarContato({ nome: 'João', telefone: '(99) 91111-2222' }, agenda);
  assert.deepEqual(resultado, { ok: true });
});

test('exclui o contato pelo telefone e grava a lista sem ele', async (t) => {
  // Troca o repositório por versões falsas: o teste não mexe no contatos.json de verdade
  t.mock.method(repositorio, 'carregar', async () => [
    { nome: 'Maria', telefone: '(99) 98888-7777' },
    { nome: 'João', telefone: '(99) 91111-2222' },
  ]);
  const salvar = t.mock.method(repositorio, 'salvar', async () => {});

  const resultado = await excluirContato('99988887777');

  assert.equal(resultado.ok, true);
  assert.deepEqual(salvar.mock.calls[0].arguments[0], [{ nome: 'João', telefone: '(99) 91111-2222' }]);
});