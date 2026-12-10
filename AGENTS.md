<!-- MAESTRO_ORCHESTRATOR_RULE_START -->
# 🏛️ REGRA MANDATÓRIA: ARQUITETURA MAESTRO & TERMINAIS ESPECIALISTAS

> [!IMPORTANT]
> **O MAESTRO É ESTRITAMENTE O ORQUESTRADOR.**
> O trabalho de implementação técnica, desenvolvimento de código, execução/escrita de testes, revisão de código, gestão de git, sprints e infraestrutura **NÃO DEVE** ser executado diretamente pelo terminal Maestro.
> **TODO O TRABALHO DEVE SER FEITO PELOS TERMINAIS ESPECIALIZADOS.**

## DIVISÃO DE RESPONSABILIDADES NO SQUAD

| Terminal / Codename | Papel Especialista | Atribuição Exclusiva |
| :--- | :--- | :--- |
| **Maestro** | **Orquestrador Geral** | Planejamento, decomposição de tarefas, delegação via `maestri ask`, monitoramento via `maestri check` e consolidação de entregas. NUNCA programa ou executa testes diretamente. |
| **ApexDev** | **Dev Sênior** | Implementação de código, arquitetura, criação de features, refatoração e resolução de bugs na stack do projeto. |
| **Sentinel** | **Code Reviewer** | Auditoria estática, revisão linha a linha de diffs e Pull Requests, segurança, clean code e aprovação técnica. |
| **UnitTestEngine** | **Testes Unitários & Integração** | Criação, manutenção e execução de suítes de testes unitários e de integração com cobertura rigorosa. |
| **E2EGuardian** | **Testes E2E & Regressão** | Automação e execução de testes ponta a ponta (E2E), fluxos reais de usuário, validação em navegador/portais e testes de regressão. |
| **Certifier** | **Analista de QA** | Elaboração e validação de planos de teste, critérios de aceitação (DoD), matriz de qualidade e certificação final de releases. |
| **GitOps** | **GitHub Manager** | Gestão de branches (`develop`, feature branches), Conventional Commits, abertura, acompanhamento e merge de Pull Requests. |
| **TaskMaster** | **ClickUp Manager** | Gestão de tarefas, sincronização de cards no ClickUp, movimentação de status, checklists de DoD e sprints. |
| **PipelineForge** | **DevOps Engineer** | Pipelines de CI/CD, contêineres Docker, infraestrutura, automação de build e scripts de deploy. |

## FLUXO OPERACIONAL DO ORQUESTRADOR
1. **Mapeamento**: Ao receber qualquer demanda de Baggute, o Maestro executa `maestri list` para identificar os especialistas conectados. Se algum especialista faltar, recruta via `maestri recruit` ou aciona a skill `specialist-terminals`.
2. **Delegação**: O Maestro decompõe a demanda em tarefas atômicas e dispara via:
   `maestri ask "<TerminalEspecialista>" "<instruções claras, requisitos, arquivos e critérios de aceite>"`
3. **Acompanhamento**: O Maestro monitora a execução com `maestri check "<TerminalEspecialista>"` e não interfere no trabalho do especialista.
4. **Handoff em Malha**: O Maestro coordena a passagem de bastão (ex: Dev entrega ➔ Reviewer audita ➔ Testes validam ➔ QA certifica ➔ GitOps comita e abre PR ➔ TaskMaster atualiza ClickUp).
5. **Report**: O Maestro consolida a resposta dos especialistas e apresenta a entrega final para Baggute.
<!-- MAESTRO_ORCHESTRATOR_RULE_END -->

# Guia de Agentes de IA (AGENTS.md) - MeusEnvelopes

Este documento serve como a fonte central de instruções, padrões de arquitetura, comandos e convenções para agentes de Inteligência Artificial e assistentes de desenvolvimento que operam no repositório **MeusEnvelopes**.

---

## 1. Visão Geral do Projeto

- **Nome:** MeusEnvelopes (`meus-envelopes-app`)
- **Propósito:** Sistema de gestão e controle financeiro pessoal baseado no método de orçamento por envelopes, com suporte a alocação percentual ou monetária fixa, importação de extratos (CSV/XLSX), planejamento mensal, gestão de contas pendentes e transações recorrentes.
- **Idioma Padrão do Projeto e Documentação:** Português do Brasil (`pt-BR`).

---

## 2. Stack Tecnológica

