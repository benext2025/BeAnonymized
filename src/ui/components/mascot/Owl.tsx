import { useEffect, useRef, type CSSProperties } from 'react';

/*
 * BE-NEXT owl mascot — vector art ported from be-next.io.
 * Front view (perched / hovering) and side view (flying).
 */

export const OWL_VIEWBOX = { x: -82, y: -60, w: 164, h: 108 };

const BLUE = '#1D5FE0';
const BLUE_2 = '#1747B8';
const NAVY = '#0E2E8F';
const LIME = '#A9DA22';
const WHITE = '#FFFFFF';
const MIST = '#DCE4F2';
const AMBER = '#F5B91A';
const AMBER_2 = '#DB9A06';
const IRIS = '#9BD12B';

export const DART_WING = 'M6.83247 0H24.4672L9.50545 10.6449L0 8.61414L6.83247 0Z';
export const DART_BODY = 'M19.9361 17.9835L25.5105 1.19981L10.7132 12.0757L9.62933 21.7615L19.938 17.9816L19.9361 17.9835Z';

function wingTransform(side: 'l' | 'r', flap: number, fold: number) {
  const [x, y] = side === 'l' ? [-16, -6] : [16, -6];
  const angle = flap + (-95 - flap) * fold;
  return `translate(${x} ${y})${side === 'r' ? ' scale(-1 1)' : ''} rotate(${angle.toFixed(1)}) scale(${(1 - 0.52 * fold).toFixed(3)})`;
}

function Wing() {
  return (
    <>
      <polygon fill={BLUE} points="0 -6 -16 -18 -38 -24 -64 -19 -54 -8 -61 0 -46 2 -50 10 -34 8 -35 16 -20 10 0 10" />
      <polygon fill={LIME} points="-4 -6 -18 -16 -40 -21 -58 -18 -38 -14 -16 -7" />
      <polygon fill={BLUE_2} points="-54 -8 -61 0 -46 2 -42 -6" />
      <polygon fill={NAVY} points="0 10 -20 10 -35 16 -34 8 -50 10 -40 3 -18 3" />
    </>
  );
}

export type OwlPose = 'perched' | 'hovering';

interface OwlProps {
  pose?: OwlPose;
  className?: string;
  style?: CSSProperties;
  /** Pupils track the pointer. */
  followCursor?: boolean;
  title?: string;
}

/** Front-facing owl. `hovering` flaps its wings, `perched` folds them and shows its feet. */
export function Owl({ pose = 'perched', className = '', style, followCursor = false, title }: OwlProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const pupilsRef = useRef<SVGGElement>(null);
  const fold = pose === 'perched' ? 1 : 0;
  const flap = 10;

  useEffect(() => {
    if (!followCursor) return;
    let frame = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const svg = svgRef.current;
        const pupils = pupilsRef.current;
        if (!svg || !pupils) return;
        const r = svg.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height * 0.3;
        const dx = e.clientX - cx;
        const dy = e.clientY - cy;
        const d = Math.hypot(dx, dy) || 1;
        const k = Math.min(1, d / 240) * 2.2;
        pupils.setAttribute('transform', `translate(${((dx / d) * k).toFixed(2)} ${((dy / d) * k).toFixed(2)})`);
      });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onMove);
    };
  }, [followCursor]);

  return (
    <svg
      ref={svgRef}
      viewBox={`${OWL_VIEWBOX.x} ${OWL_VIEWBOX.y} ${OWL_VIEWBOX.w} ${OWL_VIEWBOX.h}`}
      className={`overflow-visible owl-blinking ${pose === 'hovering' ? 'owl-flapping' : ''} ${className}`}
      style={style}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <g className="owl-wing-l" transform={wingTransform('l', flap, fold)}><Wing /></g>
      <g className="owl-wing-r" transform={wingTransform('r', flap, fold)}><Wing /></g>
      <polygon fill={NAVY} points="-10 27 10 27 8 42 3 37 0 44 -3 37 -8 42" />
      <g opacity={fold}>
        <polygon fill={AMBER} points="-10 30 -3 30 -2 38 -6 40 -11 38" />
        <polygon fill={AMBER} points="10 30 3 30 2 38 6 40 11 38" />
        <polygon fill={NAVY} points="-11 38 -9 42 -7 39 -5 42 -3 38" />
        <polygon fill={NAVY} points="11 38 9 42 7 39 5 42 3 38" />
      </g>
      <polygon fill={BLUE} points="-20 -14 20 -14 25 8 16 28 0 35 -16 28 -25 8" />
      <polygon fill={NAVY} points="-20 -14 -25 8 -16 28 -12 8" />
      <polygon fill={NAVY} points="20 -14 25 8 16 28 12 8" />
      <polygon fill={WHITE} points="-13 -10 13 -10 16 10 9 26 0 30 -9 26 -16 10" />
      <polygon fill={MIST} points="0 30 9 26 16 10 6 16" />
      <g transform="translate(-5.4 5) scale(0.42)">
        <path d={DART_WING} fill={LIME} />
        <path d={DART_BODY} fill={LIME} />
      </g>
      <polygon fill={BLUE} points="-25 -18 -27 -38 -32 -55 -15 -44 0 -46 15 -44 32 -55 27 -38 25 -18 12 -12 0 -10 -12 -12" />
      <polygon fill={BLUE_2} points="-15 -44 0 -46 15 -44 0 -34" />
      <polygon fill={LIME} points="-30 -51 -17 -43 -23 -40" />
      <polygon fill={LIME} points="30 -51 17 -43 23 -40" />
      <polygon fill={WHITE} points="0 -44 -3 -38 0 -33 3 -38" />
      <polygon fill={WHITE} points="-22 -22 -21 -37 -8 -38 0 -31 8 -38 21 -37 22 -22 10 -15 0 -13 -10 -15" />
      <g className="owl-eyes" transform="translate(0 -27)">
        {[-10.5, 10.5].map((cx) => (
          <g key={cx}>
            <circle cx={cx} cy={0} r={7.6} fill={NAVY} />
            <circle cx={cx} cy={0} r={6.3} fill={IRIS} />
          </g>
        ))}
        <g ref={pupilsRef}>
          {[-10.5, 10.5].map((cx) => (
            <g key={cx}>
              <circle cx={cx} cy={0} r={3.6} fill={NAVY} />
              <circle cx={cx + 1.3} cy={-1.3} r={1.2} fill={WHITE} />
            </g>
          ))}
        </g>
      </g>
      <polygon fill={NAVY} points="-21.5 -38.5 -3.5 -31.5 -5.5 -29.5 -20.5 -35" />
      <polygon fill={NAVY} points="21.5 -38.5 3.5 -31.5 5.5 -29.5 20.5 -35" />
      <polygon fill={AMBER} points="-3.6 -23 3.6 -23 0 -14" />
      <polygon fill={AMBER_2} points="0 -23 3.6 -23 0 -14" />
    </svg>
  );
}

