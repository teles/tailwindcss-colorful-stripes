import '@fontsource-variable/instrument-sans/index.css';
import '@fontsource/red-hat-mono/400.css';
import './style.css';
import { parseColor } from '../src/parse.js';
import { PALETTE, THEME_COLORS, toCss, toStandalone } from './compile.js';
import { DEFAULT, EXAMPLES, PRESETS, type Example } from './examples.js';
import { fromQuery, moveDivider, readWidth, round, shares, toClasses, toQuery, type State, type Unit } from './state.js';

const $ = <T extends HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
const $$ = (selector: string) => document.querySelectorAll<HTMLElement>(selector);
function el<K extends keyof HTMLElementTagNameMap>(tag: K, props: Record<string, unknown> = {}, ...children: (Node | string)[]): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  Object.assign(node, props);
  node.append(...children);
  return node;
}

const NAMES = new Set([...PALETTE.values()].flat().map((c) => c.name).concat('white', 'black'));
/** A color the browser can paint, or `undefined`. */
function paint(name: string): string | undefined {
  const css = parseColor(name.trim().replace(/_/g, ' '), (n) => NAMES.has(n))?.replace(/--theme\((--color-[\w-]+)\)/, 'var($1)');
  // The browser accepts anything that has a `var()`, so it is checked as if the variable were a color.
  return css && CSS.supports('color', css.replace(/var\(--[\w-]+\)/g, 'red')) ? css : undefined;
}

let state: State = fromQuery(location.search, (name) => !!paint(name)) ?? structuredClone(DEFAULT.state);
let format = 'tailwind';
const generated = document.head.appendChild(el('style'));
document.head.append(el('style', { textContent: await toCss(EXAMPLES.concat(DEFAULT).map((e) => toClasses(e.state)).join(' ')) }));
// The controls show any palette color, even one that no class uses yet.
document.head.append(el('style', { textContent: `:root { ${THEME_COLORS} }` }));

/* What changes with every adjustment. The rows stay, so that typing and dragging are not interrupted. */
let turn = 0;
let saving = 0;
/** Keeps the address up to date, so that it can be shared or saved. It waits for a pause: browsers limit how often it can change. */
function save() {
  clearTimeout(saving);
  saving = window.setTimeout(() => history.replaceState(null, '', address()), 250);
}
const address = () => location.pathname + (toQuery(state) === toQuery(DEFAULT.state) ? '' : toQuery(state)) + location.hash;
async function update() {
  const mine = ++turn;
  const classes = toClasses(state);
  const css = await toCss(classes);
  const code = format === 'css' ? await toStandalone(state) : classes;
  if (mine !== turn) return; // a newer change is on its way
  generated.textContent = css;
  $('#preview').className = classes;
  $('#code').textContent = code;

  save();

  $('#count').textContent = `Stripes: ${state.colors.length}`;
  drawBar();
  for (const b of $$('[data-unit]')) b.ariaPressed = String(b.dataset.unit === state.unit);
  const size = $<HTMLInputElement>('#size');
  const shared = state.unit !== 'equal' && state.colors.some((c) => !c.width);
  Object.assign(size, state.unit === 'percent' ? { min: '1', max: '50', step: '1' } : { min: '0.5', max: '24', step: '0.5' });
  size.disabled = !shared;
  size.value = String(state.size);
  $('#size-text').textContent = state.unit === 'equal' ? 'shared equally' : !shared ? 'set per color' : state.unit === 'percent' ? `${state.size}%` : `${state.size} = ${state.size / 4}rem`;
  $<HTMLInputElement>('#gap').value = String(state.gap);
  $('#gap-text').textContent = state.gap ? `${state.gap} = ${state.gap / 4}rem` : 'none';
  const dial = $('#dial');
  dial.style.rotate = `${state.angle}deg`;
  dial.ariaValueNow = String(state.angle);
  const angle = $<HTMLInputElement>('#angle');
  if (document.activeElement !== angle) angle.value = String(state.angle);
  for (const b of $$('[data-angle]')) b.ariaPressed = String(Number(b.dataset.angle) === state.angle);
  $<HTMLInputElement>('#repeat').checked = state.repeat;
  for (const b of $$('#presets button')) b.ariaPressed = String(b.dataset.classes === classes);
}
function set(change: Partial<State>, { rows = false } = {}) {
  state = { ...state, ...change };
  if (rows) drawRows();
  void update();
}

