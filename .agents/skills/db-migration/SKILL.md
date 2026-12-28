---
name: db-migration
description: Criação e aplicação segura de migrações SQL com Drizzle ORM no PostgreSQL externo/online (DATABASE_URL).
---

# Skill: Migração de Banco de Dados (Drizzle ORM + PostgreSQL Externo)

## Princípios
- O SimulaBNB **não** usa banco local no Docker Compose. Toda migração roda contra o PostgreSQL configurado em `DATABASE_URL`.
- A fonte de verdade do schema é [schema.ts](file:///c:/Users/robso/Desktop/github/simulabnb/backend/src/db/schema.ts).
- **Migrations versionadas e automáticas:** sempre gere arquivos SQL com `make db-generate` (`drizzle-kit generate`) em `backend/drizzle/` e versione-os no Git. No boot do backend (`backend/src/server.ts`), `runMigrations()` aplica automaticamente apenas as migrations pendentes via tabela `__drizzle_migrations`.
- **Nunca use `drizzle-kit push` em produção** — apenas migrations versionadas com `migrate()`.

## Fluxo ao alterar o schema
1. Edite as tabelas/índices em `backend/src/db/schema.ts`.
2. Gere a migration SQL: `make db-generate`.
3. Revise o arquivo `.sql` gerado em `backend/drizzle/` para confirmar que não há comandos destrutivos inesperados (`DROP TABLE`, `DROP COLUMN` sem backup).
4. Teste localmente com `make db-migrate` (ou subindo o backend via `make dev-build`, que já aplica no boot).
5. Garanta que `docker/backend.Dockerfile` continue copiando `backend/drizzle` para a imagem de produção.

## Entidades Principais (`backend/src/db/schema.ts`)
- `users`: contas de estudo e credenciais com hash bcrypt.
- `disciplines` e `topics`: estrutura curricular do edital BNB com `exam_weight`.
- `questions`: banco de questões com índices em `banca`, `discipline_id`, `topic_id`, `origem` e `dificuldade`.
- `study_schedules`: metas semanais/diárias e revisões espaçadas.
- `mock_exams` e `answer_history`: simulados cronometrados e histórico completo de respostas para o Dashboard Analítico.
