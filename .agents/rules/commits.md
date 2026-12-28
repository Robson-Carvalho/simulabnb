# Padrão de Commits — SimulaBNB

Utilizamos **Conventional Commits** com mensagens curtas, claras e atômicas.

## Formato
```text
<tipo>(<escopo opcional>): <descrição objetiva no imperativo>
```

## Tipos Permitidos
- `feat`: nova funcionalidade (ex.: `feat(questions): adiciona importação CSV com preview`)
- `fix`: correção de bug (ex.: `fix(simulados): corrige cálculo de nota ponderada`)
- `refactor`: refatoração sem mudança de comportamento externo
- `style`: ajustes visuais/CSS sem mudança lógica
- `docs`: documentação (`AGENTS.md`, `.agents/`, README)
- `chore`: manutenção, dependências, configs
- `ci`: pipelines GitHub Actions, Dockerfiles, Compose
- `test`: criação ou ajuste de testes

## Boas Práticas
- Um commit por mudança coesa.
- Nunca inclua `.env`, dumps ou arquivos temporários no commit.
- Garanta `make typecheck` e `make lint` verdes antes do commit.
