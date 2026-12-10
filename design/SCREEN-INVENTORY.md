# SCREEN INVENTORY — MeusEnvelopes (Fase 1: capturas pré-redesign)

Fonte da verdade: código em `src/app/**` + `src/components/**`. Stack: Next.js 16 App Router, Tailwind 4, shadcn/ui (Radix), fontes Geist/Geist Mono, tema via `next-themes` (light/dark, default `system`).

**Auth (lido no código, não alterado):** `middleware.ts` (raiz do repo) exige cookie de sessão `meus_envelopes_session` (JWT Prisma com `id` + `exp` futuro) OU cookie Supabase `sb-*-auth-token`. Sem sessão: qualquer rota protegida redireciona para `/login`. `/login` e `/cadastro` autenticado → `/dashboard`. `/` → `/dashboard` (autenticado) ou `/login`. Nenhuma credencial foi inventada nesta fase.

**Como capturar:** `npx playwright screenshot` NÃO abre modais — captura usa script Node com Playwright (`chromium.launch`, viewport 1440×900 desktop e 390×844 mobile, `fullPage: true`, clique real nos gatilhos). Comandos (da raiz do repo): `npm install --no-save playwright && npx playwright install chromium` (documentado, não altera package.json), depois `node design/capture2.cjs` (+ `capture3.cjs`/`capture.cjs` para recaptura dirigida). Screenshots em `design/screens/`.

**Achados de ambiente (importantes p/ Fase 2):**
1. `.env` **não tem** `NEXT_PUBLIC_SUPABASE_URL`/`NEXT_PUBLIC_SUPABASE_ANON_KEY` → `/login` quebra em dev com Runtime Error do overlay Next (`createBrowserClient` em `src/lib/supabase/client.ts:4`, chamado em `login/page.tsx:42`). Para fotografar a tela pública, o dev foi relançado **só no processo** com valores placeholder (`https://placeholder.supabase.co` + anon key placeholder) via env do shell — nenhum arquivo versionado alterado, nenhuma credencial real usada, nenhum form submetido. Em produção/Vercel as vars precisam existir de verdade.
2. O `middleware.ts` está na **raiz do repo**, mas o app vive em `src/` — o Next **não carregou o middleware** nesta estrutura (provado empiricamente: sem cookie algum, `/dashboard`, `/envelopes` etc. renderizaram em vez de redirecionar para `/login`; só `/` e `/cadastro` redirecionaram, porque o redirect está nas próprias páginas). Consequência prática Fase 1: as cascas `(app)` renderizam sem sessão; buscas de dados falham (estado de erro/empty exibido nas fotos). Não foi tocado código de auth — fica registrado como achado para o Maestro/squad.

## Rotas (16 page.tsx)