/* The bar with one block per color. Only what changed is touched, so a divider can be dragged. */
function drawBar() {
  const bar = $('#bar');
  const n = state.colors.length;
  if (bar.children.length !== n * 2 - 1) {
    bar.replaceChildren(...state.colors.flatMap((_, i) => (i ? [divider(i - 1), el('span')] : [el('span')])));
  }
  const all = shares(state);
  all.forEach((share, i) => {
    const block = bar.children[i * 2] as HTMLElement;
    block.style.flexGrow = String(share);
    block.style.background = paint(state.colors[i]!.name) ?? '';
    const next = bar.children[i * 2 + 1];
    if (next) {
      next.ariaValueNow = String(round(share, 0.01));
      next.ariaValueMin = '0';
      next.ariaValueMax = String(round(share + all[i + 1]!, 0.01));
      next.ariaLabel = `Width of ${state.colors[i]!.name}`;
    }
  });
}
function divider(i: number) {
  const node = el('div', { tabIndex: 0, role: 'slider' });
  const move = (from: State, delta: number) => { state = moveDivider(from, i, delta); showWidths(); void update(); };
  node.onpointerdown = (down) => {
    const start = state;
    const total = shares(start).reduce((a, b) => a + b, 0);
    const width = $('#bar').clientWidth;
    node.setPointerCapture(down.pointerId);
    node.onpointermove = (e) => move(start, ((e.clientX - down.clientX) / width) * total);
    node.onlostpointercapture = () => { node.onpointermove = null; };
  };
  node.onkeydown = (e) => {
    const delta = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key];
    if (!delta) return;
    e.preventDefault();
    move(state, state.unit === 'spacing' ? delta / 2 : delta);
  };
  return node;
}

/* One row per color. */
const indexOf = (row: Element) => [...$('#rows').children].indexOf(row);
function showWidths() {
  $$('#rows .width').forEach((input, i) => { (input as HTMLInputElement).value = state.colors[i]!.width ?? ''; });
}
// The error line is shared, so an input only clears it when the shown message is its own.
let failing: HTMLInputElement | null = null;
function fail(input: HTMLInputElement, message: string) {
  input.ariaInvalid = String(!!message);
  if (message) failing = input;
  else if (input !== failing) return;
  else failing = null;
  $('#error').textContent = message;
}
function drawRows() {
  failing = null;
  $('#error').textContent = '';
  $('#rows').replaceChildren(...state.colors.map((color) => {
    const row = el('li');
    const handle = el('button', { type: 'button', className: 'handle', textContent: '⠿', ariaLabel: `Move ${color.name}`, title: 'Drag, or use the arrow keys' });
    const swatch = el('button', { type: 'button', className: 'swatch', ariaLabel: `Choose a color instead of ${color.name}` });
    const name = el('input', { className: 'name', value: color.name, ariaLabel: 'Color', spellcheck: false, autocapitalize: 'off' });
    const width = el('input', { className: 'width', value: color.width ?? '', placeholder: 'auto', ariaLabel: `Width of ${color.name}`, spellcheck: false, autocapitalize: 'off' });
    const remove = el('button', { type: 'button', className: 'remove', textContent: '×', ariaLabel: `Remove ${color.name}`, disabled: state.colors.length === 1 });
    swatch.style.background = paint(color.name) ?? '';

    const change = (part: Partial<State['colors'][number]>) => { const i = indexOf(row); set({ colors: state.colors.with(i, { ...state.colors[i]!, ...part }) }); };
    const rename = () => {
      const background = paint(name.value);
      if (!background) return fail(name, 'Use a Tailwind color, such as red-500, or any CSS color.');
      fail(name, '');
      swatch.style.background = background;
      change({ name: name.value.trim() });
    };
    name.oninput = rename;
    width.oninput = () => {
      const value = readWidth(width.value);
      if (value === undefined) return fail(width, 'Use a spacing step (4), a percentage (10%) or a CSS length (2rem).');
      fail(width, '');
      change({ width: value ?? undefined });
    };
    remove.onclick = () => { const i = indexOf(row); set({ colors: state.colors.toSpliced(i, 1) }, { rows: true }); ($('#rows').children[Math.min(i, state.colors.length - 1)]!.querySelector('.name') as HTMLElement).focus(); };
    swatch.onclick = () => openPalette(swatch, (picked) => { name.value = picked; rename(); });

    // The neighbors move around the dragged row: moving the row itself would lose the pointer.
    const swap = (by: 1 | -1) => {
      const i = indexOf(row), other = $('#rows').children[i + by];
      if (!other) return;
      if (by === 1) row.before(other); else row.after(other);
      const colors = [...state.colors];
      [colors[i], colors[i + by]] = [colors[i + by]!, colors[i]!];
      set({ colors });
    };
    handle.onpointerdown = (down) => {
      handle.setPointerCapture(down.pointerId);
      row.classList.add('moving');
      handle.onpointermove = (e) => {
        const { previousElementSibling: up, nextElementSibling: below } = row;
        if (up && e.clientY < up.getBoundingClientRect().bottom - 8) swap(-1);
        else if (below && e.clientY > below.getBoundingClientRect().top + 8) swap(1);
      };
      handle.onlostpointercapture = () => { handle.onpointermove = null; row.classList.remove('moving'); };
    };
    handle.onkeydown = (e) => {
      if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
      e.preventDefault();
      swap(e.key === 'ArrowUp' ? -1 : 1);
    };
    row.append(handle, swatch, name, width, remove);
    return row;
  }));
}

