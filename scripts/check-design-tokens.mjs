#!/usr/bin/env node
// Design-token guard for the UI redesign (docs/UI_REDESIGN_PLAN.md §1 rule 4, §2 dark-mode rules).
//  1. WCAG contrast of the token pairs below, in BOTH themes (AA: 4.5:1 text, 3:1 graphics/large).
//  2. No hard-coded hex colours in components (tokens live in globals.css only).
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

// fileURLToPath, not URL.pathname: the latter breaks on Windows drive letters and on spaces in the path (%20).
const root = fileURLToPath(new URL("..", import.meta.url));
const css = readFileSync(join(root, "src/app/globals.css"), "utf8");

function block(selector) {
  const m = css.match(new RegExp(`(?:^|\\n)${selector}\\s*\\{([^}]*)\\}`));
  if (!m) throw new Error(`Block ${selector} not found in globals.css`);
  return Object.fromEntries([...m[1].matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{6})\s*;/g)].map((x) => [x[1], x[2]]));
}
const themes = { light: block(":root"), dark: { ...block(":root"), ...block("\\.dark") } };

const lum = (hex) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const ratio = (a, b) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

// [foreground token, background token, minimum ratio]
const TEXT = 4.5, GRAPHIC = 3;
const pairs = [
  ["foreground", "background", 7], ["foreground", "surface", 7], ["foreground", "surface-muted", TEXT],
  ["muted-foreground", "background", TEXT], ["muted-foreground", "surface", TEXT], ["muted-foreground", "surface-muted", TEXT],
  ["primary-foreground", "primary", TEXT], ["primary-foreground", "primary-hover", TEXT],
  ["primary", "background", TEXT], ["primary", "surface", TEXT], ["primary", "primary-soft", TEXT],
  ["success", "success-soft", TEXT], ["success", "surface", TEXT],
  ["warning", "warning-soft", TEXT], ["warning", "surface", TEXT],
  ["danger", "danger-soft", TEXT], ["danger", "surface", TEXT],
  ["info", "info-soft", TEXT], ["info", "surface", TEXT],
  ["foreground", "aurora-from", 7], ["foreground", "aurora-to", 7],
  ["sidebar-foreground", "sidebar", 7], ["sidebar-muted", "sidebar", TEXT],
  ["sidebar-active-foreground", "sidebar-active", TEXT], ["sidebar-foreground", "sidebar-active", 7],
  ["sidebar-muted", "surface-muted", TEXT], ["sidebar-foreground", "surface-muted", TEXT], ["muted-foreground", "surface-muted", TEXT],
  ["foreground", "primary-soft", 7], ["muted-foreground", "primary-soft", TEXT],
  ["chart-bar", "surface", GRAPHIC], ["chart-bar", "background", GRAPHIC], ["status-completed", "surface", 7],
  ["band-foreground", "band", 7], ["band-muted", "band", TEXT],
  ["muted-foreground", "aurora-from", TEXT], ["muted-foreground", "aurora-to", TEXT], ["primary", "surface-muted", TEXT], ["primary", "aurora-from", TEXT],
  ["success", "surface-muted", TEXT],
  ["ring", "background", GRAPHIC],
  ...["planning", "active", "on-hold", "completed", "cancelled"].map((s) => [`status-${s}`, "surface", GRAPHIC]),
  ...[1, 2, 3, 4, 5].map((n) => [`chart-${n}`, "surface", GRAPHIC]),
];

let failed = 0;
for (const [theme, tokens] of Object.entries(themes)) {
  for (const [fg, bg, min] of pairs) {
    if (!tokens[fg] || !tokens[bg]) { console.error(`✗ [${theme}] missing token: ${fg} or ${bg}`); failed++; continue; }
    const r = ratio(tokens[fg], tokens[bg]);
    if (r < min) { console.error(`✗ [${theme}] ${fg} on ${bg}: ${r.toFixed(2)}:1 (needs ${min}:1)`); failed++; }
  }
}
console.log(`Contrast: ${pairs.length * 2 - failed}/${pairs.length * 2} checks passed (light + dark).`);

// Hard-coded hex scan. Allowed: viewport themeColor (metadata cannot use CSS vars) and global-error (renders without CSS).
const ALLOW = new Set(["src/app/layout.tsx", "src/app/global-error.tsx"]);
const hits = [];
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) { walk(p); continue; }
    if (!/\.(tsx?|jsx?)$/.test(name) || /\.test\.tsx?$/.test(name)) continue;
    const rel = relative(root, p);
    if (ALLOW.has(rel)) continue;
    readFileSync(p, "utf8").split("\n").forEach((line, i) => {
      if (/#[0-9a-fA-F]{8}\b|#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b/.test(line) && !/href=|["'`]#[\w-]+["'`]/.test(line)) hits.push(`${rel}:${i + 1}: ${line.trim().slice(0, 90)}`);
    });
  }
})(join(root, "src"));
if (hits.length) { console.error(`✗ Hard-coded hex colours in components:\n  ${hits.join("\n  ")}`); failed += hits.length; }
else console.log("Hex scan: no hard-coded colours in components.");

process.exit(failed ? 1 : 0);
