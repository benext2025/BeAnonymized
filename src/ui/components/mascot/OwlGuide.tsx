import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Owl, OwlSide, OWL_VIEWBOX } from './Owl.tsx';

/*
 * The owl perches on the visible `[data-owl-perch]` element (the page's section chip)
 * and flies along an arc to the new perch whenever `routeKey` changes.
 */

type Point = { x: number; y: number };

const FEET_RATIO = (44 - OWL_VIEWBOX.y) / OWL_VIEWBOX.h; // feet line within the svg box

function owlWidth() {
  return window.innerWidth < 640 ? 72 : 96;
}

function prefersReducedMotion() {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}

function findPerch(): HTMLElement | null {
  const nodes = Array.from(document.querySelectorAll<HTMLElement>('[data-owl-perch]'));
  return nodes.find((n) => n.getClientRects().length > 0 && n.getBoundingClientRect().width > 0) ?? null;
}

/** Top-left of the owl box so that it sits on the end of the perch element. */
function perchPoint(el: HTMLElement): Point {
  const r = el.getBoundingClientRect();
  const w = owlWidth();
  const h = (w * OWL_VIEWBOX.h) / OWL_VIEWBOX.w;
  const rtl = document.documentElement.dir === 'rtl';
  const cx = rtl ? r.left + 16 : r.right - 16;
  return { x: cx - w / 2, y: r.top + 3 - h * FEET_RATIO };
}

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

interface OwlGuideProps {
  routeKey: string;
  hidden?: boolean;
}

