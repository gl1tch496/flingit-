import { cubicBezier, spring } from "motion";
import type { Transition } from "motion/react";

/** The only place that defines durations, easings and springs. Seconds. */
const duration = {
  hover: 0.18,
  press: 0.1,
  label: 0.15,
  page: 0.15,
  tooltip: 0.15,
  shine: 6,
  wave: 5,
  waveStagger: 0.35,
} as const;

/**
 * The waves move so slowly that more frames look the same and only cost power.
 * `duration.waveStagger` must be a whole number of these frames, so that all
 * waves are drawn together.
 */
const WAVE_FRAMES_PER_SECOND = 20;

const easeOut = [0.22, 1, 0.36, 1] as const;
const easeInOut = [0.65, 0, 0.35, 1] as const;
/** Close to a sine, so a loop that turns around never seems to stop. */
const easeSwell = [0.37, 0, 0.63, 1] as const;

/** Looks settled after about 300ms and never overshoots. */
const settle = { visualDuration: 0.3, bounce: 0 } as const;

export const transitions = {
  page: { duration: duration.page, ease: easeOut },
  tooltip: { duration: duration.tooltip, ease: easeOut },
  /** The QR code and new rows arriving. */
  arrive: { type: "spring", ...settle },
  activePill: { type: "spring", ...settle },
} satisfies Record<string, Transition>;

/** Distances in pixels. */
export const offsets = { page: 4, tooltip: 4, arrive: 8 } as const;

/** The same curve as a staircase, so the browser only draws when a step ends. */
function stepped(curve: readonly [number, number, number, number], steps: number): string {
  const ease = cubicBezier(...curve);
  const percent = (step: number) => `${Number(((step / steps) * 100).toFixed(3))}%`;
  const stairs = Array.from(
    { length: steps },
    (_, step) => `${ease((step + 0.5) / steps).toFixed(4)} ${percent(step)} ${percent(step + 1)}`,
  );
  return `linear(${stairs.join(", ")})`;
}

const seconds = (value: number) => `${value}s`;

/**
 * The same values for CSS transitions. The root layout sets them on <html>.
 * `--motion-sidebar` is a full "duration easing" pair made from the spring.
 */
export const motionCssVariables: Record<`--${string}`, string> = {
  "--motion-hover": seconds(duration.hover),
  "--motion-press": seconds(duration.press),
  "--motion-shine": seconds(duration.shine),
  "--motion-wave": seconds(duration.wave),
  "--motion-wave-stagger": seconds(duration.waveStagger),
  "--motion-label": seconds(duration.label),
  "--motion-ease-out": `cubic-bezier(${easeOut.join(", ")})`,
  "--motion-ease-in-out": `cubic-bezier(${easeInOut.join(", ")})`,
  "--motion-ease-swell": `cubic-bezier(${easeSwell.join(", ")})`,
  "--motion-ease-swell-stepped": stepped(easeSwell, duration.wave * WAVE_FRAMES_PER_SECOND),
  "--motion-sidebar": spring({ keyframes: [0, 1], ...settle }).toString(),
};
