import plugin, { type PluginAPI } from 'tailwindcss/plugin';
import { toCss } from './gradient.js';
import { parseStripes, parseWidth } from './parse.js';

const ANGLE = /^-?(\d+\.?\d*|\.\d+)(deg|turn|rad|grad)$/;
const isNumber = (text: string) => /^\d+(\.\d+)?$/.test(text);

type Values = NonNullable<NonNullable<Parameters<PluginAPI['matchUtilities']>[1]>['values']>;
/** Tailwind's own type rejects any object literal that has `__BARE_VALUE__`, hence the cast. */
const values = (bare: Values['__BARE_VALUE__'], named: Record<string, string> = {}) => ({ ...named, __BARE_VALUE__: bare }) as Values;

const colorfulStripes: ReturnType<typeof plugin> = plugin(({ addBase, matchUtilities, theme }) => {
  const isThemeColor = (name: string) => /^[\w-]+$/.test(name) && typeof theme(`colors.${name}`) === 'string';
  const stripes = (list: string, once: boolean) => {
    const parsed = parseStripes(list, isThemeColor);
    return parsed ? toCss(parsed, { once }) : [];
  };

  // Keeps the width, the gap and the angle of an element from leaking into striped elements inside it.
  addBase({
    '@property --stripes-w': { syntax: '"*"', inherits: 'false' },
    '@property --stripes-gap': { syntax: '"*"', inherits: 'false' },
    '@property --stripes-angle': { syntax: '"*"', inherits: 'false' },
  });

  matchUtilities(
    // `stripes-45` and `stripes-[30deg]` set the angle; `stripes-[red-500,white]` sets the colors.
    { stripes: (value) => (ANGLE.test(value) ? { '--stripes-angle': value } : stripes(value, false)) },
    { values: values(({ value }) => (isNumber(value) ? `${value}deg` : undefined)) },
  );
  matchUtilities({ 'stripes-once': (value) => stripes(value, true) });
  matchUtilities(
    { 'stripes-w': (value) => ({ '--stripes-w': value }), 'stripes-gap': (value) => ({ '--stripes-gap': value }) },
    {
      values: values(({ value, fraction }) => {
        if (fraction) return /^\d+\/[1-9]\d*$/.test(fraction) ? `calc(${fraction} * 100%)` : undefined;
        return isNumber(value) ? parseWidth(value) : undefined;
      }, { px: '1px' }),
    },
  );
});

export default colorfulStripes;