| Rota | Arquivo | Telas secundárias (popups/modais) | Gatilho | Observações | Status captura |
|---|---|---|---|---|---|
| `/` | `src/app/page.tsx` | — | — | Só redireciona: autenticado → `/dashboard`, senão → `/login`. Sem UI própria. | bloqueado — sem tela (redirect) |
| `/login` | `src/app/(auth)/login/page.tsx` | Tabs "Entrar"/"Cadastrar" (LoginForm/SignUpForm), `ForgotPasswordDialog`, botão Google OAuth | Aba na Tabs; link "Esqueci minha senha" no LoginForm abre ForgotPasswordDialog | Única rota pública com UI. `?tab=signup` abre aba Cadastrar. Suspense fallback = Card skeleton pulsando. | capturado |
| `/cadastro` | `src/app/(auth)/cadastro/page.tsx` | — | — | `redirect("/login?tab=signup")`. Sem UI própria. | bloqueado — redirect para login |
| `/dashboard` | `src/app/(app)/dashboard/page.tsx` | (globais do layout, ver abaixo) | — | OverviewCards + FinancialChart + StackedBarChart; `PeriodSelector` (Select de período). Skeleton: ChartSkeleton (Suspense). Sem usuário/dados: cards zerados R$ 0,00, gráficos vazios (foto). | capturado (sem dados — sessão ausente) |
| `/envelopes` | `src/app/(app)/envelopes/page.tsx` | `AddEnvelopeDialog`, `EditEnvelopeDialog`, `AlertDialog` excluir envelope | Botão "Adicionar Envelope" / CTA empty-state → Add; ícone editar no card → Edit; ícone lixeira no card → AlertDialog excluir | Empty fotografado: "Nenhum envelope criado ainda." + "0 envelopes cadastrados". Skeleton: EnvelopesSkeleton. | capturado (empty state) |
| `/transacoes` | `src/app/(app)/transacoes/page.tsx` | `TransactionDialog` (add), `TransactionDialog` (edit), `AlertDialog` excluir uma, `AlertDialog` excluir todas | Botão "Nova Transação" → add; ícone editar na linha → edit; ícone excluir → AlertDialog; botão "Excluir Todas" → AlertDialog | Foto mostra estado de erro real sem sessão: "Erro ao carregar transações. Tente novamente." + empty ilustrado. Dentro do TransactionDialog há Popover de calendário (date picker). | capturado (estado de erro) |
| `/transacoes/importacoes` | `src/app/(app)/transacoes/importacoes/page.tsx` | `ImportTransactionsDialog` | Botão "Nova Importação" (Plus) | Lista de jobs; links para `[id]` e `[id]/detalhes`. Empty state se sem jobs. | capturado |
| `/transacoes/importacoes/[id]` | `src/app/(app)/transacoes/importacoes/[id]/page.tsx` | — (sem Dialog) | — | Detalhe/resumo do job (stats, transações). Requer id válido de job existente. | bloqueado — sem job/id real (não inventado) |
| `/transacoes/importacoes/[id]/detalhes` | `src/app/(app)/transacoes/importacoes/[id]/detalhes/page.tsx` | — (sem Dialog; Pagination) | — | Lista paginada das transações do job. Requer id válido. | bloqueado — sem job/id real (não inventado) |
| `/contas-pendentes` | `src/app/(app)/contas-pendentes/page.tsx` | Tabs: `ReceivablesManager` / `ServicesManager` / `ClientsManager` (cada um com seus Dialogs, abaixo) | TabsTrigger "Todas as Contas" / "Serviços/Produtos" / "Clientes" | Skeleton: ContasPendentesSkeleton. As 3 tabs fotografadas. | capturado (3 tabs) |
| `/pagamentos-recorrentes` | `src/app/(app)/pagamentos-recorrentes/page.tsx` | `AddRecurringPaymentDialog`, `EditRecurringPaymentDialog` (via RecurringPaymentsManager) | Botão "Novo Pagamento Recorrente" → Add; ícone editar na linha → Edit | Skeleton: RecurringPaymentsSkeleton. Empty state no manager. | capturado |
| `/planejamento` | `src/app/(app)/planejamento/page.tsx` | — (sem Dialog/Drawer) | — | Formulário de planejamento mensal (CurrencyInput, Select). Skeleton: PlanningSkeleton. | capturado |
| `/configuracoes` | `src/app/(app)/configuracoes/page.tsx` | — (sem Dialog) | — | Form perfil do usuário (Server Action updateUserProfile). Skeleton: SettingsSkeleton. | capturado |
| `/shared/overview` | `src/app/(app)/shared/overview/page.tsx` | — | — | Placeholder "Página de visão geral em desenvolvimento". Fallback Suspense = div "Carregando...". | capturado |
| `/shared/members` | `src/app/(app)/shared/members/page.tsx` | — | — | Placeholder "Membros da Conta". | capturado |
| `/shared/settings` | `src/app/(app)/shared/settings/page.tsx` | — | — | Placeholder "Configurações da Conta". | capturado |

Route handlers (não são telas, fora do escopo visual): `src/app/(auth)/auth/callback/route.ts`, `src/app/api/health/route.ts`, `src/app/api/imports/**/route.ts` (6 handlers).

## Popups / modais / overlays (inventário completo)

UI primitives existem em `src/components/ui/` (dialog, alert-dialog, sheet, drawer, popover, dropdown-menu, tooltip, hover-card, menubar, context-menu, command, resizable, carousel, accordion, collapsible, navigation-menu), mas **uso real** é só o listado abaixo. Sheet/Drawer/ContextMenu/Menubar/Command/HoverCard/Resizable/Carousel/Accordion: definidos na lib, **zero uso nas páginas** (verificado por grep em src/app + src/components fora de ui/__tests__).

