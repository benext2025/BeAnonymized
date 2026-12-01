import type { CSSProperties } from 'react';

const DART_WING = 'M6.83247 0H24.4672L9.50545 10.6449L0 8.61414L6.83247 0Z';
const DART_BODY = 'M19.9361 17.9835L25.5105 1.19981L10.7132 12.0757L9.62933 21.7615L19.938 17.9816L19.9361 17.9835Z';

/** The lime BE-NEXT dart mark. */
export function Dart({ className = '', style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 25.6 21.8" className={className} style={style} aria-hidden>
      <path d={DART_WING} fill="#AFD137" />
      <path d={DART_BODY} fill="#AFD137" />
    </svg>
  );
}
