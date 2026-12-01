import { Logo } from './Logo.tsx';
import { NavTabs, type AppTab } from './NavTabs.tsx';
import { StatusChip } from './StatusChip.tsx';
import { LanguagePicker } from './LanguagePicker.tsx';
import { ThemeToggle } from './ThemeToggle.tsx';

interface AppHeaderProps {
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
  modelLoaded: boolean;
  modelLoading: boolean;
  modelError: boolean;
}

/** Floating glass header, modelled on the be-next.io navigation. */
export function AppHeader({ activeTab, onTabChange, modelLoaded, modelLoading, modelError }: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-40 shrink-0 px-3 pt-3 sm:px-4 sm:pt-4 bg-gradient-to-b from-background from-40% to-transparent">
      <div className="glass mx-auto flex max-w-6xl items-center justify-between gap-3 rounded-[20px] border border-border/70 py-2 ps-4 pe-2 shadow-[0_8px_30px_-18px_rgb(1_24_66/0.35)] sm:rounded-[24px] sm:py-2.5 sm:ps-5 sm:pe-2.5">
        <a href="/" className="group inline-flex min-w-0 items-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-label="Confidia">
          <Logo variant="full" tagline="by BE-NEXT" taglineClassName="hidden md:block" />
        </a>

        <nav aria-label="Main" className="hidden sm:block">
          <NavTabs activeTab={activeTab} onTabChange={onTabChange} />
        </nav>

        <div className="flex items-center gap-1 sm:gap-1.5">
          <span className="hidden lg:inline-flex">
            <StatusChip modelLoaded={modelLoaded} modelLoading={modelLoading} modelError={modelError} />
          </span>
          <span className="inline-flex lg:hidden">
            <StatusChip modelLoaded={modelLoaded} modelLoading={modelLoading} modelError={modelError} compact />
          </span>
          <LanguagePicker compact />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
