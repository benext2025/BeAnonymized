import { useTranslation } from '../../i18n/LanguageContext.tsx';

interface StatusChipProps {
  modelLoaded: boolean;
  modelLoading: boolean;
  modelError: boolean;
  compact?: boolean;
}

export function StatusChip({ modelLoaded, modelLoading, modelError, compact = false }: StatusChipProps) {
  const { t } = useTranslation();
  const label = modelError ? t.header.error : modelLoaded ? t.header.ready : t.header.notReady;
  const dot = modelError
    ? 'bg-destructive text-destructive'
    : modelLoaded
      ? 'bg-accent text-accent'
      : modelLoading
        ? 'bg-warning text-warning status-pulse'
        : 'bg-muted-foreground/40 text-muted-foreground';
  return (
    <span
      title={label}
      className={`inline-flex h-9 items-center gap-2 rounded-[10px] border border-border bg-card/60 text-xs font-medium text-foreground/80 ${compact ? 'w-9 justify-center' : 'px-3'}`}
    >
      <span className={`h-2 w-2 rounded-full ${dot}`} />
      {!compact && <span>{label}</span>}
    </span>
  );
}
