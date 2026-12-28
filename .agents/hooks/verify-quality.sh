#!/usr/bin/env sh
set -eu

echo "[SimulaBNB Hook] Verificando segredos no staging..."
if git diff --cached --name-only | grep -E '(^|/)\.env($|\.)' | grep -vq '\.env\.example$'; then
  echo "ERRO: Arquivo .env detectado no staging. Remova antes de commitar." >&2
  exit 1
fi

echo "[SimulaBNB Hook] Verificando proibicao de banco local nos arquivos Compose..."
if grep -E '^\s*(postgres|postgresql|redis):' docker-compose.yml docker-compose.dev.yml >/dev/null 2>&1; then
  echo "ERRO: Servico de banco local/Redis nao permitido nos arquivos Docker Compose." >&2
  exit 1
fi

echo "[SimulaBNB Hook] Executando typecheck..."
(cd backend && npm run typecheck)
(cd frontend && npm run typecheck)

echo "[SimulaBNB Hook] Executando lint..."
(cd backend && npm run lint)
(cd frontend && npm run lint)

echo "[SimulaBNB Hook] Todas as verificacoes passaram."
