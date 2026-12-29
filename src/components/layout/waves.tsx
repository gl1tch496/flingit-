import type { CSSProperties } from "react";

const colors = ["pink", "cream", "blue", "peach"].map((name) => `var(--color-logo-${name})`);
const STEPS = 8;

/** Eases between neighbors, because straight blends leave visible stripes. */
const stops = colors.slice(1).flatMap((to, index) =>
  Array.from({ length: STEPS + 1 }, (_, step) => {
    const t = step / STEPS;
    const mix = t * t * (3 - 2 * t) * 100;
    return {
      offset: `${(((index + t) / (colors.length - 1)) * 100).toFixed(2)}%`,
      color: `color-mix(in oklab, ${to} ${mix.toFixed(1)}%, ${colors[index]})`,
    };
  }),
);

/**
 * Back to front. `tone` is how much of the logo color is left after mixing in
 * black, and `soften` blurs the edge, so far waves melt into the background
 * and near ones into each other.
 */
const layers = [
  { id: "far", tone: 24, soften: 14, sheen: 0.12, crest: "M-80 64C180 10 420 26 720 92S1240 104 1520 36" },
  { id: "back", tone: 44, soften: 10, sheen: 0.22, crest: "M-80 78C180 28 420 48 715 106S1230 106 1520 60" },
  { id: "middle", tone: 66, soften: 7, sheen: 0.34, crest: "M-80 92C180 48 420 70 710 120S1220 110 1520 84" },
  { id: "near", tone: 85, soften: 5, sheen: 0.46, crest: "M-80 107C180 68 420 92 705 134S1210 116 1520 106" },
  { id: "front", tone: 100, soften: 3.5, sheen: 0.62, crest: "M-80 123C180 90 420 114 700 149S1200 126 1520 128" },
];

const closed = (crest: string) => `${crest}V300H-80Z`;

function ToneGradient({ id, tone }: { id: string; tone: number }) {
  return (
    <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" x2="1440" y1="0" y2="0">
      {stops.map((stop, index) => (
        <stop
          key={index}
          offset={stop.offset}
          style={{ stopColor: `color-mix(in oklab, ${stop.color} ${tone}%, var(--color-on-brand))` }}
        />
      ))}
    </linearGradient>
  );
}

function Blur({ id, amount }: { id: string; amount: number }) {
  return (
    <filter id={id} filterUnits="userSpaceOnUse" x="-80" y="-60" width="1600" height="360">
      <feGaussianBlur stdDeviation={amount} />
    </filter>
  );
}

type Layer = (typeof layers)[number];

function Wave({ layer: { id, tone, soften, sheen, crest }, index }: { layer: Layer; index: number }) {
  return (
    <svg
      focusable="false"
      viewBox="0 0 1440 200"
      preserveAspectRatio="none"
      className="wave"
      style={{ "--wave-index": index } as CSSProperties}
    >
      <defs>
        <ToneGradient id={`wave-${id}-fill`} tone={tone} />
        <ToneGradient id={`wave-${id}-shade`} tone={tone * 0.78} />
        <Blur id={`wave-${id}-soften`} amount={soften} />
        <Blur id={`wave-${id}-glint`} amount={4.5} />
        <Blur id={`wave-${id}-fold`} amount={15} />
        <clipPath id={`wave-${id}-clip`}>
          <path d={closed(crest)} />
        </clipPath>
      </defs>

      <g filter={`url(#wave-${id}-soften)`}>
        <path d={closed(crest)} fill={`url(#wave-${id}-fill)`} />
        {/* Light and dark bands that follow the crest are what reads as metal. */}
        <g clipPath={`url(#wave-${id}-clip)`} fill="none">
          <path
            d={crest}
            transform="translate(0 40)"
            stroke={`url(#wave-${id}-shade)`}
            strokeWidth="26"
            opacity="0.5"
            filter={`url(#wave-${id}-fold)`}
          />
          <path
            d={crest}
            transform="translate(0 70)"
            className="stroke-ink"
            strokeWidth="16"
            opacity={sheen * 0.6}
            filter={`url(#wave-${id}-fold)`}
          />
          <path
            d={crest}
            transform="translate(0 9)"
            className="stroke-ink"
            strokeWidth="9"
            opacity={sheen}
            filter={`url(#wave-${id}-glint)`}
          />
        </g>
      </g>
    </svg>
  );
}

/** Satin metal waves in the logo colors, across the bottom of the window. */
export function Waves() {
  return (
    <div aria-hidden="true" className="waves">
      {layers.map((layer, index) => (
        <Wave key={layer.id} layer={layer} index={index} />
      ))}
    </div>
  );
}