function SideWing({ far }: { far?: boolean }) {
  return (
    <>
      <polygon fill={far ? BLUE_2 : BLUE} points="0 0 10 -6 6 -24 -6 -42 -20 -52 -20 -40 -30 -44 -27 -30 -38 -31 -31 -18 -40 -15 -24 -4 -12 2" />
      {!far && (
        <>
          <polygon fill={LIME} points="4 -4 8 -16 2 -30 -14 -48 -6 -28 -1 -12" />
          <polygon fill={NAVY} points="-31 -18 -40 -15 -24 -4 -12 2 -16 -9" />
        </>
      )}
    </>
  );
}

/** Side-view owl in flight, facing right. */
export function OwlSide({ className = '', style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg
      viewBox={`${OWL_VIEWBOX.x} ${OWL_VIEWBOX.y} ${OWL_VIEWBOX.w} ${OWL_VIEWBOX.h}`}
      className={`overflow-visible owl-side ${className}`}
      style={style}
      aria-hidden
    >
      <g className="owl-side-far" transform="translate(8 -12) rotate(0) scale(.86 .52)"><SideWing far /></g>
      <polygon fill={NAVY} points="-26 -3 -50 -10 -45 0 -53 6 -42 7 -26 9" />
      <polygon fill={AMBER} points="-4 12 4 12 0 18" />
      <polygon fill={BLUE} points="-30 -4 -14 -15 10 -15 24 -7 26 5 14 14 -10 14 -27 8" />
      <polygon fill={WHITE} points="-22 6 -8 2 10 2 23 3 14 13 -10 13" />
      <polygon fill={MIST} points="-22 6 -10 13 2 13 -6 7" />
      <g transform="translate(20 -8) scale(1.25) translate(-20 8)">
        <polygon fill={BLUE} points="14 -10 16 -22 21 -31 22 -42 30 -31 40 -29 46 -19 45 -6 35 0 20 -2" />
        <polygon fill={LIME} points="21 -32 23 -39 26 -31" />
        <polygon fill={WHITE} points="29 -26 42 -25 47 -15 43 -6 33 -4 26 -13" />
        <circle cx={38} cy={-16} r={5.6} fill={NAVY} />
        <circle cx={38} cy={-16} r={4.6} fill={IRIS} />
        <circle cx={39.6} cy={-16} r={2.4} fill={NAVY} />
        <circle cx={40.4} cy={-17} r={0.9} fill={WHITE} />
        <polygon fill={NAVY} points="30 -24 45 -21 44 -19 31 -21" />
        <polygon fill={AMBER} points="45 -15 53 -10 44 -8" />
        <polygon fill={AMBER_2} points="44 -11 53 -10 44 -8" />
      </g>
      <g className="owl-side-near" transform="translate(0 -10) rotate(0) scale(1 .6)"><SideWing /></g>
    </svg>
  );
}

/** The lime BE-NEXT dart, used for the flight trail and the logo mark. */
export function Dart({ className = '', style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 25.6 21.8" className={className} style={style} aria-hidden>
      <path d={DART_WING} fill="#AFD137" />
      <path d={DART_BODY} fill="#AFD137" />
    </svg>
  );
}