| # | Componente | Arquivo | Tipo | Gatilho | Rota onde aparece | Status |
|---|---|---|---|---|---|---|
| 1 | ForgotPasswordDialog ("Recuperação de Senha") | `components/auth/ForgotPasswordDialog.tsx` | Dialog | Link no LoginForm | `/login` | capturado |
| 2 | TransactionDialog (add) | `components/transactions/TransactionDialog.tsx` | Dialog | Botão "Nova Transação"; FloatingMenu +/−; Ctrl+E (layout) | `/transacoes` + todas `(app)` via DashboardLayout/FloatingMenu | capturado |
| 3 | TransactionDialog (edit) | idem | Dialog | Ícone editar na linha | `/transacoes` | bloqueado — sem registros (estado de erro sem sessão) |
| 4 | AddTransactionDialog | `components/transactions/AddTransactionDialog.tsx` | Dialog | — | **Não usado** em nenhuma página (só definição; grep: zero imports fora de __tests__) | órfão — documentado |
| 5 | AlertDialog excluir transação | `app/(app)/transacoes/page.tsx:839` | AlertDialog | Ícone excluir na linha | `/transacoes` | bloqueado — sem registros |
| 6 | AlertDialog excluir todas | `app/(app)/transacoes/page.tsx:872` | AlertDialog | Botão "Excluir Todas" | `/transacoes` | bloqueado — sem registros |
| 7 | AddEnvelopeDialog ("Adicionar Envelope") | `components/envelopes/AddEnvelopeDialog.tsx` | Dialog | Botão "Adicionar Envelope" / CTA empty-state | `/envelopes` | capturado |
| 8 | EditEnvelopeDialog ("Editar Envelope") | `components/envelopes/EditEnvelopeDialog.tsx` | Dialog | Ícone editar no card | `/envelopes` | bloqueado — sem envelope cadastrado (empty state) |
| 9 | AlertDialog excluir envelope | `app/(app)/envelopes/page.tsx:299` | AlertDialog | Ícone lixeira no card | `/envelopes` | bloqueado — sem envelope cadastrado |
| 10 | ImportTransactionsDialog ("Importar Transações") | `components/import/ImportTransactionsDialog.tsx` | Dialog (max-w-4xl) | Botão "Nova Importação" | `/transacoes/importacoes` | capturado |
| 11 | AddReceivableDialog ("Novo Recebível") | `components/receivables/AddReceivableDialog.tsx` | Dialog | Botão no ReceivablesManager | `/contas-pendentes` (tab Todas) | capturado |
| 12 | EditReceivableDialog ("Editar Recebível") | `components/receivables/EditReceivableDialog.tsx` | Dialog | Ícone editar na linha | `/contas-pendentes` (tab Todas) | bloqueado — sem registros para editar |
| 13 | AddServiceDialog ("Adicionar Novo Serviço") | `components/services/AddServiceDialog.tsx` | Dialog | Botão no ServicesManager | `/contas-pendentes` (tab Serviços) | capturado |
| 14 | AddClientDialog ("Adicionar Novo Cliente") | `components/clients/AddClientDialog.tsx` | Dialog | Botão no ClientsManager | `/contas-pendentes` (tab Clientes) | capturado |
| 15 | AddRecurringPaymentDialog ("Novo Pagamento Recorrente") | `components/recurring/AddRecurringPaymentDialog.tsx` | Dialog | Botão "Novo Pagamento Recorrente" | `/pagamentos-recorrentes` | capturado |
| 16 | EditRecurringPaymentDialog ("Editar Pagamento Recorrente") | `components/recurring/EditRecurringPaymentDialog.tsx` | Dialog | Ícone editar na linha | `/pagamentos-recorrentes` | bloqueado — sem registros para editar |
| 17 | UserDropdown (avatar) | `components/dashboard/DashboardLayout.tsx:129` | DropdownMenu | Clique no avatar (canto sup. direito) | Todas `(app)` | capturado |
| 18 | AccountSwitcher ("Trocar de Conta") | `components/dashboard/DashboardLayout.tsx:82` | Card popover custom | Item "Trocar de conta" no UserDropdown | Todas `(app)` | capturado |
| 19 | FloatingMenu (+ entrada / − saída) | `components/ui/floating-menu.tsx` | Botões fixos + Tooltip | Botões flutuantes canto inferior direito | Todas `(app)` | capturado (visível + abre item 2) |
| 20 | ThemeToggle (sol/lua) | `components/theme-toggle.tsx` | Botão toggle | Clique no ícone na sidebar | Todas `(app)` | capturado (dashboard-dark.png) |
| 21 | Sidebar tooltips / atalho Ctrl+E | `DashboardLayout.tsx` | Tooltip + Dialog | Sidebar recolhida (hover); Ctrl+E | Todas `(app)` | parcial — dica Ctrl+E visível nas fotos; tooltip de sidebar recolhida não fotografado |
| 22 | Popover calendário (date picker) | dentro de `TransactionDialog.tsx` e `AddTransactionDialog.tsx` | Popover | Input de data no form | `/transacoes` (via Dialog) | bloqueado — exige abrir o Dialog e clicar no campo de data (não forçado p/ não submeter nada) |
| 23 | Toaster + Sonner | `app/layout.tsx` | Toasts globais | Ações (salvar/excluir/erro) | Todas | transversal — não fotografável sem ação |

