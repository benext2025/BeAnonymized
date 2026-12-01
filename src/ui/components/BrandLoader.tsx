import { Dart } from './brand/Dart.tsx';

interface BrandLoaderProps {
  /** 0–100 when the download size is known; null spins indefinitely. */
  progress: number | null;
  className?: string;
}

const SIZE = 88;
const STROKE = 3;
const R = (SIZE - STROKE) / 2;
const C = 2 * Math.PI * R;

/** Progress ring around the BE-NEXT dart. */
export function BrandLoader({ progress, className = '' }: BrandLoaderProps) {
  const determinate = progress !== null;
  const dash = determinate ? (C * Math.max(2, Math.min(100, progress))) / 100 : C * 0.28;

  return (
    <div className={`relative ${className}`} style={{ width: SIZE, height: SIZE }} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={determinate ? progress : undefined}>
      {/* soft halo */}
      <span aria-hidden className="loader-halo absolute inset-2 rounded-full bg-accent/25 blur-xl" />
      <svg
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        className={`absolute inset-0 -rotate-90 ${determinate ? '' : 'loader-spin'}`}
        aria-hidden
      >
        <circle cx={SIZE / 2} cy={SIZE / 2} r={R} fill="none" stroke="var(--surface-strong)" strokeWidth={STROKE} />
        <circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={R}
          fill="none"
          stroke="var(--accent)"
          strokeWidth={STROKE}
          strokeLinecap="round"
          strokeDasharray={`${dash} ${C}`}
          style={{ transition: 'stroke-dasharray .4s cubic-bezier(.22,1,.36,1)' }}
        />
      </svg>
      <div className="absolute inset-[14px] flex items-center justify-center rounded-full border border-border bg-card shadow-sm">
        <Dart className="loader-dart h-7 w-auto" />
      </div>
    </div>
  );
}
