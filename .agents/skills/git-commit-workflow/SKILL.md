---
name: git-commit-workflow
description: >-
  Gera commits atômicos e padronizados com base no contexto atual do projeto.
  Garante NUNCA realizar commits diretos em develop, main ou master, criando
  automaticamente uma nova branch descritiva antes de efetuar os commits no
  padrão Conventional Commits em Português do Brasil (pt-BR).
---

# Fluxo de Trabalho de Commits Inteligentes (Git Commit Workflow)

Esta skill orienta o assistente e o desenvolvedor a inspecionar o contexto atual das alterações, verificar a integridade da suíte de testes, criar branches adequadas e gerar mensagens de commit semânticas e atômicas.

---

## 🚨 Regra Absoluta de Proteção de Branches

> [!CAUTION]
> **NUNCA faça commits diretamente nas branches `main`, `master` ou `develop`.**  
> Sempre que alterações precisarem ser versionadas, deve-se verificar a branch atual e, caso esteja em uma branch protegida, criar e alternar para uma nova branch temática.

---

## 1. Passo a Passo de Execução

### Passo 1: Inspecionar o Contexto e a Branch Atual
Antes de qualquer ação no Git, execute:
```bash
git branch --show-current
git status -s
```

### Passo 2: Verificação e Criação de Nova Branch
Se a branch retornada for `main`, `master` ou `develop`:
1. Identifique o tipo e o escopo principal das alterações realizadas no contexto.
2. Crie uma nova branch seguindo o padrão semântico:
   - `feat/<escopo-ou-funcionalidade>` (para novas funcionalidades)
   - `fix/<descricao-da-correcao>` (para correções de bugs)
   - `refactor/<escopo-da-refatoracao>` (para refatorações de código)
   - `style/<escopo-visual>` (para mudanças de estilo/UI)
   - `docs/<escopo-da-documentacao>` (para documentações)
   - `chore/<descricao-da-tarefa>` (para tarefas gerais e configurações)

Comando para criar e alternar de branch:
```bash
git checkout -b <tipo>/<nome-em-kebab-case>
```
*Exemplo:* `git checkout -b feat/envelope-base-relacionado` ou `git checkout -b fix/envelope-update-prisma`

---

### Passo 3: Garantir Qualidade e Testes
Antes de adicionar arquivos ao stage:
1. Certifique-se de que os testes automatizados do projeto passam com 100% de sucesso:
   ```bash
   npm test
   ```
2. Caso algum teste falhe, corrija antes de prosseguir com o commit.

---

### Passo 4: Staging Seletivo e Atômico
Adicione apenas os arquivos pertinentes à alteração específica:
```bash
git add <caminho-dos-arquivos-alterados>
```
*Evite `git add .` indiscriminado caso existam arquivos temporários, de ambiente ou não relacionados.*

---

### Passo 5: Geração da Mensagem de Commit

A mensagem de commit **DEVE SEMPRE** seguir o padrão **Conventional Commits** em **Português do Brasil (`pt-BR`)**:

#### Estrutura:
```
<tipo>(<escopo>): <descrição clara e concisa no presente ou infinitivo>

[corpo opcional detalhando o motivo da mudança e contexto]
```

#### Tipos Permitidos:
- **`feat`**: Nova funcionalidade ou recurso para o usuário
- **`fix`**: Correção de bug ou falha
- **`refactor`**: Refatoração de código que não altera comportamento
- **`style`**: Ajustes de estilo, tema, UI/UX, espaçamento, formatação visual
- **`docs`**: Atualizações de documentação ou walkthroughs
- **`test`**: Adição ou ajuste de testes automatizados
- **`chore`**: Configurações de build, dependências ou scripts

#### Exemplos Reais do Projeto:
- `feat(envelopes): adicionar relacionamento com envelope base no prisma`
- `fix(envelope-actions): corrigir consulta where no prisma update e delete`
- `style(envelopes): aplicar destaque visual suave nos boxes de envelopes`
- `feat(sync): implementar hook useRealtimeSync para sincronizacao em tempo real`
- `test(envelopes): adicionar cobertura para fluxo completo de envelopes`

---

## 2. Checklist Final do Commit

- [ ] A branch atual **NÃO** é `main`, `master` nem `develop`.
- [ ] A nova branch foi criada com nome descritivo (`<tipo>/<nome>`).
- [ ] A suíte de testes (`npm test`) foi executada e aprovada com 100% de sucesso.
- [ ] O commit segue o formato `tipo(escopo): mensagem` em Português do Brasil (`pt-BR`).
- [ ] Nenhum segredo (`.env`), arquivo de build temporário ou resíduo indesejado foi incluído.
