import { useLayoutEffect, useRef, useState } from 'react';
import { FileText, Table2 } from 'lucide-react';
import { useTranslation } from '../../i18n/LanguageContext.tsx';

export type AppTab = 'documents' | 'spreadsheets';

interface NavTabsProps {
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
  /** `bar` = mobile floating bottom bar layout */
  layout?: 'inline' | 'bar';
}

export function useNavItems() {
  const { t } = useTranslation();
  return [
    { id: 'spreadsheets' as const, label: t.nav.spreadsheets, icon: Table2 },
    { id: 'documents' as const, label: t.nav.documents, icon: FileText },
  ];
}

/** Segmented navigation with a sliding active indicator. */
export function NavTabs({ activeTab, onTabChange, layout = 'inline' }: NavTabsProps) {
  const { language } = useTranslation();
  const items = useNavItems();
  const listRef = useRef<HTMLDivElement>(null);
  const [indicator, setIndicator] = useState<{ left: number; width: number } | null>(null);

  useLayoutEffect(() => {
    const measure = () => {
      const list = listRef.current;
      const btn = list?.querySelector<HTMLElement>(`[data-tab="${activeTab}"]`);
      if (!list || !btn) return;
      setIndicator({ left: btn.offsetLeft, width: btn.offsetWidth });
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (listRef.current) ro.observe(listRef.current);
    return () => ro.disconnect();
  }, [activeTab, language]);

  const bar = layout === 'bar';

  return (
    <div
      ref={listRef}
      role="tablist"
      className={`relative flex items-center ${bar ? 'w-full gap-1 p-1.5' : 'gap-1 rounded-[14px] bg-surface-strong/70 p-1'}`}
    >
      {indicator && (
        <span
          aria-hidden
          className={`absolute inset-y-1 rounded-[10px] bg-primary shadow-md transition-[left,width] duration-500 ease-[cubic-bezier(.22,1,.36,1)] ${bar ? 'inset-y-1.5 rounded-[14px]' : ''}`}
          style={{ left: indicator.left, width: indicator.width }}
        />
      )}
      {items.map(({ id, label, icon: Icon }) => {
        const active = activeTab === id;
        return (
          <button
            key={id}
            data-tab={id}
            role="tab"
            aria-selected={active}
            type="button"
            onClick={() => onTabChange(id)}
            className={`group relative z-[1] inline-flex items-center justify-center gap-2 font-medium transition-colors duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-[10px] ${
              bar ? 'flex-1 flex-col gap-1 py-2 text-[11px] rounded-[14px]' : 'h-9 px-4 text-sm'
            } ${active ? 'text-primary-foreground' : 'text-foreground/70 hover:text-foreground'}`}
          >
            <Icon className={bar ? 'h-5 w-5' : 'h-4 w-4'} strokeWidth={active ? 2.3 : 2} />
            <span className="text-roll" data-roll={label}><span>{label}</span></span>
          </button>
        );
      })}
    </div>
  );
}
