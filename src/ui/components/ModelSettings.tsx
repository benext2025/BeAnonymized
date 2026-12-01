import { useState } from 'react';
import { Settings } from 'lucide-react';
import type { RegexRegionId, ProviderId } from '../../core/engine.ts';
import { PROVIDERS, REGEX_REGIONS } from '../../core/engine.ts';
import type { ReplacementMode } from '../../core/session.ts';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Select } from '@/components/ui/select';
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useTranslation } from '../../i18n/LanguageContext.tsx';

export interface ModelSettingsProps {
  modelLoading: boolean;
  activeProvider: ProviderId;
  threshold: number;
  regexRules: boolean;
  regexRegion: RegexRegionId;
  replacementMode: ReplacementMode;
  onSwitchProvider: (id: ProviderId) => void;
  onThresholdChange: (value: number) => void;
  onRegexChange: (enabled: boolean) => void;
  onRegexRegionChange: (region: RegexRegionId) => void;
  onReplacementModeChange: (mode: ReplacementMode) => void;
}

/** Detection-model settings button + dialog, shared by the Spreadsheets and Documents pages. */
export function ModelSettings({
  modelLoading, activeProvider, threshold, regexRules, regexRegion, replacementMode,
  onSwitchProvider, onThresholdChange, onRegexChange, onRegexRegionChange, onReplacementModeChange,
}: ModelSettingsProps) {
  const { t } = useTranslation();
  const [settingsOpen, setSettingsOpen] = useState(false);

  return (
    <Dialog open={settingsOpen} onOpenChange={setSettingsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="gap-2 max-sm:w-10 max-sm:px-0" aria-label={t.settings.detectionModel}>
          <Settings className="w-4 h-4" />
          <span className="hidden sm:inline">{t.settings.detectionModel}</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{t.settings.detectionModel}</DialogTitle>
        </DialogHeader>
        <div className="space-y-5">
          <div className="space-y-2">
            {PROVIDERS.map((p) => {
              const modelT = t.settings.models[p.id as keyof typeof t.settings.models];
              return (
                <button
                  key={p.id}
                  onClick={() => { setSettingsOpen(false); onSwitchProvider(p.id); }}
                  disabled={modelLoading}
                  className={`w-full text-start px-4 py-3 border rounded-[14px] transition-all duration-200 cursor-pointer ${
                    activeProvider === p.id
                      ? 'border-accent bg-accent/10 text-foreground ring-4 ring-accent/15'
                      : 'border-border text-foreground/80 hover:border-foreground/25 hover:bg-surface-subtle'
                  } disabled:opacity-50 disabled:cursor-not-allowed`}
                >
                  <p className="text-sm font-medium">{modelT?.label ?? p.label}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{modelT?.description ?? p.description}</p>
                </button>
              );
            })}
          </div>

          <div className="border-t border-border pt-4">
            <div className="flex items-center justify-between mb-2">
              <span className="label-meta text-muted-foreground">{t.settings.detectionSensitivity}</span>
              <span className="label-meta text-foreground">{Math.round((1 - threshold) * 100)}%</span>
            </div>
            <Slider
              min={5} max={95} step={1}
              value={[Math.round((1 - threshold) * 100)]}
              onValueChange={([v]) => onThresholdChange(1 - v / 100)}
            />
            <div className="flex justify-between mt-1.5">
              <span className="label-meta text-muted-foreground">{t.settings.fewerMatches}</span>
              <span className="label-meta text-muted-foreground">{t.settings.moreMatches}</span>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed mt-3">{t.settings.sensitivityExplanation}</p>
          </div>

          <div className="border-t border-border pt-4">
            <label className="flex items-center justify-between cursor-pointer gap-4">
              <div>
                <p className="text-sm font-medium text-foreground">{t.settings.regexRules}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{t.settings.regexRulesDescription}</p>
              </div>
              <Switch checked={regexRules} onCheckedChange={onRegexChange} />
            </label>
            {regexRules && (
              <div className="mt-3">
                <span className="label-meta text-muted-foreground">{t.settings.regexRegion}</span>
                <Select
                  value={regexRegion}
                  onChange={(e) => onRegexRegionChange(e.target.value as RegexRegionId)}
                  className="mt-1.5 h-9 text-xs"
                >
                  {REGEX_REGIONS.map((r) => (
                    <option key={r} value={r}>{t.settings.regexRegions[r] ?? r}</option>
                  ))}
                </Select>
              </div>
            )}
          </div>

          <div className="border-t border-border pt-4">
            <span className="label-meta text-muted-foreground">{t.settings.replacementStyle}</span>
            <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
              {(['labeled', 'blanked'] as const).map((mode) => (
                <button
                  key={mode}
                  onClick={() => onReplacementModeChange(mode)}
                  className={`text-start px-4 py-3 border rounded-[14px] transition-all duration-200 cursor-pointer ${
                    replacementMode === mode
                      ? 'border-accent bg-accent/10 text-foreground ring-4 ring-accent/15'
                      : 'border-border text-foreground/80 hover:border-foreground/25 hover:bg-surface-subtle'
                  }`}
                >
                  <p className="text-sm font-medium">{mode === 'labeled' ? t.settings.labeledPlaceholders : t.settings.blankedOut}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{mode === 'labeled' ? t.settings.labeledDescription : t.settings.blankedDescription}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