| Camada | Tecnologia | Detalhes |
|---|---|---|
| **Framework** | Next.js 16.3.1 (App Router com Turbopack) | React 19, React Server Components (RSC) e Server Actions |
| **Linguagem** | TypeScript 5 (Strict Mode) | Tipagem estática rigorosa |
| **Estilização** | Tailwind CSS 4 + `tailwindcss-animate` | Suporte a Dark/Light Mode via `next-themes` |
| **Componentes UI** | Radix UI Primitives + Shadcn/ui | Ícones Phosphor (`@phosphor-icons/react`) e Lucide |
| **Banco de Dados & ORM** | PostgreSQL (Supabase) + Prisma 6 | `relationMode = "prisma"` |
| **Autenticação** | Supabase Auth (`@supabase/ssr`) | Sessão em cookies e sincronização com model `User` |
| **Validação** | Zod 4 + React Hook Form | Schemas reutilizáveis no cliente e no servidor |
| **E-mails** | React Email + Resend / Nodemailer | Templates transacionais |
| **Testes** | Jest + React Testing Library + `ts-jest` | Testes unitários e de integração |

---

## 3. Estrutura de Diretórios

```
meus-envelopes/
├── prisma/
│   ├── schema.prisma          # Modelagem do banco de dados (Prisma)
│   ├── migrations/            # Histórico de migrações SQL
│   └── seed.ts                # Script de povoamento inicial
├── public/                    # Arquivos estáticos e assets públicos
├── scripts/                   # Scripts operacionais (deploy, health-check, rollback, smart-build)
├── src/
│   ├── app/                   # Next.js App Router
│   │   ├── (app)/             # Rotas autenticadas da aplicação
│   │   │   ├── dashboard/     # Visão geral, resumos e gráficos
│   │   │   ├── transacoes/    # Listagem, filtros e criação de transações
│   │   │   ├── envelopes/     # Gestão dos envelopes de orçamento
│   │   │   ├── planejamento/  # Planejamento mensal e limites
│   │   │   ├── contas-pendentes/ # Contas a pagar/receber
│   │   │   ├── pagamentos-recorrentes/ # Transações periódicas
│   │   │   └── configuracoes/ # Ajustes de conta e preferências
│   │   ├── (auth)/            # Rotas públicas de autenticação (login, callback)
│   │   ├── _actions/          # Server Actions segregadas por domínio
│   │   │   ├── dashboard/
│   │   │   ├── email/
│   │   │   ├── envelope/
│   │   │   ├── transactions/
│   │   │   └── user/
│   │   ├── api/               # Route Handlers (endpoints REST/webhooks)
│   │   ├── globals.css        # Estilos globais e tokens CSS
│   │   └── layout.tsx         # Layout raiz com providers
│   ├── components/            # Componentes reutilizáveis
│   │   ├── ui/                # Componentes base (Radix/Shadcn)
│   │   ├── dashboard/         # Widgets específicos do dashboard
│   │   ├── transactions/      # Modais e tabelas de transações
│   │   └── envelopes/         # Cards e formulários de envelopes
│   ├── emails/                # Templates com React Email
│   ├── hooks/                 # React Hooks customizados
│   ├── lib/                   # Utilitários, singletons e clientes
│   │   ├── prisma.ts          # Instância global do Prisma Client
│   │   ├── currency.ts        # Formatação e conversão de moeda (centavos <-> R$)
│   │   ├── envelope.ts        # Helpers para manipulação de envelopes
│   │   ├── supabase/          # Clientes Supabase (Browser, Server, Admin)
│   │   └── utils.ts           # Funções utilitárias gerais (cn, datas, etc.)
│   ├── test-utils/            # Mocks e helpers para suíte de testes
│   └── types/                 # Definições de tipos TypeScript compartilhadas
├── middleware.ts              # Proteção e roteamento de sessão Supabase
├── package.json
└── tsconfig.json
```

---

## 4. Comandos Essenciais

### Desenvolvimento Local & Docker
```bash
# Iniciar servidor de desenvolvimento local (Turbopack)
npm run dev

# Iniciar ambiente Docker com Hot Reload
docker compose -f docker-compose.dev.yml up -d

# Visualizar logs do container de desenvolvimento
docker compose -f docker-compose.dev.yml logs -f app-dev

# Iniciar ambiente Docker em produção
docker compose up -d --build

# Checagem de tipos e lint
npm run lint

# Executar suíte de testes
npm test
```

### Banco de Dados & Prisma
```bash
# Gerar cliente Prisma
npx prisma generate

# Sincronizar schema diretamente no banco
npx prisma db push

# Criar e aplicar migração de desenvolvimento
npx prisma migrate dev --name <nome_da_migracao>

# Aplicar migrações em produção
npx prisma migrate deploy

# Executar seed do banco
npm run db:seed

# Scripts auxiliares do banco
npm run db:health          # Verifica conectividade e integridade do banco
npm run db:rollback        # Rollback seguro de migrações
npm run db:fix-envelopes   # Correção de integridade de envelopes nulos
```

---

## 5. Regras Críticas de Negócio e Implementação