/* Tailwind's palette. */
const palette = $('#palette');
let pick = (_: string) => {};
const paletteButton = (name: string) => {
  const button = el('button', { type: 'button', title: name, ariaLabel: name, onclick: () => { palette.hidePopover(); pick(name); } });
  button.style.background = `var(--color-${name})`;
  return button;
};
palette.append(...[...PALETTE.values()].map((shades) => el('div', {}, ...shades.map((c) => paletteButton(c.name)))), el('div', {}, paletteButton('white'), paletteButton('black')));
function openPalette(from: HTMLElement, onPick: typeof pick) {
  pick = onPick;
  palette.showPopover();
  const at = from.getBoundingClientRect(), box = palette.getBoundingClientRect();
  palette.style.left = `${Math.max(8, Math.min(at.left, innerWidth - box.width - 8))}px`;
  palette.style.top = `${Math.max(8, Math.min(at.bottom + 6, innerHeight - box.height - 8))}px`;
}

/* The other controls. */
const random = <T>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)]!;
const HUES = [...PALETTE.keys()];
const anyColor = () => `${random(HUES)}-${random([200, 300, 400, 500, 600, 700])}`;
$('#add').onclick = () => set({ colors: [...state.colors, { name: anyColor() }] }, { rows: true });
for (const b of $$('[data-unit]')) b.onclick = () => {
  const unit = b.dataset.unit as Unit;
  if (unit === state.unit) return;
  // Widths in the old unit would not mix well with the new one.
  set({ unit, size: unit === 'percent' ? 10 : 4, colors: state.colors.map(({ name }) => ({ name })) }, { rows: true });
};
$('#size').oninput = (e) => set({ size: Number((e.target as HTMLInputElement).value) });
$('#gap').oninput = (e) => set({ gap: Number((e.target as HTMLInputElement).value) });
$('#repeat').onchange = (e) => set({ repeat: (e.target as HTMLInputElement).checked });
const turnTo = (angle: number) => set({ angle: ((Math.round(angle) % 360) + 360) % 360 });
for (const b of $$('[data-angle]')) b.onclick = () => turnTo(Number(b.dataset.angle));
$('#angle').oninput = (e) => { const { value } = e.target as HTMLInputElement; if (value) turnTo(Number(value)); };
$('#angle').onblur = () => void update();
const dial = $('#dial');
dial.onpointerdown = (down) => {
  const box = dial.parentElement!.getBoundingClientRect();
  const x = box.left + dial.offsetLeft - dial.parentElement!.offsetLeft + dial.offsetWidth / 2, y = box.top + box.height / 2;
  const follow = (e: PointerEvent) => {
    const angle = (Math.atan2(e.clientX - x, y - e.clientY) * 180) / Math.PI;
    turnTo(e.shiftKey ? angle : round(angle, 5));
  };
  dial.setPointerCapture(down.pointerId);
  follow(down);
  dial.onpointermove = follow;
  dial.onlostpointercapture = () => { dial.onpointermove = null; };
};
dial.onkeydown = (e) => {
  const delta = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageUp: 15, PageDown: -15 }[e.key];
  if (!delta) return;
  e.preventDefault();
  turnTo(state.angle + delta);
};
$('#surprise').onclick = () => {
  const unit = random(['equal', 'spacing', 'spacing', 'percent'] as const);
  set({
    colors: Array.from({ length: random([2, 3, 3, 4, 5]) }, () => ({ name: anyColor() })),
    unit, size: unit === 'percent' ? random([5, 8, 10, 12]) : random([1, 2, 3, 4, 6, 8]), gap: random([0, 0, 0, 0, 1, 2]), angle: random([0, 30, 45, 60, 90, 120, 135, 150]), repeat: true, margin: false,
  }, { rows: true });
};

