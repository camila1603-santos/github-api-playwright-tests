# GitHub API Playwright Tests

Projeto de automação de testes de API para o GitHub REST API utilizando Playwright e TypeScript.

## 📋 Sobre o Projeto

Este repositório contém testes automatizados que validam:
- Autenticação via Personal Access Token (PAT)
- Ciclo completo de vida de Issues (criar → consultar → atualizar → comentar → fechar)

**Repositório alvo**: `camila1603-santos/qa_sandbox`

## 🏗️ Arquitetura

O projeto segue uma arquitetura em camadas:

```
src/
├── config/          # Configurações e validação de ambiente
├── client/          # Cliente HTTP wrapper (GitHubHttpClient)
├── resources/       # APIs de recursos (UsersApi, IssuesApi)
├── models/          # Interfaces TypeScript (User, Issue, IssueComment)
├── factories/       # Factories para criação de dados de teste
├── assertions/      # Helpers de asserções
└── fixtures/        # Fixtures do Playwright com cleanup automático

tests/
└── specs/           # Especificações de testes
    ├── auth.spec.ts
    ├── issues.lifecycle.spec.ts
    └── issues.negatives.spec.ts
```

## 🚀 Pré-requisitos

- Node.js 18+ instalado
- npm ou yarn
- Conta no GitHub com acesso ao repositório `camila1603-santos/qa_sandbox`

## 📝 Configuração Inicial

### 1. Instalar Dependências

```bash
npm install
```

### 2. Criar Personal Access Token (Fine-grained)

1. Acesse: https://github.com/settings/tokens
2. Clique em **"Generate new token"** → **"Generate new token (fine-grained)"**
3. Configure o token:
   - **Nome**: `playwright-api-tests` (ou qualquer nome descritivo)
   - **Expiration**: Escolha conforme necessário (ex: 90 dias)
   - **Repository access**: **"Only select repositories"**
   - Selecione: `camila1603-santos/qa_sandbox`
   - **Permissions**:
     - `Issues`: **Read and write**
     - `Metadata`: **Read-only**
4. Clique em **"Generate token"**
5. **Copie o token** (você só verá ele uma vez!)

### 3. Configurar Variáveis de Ambiente

Crie um arquivo `.env` na raiz do projeto (copie de `.env.example`):

```bash
cp .env.example .env
```

Edite o arquivo `.env` e adicione seu token:

```env
GITHUB_TOKEN=seu_token_aqui
GITHUB_BASE_URL=https://api.github.com
GITHUB_OWNER=camila1603-santos
GITHUB_REPO=qa_sandbox
```

**⚠️ Importante**: Nunca commite o arquivo `.env` no Git! Ele já está no `.gitignore`.

## 🧪 Executar Testes

### Executar todos os testes

```bash
npm test
```

### Executar testes e abrir relatório HTML

```bash
npm run test:report
```

### Executar um arquivo específico

```bash
npx playwright test tests/specs/auth.spec.ts
```

### Executar em modo debug

```bash
npx playwright test --debug
```

## 📊 Estrutura dos Testes

### `auth.spec.ts`
- ✅ Valida autenticação com token válido
- ✅ Valida resposta 401 com token inválido

### `issues.lifecycle.spec.ts`
- ✅ Cria issue com label `automation-cleanup`
- ✅ Consulta issue criada
- ✅ Atualiza título e corpo da issue
- ✅ Adiciona comentário
- ✅ Fecha a issue
- ✅ Anexa request/response JSON ao relatório

### `issues.negatives.spec.ts`
- ✅ Testa busca de issue inexistente (404)
- ✅ Testa criação de issue sem título (422)

## 🧹 Limpeza Automática

O projeto inclui **teardown automático** que:
1. Fecha todas as issues criadas durante os testes
2. Executa limpeza de segurança: fecha issues abertas com label `automation-cleanup` criadas pelo usuário autenticado

**Nota de Segurança**: Todas as issues criadas pelos testes são marcadas com o label `automation-cleanup` e incluem o marcador `[automation]` no corpo. Isso permite identificação fácil e limpeza automática.

## 🛠️ Scripts Disponíveis

```bash
# Executar testes
npm test

# Executar testes e abrir relatório
npm run test:report

# Verificar formatação de código
npm run format:check

# Formatar código
npm run format

# Verificar lint
npm run lint
```

## 📦 Tecnologias

- **TypeScript**: Linguagem de programação
- **Playwright**: Framework de testes (API testing)
- **dotenv**: Gerenciamento de variáveis de ambiente
- **ESLint**: Linter para TypeScript
- **Prettier**: Formatador de código

## 🔒 Segurança

- ✅ Tokens nunca são commitados (`.env` está no `.gitignore`)
- ✅ Apenas operações seguras são executadas (não deleta repositórios)
- ✅ Cleanup automático garante que o repositório fica limpo após os testes
- ✅ Rate limiting respeitado (1 worker, execução sequencial)

## 📚 Documentação Adicional

- [GitHub REST API Documentation](https://docs.github.com/en/rest)
- [Playwright API Testing](https://playwright.dev/docs/test-api-testing)
- [Playwright Fixtures](https://playwright.dev/docs/test-fixtures)

## ⚠️ Troubleshooting

### Erro: "GITHUB_TOKEN é obrigatório"
- Verifique se o arquivo `.env` existe na raiz do projeto
- Verifique se a variável `GITHUB_TOKEN` está definida

### Erro: 401 Unauthorized
- Verifique se o token está correto
- Verifique se o token não expirou
- Verifique se o token tem as permissões corretas

### Erro: 403 Forbidden (rate limit)
- O GitHub tem rate limits. Aguarde alguns minutos e tente novamente
- Os testes são configurados para usar 1 worker para reduzir rate limits

### Erro: 404 Not Found
- Verifique se o repositório `camila1603-santos/qa_sandbox` existe
- Verifique se o token tem acesso ao repositório

## 📄 Licença

MIT
