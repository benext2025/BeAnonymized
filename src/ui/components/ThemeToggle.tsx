import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../theme/ThemeContext.tsx';
import { useTranslation } from '../../i18n/LanguageContext.tsx';

export function ThemeToggle({ className = '' }: { className?: string }) {
  const { theme, toggleTheme } = useTheme();
  const { t } = useTranslation();
  const dark = theme === 'dark';
  const label = dark ? t.header.themeLight : t.header.themeDark;
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      className={`relative inline-flex h-9 w-9 items-center justify-center overflow-hidden rounded-[10px] text-foreground/80 hover:text-foreground hover:bg-surface-strong transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${className}`}
    >
      <Sun className={`absolute h-[18px] w-[18px] transition-all duration-500 ease-[cubic-bezier(.22,1,.36,1)] ${dark ? 'translate-y-0 rotate-0 opacity-100' : 'translate-y-6 rotate-90 opacity-0'}`} />
      <Moon className={`absolute h-[18px] w-[18px] transition-all duration-500 ease-[cubic-bezier(.22,1,.36,1)] ${dark ? '-translate-y-6 -rotate-90 opacity-0' : 'translate-y-0 rotate-0 opacity-100'}`} />
    </button>
  );
}
