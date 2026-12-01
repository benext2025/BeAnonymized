import { Dart } from './brand/Dart.tsx';

interface LogoProps {
  className?: string;
  /** `mark` = dart only, `full` = dart + wordmark */
  variant?: 'mark' | 'full';
  tagline?: string;
  taglineClassName?: string;
}

/** Theme-aware brand logo: lime dart + wordmark drawn in currentColor. */
export function Logo({ className = '', variant = 'mark', tagline, taglineClassName = '' }: LogoProps) {
  if (variant === 'mark') return <Dart className={className} />;
  return (
    <span className={`inline-flex items-center gap-2.5 text-foreground ${className}`}>
      <Dart className="h-6 w-auto shrink-0 transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
      <span className="flex flex-col leading-none">
        <span className="font-display text-[19px] font-bold tracking-tight">Confidia</span>
        {tagline && (
          <span className={`mt-1 text-[10px] font-medium text-muted-foreground tracking-wide ${taglineClassName}`}>{tagline}</span>
        )}
      </span>
    </span>
  );
}
