import { useState } from 'react';
import type { DetectedEntity, EntityType, ReplacementEntry } from '../../core/types.ts';
import type { RegexRegionId, ProviderId } from '../../core/engine.ts';
import type { ReplacementMode } from '../../core/session.ts';
import { TextInput } from './TextInput.tsx';
import { TextOutput } from './TextOutput.tsx';
import { EntityTable } from './EntityTable.tsx';
import { DeAnonymize } from './DeAnonymize.tsx';
import { ModelSettings } from './ModelSettings.tsx';
import { BrandLoader } from './BrandLoader.tsx';
import { PageHeader } from './PageHeader.tsx';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion';
import { ArrowRight, Plus, X, FileText, Download, Sparkles } from 'lucide-react';
import { useTranslation } from '../../i18n/LanguageContext.tsx';

function formatBytes(bytes: number): string {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

interface Props {
  inputText: string;
  anonymizedText: string;
  entities: DetectedEntity[];
  entries: ReplacementEntry[];
  excludedIndices: Set<number>;
  modelLoaded: boolean;
  modelLoading: boolean;
  modelError: boolean;
  anonymizing: boolean;
  detectionProgress: number | null;
  detectionError: string | null;
  downloadProgress: { downloaded: number; total: number } | null;
  threshold: number;
  replacementMode: ReplacementMode;
  customLabels: string[];
  docxFileName: string | null;
  hasDocxExtraction: boolean;
  activeProvider: ProviderId;
  regexRules: boolean;
  regexRegion: RegexRegionId;
  handleInputChange: (text: string) => void;
  anonymize: () => void;
  addManualEntity: (start: number, end: number, type: EntityType) => void;
  removeEntity: (index: number) => void;
  renameLabel: (original: string, newLabel: string) => void;
  toggleEntity: (index: number) => void;
  deanonymize: (text: string) => string;
  clear: () => void;
  handleThresholdChange: (value: number) => void;
  handleReplacementModeChange: (mode: ReplacementMode) => void;
  handleCustomLabelsChange: (labels: string[]) => void;
  handleSwitchProvider: (id: ProviderId) => void;
  handleRegexChange: (enabled: boolean) => void;
  handleRegexRegionChange: (region: RegexRegionId) => void;
  loadDocxFile: (file: File) => Promise<{ success: boolean; error?: string }>;
  exportDocx: () => Promise<Blob>;
  removeDocxFile: () => void;
  handleClear: () => void;
  handleDownloadDocx: () => void;
  downloading: boolean;
}

export function DocumentPage(props: Props) {
  const { t, language } = useTranslation();

  const [newLabelInput, setNewLabelInput] = useState('');
  const [labelsExpanded, setLabelsExpanded] = useState(false);

  const handleAddLabel = () => {
    const label = newLabelInput.trim().toLowerCase();
    if (!label || props.customLabels.includes(label)) return;
    props.handleCustomLabelsChange([...props.customLabels, label]);
    setNewLabelInput('');
  };

  const handleRemoveLabel = (label: string) => {
    props.handleCustomLabelsChange(props.customLabels.filter((l) => l !== label));
  };

  const progressPercent = props.downloadProgress
    ? (props.downloadProgress.total > 0 ? Math.min(100, Math.round((props.downloadProgress.downloaded / props.downloadProgress.total) * 100)) : 0)
    : 0;

  const steps = [
    { label: t.howItWorks.step1Label, text: t.howItWorks.step1Text },
    { label: t.howItWorks.step2Label, text: t.howItWorks.step2Text },
    { label: t.howItWorks.step3Label, text: t.howItWorks.step3Text },
  ];

  return (
    <div className="flex flex-col">
      {/* Model download overlay */}
      {props.modelLoading && (
        <div className="fixed inset-0 z-40 app-backdrop flex items-center justify-center animate-in fade-in-0 duration-300">
          <Card className="relative max-w-sm w-full mx-6 shadow-lg">
            <CardContent className="pt-8 pb-8 text-center">
              <BrandLoader
                progress={props.downloadProgress && props.downloadProgress.total > 0 ? progressPercent : null}
                className="mx-auto mb-4"
              />
              <h2 className="font-display text-2xl tracking-tight text-foreground font-bold mb-3">Confidia</h2>
              <p className="text-sm text-muted-foreground mb-6 font-body">{t.loading.preparingEngine}</p>
              <Progress value={progressPercent} className="mb-3" />
              {props.downloadProgress ? (
                <p className="label-meta text-muted-foreground">
                  {props.downloadProgress.total > 0
                    ? t.loading.progress(formatBytes(props.downloadProgress.downloaded), formatBytes(props.downloadProgress.total), progressPercent)
                    : formatBytes(props.downloadProgress.downloaded)}
                </p>
              ) : (
                <p className="label-meta text-muted-foreground">{t.loading.initializing}</p>
              )}
              <p className="label-meta text-muted-foreground mt-4">
                {props.downloadProgress && props.downloadProgress.total > 0
                  ? t.loading.oneTimeSetupWithSize(formatBytes(props.downloadProgress.total))
                  : t.loading.oneTimeSetup}
              </p>
              {props.downloadProgress && props.downloadProgress.total > 100 * 1024 * 1024 && (
                <p className="text-xs text-destructive mt-2 font-medium">{t.loading.largeModelWarning}</p>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Anonymizing overlay */}
      {props.anonymizing && (
        <div className="fixed inset-0 z-40 bg-background/70 backdrop-blur-sm flex items-center justify-center animate-in fade-in-0 duration-200">
          <Card className="shadow-lg">
            <CardContent className="pt-8 pb-8 px-10 text-center">
              <div className="flex justify-center gap-[6px] mb-6">
                {[0, 1, 2, 3, 4].map((i) => (
                  <div key={i} className="w-2 h-8 bg-accent rounded-full" style={{ animation: 'redact-bar 1.2s cubic-bezier(0.4, 0, 0.2, 1) infinite', animationDelay: `${i * 0.15}s` }} />
                ))}
              </div>
              <p className="font-display text-lg font-bold mb-1 tracking-tight">{t.anonymizing.title}</p>
              {props.detectionProgress !== null && (
                <div className="w-48 mx-auto mt-3 mb-2">
                  <Progress value={Math.round(props.detectionProgress * 100)} className="h-1.5" />
                  <p className="text-[10px] text-muted-foreground mt-1">{Math.round(props.detectionProgress * 100)}%</p>
                </div>
              )}
              <p className="text-sm text-muted-foreground font-body">{t.anonymizing.description}</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Page header */}
      <PageHeader
        title={t.nav.documents}
        description={t.step1.description}
        actions={
          <>
            <ModelSettings
              modelLoading={props.modelLoading}
              activeProvider={props.activeProvider}
              threshold={props.threshold}
              regexRules={props.regexRules}
              regexRegion={props.regexRegion}
              replacementMode={props.replacementMode}
              onSwitchProvider={props.handleSwitchProvider}
              onThresholdChange={props.handleThresholdChange}
              onRegexChange={props.handleRegexChange}
              onRegexRegionChange={props.handleRegexRegionChange}
              onReplacementModeChange={props.handleReplacementModeChange}
            />
          </>
        }
      />

      {/* Scrollable content */}
      <div className="pb-4">
        {/* Step strip */}
        <div className="grid grid-cols-3 gap-2 sm:gap-3 mb-5">
          {steps.map((step, i) => (
            <div
              key={i}
              className="group relative overflow-hidden flex flex-col items-start sm:flex-row sm:items-center gap-2 sm:gap-3.5 bg-card/80 border border-border rounded-[16px] sm:rounded-[18px] p-3 sm:px-4 sm:py-3.5 shadow-xs transition-all duration-500 ease-[cubic-bezier(.22,1,.36,1)] hover:-translate-y-0.5 hover:shadow-card animate-rise"
              style={{ animationDelay: `${80 + i * 70}ms` }}
            >
              <span className={`font-display w-8 h-8 sm:w-9 sm:h-9 shrink-0 rounded-[10px] sm:rounded-[12px] flex items-center justify-center text-sm font-bold transition-colors ${
                i === 0 ? 'bg-accent text-accent-foreground' : 'bg-surface-strong text-foreground group-hover:bg-accent/30'
              }`}>
                0{i + 1}
              </span>
              <div className="min-w-0 max-w-full">
                <p className="text-xs sm:text-[13px] font-semibold text-foreground truncate max-w-full">{step.label}</p>
                <p className="hidden sm:block text-xs text-muted-foreground truncate">{step.text}</p>
              </div>
              <span aria-hidden className="absolute inset-x-4 bottom-0 h-px origin-left scale-x-0 bg-accent transition-transform duration-500 group-hover:scale-x-100" />
            </div>
          ))}
        </div>

        {/* Custom labels */}
        {props.activeProvider !== 'bardsai' && (
          <Accordion
            type="single"
            collapsible
            value={labelsExpanded ? 'labels' : ''}
            onValueChange={(value) => setLabelsExpanded(value === 'labels')}
            className="mb-5"
          >
            <AccordionItem value="labels">
              <AccordionTrigger>
                <div className="flex items-baseline gap-2 min-w-0">
                  <Sparkles className="w-4 h-4 shrink-0 self-center text-success" />
                  <span className="text-sm font-semibold">{t.settings.customLabels}</span>
                  {!labelsExpanded && props.customLabels.length > 0 && (
                    <span className="text-[11px] text-muted-foreground font-mono truncate">{props.customLabels.join(', ')}</span>
                  )}
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <div className="border border-t-0 border-border rounded-b-[18px] bg-card p-4">
                  <p className="text-xs text-muted-foreground mb-3">{t.settings.customLabelsDescription}</p>
                  <div className="flex items-center gap-2 flex-wrap">
                    <Input
                      type="text"
                      value={newLabelInput}
                      onChange={(e) => setNewLabelInput(e.target.value)}
                      onKeyDown={(e) => { if (e.key === 'Enter') handleAddLabel(); }}
                      placeholder={t.settings.customLabelsPlaceholder}
                      className="w-56 h-9 text-xs font-mono"
                    />
                    <Button size="sm" onClick={handleAddLabel} disabled={!newLabelInput.trim()}>
                      <Plus className="w-3 h-3" /> {t.settings.addLabel}
                    </Button>
                    {props.customLabels.map((label) => (
                      <span key={label} className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 bg-accent/15 border border-accent/40 text-foreground font-mono rounded-full">
                        {label}
                        <button onClick={() => handleRemoveLabel(label)} className="text-foreground/50 hover:text-destructive transition-colors cursor-pointer" aria-label={`Remove ${label}`}>
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        )}

        {/* File bar */}
        {props.docxFileName && props.anonymizedText && (
          <div className="flex items-center justify-between gap-3 bg-card border border-border rounded-[16px] px-4 py-2.5 mb-4 shadow-xs animate-rise">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 bg-accent/15 border border-accent/40 flex items-center justify-center flex-shrink-0 rounded-[10px]">
                <FileText className="w-4 h-4 text-foreground" />
              </div>
              <p className="text-xs text-foreground truncate font-medium">{props.docxFileName}</p>
            </div>
            {props.hasDocxExtraction && props.entries.length > 0 && (
              <Button variant="outline" size="sm" onClick={props.handleDownloadDocx} disabled={props.downloading}>
                <Download className="w-3 h-3" /> {t.textOutput.downloadDocx}
              </Button>
            )}
          </div>
        )}

        {/* Editor: two cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-rise" style={{ animationDelay: '200ms' }}>
          <Card className="flex flex-col overflow-hidden p-0">
            <TextInput
              value={props.inputText}
              onChange={props.handleInputChange}
              onClear={props.handleClear}
              entities={props.entities}
              onAddEntity={props.addManualEntity}
              onRemoveEntity={props.removeEntity}
              docxFileName={props.docxFileName}
              onLoadDocx={props.loadDocxFile}
              onRemoveDocx={props.removeDocxFile}
            />
          </Card>
          <Card className="flex flex-col overflow-hidden p-0">
            <TextOutput value={props.anonymizedText} entries={props.entries} loading={props.anonymizing} />
          </Card>
        </div>

        {/* Redact CTA */}
        <div className="sticky bottom-[calc(env(safe-area-inset-bottom)+5.25rem)] sm:bottom-0 z-30 py-4 mt-1">
          <div className="mx-auto flex max-w-md flex-col items-center gap-2 rounded-[22px] border border-border bg-card/95 backdrop-blur-md px-3 py-3 sm:px-4 shadow-lg">
            <Button
              onClick={props.anonymize}
              disabled={!props.inputText.trim() || props.anonymizing}
              variant="accent"
              size="lg"
              className="group w-full gap-2 px-12 text-[15px] tracking-wide"
            >
              {props.anonymizing ? t.redactButton.redacting : <>{t.redactButton.redact} <ArrowRight className={`w-4 h-4 transition-transform duration-300 ${language === 'ar' ? 'rotate-180 group-hover:-translate-x-1' : 'group-hover:translate-x-1'}`} /></>}
            </Button>
            <p className="hidden sm:block label-meta text-muted-foreground">{t.redactButton.shortcutHint}</p>
            {props.detectionError && (
              <div className="max-w-lg w-full border border-destructive/40 bg-destructive/10 p-4 text-center rounded-[16px]">
                <p className="text-sm font-sans font-semibold text-destructive uppercase tracking-wider">Detection failed</p>
                <p className="text-xs text-muted-foreground mt-1.5">The model could not process this text. Please try again or refresh the page.</p>
              </div>
            )}
          </div>
        </div>

        {/* Entity table */}
        {props.replacementMode === 'labeled' && (
          <EntityTable
            entities={props.entities}
            entries={props.entries}
            excludedIndices={props.excludedIndices}
            onToggle={props.toggleEntity}
            onRenameLabel={props.renameLabel}
          />
        )}

        {/* De-anonymize */}
        {props.replacementMode === 'labeled' && props.entries.length > 0 && (
          <div className="mt-10">
            <div className="flex items-center gap-3 mb-4">
              <span className="font-display w-10 h-10 shrink-0 rounded-[12px] bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold">02</span>
              <div>
                <h2 className="font-display text-xl font-bold text-foreground tracking-tight leading-tight">{t.step2.title}</h2>
                <p className="text-sm text-muted-foreground mt-0.5 leading-relaxed">{t.step2.description}</p>
              </div>
            </div>
            <DeAnonymize onDeanonymize={props.deanonymize} hasMapping={props.entries.length > 0} />
          </div>
        )}
      </div>
    </div>
  );
}
