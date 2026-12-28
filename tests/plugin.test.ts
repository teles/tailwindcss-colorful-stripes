import { compile } from 'tailwindcss';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { describe, expect, it } from 'vitest';
import plugin from '../src/index.js';

const tailwind = readFileSync(createRequire(import.meta.url).resolve('tailwindcss/index.css'), 'utf8');

/** Compiles classes with the real Tailwind. */
async function css(classes: string, { theme = '', options = '' } = {}) {
  const { build } = await compile(`@import "tailwindcss" ${options}; @plugin "stripes"; ${theme}`, {
    loadStylesheet: async () => ({ path: '', base: '', content: tailwind }),
    loadModule: async () => ({ path: '', base: '', module: plugin }),
  });
  return build(classes.split(' '));
}
async function declaration(property: string, classes: string, options = {}) {
  return new RegExp(`(?<![\\w-])${property}: (.*);`).exec(await css(classes, options))?.[1];
}
const background = (classes: string, options = {}) => declaration('background-image', classes, options);

describe('colors', () => {
  it('splits the background equally among any number of colors', async () => {
    expect(await background('stripes-[tomato,gold,teal]')).toBe(
      'repeating-linear-gradient(var(--stripes-angle, 45deg), '
      + 'tomato 0 var(--stripes-auto), transparent 0 calc(var(--stripes-auto) + var(--stripes-gap, 0px)), '
      + 'gold 0 calc(var(--stripes-auto) * 2 + var(--stripes-gap, 0px)), transparent 0 calc(var(--stripes-auto) * 2 + var(--stripes-gap, 0px) * 2), '
      + 'teal 0 calc(var(--stripes-auto) * 3 + var(--stripes-gap, 0px) * 2), transparent 0 calc(var(--stripes-auto) * 3 + var(--stripes-gap, 0px) * 3))');
    expect(await declaration('--stripes-auto', 'stripes-[tomato,gold,teal]')).toBe('var(--stripes-w, calc((100% - var(--stripes-gap, 0px) * 3) / 3))');
  });

  it('uses theme colors as variables and puts them in the theme', async () => {
    const out = await css('stripes-[red-500,brand,my-brand]', { theme: '@theme { --color-brand: #123; --color-my-brand: #456 }' });
    for (const name of ['red-500', 'brand', 'my-brand']) {
      expect(out).toContain(`var(--color-${name}) `);
      expect(out).toMatch(new RegExp(`--color-${name}: `));
    }
  });

  it('follows the prefix', async () => {
    expect(await background('tw:stripes-[red-500,white]', { options: 'prefix(tw)' })).toContain('var(--tw-color-red-500) 0 ');
  });

  it('accepts CSS colors, with commas or spaces inside', async () => {
    const out = await background('stripes-[#fa9300,rgb(250_147_0),rgba(1,2,3,0.5),var(--mine),transparent]');
    for (const c of ['#fa9300', 'rgb(250 147 0)', 'rgba(1,2,3,0.5)', 'var(--mine)', 'transparent']) expect(out).toContain(`${c} 0 `);
  });

  it('accepts opacity', async () => {
    expect(await css('stripes-[red-500/50,white]')).toContain('color-mix(in oklab, var(--color-red-500) 50%, transparent)');
  });

  it.each(['rde-500,white', 'red-500,,white', 'red-500_wide,white', 'red-500_10%_20%', 'red-500/x', 'red-500/50/50'])(
    'generates nothing for %s', async (list) => expect(await background(`stripes-[${list}]`)).toBeUndefined());
});

describe('width', () => {
  it.each([
    ['stripes-w-4', 'calc(var(--spacing) * 4)'], ['stripes-w-2.5', 'calc(var(--spacing) * 2.5)'], ['stripes-w-px', '1px'],
    ['stripes-w-1/4', 'calc(1/4 * 100%)'], ['stripes-w-[10%]', '10%'], ['stripes-w-[3vw]', '3vw'],
  ])('%s', async (name, value) => expect(await declaration('--stripes-w', name)).toBe(value));

  it.each(['stripes-w-foo', 'stripes-w-1/0'])('generates nothing for %s', async (name) => expect(await declaration('--stripes-w', name)).toBeUndefined());

  it('can be set for each color', async () => {
    const out = await css('stripes-[red_10%,gold_4,teal_60%]');
    expect(out).toContain('red 0 10%, transparent 0 calc(10% + var(--stripes-gap, 0px)), gold 0 calc(10% + calc(var(--spacing) * 4) + var(--stripes-gap, 0px))');
    expect(out).not.toContain('--stripes-auto:');
  });

  it('shares what is left among the colors without a width', async () => {
    expect(await declaration('--stripes-auto', 'stripes-[red_10%,gold,teal,navy_30%]')).toBe('var(--stripes-w, calc((100% - 10% - 30% - var(--stripes-gap, 0px) * 4) / 2))');
  });
});

describe('gap', () => {
  it.each([['stripes-gap-4', 'calc(var(--spacing) * 4)'], ['stripes-gap-px', '1px'], ['stripes-gap-1/12', 'calc(1/12 * 100%)'], ['stripes-gap-[3%]', '3%']])(
    '%s', async (name, value) => expect(await declaration('--stripes-gap', name)).toBe(value));
  it('is only between the stripes when they do not repeat', async () => {
    expect(await declaration('--stripes-auto', 'stripes-once-[red,gold]')).toBe('var(--stripes-w, calc((100% - var(--stripes-gap, 0px)) / 2))');
    expect(await declaration('--stripes-auto', 'stripes-once-[red]')).toBe('var(--stripes-w, calc((100%) / 1))');
  });
});

describe('angle', () => {
  it.each([['stripes-45', '45deg'], ['stripes-0', '0deg'], ['stripes-37', '37deg'], ['stripes-[0.25turn]', '0.25turn'], ['stripes-[-30deg]', '-30deg']])(
    '%s', async (name, value) => expect(await declaration('--stripes-angle', name)).toBe(value));
  it('does not mistake other classes for an angle', async () => expect(await declaration('--stripes-angle', 'stripes-foo stripes-w-4')).toBeUndefined());
});

describe('once', () => {
  it('does not repeat and leaves the rest transparent', async () => {
    expect(await background('stripes-once-[red,gold]')).toBe(
      'linear-gradient(var(--stripes-angle, 45deg), red 0 var(--stripes-auto), transparent 0 calc(var(--stripes-auto) + var(--stripes-gap, 0px)), '
      + 'gold 0 calc(var(--stripes-auto) * 2 + var(--stripes-gap, 0px)), transparent 0 calc(var(--stripes-auto) * 2 + var(--stripes-gap, 0px) * 2))');
  });
});

it('works with variants', async () => {
  const out = await css('hover:stripes-[red,gold] dark:stripes-90 md:stripes-w-8');
  expect(out).toMatch(/:hover \{\s*--stripes-auto/);
  expect(out).toContain('prefers-color-scheme: dark');
  expect(out).toContain('(width >= 48rem)');
});

it('does not leak the width and the angle into nested stripes', async () => {
  const out = await css('stripes-45');
  for (const name of ['w', 'gap', 'angle']) expect(out).toMatch(new RegExp(`@property --stripes-${name} \\{\\s*syntax: "\\*";\\s*inherits: false;`));
});
