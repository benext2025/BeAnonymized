import type { ReactNode } from 'react';
import { ShieldCheck } from 'lucide-react';
import { useTranslation } from '../../i18n/LanguageContext.tsx';

interface PageHeaderProps {
  title: string;
  description?: string;
  actions?: ReactNode;
}

export function PageHeader({ title, description, actions }: PageHeaderProps) {
  const { t } = useTranslation();
  return (
    <div className="mb-5 flex flex-col gap-4 sm:mb-6 sm:flex-row sm:items-end sm:justify-between animate-rise">
      <div className="min-w-0">
        {/* Section chip — the owl mascot perches here */}
        <span
          data-owl-perch
          className="section-chip mb-3 inline-flex items-center gap-2 rounded-full border border-border bg-card/80 py-1 ps-2.5 pe-10 text-xs font-medium text-foreground/80"
        >
          <ShieldCheck className="h-3.5 w-3.5 text-success" />
          {t.header.tagline}
        </span>
        <h1 className="font-display text-[28px] leading-[1.15] font-bold tracking-tight text-foreground sm:text-4xl">{title}</h1>
        {description && <p className="mt-2 max-w-xl text-sm text-muted-foreground sm:text-[15px]">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
