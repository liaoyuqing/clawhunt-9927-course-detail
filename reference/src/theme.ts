import type { CSSProperties } from "react";
import tokensJson from "./data/design-tokens.json";

export const tokens = tokensJson;

/** 把 design-tokens.json 映射为 CSS 自定义属性，保证样式与输入数据同源。 */
export function themeVars(): CSSProperties {
  const vars: Record<string, string> = {};
  for (const [name, value] of Object.entries(tokens.colors)) {
    vars[`--color-${kebab(name)}`] = value;
  }
  for (const [name, value] of Object.entries(tokens.typography.sizes)) {
    vars[`--fs-${kebab(name)}`] = value;
  }
  for (const [name, value] of Object.entries(tokens.typography.lineHeights)) {
    vars[`--lh-${kebab(name)}`] = String(value);
  }
  for (const [name, value] of Object.entries(tokens.typography.weights)) {
    vars[`--fw-${kebab(name)}`] = String(value);
  }
  vars["--font-sans"] = tokens.typography.fontFamily;
  tokens.spacing.scale.forEach((value, index) => {
    vars[`--sp-${index + 1}`] = `${value}px`;
  });
  for (const [name, value] of Object.entries(tokens.radius)) {
    vars[`--radius-${kebab(name)}`] = value;
  }
  vars["--focus-width"] = tokens.focusRing.width;
  vars["--focus-offset"] = tokens.focusRing.offset;
  vars["--focus-color"] = tokens.focusRing.color;
  vars["--grid-max-width"] = `${tokens.grid.desktop.maxWidth}px`;
  vars["--motion-fast"] = tokens.motion.durationFast;
  vars["--motion-base"] = tokens.motion.durationBase;
  vars["--motion-easing"] = tokens.motion.easing;
  return vars as CSSProperties;
}

function kebab(name: string): string {
  return name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
}

/** 把同一套 CSS 变量写到 documentElement，让 body 级样式（字体、行高、背景）也能解析令牌。 */
export function applyThemeToRoot(root: HTMLElement = document.documentElement): void {
  const vars = themeVars() as unknown as Record<string, string>;
  for (const [name, value] of Object.entries(vars)) root.style.setProperty(name, value);
}