**Total popups inventariados: 23** (21 telas secundárias reais + AddTransactionDialog órfão + sistema de toasts). Dialog/AlertDialog reais de negócio: 16 instâncias (itens 1–3, 5–16). Nenhum Sheet/Drawer/Command/MenuBar em uso real.

## Estados

- **Loading:** sem `loading.tsx` no App Router. Skeletons via `Suspense` fallback em `components/ui/skeletons.tsx`: PageSkeleton, OverviewCardsSkeleton, ChartSkeleton, TableSkeleton, FormSkeleton, ListSkeleton, TransactionsSkeleton, EnvelopesSkeleton, ContasPendentesSkeleton, PlanningSkeleton, RecurringPaymentsSkeleton, SettingsSkeleton. Login: Card pulsante inline.
- **Empty states:** envelopes ("Nenhum envelope criado ainda."), transações ("Nenhuma transação encontrada…"), recebíveis, serviços, clientes, recorrentes, importações. Todos dentro das páginas protegidas (bloqueados sem sessão).
- **Error boundaries:** nenhum `error.tsx`/`global-error.tsx` — erros caem no boundary padrão do Next. Sem tela de erro customizada.
- **Dark/Light:** `ThemeToggle` na sidebar (ícone sol/lua), `defaultTheme="system"`, `enableSystem`. Captura dark depende de sessão (toggle vive no layout `(app)`).

## Screenshots (design/screens/) — 36 PNGs

Convenção: `<slug>.png` desktop 1440×900 full-page; `*-modal.png`/`*-menu.png`/`*-switcher.png` viewport (overlay aberto, sem o portal de dev do Next); `<slug>-mobile.png` 390×844; `*-dark.png` tema escuro.

Capturados (36):
`login.png`, `login-cadastro.png`, `login-esqueci-senha-modal.png`, `login-mobile.png`, `login-cadastro-mobile.png`,
`dashboard.png`, `dashboard-mobile.png`, `dashboard-dark.png`, `dashboard-user-menu.png`, `dashboard-account-switcher.png`, `dashboard-transacao-dialog.png`,
`envelopes.png`, `envelopes-mobile.png`, `envelopes-novo-envelope-modal.png`,
`transacoes.png`, `transacoes-mobile.png`, `transacoes-nova-transacao-modal.png`,
`importacoes.png`, `importacoes-nova-importacao-modal.png`,
`contas-pendentes.png`, `contas-pendentes-mobile.png`, `contas-pendentes-servicos.png`, `contas-pendentes-clientes.png`,
`contas-pendentes-novo-recebivel-modal.png`, `contas-pendentes-novo-servico-modal.png`, `contas-pendentes-novo-cliente-modal.png`,
`pagamentos-recorrentes.png`, `pagamentos-recorrentes-mobile.png`, `pagamentos-recorrentes-novo-modal.png`,
`planejamento.png`, `planejamento-mobile.png`, `configuracoes.png`, `configuracoes-mobile.png`,
`shared-overview.png`, `shared-members.png`, `shared-settings.png`.

Nota sobre conteúdo: sem sessão de usuário, buscas de dados retornam vazio/erro — as fotos mostram cascas fiéis + empty/error states reais (ex.: `/transacoes` com banner "Erro ao carregar transações", `/envelopes` com "Nenhum envelope criado ainda", dashboard com cards R$ 0,00). Telas **com dados** exigem sessão válida + registros; não foram inventadas credenciais nem criados dados.

