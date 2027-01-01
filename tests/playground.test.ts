import { describe, expect, it } from 'vitest';
import { standalone, toCss, toStandalone } from '../playground/compile.js';
import { DEFAULT, EXAMPLES } from '../playground/examples.js';
import { fromQuery, moveDivider, readWidth, shares, toClasses, toQuery } from '../playground/state.js';

const equal = { ...DEFAULT.state, unit: 'equal' as const };

it.each([DEFAULT, ...EXAMPLES])('$name uses classes that exist', async ({ state }) => {
  const css = await toCss(toClasses(state));
  expect(css).toContain('background-image:');
  expect(css).toContain(`--stripes-angle: ${state.angle}deg`);
});

it('shows CSS that works without Tailwind', async () => {
  const css = standalone(await toCss('stripes-[red-500/50,white] stripes-w-4 stripes-90'));
  const declared = new Set([...css.matchAll(/^ {2}(--[\w-]+):/gm)].map((m) => m[1]));
  for (const [, name] of css.matchAll(/var\((--[\w-]+)\)/g)) expect(declared).toContain(name);
  expect(css).toContain('color-mix(in oklab, var(--color-red-500) 50%, transparent)');
});

it('draws the margin of the notebook in a second layer', async () => {
  const css = await toCss(toClasses(EXAMPLES.find((e) => e.name === 'Notebook')!.state));
  expect(css).toMatch(/::?before \{[^}]*background-image: linear-gradient\([^;]*var\(--color-rose-400\)/);
  expect(css).toMatch(/::?before \{[^}]*content:/);
});

it.each([DEFAULT, ...EXAMPLES])('$name replaces everything the notebook sets', ({ state }) => {
  const notebook = EXAMPLES.find((e) => e.name === 'Notebook')!.state;
  expect(toClasses({ ...notebook, ...state })).toBe(toClasses(state));
});

it('shows one rule for each layer', async () => {
  const [stripes, margin] = (await toStandalone({ ...EXAMPLES.find((e) => e.name === 'Notebook')!.state, gap: 2 })).split('\n\n');
  expect(stripes).toContain('var(--color-sky-300)');
  expect(stripes).not.toContain('rose');
  expect(margin).toMatch(/^\.stripes::before \{\n {2}content: '';/);
  expect(margin).toContain('--stripes-gap: 0px;');
  expect(margin).toContain('var(--color-rose-400)');
});

describe('state', () => {
  it('leaves out the shared width when every color has its own', () => {
    expect(toClasses({ ...DEFAULT.state, colors: [{ name: 'red-500', width: '2' }, { name: 'rgb(1 2 3)', width: '10%' }] })).toBe('stripes-[red-500_2,rgb(1_2_3)_10%] stripes-45');
  });
  it('reads widths', () => expect(['auto', '', '4', '10%', '2rem', 'wide'].map(readWidth)).toEqual([null, null, '4', '10%', '2rem', undefined]));
  it('moves a divider without changing the total', () => {
    const moved = moveDivider(equal, 0, 10);
    expect(moved.colors.map((c) => c.width)).toEqual(['43%', '23.67%', undefined]);
    expect(shares(moved).reduce((a, b) => a + b)).toBeCloseTo(100);
  });
  it('never lets a stripe disappear', () => {
    expect(moveDivider(DEFAULT.state, 0, 99).colors.map((c) => c.width)).toEqual(['7.5', '0.5', undefined]);
    expect(moveDivider(DEFAULT.state, 1, -99).colors.map((c) => c.width)).toEqual([undefined, '0.5', '7.5']);
  });
  // The widths go into the classes as they are, so these compare the exact text.
  const pair = (unit: 'spacing' | 'percent', first: string, second: string) => ({ ...DEFAULT.state, unit, colors: [{ name: 'red-500', width: first }, { name: 'amber-400', width: second }] });
  const widths = (state: typeof DEFAULT.state) => state.colors.map((c) => c.width);
  it('keeps the neighbor a step wide even when the total is not round', () => {
    expect(widths(moveDivider(pair('percent', '30%', '20.6%'), 0, 100))).toEqual(['49.6%', '1%']);
    expect(widths(moveDivider(pair('percent', '33.3%', '17.3%'), 0, 100))).toEqual(['49.6%', '1%']);
    expect(widths(moveDivider(pair('percent', '10.1%', '10.2%'), 0, 100))).toEqual(['19.3%', '1%']);
    expect(widths(moveDivider(pair('percent', '10.1%', '10.2%'), 0, 1))).toEqual(['11%', '9.3%']);
    expect(widths(moveDivider(pair('percent', '10.1%', '10.2%'), 0, -100))).toEqual(['1%', '19.3%']);
    expect(widths(moveDivider(pair('spacing', '2.3', '1.3'), 0, 100))).toEqual(['3.1', '0.5']);
    expect(toClasses(moveDivider(pair('percent', '33.3%', '17.3%'), 0, 100))).toBe('stripes-[red-500_49.6%,amber-400_1%] stripes-45');
  });
  it('leaves the pair alone when it is narrower than two steps', () => {
    const narrow = pair('percent', '0.2%', '0.2%');
    expect(widths(moveDivider(narrow, 0, 100))).toEqual(['0.2%', '0.2%']);
    expect(widths(moveDivider(narrow, 0, -100))).toEqual(['0.2%', '0.2%']);
    expect(moveDivider(narrow, 0, 1)).toBe(narrow);
  });
});

describe('link', () => {
  const any = () => true;
  it.each([DEFAULT, ...EXAMPLES])('$name survives the round trip', ({ state }) => {
    expect(toClasses(fromQuery(toQuery(state), any)!)).toBe(toClasses(state));
  });
  it('is readable and keeps every kind of value', () => {
    expect(toQuery(DEFAULT.state)).toBe('?colors=red-500,amber-400,teal-600&width=4&angle=45');
    const state = { colors: [{ name: 'rgb(1, 2, 3)', width: '10%' }, { name: '#fa9300' }, { name: 'red-500/50' }], unit: 'percent' as const, size: 12, gap: 2.5, angle: 0, repeat: false, margin: false };
    expect(toClasses(fromQuery(toQuery(state), any)!)).toBe(toClasses(state));
  });
  it.each(['', '?colors=', '?colors=nope,red', '?colors=red_wide', '?colors=red_1_2', '?colors=red&angle=999', '?colors=red&angle=x', '?colors=red&gap=-1', '?colors=red&gap=x', `?colors=${'red,'.repeat(60)}red`])(
    'refuses %s', (query) => expect(fromQuery(query, (name) => name === 'red')).toBeUndefined());
});
