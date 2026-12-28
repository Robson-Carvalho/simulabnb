# Hooks de Qualidade — SimulaBNB

Os hooks em `.agents/hooks/` garantem que nenhuma alteração viole as regras críticas de segurança, infraestrutura e qualidade antes de commits ou pull requests.

## Verificações Automáticas (`verify-quality.sh`)
1. **Proteção de segredos:** bloqueia se `.env` estiver no staging do Git.
2. **Regra de banco externo:** falha se `postgres` ou `redis` forem adicionados como serviços em `docker-compose*.yml`.
3. **Verificação de tipos:** executa `make typecheck`.
4. **Linter:** executa `make lint`.

## Execução Manual
```bash
sh .agents/hooks/verify-quality.sh
```
