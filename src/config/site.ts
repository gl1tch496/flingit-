import type { Platform } from "@/types/device";

export const site = {
  name: "Flingit",
  description:
    "Open source desktop app that moves photos and videos between iPhone or Android phones and your computer at original quality.",
} as const;

/** The name people see for each platform. */
export const platformLabels: Record<Platform, string> = {
  ios: "iPhone",
  android: "Android",
};
