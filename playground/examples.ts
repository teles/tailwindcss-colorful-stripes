import type { State } from './state.js';

export interface Example { name: string; short?: string; state: State; /** Classes of the box around the stripes. */ frame?: string }
const make = (colors: string, rest: Partial<State>): State => ({
  colors: colors.split(',').map((c) => { const [name = '', width] = c.split(' '); return width ? { name, width } : { name }; }),
  unit: 'equal', size: 4, gap: 0, angle: 45, repeat: true, margin: false, ...rest,
});

export const DEFAULT: Example = { name: 'Default', state: make('red-500,amber-400,teal-600', { unit: 'spacing' }) };
export const EXAMPLES: Example[] = [
  { name: 'Awning', state: make('red-600,white', { unit: 'spacing', size: 6, angle: 90 }) },
  { name: 'Candy cane', state: make('red-600,white', { unit: 'spacing' }) },
  { name: 'Caution tape', short: 'Caution', state: make('yellow-400,neutral-900', { unit: 'spacing', size: 5 }) },
  { name: 'Rainbow', state: make('red-500,orange-400,yellow-400,green-500,blue-500,purple-500', { angle: 180 }) },
  { name: 'Italian flag', state: make('green-600,white,red-600', { angle: 90 }) },
  // The seven SMPTE color bars, at 75% intensity.
  { name: 'TV off the air', short: 'TV', state: make('#c0c0c0,#c0c000,#00c0c0,#00c000,#c000c0,#c00000,#0000c0', { angle: 90 }) },
  { name: 'Deck chair', state: make('blue-700 10,amber-50 2,sky-300 3,amber-50 2', { unit: 'spacing', angle: 90 }) },
  { name: 'Progress bar', state: make('teal-500,teal-600', { unit: 'spacing', size: 2 }), frame: 'bar' },
  { name: 'Notebook', state: make('white 5,sky-300 1px', { angle: 180, margin: true }) },
  { name: 'Subtle panel', short: 'Subtle', state: make('neutral-100,white', { unit: 'spacing', size: 3, angle: 135 }) },
  { name: 'Retro sunset', state: make('amber-400,orange-500,rose-500', { unit: 'spacing', size: 5, angle: 135, repeat: false }), frame: 'cream' },
  { name: 'Sanzo Wada No. 261', short: 'Wada 261', state: make('#ffefae,#a72144,#a1a39a', { unit: 'spacing', angle: 90 }) },
  { name: 'Watermelon', state: make('red-500,lime-100 1,green-700 3', { angle: 180 }) },
  { name: 'Bacon', state: make('red-800 3,rose-200 1,red-700 2,orange-100 2,red-900 1,rose-300 1', { angle: 100 }) },
  { name: 'Barber pole', state: make('red-600,white,blue-700,white', { unit: 'spacing' }) },
  // The blue stripe is twice as wide as the others.
  { name: 'Thai flag', state: make('red-600,white,blue-900 33.34%,white,red-600', { angle: 180 }) },
];
export const PRESETS = [DEFAULT, ...EXAMPLES.filter((e) => ['Awning', 'Caution tape', 'Rainbow', 'TV off the air', 'Sanzo Wada No. 261', 'Subtle panel'].includes(e.name))];