/* Presets, examples, copying and the theme. */
const load = (example: Example) => set(structuredClone(example.state), { rows: true });
$('#presets').append(...PRESETS.map((e) => {
  const button = el('button', { type: 'button', onclick: () => load(e) }, el('span', { className: toClasses(e.state) }), e.short ?? e.name);
  button.dataset.classes = toClasses(e.state);
  return button;
}));
async function copy(button: HTMLElement, text: string) {
  let done = 'Copied';
  try { await navigator.clipboard.writeText(text); } catch { done = 'Could not copy'; }
  const before = button.dataset.label ??= button.textContent!;
  button.textContent = done;
  setTimeout(() => { button.textContent = before; }, 1500);
}
$('.cards').append(...EXAMPLES.map((e) => {
  const classes = toClasses(e.state);
  const copyButton = el('button', { type: 'button', className: 'small', textContent: 'Copy', ariaLabel: `Copy the classes of ${e.name}`, onclick: () => copy(copyButton, classes) });
  const open = el('button', { type: 'button', className: 'small dark', textContent: 'Open in editor', ariaLabel: `Open ${e.name} in the editor`, onclick: () => { load(e); $('.editor').scrollIntoView({ block: 'start' }); } });
  return el('article', {}, el('div', { className: `swatch-box ${e.frame ?? ''}` }, el('div', { className: classes })), el('div', { className: 'actions' }, open, copyButton), el('h3', { textContent: e.name }), el('code', {}, ...classes.split(' ').flatMap((c) => [el('span', { textContent: c }), ' '])));
}));
for (const b of $$('[data-copy]')) b.onclick = () => copy(b, $(b.dataset.copy!).textContent!);
$('#share').onclick = () => copy($('#share'), location.origin + location.pathname + toQuery(state));
for (const b of $$('[data-format]')) b.onclick = () => {
  format = b.dataset.format!;
  for (const other of $$('[data-format]')) other.ariaPressed = String(other === b);
  void update();
};
const isDark = () => (document.documentElement.dataset.theme ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')) === 'dark';
const nameTheme = () => { $('#theme').textContent = isDark() ? 'Light' : 'Dark'; $('#theme').ariaLabel = `Switch to the ${isDark() ? 'light' : 'dark'} theme`; };
$('#theme').onclick = () => {
  const theme = isDark() ? 'light' : 'dark';
  document.documentElement.dataset.theme = theme;
  try { localStorage.theme = theme; } catch { /* private window */ }
  nameTheme();
};
nameTheme();
drawRows();
await update();
