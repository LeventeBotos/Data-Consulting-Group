import type { CSSProperties } from "react";
import { hexToRgb } from "@/lib/platforms";

type Rgb = [number, number, number];

const INK = "#0F172A";

const luminance = (rgb: Rgb) => {
  const [r, g, b] = rgb.map((value) => {
    const c = value / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const contrast = (a: Rgb, b: Rgb) => {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
};

const css = (rgb: Rgb) => `rgb(${rgb.map(Math.round).join(" ")})`;

/** Darkens a colour in small steps until white text on it is easy to read. */
const forWhiteText = (rgb: Rgb): Rgb => {
  let color = rgb;
  while (contrast(color, [255, 255, 255]) < 4.5) {
    color = color.map((value) => value * 0.98) as Rgb;
  }
  return color;
};

/**
 * CSS variables for one solution page. --c1 and --c2 are its gradient as
 * designed, --gradient runs left to right. The button text is dark or white,
 * whichever reads best on both ends of the gradient.
 */
export function solutionTheme({ start, end }: { start: string; end: string }) {
  const ends = [hexToRgb(start), hexToRgb(end)];
  const worst = (text: Rgb) => Math.min(...ends.map((color) => contrast(color, text)));
  const dark = worst(hexToRgb(INK)) > worst([255, 255, 255]);
  const [b1, b2] = dark ? ends : ends.map(forWhiteText);

  return {
    "--c1": start,
    "--c2": end,
    "--gradient": `linear-gradient(90deg, ${start}, ${end})`,
    "--gradient-down": `linear-gradient(180deg, ${start}, ${end})`,
    "--b1": css(b1),
    "--b2": css(b2),
    "--on-gradient": dark ? INK : "#ffffff",
    "--button-light": dark ? "rgb(255 255 255 / 0.55)" : css(b1),
  } as CSSProperties;
}