Bloqueados (documentados, não forçados):
- Rotas dinâmicas `/transacoes/importacoes/[id]` e `/detalhes` — exigem id de job real.
- Dialogs de edição/exclusão (itens 3, 5, 6, 8, 9, 12, 16) — exigem registros existentes.
- Popover de calendário (item 22) — subestado do TransactionDialog.
- Tooltip da sidebar recolhida (item 21, parcial).

## Resumo Fase 1

- Rotas page.tsx: 16 (1 redirect raiz + 1 redirect cadastro + 14 telas reais; 2 públicas, 12 protegidas, 2 dinâmicas `[id]`)
- Popups inventariados: 23 (16 Dialog/AlertDialog de negócio; AddTransactionDialog órfão; zero Sheet/Drawer em uso)
- Screenshots capturados: **36 PNGs** em `design/screens/` (desktop 1440×900 + mobile 390×844 + dark + 10 overlays abertos por clique real)
- Bloqueados: 2 rotas dinâmicas `[id]` (sem job real) + 7 popups dependentes de registros + popover de calendário + tooltip sidebar recolhida (parcial)
- Achados p/ Maestro: (1) `.env` sem `NEXT_PUBLIC_SUPABASE_*` quebra `/login` em dev; (2) `middleware.ts` na raiz não é carregado com app em `src/` — `(app)` renderiza sem sessão. Nenhum código alterado nesta fase; nada commitado.

---

## FASE 2 — REDESIGN STITCH (2026-12-10)

Projeto Stitch: **1706507696656817732** ("MeusEnvelopes — Redesign"). Design system: `assets/05c03c3d8e7149eb97a8d1d80d5fd356` (Inter, primary #9333EA, lilac #F3E8FF, fundo #F8FAFC, borda #E2E8F0, raio de card 16px, sombra suave/modal). Mapa completo slug → screenId → file IDs: `design/stitch-map.json`. Artefatos por tela em `design/stitch/<slug>/` (`screenshot.png`, `tokens.txt`; HTMLs referenciados por file ID no mapa — download direto da URL exige OAuth, download via MCP retorna o conteúdo).

33 telas geradas cobrindo o inventário inteiro: 14 rotas reais + cadastro (aba signup em card próprio) + 18 overlays (ForgotPassword, TransactionDialog add/edit, Add/EditEnvelope, ImportTransactions, Add/EditReceivable, Add/EditRecurring, AddService, AddClient, 3 AlertDialogs, UserDropdown, AccountSwitcher, calendar popover). `/` e `/cadastro` são redirects sem UI própria (sem screen, por desenho). Telas bloqueadas na Fase 1 (rotas `[id]`, popups de edição/exclusão, popover) foram geradas a partir do código-fonte dos componentes, com textos literais do `.tsx`.

Tradução para código (branch `feat/redesign-stitch`): tokens em `src/app/globals.css` (`:root` light; dark mantido), primitivos `ui/card.tsx` (rounded-2xl + sombra suave), `ui/button.tsx` (rounded-xl, h-11/h-12, font-semibold), `ui/input.tsx` (rounded-xl h-11, foco roxo), `ui/dialog.tsx` (rounded-2xl + sombra modal); superfícies de lista em envelopes/transações/importações/recebíveis/recorrentes/gráficos para `rounded-2xl`; login com header alinhado à esquerda e card 440px; DashboardLayout com menu `rounded-xl` e dica Ctrl+E em pill. Lógica, props, hooks, Server Actions, Zod e `currency.ts` intocados. Testes do Button atualizados às novas classes.

Validação: `npx tsc --noEmit` = 1 erro pré-existente (`planejamento/page.tsx:43`, provado idêntico sem o diff); `npm test` = 544/544 após atualizar expectativas de classe do Button; `npm run build` falha no passo Prisma (`P1001 db:5432` inalcançável neste ambiente) e `npx next build` compila, parando no mesmo erro TS pré-existente. Screenshots pós-redesign: 18 PNGs `*-redesign.png` em `design/screens/` (mesmos slugs da Fase 1).

Bloqueios restantes: nenhum de design. Pendências herdadas (fora do escopo visual): vars `NEXT_PUBLIC_SUPABASE_*` ausentes no `.env`; `middleware.ts` na raiz não carregado com app em `src/`; erro TS em planejamento; banco `db:5432` indisponível para build completo neste ambiente.
