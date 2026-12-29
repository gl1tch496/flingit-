const GRADIENT_ID = "flingit-brand-gradient";

export const brandGradient = `url(#${GRADIENT_ID})`;

const stops = [
  { offset: "0%", color: "var(--color-cream)" },
  { offset: "35%", color: "var(--color-periwinkle)" },
  { offset: "70%", color: "var(--color-pink)" },
  { offset: "100%", color: "var(--color-peach)" },
];

/**
 * The one gradient behind every brand icon. Render it once, in the app shell.
 * It uses the 24x24 icon grid, so straight lines (which have an empty bounding
 * box) still get painted. `display: none` would switch the gradient off.
 */
export function GradientDefs() {
  return (
    <svg aria-hidden="true" focusable="false" width="0" height="0" className="absolute">
      <defs>
        <linearGradient id={GRADIENT_ID} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="24" y2="24">
          {stops.map((stop) => (
            <stop key={stop.offset} offset={stop.offset} style={{ stopColor: stop.color }} />
          ))}
        </linearGradient>
      </defs>
    </svg>
  );
}
