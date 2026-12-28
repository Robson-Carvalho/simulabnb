interface QuestionStatementProps {
  text: string;
}

type Block =
  | { type: 'prose'; content: string }
  | { type: 'code'; content: string };

const CODE_LINE_PATTERNS = [
  /^\s*(class|def|function|public|private|protected|const|let|var|import|export|return|for|while|if|else|switch|try|catch)\b/,
  /^\s*(SELECT|INSERT|UPDATE|DELETE|CREATE|ALTER|DROP|FROM|WHERE|GROUP BY|ORDER BY|HAVING|JOIN)\b/i,
  /^\s*(inteiro|real|função|funcao|inicio|fim|se\s*\(|sen[aã]o|para\s+\w|enquanto|retorne|escreva\s*\(|dim\s+\w)/i,
  /^\s*[a-zA-Z_]\w*\s*=\s*[^=]/,
  /^\s*(console\.log|System\.out|print\s*\()/,
  /^\s*\|.+\|\s*$/,
  /^\s*[{}();]\s*$/,
  /^\s{2,}\S/
];

function isCodeBlock(paragraph: string): boolean {
  const lines = paragraph.split('\n').filter((line) => line.trim().length > 0);
  if (lines.length === 0) return false;

  // Bloco com uma unica linha de atribuicao/expressao matematica de codigo (ex: p = (5<<1) + (4>>2))
  if (lines.length === 1) {
    return (
      /^\s*[a-zA-Z_]\w*\s*=\s*.+(<<|>>|&|\^|\()/.test(lines[0]) ||
      /^\s*(SELECT|INSERT|UPDATE|DELETE)\b/i.test(lines[0])
    );
  }

  let codeLikeLines = 0;
  for (const line of lines) {
    if (CODE_LINE_PATTERNS.some((pattern) => pattern.test(line))) {
      codeLikeLines += 1;
    }
  }

  // Se metade ou mais das linhas do bloco parecerem codigo/tabela, renderiza como bloco de codigo
  return codeLikeLines >= Math.ceil(lines.length * 0.5);
}

function parseStatement(rawText: string): Block[] {
  const blocks: Block[] = [];
  // Suporta blocos markdown ``` opcionalmente
  const fenceParts = rawText.split(/```(?:[\w+-]*)\n?([\s\S]*?)```/g);

  fenceParts.forEach((part, index) => {
    const trimmed = part.trim();
    if (!trimmed) return;

    if (index % 2 === 1) {
      blocks.push({ type: 'code', content: part.replace(/^\n|\n$/g, '') });
      return;
    }

    const paragraphs = trimmed.split(/\n{2,}/);
    for (const paragraph of paragraphs) {
      const clean = paragraph.replace(/^\n+|\n+$/g, '');
      if (!clean.trim()) continue;

      if (isCodeBlock(clean)) {
        blocks.push({ type: 'code', content: clean });
      } else {
        blocks.push({ type: 'prose', content: clean });
      }
    }
  });

  return blocks;
}

export function QuestionStatement({ text }: QuestionStatementProps) {
  const blocks = parseStatement(text);

  return (
    <div className="max-w-3xl space-y-3.5">
      {blocks.map((block, index) =>
        block.type === 'code' ? (
          <pre
            key={index}
            className="overflow-x-auto rounded-md border border-[#E2E8F0] border-l-[3px] border-l-[#A6193C]/70 bg-[#F8F9FA] px-4 py-3.5 font-mono text-[13.5px] leading-[1.65] text-[#111827]"
          >
            <code className="block whitespace-pre">{block.content}</code>
          </pre>
        ) : (
          <p
            key={index}
            className="whitespace-pre-line text-[15.5px] leading-[1.7] text-[#111827]"
          >
            {block.content}
          </p>
        )
      )}
    </div>
  );
}
