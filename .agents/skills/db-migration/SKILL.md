---
name: db-migration
description: Criação e aplicação segura de migrações SQL no PostgreSQL externo/online (DATABASE_URL).
---

# Skill: Migração de Banco de Dados (PostgreSQL Externo)

## Princípios
- O SimulaBNB **não** usa banco local no Docker Compose. Toda migração roda contra o PostgreSQL configurado em `DATABASE_URL`.
- Toda migração deve ser **idempotente** (`CREATE TABLE IF NOT EXISTS`, `CREATE INDEX IF NOT EXISTS`, checagem de colunas antes de `ALTER TABLE`).
- Nomeie arquivos em `backend/src/db/migrations/` com prefixo sequencial: `001_initial_schema.sql`, `002_add_simulados_indexes.sql`.

## Entidades Principais
- `users` (`id`, `name`, `email`, `password_hash`, `role`, `created_at`)
- `disciplines` (`id`, `name`, `exam_weight`, `created_at`)
- `topics` (`id`, `discipline_id`, `name`, `exam_weight`, `created_at`)
- `questions` (`id`, `discipline_id`, `topic_id`, `banca`, `ano`, `enunciado`, `alternativa_a..e`, `gabarito`, `comentario`, `dificuldade`, `origem`, `created_at`)
- `study_schedules` (`id`, `user_id`, `discipline_id`, `topic_id`, `day_of_week`, `planned_minutes`, `target_questions`, `review_type`, `completed`)
- `mock_exams` & `mock_exam_answers` (`id`, `user_id`, `title`, `duration_minutes`, `started_at`, `finished_at`, `score`, respostas por questão)

## Checklist antes de rodar em produção
1. Testar a migração em um banco de homologação/branch externo.
2. Confirmar que não há comandos destrutivos (`DROP TABLE`, `TRUNCATE`) sem backup explícito.
3. Garantir índices nas colunas usadas nos filtros do Banco de Questões e agregações do Dashboard.