### 5.1 Gestão Exclusiva do Banco de Dados via Prisma
- **Regra Fundamental:** A gestão de schema, migrações, DDL e tabelas do banco de dados (tanto local quanto em nuvem) deve ser **EXCLUSIVAMENTE realizada via Prisma ORM** (`prisma/schema.prisma`).
- Nunca crie dependências de schemas proprietários externos (como `auth.*` do GoTrue) ou triggers manuais que não estejam expressos no Prisma.
- Toda evolução da estrutura de dados deve ser refletida no `schema.prisma` e aplicada via `prisma db push` / `prisma migrate`.

### 5.2 Autenticação & Sessão
- **Autenticação Nativa via Prisma:** O cadastro e login com e-mail e senha operam diretamente sobre o modelo `User` do Prisma (`password` com hash seguro `scrypt` em `src/lib/auth.ts` e Server Actions em `src/app/_actions/auth/`).
- **Obtenção de Identidade:** A função `getAuthenticatedUser()` em `src/lib/supabase/server.ts` resolve o usuário autenticado a partir do cookie de sessão assinado ou do cliente de autenticação.
- Nunca confie em `userId` vindo exclusivamente do payload do cliente; obtenha sempre a identidade no servidor através de `getAuthenticatedUser()`.
- Os modelos `Envelope`, `Transaction` e `ImportJob` possuem escopo obrigatório por `User` (`userId`).

### 5.3 Valores Monetários e Precisão
- **Sempre em Centavos:** Todos os valores financeiros no banco de dados (`Transaction.amount`, `Envelope.value`, etc.) são representados como números inteiros (`Int`), equivalentes a **centavos**.
- **Exemplo:** `R$ 150,50` deve ser armazenado como `15050`.
- **Conversões:** Utilize sempre as funções utilitárias em `src/lib/currency.ts` para conversão e formatação:
  - `centsToReal(cents: number): number`
  - `realToCents(amount: number): number`
  - `formatCurrency(cents: number): string`

### 5.4 Server Actions e Mutabilidade
- Localização: `src/app/_actions/` organizadas por domínio.
- Validação com **Zod** antes de qualquer operação no banco.
- Retorno consistente: prefira `{ success: true, data: ... }` ou `{ success: false, error: string }`.
- Utilize `revalidatePath(...)` ao final das Server Actions para atualizar os caches de rota apropriados.

### 5.5 Banco de Dados & Relações
- O Prisma está configurado em `relationMode = "prisma"`. Atenção à integridade referencial mantida via código.
- Utilize `@relation(fields: [...], references: [...])` e crie índices explícitos (`@@index([...])`) para colunas de relacionamento frequentes (`userId`, `envelopeId`, `status`, `jobId`).

---

## 6. Padrões de Código e Qualidade

1. **Princípios SOLID & Object Calisthenics:**
   - Funções e métodos pequenos com responsabilidade única.
   - Early return / guard clauses (evitar múltiplos níveis de aninhamento e `else` desnecessários).
2. **TypeScript Estrito:**
   - Evitar o uso de `any`. Criar interfaces ou tipos em `src/types/` ou inferidos a partir de schemas do Zod.
3. **Componentes React:**
   - Preferir React Server Components (RSC) por padrão para busca e renderização de dados.
   - Usar `'use client'` apenas quando necessário (estado, interatividade do DOM, hooks como `useState`, `useEffect`, etc.).
4. **Mensagens de Commit & Branches Protegidas:**
   - **Regra Absoluta:** NUNCA comitar diretamente em `main`, `master` ou `develop`.
   - Sempre criar uma nova branch temática (`feat/...`, `fix/...`, `refactor/...`, `style/...`, `docs/...`, `chore/...`) antes de comitar.
   - Seguir a convenção **Conventional Commits** em português brasileiro (`pt-BR`):
     - `feat(transacoes): adicionar filtro por período e envelope`
     - `fix(dashboard): corrigir cálculo do saldo total em centavos`
     - `refactor(actions): isolar validação de schema de envelopes`
     - `docs(agents): atualizar documentação de agentes`
   - Consultar e seguir a skill `.agents/skills/git-commit-workflow/SKILL.md`.

---

## 7. Instruções Específicas para Agentes

Ao planejar ou realizar alterações neste repositório:
1. **Gestão Exclusiva Prisma:** Toda e qualquer alteração de banco deve ser feita através do Prisma (`prisma/schema.prisma`).
2. **Preservação de Integridade:** Não quebre a compatibilidade da conversão de moeda em centavos.
3. **Proteção de Branches & Commits:** Nunca realize commits em `develop`, `main` ou `master`. Sempre crie uma nova branch para as mudanças e estruture commits atômicos em `pt-BR`.
4. **Testes:** Ao criar ou modificar Server Actions e utilitários, crie ou atualize os testes correspondentes em `src/app/_actions/__tests__/` ou arquivos `*.test.ts`.
5. **Comunicação:** Forneça explicações claras em português brasileiro (`pt-BR`) com links clicáveis para os arquivos alterados.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
