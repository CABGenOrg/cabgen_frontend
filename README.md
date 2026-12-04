# CABGen Frontend

[English Version](./README.en.md)

Front-end da plataforma **CABGen**, desenvolvido em **Next.js** (App Router).
Este projeto é a reescrita do front-end do site [CABGen](https://cabgen.fiocruz.br/pt), com foco em UX, internacionalização, acessibilidade e organização de código.

## Índice

1. [Tecnologias](#tecnologias)
2. [Funcionalidades](#funcionalidades)
3. [Estrutura do Projeto](#estrutura-do-projeto)
4. [Instalação](#instalação)
5. [Configuração](#configuração)
6. [Executando o Frontend](#executando-o-frontend)
7. [Docker e Podman](#docker-e-podman)
8. [Testes e CI](#testes-e-ci)
9. [Internacionalização (i18n)](#internacionalização-i18n)
10. [Proxy e Middlewares](#proxy-e-middlewares)
11. [Padrões de Código](#padrões-de-código)

## Tecnologias

- [Next.js](https://nextjs.org/) `^16.4` (App Router, Turbopack, output standalone, `proxy.ts`)
- [React](https://react.dev/) `^19.2`
- [TypeScript](https://www.typescriptlang.org/) `^5.7`
- [Tailwind CSS](https://tailwindcss.com/) `^3.4` + componentes [shadcn/ui](https://ui.shadcn.com/) ([Radix UI](https://www.radix-ui.com/))
- [Redux Toolkit](https://redux-toolkit.js.org/) + [RTK Query](https://redux-toolkit.js.org/rtk-query/overview)
- [Recharts](https://recharts.org/) para visualizações
- [react-hook-form](https://react-hook-form.com/) + [Zod](https://zod.dev/) v4 (`^4.6`)
- [@tanstack/react-table](https://tanstack.com/table) (`^8.21`) + [@tanstack/react-virtual](https://tanstack.com/virtual) (`^3.14`) para tabelas virtualizadas
- [Vitest](https://vitest.dev/) `^5.1` (`vmThreads` + `jsdom`) + [Testing Library](https://testing-library.com/) (`@testing-library/react`, `jest-dom`, `user-event`)
- [ESLint 9](https://eslint.org/) (`eslint-config-next ^16.4`) + GitHub Actions CI
- [Docker](https://www.docker.com/) e [Podman](https://podman.io/) (multi-stage `node:24-alpine`, `justfile`, hardening com `read_only`, `tmpfs`, `cap_drop: [ALL]` e `no-new-privileges`)

## Funcionalidades

- **Internacionalização (PT/EN/ES)** — rotas localizadas (`[lang]`), dicionários modulares por domínio e negociação automática de idioma no middleware (`Accept-Language`/cookie/URL). PT é o idioma padrão e não tem prefixo na URL; `/en` e `/es` têm.
- **Autenticação** — login, registro, recuperação e redefinição de senha por token, confirmação de e-mail e sessão via cookies `httpOnly` com **refresh automático do token em `403`** e **logout forçado em `401`** (centralizado no RTK Query), além de tratamento transparente de `AccessCookie` expirado em `/account/admin/*` via `AdminSessionRefresh`.
- **Proteção de rotas** — `/account/*` exige sessão (redirect server-side para `/login`); `/account/admin/*` exige role `Admin` (404 para não-admin).
- **Área do colaborador (`/account`)** — overview com estatísticas e 6 gráficos das análises do usuário; amostras com upload individual, **template `xlsx` para envio em tabela (bulk)** e modal de detalhes; análises com downloads ZIP/FastQC, **TSV em lote (até 50)** com bloqueio anti double-click e cards estruturados de **Patogenicidade, Resistência e Mobilidade** (Resistência Adquirida com agrupamento por classe, filtros, modo tabela e alertas clínicos de carbapenemases/ESBL; mutações de polimixina/outras; plasmídeos; e **VFDB agrupado por classe de virulência** com busca, pílulas de categoria, painéis recolhíveis e modo tabela); visualização do histórico.
- **Painel administrativo (`/account/admin`)** — gerenciamento de usuários, amostras, análises, origens, sequenciadores, laboratórios, fontes de amostra, microorganismos, serviços de saúde, tickets e auditoria; dashboard de métricas com 10 gráficos (status/tipos/duração/fila/países/espécies/genes/mensal/rede) e download TSV do dashboard.
- **Tabelas de dados** — paginação server-side, busca e filtros server-side, ordenação client-side acessível por teclado (`aria-sort`), seleção de linhas com checkboxes e **virtualização** (via `@tanstack/react-table` + `@tanstack/react-virtual`) para lidar com milhares de linhas.
- **Downloads binários via services** — todos os downloads (template `xlsx`, TSVs, ZIP, FastQC) passam pelos endpoints RTK Query, garantindo `Accept-Language` (arquivos localizados) e reautenticação automática.
- **Modo claro/escuro** — `next-themes` com preferência do sistema e persistência, adaptado em toda a interface.
- **Estado da UI melhorado** — loading (spinners/skeletons), disabled com bloqueio de cliques duplos, toasts de erro, erros persistentes e feedback em todas as ações assíncronas.
- **Responsivo, acessível e seguro** — breakpoints de `xs` a `2xl`, navegação drawer no mobile, HTML semântico, `Modal` com focus trap e ARIA `dialog`, `DataTable`/`Menu`/`Sidebar` acessíveis, `prefers-reduced-motion` respeitado, headers de segurança (`COOP`, `X-Powered-By` desabilitado), **CSP dinâmica ativa** (`securityHeadersMiddleware`) e suíte automatizada de testes.

## Estrutura do Projeto

```bash
.
├── .github/workflows/
│   └── ci.yml                   # Pipeline CI (typecheck, lint, test, build em Node 24)
├── public/                      # Imagens e logos usados na UI
├── src/
│   ├── app/[lang]/              # Rotas App Router por idioma
│   │   ├── account/             # Área autenticada (colaborador + admin)
│   │   ├── about|network|dashboard|contact|faq
│   │   ├── privacy-policy|terms-of-use|maintenance|confirm-email-update
│   │   ├── login|register|forgot-password|reset-password
│   │   └── layout.tsx           # Layout raiz (Menu + Footer + Providers)
│   ├── components/              # Componentes em minúsculas por página/domínio
│   │   ├── account/             # Colaborador (overview, samples, analyses, profile, security) + admin/
│   │   ├── auth/                # Login, registro, recuperação/redefinição de senha
│   │   ├── common/              # Reutilizáveis (Modal, DataTable, Pagination, SmartSelect…)
│   │   ├── forms/               # Primitivos e campos de formulário
│   │   ├── icons/               # Ícones SVG customizados
│   │   ├── layout/              # Menu, Footer, Sidebar, WarningBanner, LanguageSelector
│   │   ├── legal/               # Termos de uso e política de privacidade
│   │   ├── ui/                  # Primitivos shadcn/ui
│   │   └── home|about|network|dashboard|contact|faq/
│   ├── fonts/                   # Configuração de fontes (next/font)
│   ├── hooks/                   # Hooks customizados
│   ├── i18n/                    # Config de locales, helpers server/client e dicionários
│   │   ├── dictionaries/{pt,en,es}/  # Dicionários modulares (common, account, admin, public, legal)
│   │   ├── getTranslateClient.ts
│   │   ├── getTranslateServer.ts
│   │   └── i18n.config.ts
│   ├── lib/                     # runtimeConfig.ts, serverAuth.ts, csp.ts, apiConfig.ts, urls.ts, utils.ts
│   ├── middlewares/             # Cadeia de middlewares do Next (chain)
│   ├── providers/               # AuthContext, LanguageContext e StoreProvider
│   ├── redux/                   # Store, baseApi (api/) e services RTK Query por domínio (services/)
│   ├── styles/                  # Class tokens (tailwind_classes.ts)
│   ├── types/                   # Tipos compartilhados
│   ├── utils/                   # Helpers (toast, blob download, formatadores)
│   └── proxy.ts                 # Entrypoint de proxy/middleware (Next.js 16)
├── Dockerfile                   # Build multi-stage (standalone)
├── docker-compose.yaml          # Deploy (Traefik em produção + container hardening)
├── eslint.config.mjs            # ESLint 9 flat config
├── justfile                     # Atalhos para Docker e Podman
├── next.config.mjs              # Configuração Next.js + headers de segurança
├── vitest.config.mts            # Configuração Vitest (jsdom + vmThreads)
└── vitest.setup.ts              # Setup global de testes
```

## Instalação

### Pré-requisitos

- [Node.js](https://nodejs.org/) `>= 20` (imagens de build/uso e CI utilizam Node 24)
- npm

### Passos

```bash
git clone https://github.com/CABGenOrg/cabgen_frontend.git
cd cabgen_frontend
npm ci
```

## Configuração

A URL da API (`API_URL` ou `NEXT_PUBLIC_API_URL`) e as demais configurações da aplicação são lidas em **runtime** a partir do `.env` (carregado no container via `env_file`), sem embutir valores na imagem Docker. Crie um arquivo `.env` na raiz:

```env
# Runtime (lido pelo servidor Next.js)
API_URL=                # URL da API usada pelo browser e SSR. Ex: http://localhost:8080/api (aceita também NEXT_PUBLIC_API_URL)
INTERNAL_API_URL=       # Opcional: URL interna container-a-container para chamadas SSR na rede Docker/Podman (ex: http://api:8080/api). Fallback para API_URL
BACKEND_MAINTENANCE=    # "true" ativa o modo manutenção global (middleware)
BLOCKED_URLS=           # Lista separada por vírgula de URLs bloqueadas (middleware)
MICROREACT_URL=         # URL do dashboard Microreact usado na página Dashboard
WARNING_KEY=            # Chave da mensagem de aviso no banner global (aceita também NEXT_PUBLIC_WARNING_KEY)
OFFICIAL_URL=           # URL oficial exibida no banner de aviso (aceita também NEXT_PUBLIC_OFFICIAL_URL)
```

> **Nota:** Todas essas variáveis são lidas em **runtime**: alterar a URL da API exige apenas reiniciar o container, sem necessidade de rebuild da imagem.

## Executando o Frontend

### Desenvolvimento

```bash
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000) (PT, sem prefixo) ou `/en` e `/es` para os outros idiomas.

### Produção (manual)

```bash
npm run build
npm start
```

### Scripts

| Comando | Descrição |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Build de produção (standalone) |
| `npm start` | Serve o build de produção |
| `npm run lint` | ESLint 9 (`eslint .` via `eslint.config.mjs`) |
| `npm test` | Executa a suíte de testes unitários e de componentes (`vitest run`) |
| `npm run test:watch` | Executa os testes em modo watch (`vitest --watch`) |
| `npm run test:coverage` | Executa os testes com relatório de cobertura (`vitest --coverage`) |

## Docker e Podman

### Docker Compose

```bash
docker compose up -d --build
```

- O serviço expõe a porta `${PORT:-3000}` através do `docker-compose.override.yaml`.
- Todas as variáveis do `.env` (incluindo `API_URL` / `NEXT_PUBLIC_API_URL`) são carregadas apenas em runtime via `env_file`.
- Em produção, o `docker-compose.yaml` registra o container no Traefik (`FRONTEND_HOST`) com TLS e middleware crowdsec.

### Podman e `justfile`

O projeto inclui um [justfile](./justfile) com atalhos para Docker e Podman:

```bash
just up-prod-podman     # Sobe o container em produção com Podman
just up-dev-podman      # Sobe com docker-compose.override.yaml no Podman
just status-podman      # Lista o status dos containers
just logs-podman        # Acompanha os logs do container
```

> **Container hardening:** O `docker-compose.yaml` executa o container com sistema de arquivos raiz somente leitura (`read_only: true`), `tmpfs` em `/tmp` e `/app/.next/cache`, `cap_drop: [ALL]` e `no-new-privileges:true` (compatível com Docker e Podman rootless).

## Testes e CI

- **Suíte local:** Configurada em `vitest.config.mts` com `jsdom` + `vmThreads` e `@testing-library/react`, cobrindo `src/**/*.{test,spec}.{ts,tsx}` (componentes, páginas, middlewares, providers, store Redux/RTK Query e utilitários).
- **Pipeline CI:** Definido em `.github/workflows/ci.yml`, executado em pushes e PRs para `main` usando **Node 24** nas etapas:
  1. `npx tsc --noEmit` (verificação de tipos)
  2. `npm run lint` (ESLint 9)
  3. `npm run test` (Vitest)
  4. `npm run build` (build standalone Next.js)

## Internacionalização (i18n)

- Locales: `pt` (padrão), `en`, `es`.
- Rotas por idioma em `src/app/[lang]/`; o middleware resolve o idioma por URL → cookie `NEXT_LOCALE` → header `Accept-Language` e reescreve requisições sem prefixo para o padrão.
- Dicionários modulares por domínio (`common.ts`, `account.ts`, `admin.ts`, `public.ts`, `legal.ts`, `index.ts`) em `src/i18n/dictionaries/{pt,en,es}/`, carregados via `getTranslateServer.ts` (Server Components) e `getTranslateClient.ts` (Client Components).
- O RTK Query injeta `Accept-Language` em **todas** as requisições (binários incluídos), garantindo labels e arquivos localizados.

## Proxy e Middlewares

Cadeia executada por `src/proxy.ts` (`src/middlewares/chain.ts`), nessa ordem:

| Middleware | Papel |
| --- | --- |
| `securityHeadersMiddleware` | Injeta o header dinâmico `Content-Security-Policy` gerado por `src/lib/csp.ts` |
| `blockedURLsMiddleware` | Bloqueia URLs listadas em `BLOCKED_URLS` (lida das envs por request) |
| `authMiddleware` | Exige sessão para `/account/*` (server-side redirect para `/login`, sinal `?expired=1` evita loop) |
| `maintenanceMiddleware` | Ativa o modo manutenção global quando `BACKEND_MAINTENANCE=true` |
| `languageMiddleware` | Resolve/reescreve idioma e propaga `x-locale` + cookie `NEXT_LOCALE` (com `Cache-Control: private, no-store`) |

## Padrões de Código

- **TypeScript estrito** — sem `any`; inferência onde é óbvia e contratos explícitos (`types` dos services/shared).
- **Camada de dados** — cada domínio da API tem um service RTK Query (`src/redux/services/**`), com tipos de request/response, tags de invalidação e `Accept-Language` automático. Componentes consomem hooks gerados, nunca `fetch` manual (exceto `src/lib/serverAuth.ts` para autenticação em Server Components).
- **UI** — tokens de classes consolidados em `src/styles/tailwind_classes.ts` (`section_spacing`, `input_class`, etc.); componentes shadcn/ui em `src/components/ui`; formulários com `react-hook-form` + `Zod` (`validation.required` traduzido por idioma).
- **Estados da interface** — todo interativo tem `loading`, `disabled` (com anti double-click em ações caras), `error` traduzido e feedback (toast/`Message`).
- **Antes de concluir** um trabalho: `npx tsc --noEmit`, `npm run lint`, `npm test` e `npm run build` precisam passar (rotas sob `/[lang]` são renderizadas dinamicamente `ƒ` com `ƒ Proxy (Middleware)`).
