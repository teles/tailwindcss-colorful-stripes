import type { Stripe } from './parse.js';

const AUTO = 'var(--stripes-auto)';

/** The sum of some widths: `calc(var(--stripes-auto) * 2 + 10%)`. */
function sum(stripes: Stripe[]): string {
  const autos = stripes.filter((s) => !s.width).length;
  const terms = stripes.flatMap((s) => s.width ?? []);
  if (autos) terms.unshift(autos === 1 ? AUTO : `${AUTO} * ${autos}`);
  if (!terms.length) return '0%';
  return terms.length === 1 && autos < 2 ? terms[0]! : `calc(${terms.join(' + ')})`;
}

/** Stripes without a width of their own use `--stripes-w` or, without it, share the space that is left. */
export function toCss(stripes: Stripe[], { once }: { once: boolean }): Record<string, string> {
  const stops = stripes.map((s, i) => `${s.color} ${sum(stripes.slice(0, i))} ${sum(stripes.slice(0, i + 1))}`);
  if (once) stops.push(`transparent ${sum(stripes)}`);

  const fixed = stripes.filter((s) => s.width);
  const autos = stripes.length - fixed.length;
  const left = fixed.length ? `(100% - ${fixed.map((s) => s.width).join(' - ')})` : '100%';
  return {
    ...(autos && { '--stripes-auto': `var(--stripes-w, calc(${left} / ${autos}))` }),
    'background-image': `${once ? '' : 'repeating-'}linear-gradient(var(--stripes-angle, 45deg), ${stops.join(', ')})`,
  };
}
