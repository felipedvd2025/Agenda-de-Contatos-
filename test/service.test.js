// Testes das regras do service, com o executor de testes nativo do Node (node:test)
const test = require('node:test');
const assert = require('node:assert/strict');
const { validarContato } = require('../service');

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