import { AlertCircle, Inbox, Loader2, RefreshCw } from 'lucide-react';
import { Button } from './ui/button';

export function LoadingState({ label = 'Carregando dados...' }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-[#E2E8F0] bg-white py-14 text-center">
      <Loader2 className="h-5 w-5 animate-spin text-[#A6193C]" />
      <p className="mt-3 text-sm text-[#4B5563]">{label}</p>
    </div>
  );
}

export function ErrorState({
  message,
  onRetry
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-[#B91C1C]/30 bg-[#FEF2F2] px-6 py-10 text-center">
      <AlertCircle className="h-5 w-5 text-[#B91C1C]" />
      <p className="mt-2 text-sm font-medium text-[#111827]">Erro ao carregar conteúdo</p>
      <p className="mt-1 max-w-md text-sm text-[#4B5563]">{message}</p>
      {onRetry && (
        <Button variant="outline" size="sm" className="mt-4" onClick={onRetry}>
          <RefreshCw className="h-3.5 w-3.5" />
          Tentar novamente
        </Button>
      )}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-[#E2E8F0] bg-white px-6 py-12 text-center">
      <Inbox className="h-6 w-6 text-[#4B5563]" />
      <p className="mt-3 text-sm font-semibold text-[#111827]">{title}</p>
      <p className="mt-1 max-w-md text-sm text-[#4B5563]">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
