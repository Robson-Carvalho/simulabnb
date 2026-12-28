interface QuestionStatementProps {
  text: string;
}

type Block =
  | { type: 'prose'; content: string }
  | { type: 'code'; content: string }
  | { type: 'table'; caption?: string; headers: string[]; rows: string[][] };

const CODE_LINE_PATTERNS = [
  /^\s*(class|def|function|public|private|protected|const|let|var|import|export|return|for|while|if|else|switch|try|catch)\b/,
  /^\s*(SELECT|INSERT|UPDATE|DELETE|CREATE|ALTER|DROP|FROM|WHERE|GROUP BY|ORDER BY|HAVING|JOIN)\b/i,
  /^\s*(inteiro|real|função|funcao|inicio|fim|se\s*\(|sen[aã]o|para\s+\w|enquanto|retorne|escreva\s*\(|dim\s+\w)/i,
  /^\s*[a-zA-Z_]\w*\s*=\s*[^=]/,
  /^\s*(console\.log|System\.out|print\s*\()/,
  /^\s*[{}();]\s*$/,
  /^\s{2,}\S/
];

function isPipeTableLine(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed.includes('|')) return false;
  // Ignora linha separadora markdown (ex: |---|---|)
  if (/^\|?[\s:-]+\|[\s|:-]*$/.test(trimmed)) return true;
  const cells = trimmed
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((c) => c.trim());
  return cells.length >= 2 && cells.some((c) => c.length > 0);
}

function parsePipeCells(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((c) => c.trim());
}

function isSeparatorLine(line: string): boolean {
  return /^\|?[\s:-]+\|[\s|:-]*$/.test(line.trim());
}

function isCodeBlock(paragraph: string): boolean {
  const lines = paragraph.split('\n').filter((line) => line.trim().length > 0);
  if (lines.length === 0) return false;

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

  return codeLikeLines >= Math.ceil(lines.length * 0.5);
}

function splitParagraphWithTables(paragraph: string): Block[] {
  const lines = paragraph.split('\n');
  const pipeIndices = lines
    .map((line, idx) => (isPipeTableLine(line) ? idx : -1))
    .filter((idx) => idx >= 0);

  // Precisa de pelo menos 2 linhas tabulares para virar tabela HTML
  if (pipeIndices.length < 2) {
    if (isCodeBlock(paragraph)) {
      return [{ type: 'code', content: paragraph }];
    }
    return [{ type: 'prose', content: paragraph }];
  }

  const firstPipe = pipeIndices[0];
  const lastPipe = pipeIndices[pipeIndices.length - 1];

  const beforeLines = lines.slice(0, firstPipe).map((l) => l.trim()).filter(Boolean);
  const tableLines = lines
    .slice(firstPipe, lastPipe + 1)
    .filter((l) => l.trim().length > 0 && !isSeparatorLine(l));
  const afterLines = lines.slice(lastPipe + 1).map((l) => l.trim()).filter(Boolean);

  const result: Block[] = [];

  let caption: string | undefined;
  if (beforeLines.length === 1 && /^Tabela:/i.test(beforeLines[0])) {
    caption = beforeLines[0];
  } else if (beforeLines.length > 0) {
    result.push({ type: 'prose', content: beforeLines.join('\n') });
  }

  if (tableLines.length >= 2) {
    const headers = parsePipeCells(tableLines[0]);
    const rows = tableLines.slice(1).map(parsePipeCells);
    result.push({ type: 'table', caption, headers, rows });
  } else {
    result.push({ type: 'prose', content: tableLines.join('\n') });
  }

  if (afterLines.length > 0) {
    const afterText = afterLines.join('\n');
    result.push(
      isCodeBlock(afterText)
        ? { type: 'code', content: afterText }
        : { type: 'prose', content: afterText }
    );
  }

  return result;
}

function parseStatement(rawText: string): Block[] {
  const blocks: Block[] = [];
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
      blocks.push(...splitParagraphWithTables(clean));
    }
  });

  return blocks;
}

export function QuestionStatement({ text }: QuestionStatementProps) {
  const blocks = parseStatement(text);

  return (
    <div className="max-w-3xl space-y-3.5">
      {blocks.map((block, index) => {
        if (block.type === 'code') {
          return (
            <pre
              key={index}
              className="overflow-x-auto rounded-md border border-[#E2E8F0] border-l-[3px] border-l-[#A6193C]/70 bg-[#F8F9FA] px-4 py-3.5 font-mono text-[13.5px] leading-[1.65] text-[#111827]"
            >
              <code className="block whitespace-pre">{block.content}</code>
            </pre>
          );
        }

        if (block.type === 'table') {
          return (
            <div key={index} className="overflow-x-auto rounded-md border border-[#E2E8F0] bg-white">
              {block.caption && (
                <div className="border-b border-[#E2E8F0] bg-[#F8F9FA] px-3.5 py-2 font-mono text-xs font-semibold text-[#111827]">
                  {block.caption}
                </div>
              )}
              <table className="w-full text-left font-mono text-xs">
                <thead>
                  <tr className="border-b border-[#E2E8F0] bg-[#F8F9FA]/80 text-[#4B5563]">
                    {block.headers.map((header, hIdx) => (
                      <th key={hIdx} className="px-3.5 py-2 font-semibold">
                        {header}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {block.rows.map((row, rIdx) => (
                    <tr key={rIdx} className="hover:bg-[#F8F9FA]/50">
                      {row.map((cell, cIdx) => (
                        <td key={cIdx} className="tabular-nums px-3.5 py-2 text-[#111827]">
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }

        return (
          <p
            key={index}
            className="whitespace-pre-line text-[15.5px] leading-[1.7] text-[#111827]"
          >
            {block.content}
          </p>
        );
      })}
    </div>
  );
}
