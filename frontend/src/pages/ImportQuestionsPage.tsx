import { AlertCircle, CheckCircle2, Download, FileSpreadsheet, Upload } from 'lucide-react';
import { useState, type ChangeEvent } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { api, ApiError } from '@/services/api';
import type { SpreadsheetPreviewResult } from '@/types';

const CSV_TEMPLATE = [
  'disciplina,assunto,banca,ano,enunciado,alternativa_a,alternativa_b,alternativa_c,alternativa_d,alternativa_e,gabarito,comentario,dificuldade,origem',
  '"Conhecimentos Bancários","Banco do Nordeste e FNE","FGV",2026,"Qual fundo constitucional de financiamento é administrado pelo Banco do Nordeste?","FCO","FNO","FNE","FGTS","FAT","C","O FNE é o Fundo Constitucional de Financiamento do Nordeste, administrado pelo BNB.","FACIL","INEDITA"'
].join('\n');

export function ImportQuestionsPage() {
  const [preview, setPreview] = useState<SpreadsheetPreviewResult | null>(null);
  const [uploading, setUploading] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [importedCount, setImportedCount] = useState<number | null>(null);

  function handleDownloadTemplate() {
    const blob = new Blob([CSV_TEMPLATE], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'modelo-questoes-simulabnb.csv';
    link.click();
    URL.revokeObjectURL(url);
  }

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setError(null);
    setImportedCount(null);
    setUploading(true);
    try {
      const result = await api.previewQuestionImport(file);
      setPreview(result);
    } catch (err) {
      setPreview(null);
      setError(
        err instanceof ApiError ? err.message : 'Nao foi possivel analisar a planilha enviada.'
      );
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  }

  async function handleConfirmImport() {
    if (!preview || preview.validRows.length === 0) return;
    setConfirming(true);
    setError(null);
    try {
      const result = await api.confirmQuestionImport(preview.validRows);
      setImportedCount(result.importedCount);
      setPreview(null);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erro ao confirmar importacao.');
    } finally {
      setConfirming(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111827]">
            Importar Questões (.csv / .xlsx)
          </h1>
          <p className="mt-1 text-sm text-[#4B5563]">
            Valide colunas, revise erros por linha e importe baterias de questões com segurança.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={handleDownloadTemplate}>
          <Download className="h-4 w-4" />
          Baixar Modelo CSV
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Enviar Planilha</CardTitle>
          <CardDescription>
            Colunas obrigatórias:{' '}
            <code className="rounded bg-[#F8F9FA] px-1.5 py-0.5 font-mono text-xs text-[#111827]">
              disciplina, assunto, banca, ano, enunciado, alternativa_a..e, gabarito, comentario,
              dificuldade, origem
            </code>
          </CardDescription>
        </CardHeader>
        <CardContent>
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-[#E2E8F0] bg-[#F8F9FA] px-6 py-10 text-center transition-colors hover:border-[#A6193C]">
            <FileSpreadsheet className="h-7 w-7 text-[#A6193C]" />
            <p className="mt-3 text-sm font-medium text-[#111827]">
              {uploading ? 'Validando planilha...' : 'Clique para selecionar um arquivo .csv ou .xlsx'}
            </p>
            <p className="mt-1 text-xs text-[#4B5563]">Tamanho máximo: 10 MB · UTF-8</p>
            <input
              type="file"
              accept=".csv,.xlsx"
              className="hidden"
              disabled={uploading}
              onChange={(e) => void handleFileChange(e)}
            />
          </label>

          {error && (
            <div className="mt-4 flex items-center gap-2 rounded-md border border-[#B91C1C]/30 bg-[#FEF2F2] px-4 py-3 text-sm text-[#B91C1C]">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {importedCount !== null && (
            <div className="mt-4 flex items-center gap-2 rounded-md border border-[#15803D]/30 bg-[#F0FDF4] px-4 py-3 text-sm text-[#15803D]">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>
                Importação concluída: <strong>{importedCount}</strong> questão(ões) adicionadas ao
                banco.
              </span>
            </div>
          )}
        </CardContent>
      </Card>

      {preview && (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Total de Linhas ({preview.fileName})</CardDescription>
                <p className="tabular-nums text-2xl font-bold">{preview.totalRows}</p>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Válidas para Importar</CardDescription>
                <p className="tabular-nums text-2xl font-bold text-[#15803D]">
                  {preview.validCount}
                </p>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Ocorrências de Erro</CardDescription>
                <p className="tabular-nums text-2xl font-bold text-[#B91C1C]">
                  {preview.errorCount}
                </p>
              </CardHeader>
            </Card>
          </div>

          {preview.errors.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-[#B91C1C]">Erros Detectados por Linha</CardTitle>
                <CardDescription>
                  Corrija os registros abaixo na planilha ou importe apenas as linhas válidas.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="divide-y divide-[#E2E8F0] text-sm">
                  {preview.errors.map((err, idx) => (
                    <li key={`${err.rowNumber}-${err.field}-${idx}`} className="flex gap-3 py-2">
                      <Badge variant="error">Linha {err.rowNumber}</Badge>
                      <span className="font-mono text-xs text-[#4B5563]">{err.field}</span>
                      <span className="text-[#111827]">{err.message}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          {preview.validRows.length > 0 && (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between gap-4">
                <div>
                  <CardTitle>Prévia das Questões Válidas</CardTitle>
                  <CardDescription>
                    Confira os dados antes de confirmar a inserção no Banco de Questões.
                  </CardDescription>
                </div>
                <Button onClick={() => void handleConfirmImport()} disabled={confirming}>
                  <Upload className="h-4 w-4" />
                  {confirming
                    ? 'Importando...'
                    : `Confirmar Importação (${preview.validRows.length})`}
                </Button>
              </CardHeader>
              <CardContent className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] text-[#4B5563]">
                      <th className="py-2 pr-3">Disciplina</th>
                      <th className="px-3 py-2">Assunto</th>
                      <th className="px-3 py-2">Banca/Ano</th>
                      <th className="px-3 py-2">Enunciado</th>
                      <th className="px-3 py-2">Gab.</th>
                      <th className="py-2 pl-3">Origem</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {preview.validRows.slice(0, 20).map((row, idx) => (
                      <tr key={idx}>
                        <td className="py-2.5 pr-3 font-medium text-[#111827]">{row.disciplina}</td>
                        <td className="px-3 py-2.5 text-[#4B5563]">{row.assunto}</td>
                        <td className="px-3 py-2.5 whitespace-nowrap">
                          {row.banca} · {row.ano}
                        </td>
                        <td className="max-w-md truncate px-3 py-2.5 text-[#111827]">
                          {row.enunciado}
                        </td>
                        <td className="px-3 py-2.5 font-mono font-semibold text-[#A6193C]">
                          {row.gabarito}
                        </td>
                        <td className="py-2.5 pl-3">
                          <Badge variant={row.origem === 'REAL' ? 'neutral' : 'accent'}>
                            {row.origem}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
