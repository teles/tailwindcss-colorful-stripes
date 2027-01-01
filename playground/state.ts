import { parseWidth, split } from '../src/parse.js';

export type Unit = 'equal' | 'spacing' | 'percent';
export interface Color { name: string; width?: string }
export interface State { colors: Color[]; unit: Unit; size: number; /** In steps of the spacing scale. */ gap: number; angle: number; repeat: boolean; /** The red line of a notebook, in a second layer. The controls do not change it. */ margin: boolean }

export const MARGIN = 'stripes-once-[transparent_10,rose-400_1px] stripes-90';

/** Spaces become `_` inside brackets, as Tailwind requires. */
const arbitrary = (text: string) => text.trim().replace(/\s+/g, '_');
export const round = (n: number, step: number) => Number((Math.round(n / step) * step).toFixed(2));

const toList = (colors: Color[]) => colors.map((c) => arbitrary(c.width ? `${c.name} ${c.width}` : c.name)).join(',');

export function toClasses({ colors, unit, size, gap, angle, repeat, margin }: State): string {
  const list = toList(colors);
  const width = { equal: '', spacing: ` stripes-w-${size}`, percent: ` stripes-w-[${size}%]` }[unit];
  // When every color has its own width, the shared one does nothing.
  return `stripes${repeat ? '' : '-once'}-[${list}]${colors.every((c) => c.width) ? '' : width}${gap ? ` stripes-gap-${gap}` : ''} stripes-${angle}${margin ? ` relative before:absolute before:inset-0 ${MARGIN.replace(/stripes-(?=once|9)/g, 'before:$&')}` : ''}`;
}

/** What someone types in the width field of a color. Empty and `auto` mean no width; `undefined` means it is not valid. */
export function readWidth(text: string): string | null | undefined {
  const width = text.trim();
  if (!width || width === 'auto') return null;
  return parseWidth(width) ? width : undefined;
}

/** The width of each color in the current unit, to draw and drag the bar. */
export function shares({ colors, unit, size }: State): number[] {
  const own = colors.map(({ width }) => {
    const match = /^([\d.]+)(%?)$/.exec(width ?? '');
    return match && (match[2] === '%') === (unit !== 'spacing') ? Number(match[1]) : undefined;
  });
  if (unit !== 'equal') return own.map((n) => n ?? size);
  const autos = own.filter((n) => n === undefined).length;
  const left = Math.max(0, 100 - own.reduce<number>((sum, n) => sum + (n ?? 0), 0));
  return own.map((n) => n ?? left / autos);
}

/** Moves the divider after color `i`: what one stripe gains, its neighbor loses. */
export function moveDivider(state: State, i: number, delta: number): State {
  const step = state.unit === 'spacing' ? 0.5 : 1;
  const all = shares(state);
  const pair = all[i]! + all[i + 1]!;
  // With less than a step for each, there is nowhere to put the divider.
  if (pair < 2 * step) return state;
  // Rounding comes before the cap, so that it never pushes the neighbor below a step. The cap is rounded too, so that the width is written as `49.6` and not `49.599999999999994`.
  const first = Math.min(round(Math.max(all[i]! + delta, step), step), round(pair - step, 0.01));
  const suffix = state.unit === 'spacing' ? '' : '%';
  const colors = state.colors.with(i, { ...state.colors[i]!, width: `${first}${suffix}` })
    .with(i + 1, { ...state.colors[i + 1]!, width: `${round(pair - first, 0.01)}${suffix}` });
  return { ...state, colors };
}

/** `?colors=red-500,amber-400_10%25&width=4&angle=45`, in the same notation as the classes. Characters that are safe in a URL stay readable. */
export function toQuery({ colors, unit, size, gap, angle, repeat, margin }: State): string {
  const list = encodeURIComponent(toList(colors)).replace(/%2C/g, ',').replace(/%2F/g, '/');
  const width = { equal: '', spacing: `&width=${size}`, percent: `&width=${size}%25` }[unit];
  return `?colors=${list}${width}${gap ? `&gap=${gap}` : ''}&angle=${angle}${repeat ? '' : '&once'}${margin ? '&margin' : ''}`;
}

/** Reads a shared link. Anyone can write one, so whatever is not valid is refused. */
export function fromQuery(query: string, isColor: (name: string) => boolean): State | undefined {
  const params = new URLSearchParams(query);
  const colors: Color[] = [];
  for (const item of split(params.get('colors') ?? '', /,/)) {
    const [name = '', own, ...rest] = split(item.replace(/_/g, ' '), /\s/);
    const width = readWidth(own ?? '');
    if (!isColor(name) || width === undefined || rest.length) return undefined;
    colors.push(width ? { name, width } : { name });
  }
  const [, size, percent] = /^(\d+(?:\.\d+)?)(%?)$/.exec(params.get('width') ?? '') ?? [];
  const gap = Number(params.get('gap') ?? 0);
  const angle = Number(params.get('angle') ?? 45);
  if (colors.length > 50 || !(gap >= 0 && gap <= 24) || !Number.isInteger(angle) || angle < 0 || angle > 359) return undefined;
  return { colors, unit: !Number(size) ? 'equal' : percent ? 'percent' : 'spacing', size: Number(size) || 4, gap: round(gap, 0.5), angle, repeat: !params.has('once'), margin: params.has('margin') };
}
