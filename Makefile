.PHONY: help dev dev-build down logs install lint typecheck build clean db-generate db-migrate

COMPOSE_DEV := docker compose -f docker-compose.dev.yml

help: ## Exibe a lista de comandos disponiveis
	@echo "SimulaBNB - Comandos disponiveis:"
	@echo "  make dev          Sobe frontend e backend via docker-compose.dev.yml"
	@echo "  make dev-build    Reconstroi as imagens e sobe os containers de desenvolvimento"
	@echo "  make down         Para e remove os containers de desenvolvimento"
	@echo "  make logs         Acompanha os logs dos containers de desenvolvimento"
	@echo "  make install      Instala dependencias do backend e frontend localmente"
	@echo "  make lint         Executa o linter no backend e frontend"
	@echo "  make typecheck    Executa verificacao de tipos TypeScript no backend e frontend"
	@echo "  make build        Compila backend e frontend localmente"
	@echo "  make db-generate  Gera nova migration SQL a partir do schema Drizzle"
	@echo "  make db-migrate   Aplica migrations Drizzle pendentes no PostgreSQL externo"
	@echo "  make clean        Remove diretorios de build locais (dist)"

dev: ## Sobe os containers de desenvolvimento
	$(COMPOSE_DEV) up -d

dev-build: ## Reconstroi e sobe os containers de desenvolvimento
	$(COMPOSE_DEV) up -d --build --force-recreate

down: ## Para e remove os containers de desenvolvimento
	$(COMPOSE_DEV) down

logs: ## Acompanha os logs dos servicos
	$(COMPOSE_DEV) logs -f

install: ## Instala dependencias npm em backend e frontend
	cd backend && npm install
	cd frontend && npm install

lint: ## Executa ESLint em backend e frontend
	cd backend && npm run lint
	cd frontend && npm run lint

typecheck: ## Executa tsc --noEmit em backend e frontend
	cd backend && npm run typecheck
	cd frontend && npm run typecheck

build: ## Executa build de producao local do backend e frontend
	cd backend && npm run build
	cd frontend && npm run build

db-generate: ## Gera migration SQL via Drizzle Kit
	cd backend && npm run db:generate

db-migrate: ## Aplica migrations Drizzle pendentes no PostgreSQL externo
	cd backend && npm run db:migrate

clean: ## Remove artefatos de compilacao locais
	node -e "const fs = require('fs'); fs.rmSync('backend/dist', { recursive: true, force: true }); fs.rmSync('frontend/dist', { recursive: true, force: true });"
