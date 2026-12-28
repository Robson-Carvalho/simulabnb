---
name: ui-hallmark
description: Construção e auditoria de telas do SimulaBNB seguindo a paleta BNB e diretrizes Anti-Slop.
---

# Skill: UI Hallmark (Anti-Slop / Paleta BNB)

Use esta skill ao criar novas páginas, gráficos Recharts ou componentes shadcn/ui no frontend.

## Passos Obrigatórios
1. **Estrutura Editorial:** organize a tela com cabeçalho objetivo (título, subtítulo contextual curto, ação principal em `#A6193C`), métricas compactas com `tabular-nums` e cards brancos (`#FFFFFF`) com borda `1px solid #E2E8F0` sobre canvas `#F8F9FA`.
2. **Controle de Cor:**
   - Máximo de 1 cor institucional forte por bloco visual (`#A6193C` para ação/estado primário, `#E87722` para meta/destaque).
   - Use semântica apenas quando houver significado real: `#15803D` (acerto/bom), `#B45309` (atenção), `#B91C1C` (erro/ponto fraco).
3. **Leitura Prolongada:** enunciados e comentários devem usar `text-[15px] leading-relaxed text-[#111827]` e alternativas com área clicável ampla e contraste claro ao selecionar.
4. **Gráficos Recharts:** linhas/barras em `#A6193C`, `#E87722` e `#15803D`, grid suave `#E2E8F0`, tooltips limpos com fundo branco e borda fina (sem sombras excessivas).
5. **Auditoria Anti-Slop Final:** verifique ausência de gradientes roxos/neon, glassmorphism exagerado, sombras pesadas e confirme que `loading`, `empty` e `error` estão tratados.
