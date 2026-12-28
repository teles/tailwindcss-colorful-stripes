export interface Stripe { color: string; width?: string }
/** Tells whether a name such as `red-500` or `brand` is a color in the user's theme. */
export type IsThemeColor = (name: string) => boolean;

/** Splits on a separator, leaving alone whatever is inside parentheses: `rgb(1, 2, 3)` is one color. */
export function split(text: string, separator: RegExp): string[] {
  const parts = [''];
  let depth = 0;
  for (const char of text) {
    if (char === '(') depth++;
    if (char === ')') depth--;
    if (depth === 0 && separator.test(char)) parts.push('');
    else parts[parts.length - 1] += char;
  }
  return parts.map((part) => part.trim());
}

const NUMBER = /^(\d+\.?\d*|\.\d+)$/;
const LENGTH = /^(\d+\.?\d*|\.\d+)(%|[a-z]+)$/i;
const MATH = /^(calc|var|min|max|clamp)\(.*\)$/i;

/** A plain number is a step of the theme's spacing scale, as in `w-4`. */
export function parseWidth(text: string): string | undefined {
  if (NUMBER.test(text)) return `--spacing(${text})`;
  return LENGTH.test(text) || MATH.test(text) ? text : undefined;
}

export function parseColor(text: string, isThemeColor: IsThemeColor): string | undefined {
  const [name, opacity, ...rest] = split(text, /\//);
  if (!name || rest.length) return undefined;

  let color = name;
  if (isThemeColor(name)) color = `--theme(--color-${name})`;
  // No CSS color name has a dash or a digit, so this is a typo such as `rde-500`.
  else if (/^[a-z][\w-]*[\d-]/i.test(name) && !name.includes('(')) return undefined;

  if (opacity === undefined) return color;
  const percent = /^(\d+\.?\d*|\.\d+)%?$/.exec(opacity)?.[1];
  return percent && `color-mix(in oklab, ${color} ${percent}%, transparent)`;
}

/** Reads `red-500,amber-400 10%,rgb(1 2 3)`. One bad stripe discards the list, so that no broken CSS is generated. */
export function parseStripes(list: string, isThemeColor: IsThemeColor): Stripe[] | undefined {
  const stripes: Stripe[] = [];
  for (const item of split(list, /,/)) {
    const [name = '', size, ...rest] = split(item, /\s/).filter(Boolean);
    const color = parseColor(name, isThemeColor);
    const width = size === undefined ? undefined : parseWidth(size);
    if (!color || rest.length || (size !== undefined && !width)) return undefined;
    stripes.push(width ? { color, width } : { color });
  }
  return stripes;
}
