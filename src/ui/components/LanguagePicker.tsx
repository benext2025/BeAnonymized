import { Check, Globe } from 'lucide-react';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { useTranslation } from '../../i18n/LanguageContext.tsx';
import { languages } from '../../i18n/translations/index.ts';

export function LanguagePicker({ compact = false }: { compact?: boolean }) {
  const { language, setLanguage } = useTranslation();
  const current = languages.find((l) => l.code === language);
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          title={current?.nativeName}
          aria-label={current?.nativeName}
          className={`inline-flex h-9 items-center gap-2 rounded-[10px] text-sm text-foreground/80 hover:text-foreground hover:bg-surface-strong transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${compact ? 'w-9 justify-center' : 'px-3'}`}
        >
          <Globe className="h-[18px] w-[18px] shrink-0" />
          {!compact && <span className="uppercase tracking-wide text-xs font-semibold">{language}</span>}
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" sideOffset={10} className="w-52 p-1.5">
        {languages.map((lang) => (
          <button
            key={lang.code}
            type="button"
            onClick={() => setLanguage(lang.code)}
            className={`w-full text-start px-3 py-2 text-sm transition-colors flex items-center justify-between cursor-pointer rounded-lg ${
              language === lang.code ? 'bg-surface-strong text-foreground font-medium' : 'text-foreground/80 hover:bg-surface-strong hover:text-foreground'
            }`}
          >
            <span>{lang.nativeName}</span>
            {language === lang.code && <Check className="w-3.5 h-3.5 text-success" />}
          </button>
        ))}
      </PopoverContent>
    </Popover>
  );
}
