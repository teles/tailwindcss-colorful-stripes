# tailwindcss-colorful-stripes

Striped backgrounds for Tailwind CSS v4, with as many colors as you like. **[Try it in the playground](https://teles.dev.br/tailwindcss-colorful-stripes/)**, then copy the classes.

```html
<div class="stripes-[red-500,amber-400,teal-600] stripes-w-4 stripes-45"></div>
```

## Install

```bash
npm install -D tailwindcss-colorful-stripes
```

```css
@import "tailwindcss";
@plugin "tailwindcss-colorful-stripes";
```

## Classes

| Class | What it does |
|---|---|
| `stripes-[red-500,white]` | Stripes in these colors. Without a width, they share the background equally |
| `stripes-w-4`, `stripes-w-1/4`, `stripes-w-[10%]` | Width of each stripe; the pattern repeats |
| `stripes-45`, `stripes-[0.25turn]` | Angle. The default is 45 degrees |
| `stripes-once-[red-500,white]` | Does not repeat; the rest is transparent |

Variants work as usual: `hover:stripes-90`, `dark:stripes-[zinc-800,zinc-900]`, `md:stripes-w-8`.

### Colors

Separate colors with commas and write `_` instead of a space.

- Theme colors, including yours: `red-500`, `white`, `brand`
- CSS colors: `tomato`, `#fa9300`, `rgb(250_147_0)`, `var(--my-color)`, `transparent`
- Opacity: `red-500/50`

A list with a mistake, such as `rde-500`, generates no CSS.

### A width for each color

```html
<div class="stripes-[red-500_10%,amber-400_4,teal-600]"></div>
```

A plain number is a step of the spacing scale, as in `w-4`. Colors without a width use `stripes-w-*` or share what is left.

### Angle

As in any CSS gradient, the angle is the direction in which the colors advance, not the slope of the stripes: `stripes-90` makes vertical stripes, and `stripes-180` makes horizontal ones. Percentages are measured along that direction.

## Development

```bash
pnpm install
pnpm test
pnpm playground
```

The playground compiles every change with the real Tailwind and this plugin, in the browser.

## Credits

Inspired by [Kitty Giraudel's Sass mixin](https://css-tricks.com/striped-background-gradients/) from 2013. Born as [idea #46](https://awesome-ideas.dev/ideas/colorful-stripes/) on Awesome Ideas.

## License

MIT
