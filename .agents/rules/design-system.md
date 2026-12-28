# Design System & Regras Anti-Slop (Hallmark) — SimulaBNB

## 1. Paleta Institucional BNB
| Papel | Token | Hex | Uso |
| :--- | :--- | :--- | :--- |
| Primária | `--bnb-primary` | `#A6193C` | Ações principais, marca ativa, destaques institucionais |
| Primária Hover | `--bnb-primary-hover` | `#8A1431` | Estado `:hover` de botões e links primários |
| Primária Suave | `--bnb-primary-soft` | `#F9EBEE` | Fundo de badges ativos, item selecionado na sidebar |
| Accent | `--bnb-accent` | `#E87722` | Metas, alertas de atenção positiva, CTAs secundários |
| Accent Hover | `--bnb-accent-hover` | `#CF6516` | Estado `:hover` do accent |
| Fundo Principal | `--bnb-bg` | `#F8F9FA` | Canvas da aplicação |
| Superfície / Card | `--bnb-surface` | `#FFFFFF` | Cards, painéis, tabelas e diálogos |
| Borda | `--bnb-border` | `#E2E8F0` | Divisores de 1px nítidos e bordas de inputs |
| Texto Primário | `--bnb-text` | `#111827` | Títulos, enunciados e dados principais |
| Texto Secundário | `--bnb-text-muted` | `#4B5563` | Metadados, legendas e descrições |
| Semântica Acerto | `--bnb-success` | `#15803D` | Alternativa correta, metas cumpridas |
| Semântica Erro | `--bnb-error` | `#B91C1C` | Erro de validação, resposta incorreta, ponto crítico |
| Semântica Alerta | `--bnb-warning` | `#B45309` | Assunto em atenção, revisão atrasada |

## 2. Princípios Anti-Slop (Hallmark)
- **Editorial e utilitário:** cada pixel serve à clareza de estudo. Enunciados da FGV são longos; priorize espaçamento respirável, contraste AAA/AA e largura de leitura controlada.
- **Zero estética "AI slop":**
  - NUNCA use gradientes roxos, azuis neon ou backgrounds com brilho artificial.
  - NUNCA use glassmorphism (`backdrop-blur` exagerado) sobre cards de conteúdo.
  - NUNCA use sombras pesadas (`shadow-xl`/`shadow-2xl`) em cards comuns — prefira borda `1px solid #E2E8F0` e, no máximo, `shadow-xs` sutil.
  - NUNCA adicione ícones decorativos em excesso ou badges coloridos sem significado analítico.
- **Tipografia disciplinada:** use `tabular-nums` em notas, cronômetros, contadores e tabelas; mantenha títulos objetivos e sem jargões inflados.
- **Estados obrigatórios:** toda lista, gráfico ou formulário deve exibir skeleton/spinner discreto em *loading*, orientação acionável em *empty* e mensagem clara com botão de retry em *error*.
