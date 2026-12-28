# AGENTS.md — SimulaBNB

Guia operacional para agentes de código e desenvolvedores no repositório `Robson-Carvalho/simulabnb`.

## 1. Visão Geral do Projeto

**SimulaBNB** é uma plataforma web profissional de estudos, banco de questões, simulados cronometrados, cronograma de estudos e análise de desempenho voltada ao concurso do **Banco do Nordeste (BNB — banca FGV 2027)**.

### Escopo Funcional
- **Disciplinas & Assuntos:** organização por matéria e tópico com peso de prova (`peso`).
- **Banco de Questões:** cadastro manual, filtros avançados (`banca`, `disciplina`, `assunto`, `origem`, `dificuldade`) e resolução comentada.
- **Importação de Questões (`.csv` / `.xlsx`):** preview estruturado, validação rigorosa das colunas (`disciplina, assunto, banca, ano, enunciado, alternativa_a..e, gabarito, comentario, dificuldade, origem`) e relatório de erros por linha.
- **Cronograma de Estudos:** metas semanais/diárias e revisões distribuídas por disciplina.
- **Simulados:** geração, cronômetro, marcação de alternativas, correção e cálculo de nota.
- **Dashboard Analítico:** taxa de acerto por matéria/assunto, evolução temporal e detecção automática de pontos fracos.

## 2. Stack e Arquitetura

- **Backend (`backend/`):** Node.js 20, TypeScript (strict), Express, Zod, **Drizzle ORM** + PostgreSQL **externo/online** (`pg` via `DATABASE_URL`) com migrations SQL versionadas aplicadas automaticamente no boot (`backend/drizzle/`), JWT (`jsonwebtoken` + `bcryptjs`).
  - Camadas: `routes/` -> `middlewares/` -> `controllers/` -> `services/` + `schemas/` + `db/` + `config/`.
  - Endpoint de saúde obrigatório: `GET /api/health`.
- **Frontend (`frontend/`):** React 18, Vite, TypeScript (strict), Tailwind CSS, primitivos shadcn/ui (`src/components/ui/`), Recharts, React Router.
- **Infraestrutura (`docker/`, `.github/workflows/deploy.yml`):**
  - Multi-stage Dockerfiles com `target: production`.
  - Nginx serve o build estático do frontend e faz proxy reverso de `/api/` para `http://backend:4040/api/`.
  - Imagens publicadas no GHCR (`ghcr.io/robson-carvalho/simulabnb-{frontend,backend}`) com deploy acionado via webhook no Coolify.

## 3. Comandos Principais

```bash
# Infraestrutura local (Docker)
make dev           # Sobe containers com docker-compose.dev.yml
make dev-build     # Reconstrói imagens locais e sobe containers
make down          # Para e remove containers de dev
make logs          # Acompanha logs em tempo real

# Desenvolvimento local (sem Docker)
make install       # Instala dependências em backend/ e frontend/
make typecheck     # tsc --noEmit em backend e frontend
make lint          # ESLint em backend e frontend
make build         # Build de produção local em backend e frontend
make db-generate   # Gera nova migration SQL via Drizzle Kit (backend/drizzle/)
make db-migrate    # Aplica migrations pendentes no PostgreSQL externo
make clean         # Remove dist/ de backend e frontend
```

## 4. Identidade Visual (Paleta BNB) & Diretrizes Anti-Slop / Hallmark

### Paleta Institucional BNB
- **Primária (Vinho/Bordô BNB):** `#A6193C` | hover `#8A1431` | suave `#F9EBEE`
- **Accent (Âmbar/Laranja BNB):** `#E87722` | hover `#CF6516`
- **Neutros:** fundo `#F8F9FA`, cards `#FFFFFF`, bordas `#E2E8F0`, texto primário `#111827`, texto secundário `#4B5563`
- **Semântica:** acerto `#15803D`, erro `#B91C1C`, alerta `#B45309`

### Regras Anti-Slop (Hallmark UI)
1. **Estética editorial e densa na medida certa:** construída para foco prolongado em leitura de enunciados longos da FGV.
2. **Proibido:** gradientes roxos/neon, glassmorphism exagerado, sombras pesadas/difusas, animações chamativas e ícones decorativos sem função semântica.
3. **Tipografia e contraste:** hierarquia clara, largura de linha confortável para enunciados (`max-w-3xl`), números tabulares (`tabular-nums`) em estatísticas, timers e tabelas.
4. **Estados completos:** toda tela e componente assíncrono deve tratar explicitamente *loading*, *empty* e *error*.
5. **Micro-interações discretas:** transições curtas (150ms), bordas nítidas e foco visível para acessibilidade por teclado.

## 5. Convenções de Código

- TypeScript `strict: true` obrigatório em `backend/` e `frontend/`. Evite `any`.
- **Zod como fonte de verdade** para payloads de entrada, parâmetros de query e importação de planilhas.
- Queries SQL sempre parametrizadas (`$1`, `$2`, ...) — nunca concatene strings com input de usuário.
- Commits no padrão Conventional Commits (`feat:`, `fix:`, `refactor:`, `docs:`, `chore:`, `ci:`).

## 6. Regras de Segurança e Infraestrutura (Invioláveis)

1. **NUNCA commite `.env`** ou segredos reais. Mantenha apenas `.env.example` versionado.
2. **NUNCA adicione PostgreSQL ou Redis locais** em `docker-compose.yml` ou `docker-compose.dev.yml`. O banco é sempre externo/online via `DATABASE_URL`.
3. **Valide toda entrada externa com Zod** antes de atingir a camada de serviço ou banco de dados.
4. **Não exponha detalhes internos de erro** (stack traces, credenciais ou SQL cru) nas respostas HTTP de produção.
5. **SEO:** mantenha `frontend/public/robots.txt` e `frontend/public/sitemap.xml` bloqueando `/api/`, `/app/` e `/admin/`.

## 7. Documentação Complementar

Consulte `.agents/` para especificações detalhadas:
- `.agents/rules/` — arquitetura, estilo de código, design system, commits e segurança.
- `.agents/agents/` — papéis especializados (`architect.md`, `reviewer.md`, `qa.md`).
- `.agents/skills/` — procedimentos reutilizáveis (`import-questions`, `db-migration`, `ui-hallmark`).
- `.agents/hooks/` — scripts e checklists de verificação pré-commit.