export function OwlGuide({ routeKey, hidden = false }: OwlGuideProps) {
  const boxRef = useRef<HTMLDivElement>(null);
  const trailRef = useRef<SVGPathElement>(null);
  const posRef = useRef<Point | null>(null);
  const flyingRef = useRef(false);
  const perchElRef = useRef<HTMLElement | null>(null);
  const rafRef = useRef(0);
  const [mode, setMode] = useState<'perched' | 'flying'>('perched');
  const [facingLeft, setFacingLeft] = useState(false);
  const [hop, setHop] = useState(0);
  const [width, setWidth] = useState(() => (typeof window === 'undefined' ? 96 : owlWidth()));
  const arrivedRef = useRef(false);

  const place = useCallback((p: Point) => {
    posRef.current = p;
    const box = boxRef.current;
    if (box) box.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0)`;
  }, []);

  const markLanded = useCallback((el: HTMLElement | null) => {
    if (perchElRef.current && perchElRef.current !== el) perchElRef.current.removeAttribute('data-owl-landed');
    perchElRef.current = el;
    el?.setAttribute('data-owl-landed', '');
  }, []);

  const snap = useCallback(() => {
    if (flyingRef.current || !arrivedRef.current) return;
    const el = findPerch();
    if (!el) return;
    setWidth(owlWidth());
    place(perchPoint(el));
    markLanded(el);
  }, [place, markLanded]);

  const flyTo = useCallback((el: HTMLElement) => {
    const from = posRef.current;
    const to = perchPoint(el);
    if (!from || prefersReducedMotion()) {
      arrivedRef.current = true;
      place(to);
      markLanded(el);
      return;
    }
    const dist = Math.hypot(to.x - from.x, to.y - from.y);
    if (dist < 4) {
      arrivedRef.current = true;
      markLanded(el);
      return;
    }
    perchElRef.current?.removeAttribute('data-owl-landed');
    flyingRef.current = true;
    setFacingLeft(to.x < from.x);
    setMode('flying');

    const ctrl: Point = {
      x: (from.x + to.x) / 2,
      y: Math.min(from.y, to.y) - Math.min(180, 60 + dist * 0.35),
    };
    const w = owlWidth();
    const h = (w * OWL_VIEWBOX.h) / OWL_VIEWBOX.w;
    const trail = trailRef.current;
    if (trail) {
      const ox = w / 2;
      const oy = h * 0.55;
      trail.setAttribute('d', `M${from.x + ox} ${from.y + oy} Q${ctrl.x + ox} ${ctrl.y + oy} ${to.x + ox} ${to.y + oy}`);
      const len = trail.getTotalLength();
      trail.style.strokeDasharray = `${len}`;
      trail.style.strokeDashoffset = `${len}`;
      trail.style.opacity = '0.55';
      trail.style.transition = 'none';
    }

    const duration = Math.min(1400, 650 + dist * 0.9);
    const start = performance.now();
    const step = (now: number) => {
      const raw = Math.min(1, (now - start) / duration);
      const t = easeInOut(raw);
      const u = 1 - t;
      place({
        x: u * u * from.x + 2 * u * t * ctrl.x + t * t * to.x,
        y: u * u * from.y + 2 * u * t * ctrl.y + t * t * to.y,
      });
      if (trail) {
        const len = trail.getTotalLength();
        trail.style.strokeDashoffset = `${len * (1 - t)}`;
      }
      if (raw < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        flyingRef.current = false;
        arrivedRef.current = true;
        setMode('perched');
        setHop((n) => n + 1);
        if (trail) {
          trail.style.transition = 'opacity .8s ease-out';
          trail.style.opacity = '0';
        }
        // The perch may have moved during the flight (layout settling)
        const latest = findPerch() ?? el;
        place(perchPoint(latest));
        markLanded(latest);
      }
    };
    cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(step);
  }, [place, markLanded]);

  // First placement: drop in from the top-end corner
  useLayoutEffect(() => {
    const el = findPerch();
    if (!el) {
      arrivedRef.current = true;
      return;
    }
    const rtl = document.documentElement.dir === 'rtl';
    place({ x: rtl ? -80 : window.innerWidth + 20, y: -60 });
    const id = window.setTimeout(() => flyTo(el), 900);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Route change → fly to the new perch once the new page has laid out
  const firstRoute = useRef(true);
  useEffect(() => {
    if (firstRoute.current) {
      firstRoute.current = false;
      return;
    }
    const id = requestAnimationFrame(() => {
      const el = findPerch();
      if (el) flyTo(el);
    });
    return () => cancelAnimationFrame(id);
  }, [routeKey, flyTo]);

  // Keep the owl on its perch through resizes, scrolls and language (RTL) switches
  useEffect(() => {
    const onChange = () => requestAnimationFrame(snap);
    window.addEventListener('resize', onChange);
    window.addEventListener('scroll', onChange, true);
    const ro = new ResizeObserver(onChange);
    ro.observe(document.body);
    const mo = new MutationObserver(onChange);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['dir', 'lang'] });
    return () => {
      window.removeEventListener('resize', onChange);
      window.removeEventListener('scroll', onChange, true);
      ro.disconnect();
      mo.disconnect();
    };
  }, [snap]);

  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

  const height = (width * OWL_VIEWBOX.h) / OWL_VIEWBOX.w;

  return (
    <div
      aria-hidden
      className={`pointer-events-none fixed inset-0 z-[45] transition-opacity duration-300 ${hidden ? 'invisible opacity-0' : 'visible opacity-100'}`}
    >
      <svg className="absolute inset-0 size-full overflow-visible">
        <path
          ref={trailRef}
          fill="none"
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeDasharray="0"
          style={{ stroke: 'var(--lime-ink)', opacity: 0 }}
        />
      </svg>
      <div
        ref={boxRef}
        className="absolute left-0 top-0 will-change-transform"
        style={{ width, height, transform: 'translate3d(-200px,-200px,0)' }}
      >
        {mode === 'flying' ? (
          <OwlSide
            className="size-full [filter:drop-shadow(0_6px_10px_var(--halo))]"
            style={{ transform: facingLeft ? 'scaleX(-1)' : undefined }}
          />
        ) : (
          <div className="relative size-full">
          <span
            onClick={() => setHop((n) => n + 1)}
            className="pointer-events-auto absolute inset-y-0 left-1/3 right-1/3 cursor-pointer"
          />
          <div
            className="pointer-events-none block size-full"
          >
            <Owl
              key={hop}
              pose="perched"
              followCursor
              className="owl-hop size-full [filter:drop-shadow(0_6px_10px_var(--halo))]"
            />
          </div>
          </div>
        )}
      </div>
    </div>
  );
}
