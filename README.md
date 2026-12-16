# Agenda de Contatos

Felipe da Costa Mota

ADS - 3º semestre · Disciplina Programação Desktop

Aplicação desktop feita com Electron para cadastrar contatos (nome e telefone) e consultar a lista.

## Funcionalidades

- Cadastrar um contato com nome e telefone
- Ver os contatos em ordem alfabética, separados por letra e com as iniciais de cada pessoa
- Validar as regras no `service.js`:
  - o nome é obrigatório
  - não pode haver dois contatos com o mesmo telefone (a comparação usa só os dígitos, então `(99) 98888-7777` e `99988887777` contam como o mesmo número)
- Mostrar na tela a mensagem de erro devolvida pelo processo principal
- Salvar os contatos em `contatos.json`, na pasta `app.getPath('userData')`. Ao fechar e abrir o app, a lista continua lá.
- Menu nativo **Arquivo > Novo contato** (`Ctrl+N` / `Cmd+N`), que limpa o formulário e coloca o cursor no campo Nome
- Excluir um contato, com confirmação na caixa de diálogo nativa do sistema

## Tecnologias

- [Electron](https://www.electronjs.org/)
- HTML, CSS e JavaScript, sem frameworks
- Node.js (`fs/promises`, `path`, `node:test`)
- JSON para guardar os dados

## Como executar

Pré-requisitos: [Node.js](https://nodejs.org/) (versão LTS) e Git.

```bash
git clone https://github.com/felipedvd2025/Agenda-de-Contatos-.git
cd Agenda-de-Contatos-
npm install
npm start
```

Para rodar os testes:

```bash
npm test
```

## Onde ficam os dados

Ao abrir o app, o terminal mostra o caminho do arquivo. No Windows, ele fica em:

```text
C:\Users\<seu-usuario>\AppData\Roaming\agenda-de-contatos\contatos.json
```

Para abrir a pasta, aperte `Win+R` e digite `%APPDATA%\agenda-de-contatos`.

## Estrutura do projeto

```text
Agenda-de-Contatos-/
├── package.json
├── main.js            # processo principal: janela, menu e handlers IPC
├── preload.js         # expõe window.api com contextBridge
├── service.js         # regras de negócio (nome obrigatório, telefone único)
├── repositorio.js     # lê e grava contatos.json
├── src/
│   ├── index.html     # formulário e lista
│   ├── style.css      # aparência
│   └── renderer.js    # eventos da tela, chama window.api
└── test/
    └── service.test.js  # testes com node:test
```

## Caminho de um cadastro

```text
renderer.js    →  window.api.adicionarContato()              (tela)
preload.js     →  ipcRenderer.invoke('contatos:adicionar')
main.js        →  ipcMain.handle('contatos:adicionar')
service.js     →  validarContato()  → se falhar: { ok: false, mensagem }
repositorio.js →  salvar()          → contatos.json
```

A resposta faz o caminho de volta, e o `renderer.js` mostra a mensagem de erro ou atualiza a lista.

O menu **Novo contato** faz o caminho contrário: o `main.js` avisa a tela com `webContents.send('menu:novo-contato')`, o `preload.js` escuta com `ipcRenderer.on` e o `renderer.js` coloca o cursor no campo Nome.

Por segurança, a janela usa `contextIsolation: true` e `nodeIntegration: false`, então a tela não acessa o Node.js diretamente. Ela só usa o que o `preload.js` expõe.
