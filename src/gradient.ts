import type { Stripe } from './parse.js';

const AUTO = 'var(--stripes-auto)';
const GAP = 'var(--stripes-gap, 0px)';
const times = (term: string, n: number) => (n === 1 ? term : `${term} * ${n}`);

/** The end of some stripes and gaps: `calc(var(--stripes-auto) * 2 + 10% + var(--stripes-gap, 0px))`. */
function sum(stripes: Stripe[], gaps: number): string {
  const autos = stripes.filter((s) => !s.width).length;
  const terms = stripes.flatMap((s) => s.width ?? []);
  if (autos) terms.unshift(times(AUTO, autos));
  if (gaps) terms.push(times(GAP, gaps));
  return terms.length === 1 && autos < 2 ? terms[0]! : `calc(${terms.join(' + ')})`;
}

/**
 * Each stripe is followed by a transparent gap, which has no size unless `--stripes-gap` is set.
 * Every color starts at 0, which CSS moves to where the previous one ended.
 * Stripes without a width of their own use `--stripes-w` or, without it, share the space that is left.
 */
export function toCss(stripes: Stripe[], { once }: { once: boolean }): Record<string, string> {
  const stops = stripes.flatMap((s, i) => {
    const soFar = stripes.slice(0, i + 1);
    return [`${s.color} 0 ${sum(soFar, i)}`, `transparent 0 ${sum(soFar, i + 1)}`];
  });

  const fixed = stripes.flatMap((s) => s.width ?? []);
  const autos = stripes.length - fixed.length;
  // A pattern that repeats also needs a gap at its end.
  const gaps = once ? stripes.length - 1 : stripes.length;
  const left = ['100%', ...fixed, ...(gaps ? [times(GAP, gaps)] : [])].join(' - ');
  return {
    ...(autos && { '--stripes-auto': `var(--stripes-w, calc((${left}) / ${autos}))` }),
    'background-image': `${once ? '' : 'repeating-'}linear-gradient(var(--stripes-angle, 45deg), ${stops.join(', ')})`,
  };
}
