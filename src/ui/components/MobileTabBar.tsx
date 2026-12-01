import { NavTabs, type AppTab } from './NavTabs.tsx';

interface MobileTabBarProps {
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
}

/** Floating glass tab bar for phones. */
export function MobileTabBar({ activeTab, onTabChange }: MobileTabBarProps) {
  return (
    <nav
      aria-label="Main"
      className="sm:hidden fixed inset-x-3 z-40"
      style={{ bottom: 'calc(env(safe-area-inset-bottom) + 12px)' }}
    >
      <div className="glass rounded-[20px] border border-border/70 shadow-lg">
        <NavTabs activeTab={activeTab} onTabChange={onTabChange} layout="bar" />
      </div>
    </nav>
  );
}
