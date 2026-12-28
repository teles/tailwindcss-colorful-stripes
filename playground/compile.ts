import { compile } from 'tailwindcss';
import theme from 'tailwindcss/theme.css?raw';
import plugin from '../src/index.js';
import { split } from '../src/parse.js';
import { MARGIN, toClasses, type State } from './state.js';

/** Runs the real Tailwind, with the real plugin, in the browser. */
export async function toCss(classes: string): Promise<string> {
  const { build } = await compile('@import "tailwindcss/theme.css" layer(theme); @plugin "tailwindcss-colorful-stripes"; @tailwind utilities;', {
    loadStylesheet: async () => ({ path: '', base: '', content: theme }),
    loadModule: async () => ({ path: '', base: '', module: plugin }),
  });
  return build(classes.split(/\s+/));
}

/** The same declarations in a single rule that works without Tailwind. The last one wins, as in the cascade. */
export function standalone(css: string, selector = '.stripes', first: string[] = []): string {
  const all = new Map<string, string>();
  for (const [, property, value] of css.matchAll(/^\s*(--(?:color|spacing|stripes)[\w-]*|background-image): (.*);$/gm)) all.set(property!, value!);
  // The variables first, then the background that uses them.
  const lines = [...all].sort(([a], [b]) => Number(b.startsWith('--')) - Number(a.startsWith('--'))).map(([property, value]) => {
    const gradient = /^([\w-]+gradient)\((.*)\)$/.exec(value);
    return `  ${property}: ${gradient ? `${gradient[1]}(\n    ${split(gradient[2]!, /,/).join(',\n    ')}\n  )` : value};`;
  });
  return `${selector} {\n${first.map((line) => `  ${line};\n`).join('')}${lines.join('\n')}\n}`;
}

/** One rule for each layer. */
export async function toStandalone(state: State): Promise<string> {
  const stripes = await toCss(toClasses({ ...state, margin: false }));
  if (!state.margin) return standalone(stripes);
  // Without Tailwind's `@property`, the second layer would inherit the gap of the first.
  const margin = standalone(await toCss(MARGIN), '.stripes::before', ["content: ''", 'position: absolute', 'inset: 0', '--stripes-gap: 0px']);
  return `${standalone(stripes, '.stripes', ['position: relative'])}\n\n${margin}`;
}

/** Tailwind's palette: `red` → [`red-50`, …]. */
export const PALETTE = Map.groupBy([...theme.matchAll(/--color-([a-z]+)-(\d+):/g)].map((m) => ({ hue: m[1]!, name: `${m[1]}-${m[2]}` })), (c) => c.hue);

export const THEME_COLORS = theme.match(/--color-[\w-]+: [^;]+;/g)!.join(' ');
