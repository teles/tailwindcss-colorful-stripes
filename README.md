<p align="center">
  <img src="https://raw.githubusercontent.com/teles/tailwindcss-colorful-stripes/main/docs/images/logo.png" alt="Colorful Stripes" width="440">
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/tailwindcss-colorful-stripes"><img src="https://img.shields.io/npm/v/tailwindcss-colorful-stripes?color=fb2c36" alt="npm version"></a>
  <a href="https://github.com/teles/tailwindcss-colorful-stripes/actions/workflows/release.yml"><img src="https://github.com/teles/tailwindcss-colorful-stripes/actions/workflows/release.yml/badge.svg" alt="Release"></a>
  <img src="https://img.shields.io/badge/tailwindcss-v4-ffb900" alt="Tailwind CSS v4">
  <a href="https://github.com/teles/tailwindcss-colorful-stripes/blob/main/LICENSE"><img src="https://img.shields.io/badge/license-MIT-009689" alt="MIT license"></a>
</p>

<p align="center"><strong>Striped backgrounds for Tailwind CSS v4, with as many colors as you like.</strong></p>

<p align="center">
  <a href="https://teles.dev.br/tailwindcss-colorful-stripes/">Open the playground</a> ·
  <a href="https://codepen.io/teles/pen/jEwNybL">Try it on CodePen</a> ·
  <a href="#install">Install</a> ·
  <a href="#classes">Classes</a>
</p>

<p align="center">
  <a href="https://teles.dev.br/tailwindcss-colorful-stripes/">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/teles/tailwindcss-colorful-stripes/main/docs/images/demo-dark.webp">
      <img src="https://raw.githubusercontent.com/teles/tailwindcss-colorful-stripes/main/docs/images/demo-light.webp" alt="The playground: dragging widths, turning the angle, picking colors and copying the classes" width="100%">
    </picture>
  </a>
</p>

```html
<div class="stripes-[red-500,amber-400,teal-600] stripes-w-4 stripes-45"></div>
```

- **Any number of colors**, from your theme or from CSS: `red-500`, `brand`, `#fa9300`, `white/50`.
- **Any width**, shared by all the stripes or different for each one.
- **Transparent gaps** between the stripes, to let the background through.
- **Any angle**, repeating or just once.
- **Only CSS**: a gradient, with no JavaScript in the browser and no images.
- **Works with everything in Tailwind**: `hover:`, `dark:`, `md:`, your theme and your prefix.

## Gallery

Click one to open it in the playground, see its classes and make it yours.

<table>
  <tr>
    <td align="center">
      <a href="https://teles.dev.br/tailwindcss-colorful-stripes/?colors=red-600,white&amp;width=6&amp;angle=90"><img src="https://raw.githubusercontent.com/teles/tailwindcss-colorful-stripes/main/docs/images/awning.png" alt="Awning stripes" width="260"></a>
      <strong>Awning</strong>
    </td>
    <td align="center">
      <a href="https://teles.dev.br/tailwindcss-colorful-stripes/?colors=red-600,white&amp;width=4&amp;angle=45"><img src="https://raw.githubusercontent.com/teles/tailwindcss-colorful-stripes/main/docs/images/candy-cane.png" alt="Candy cane stripes" width="260"></a>
      <strong>Candy cane</strong>
    </td>
    <td align="center">
      <a href="https://teles.dev.br/tailwindcss-colorful-stripes/?colors=yellow-400,neutral-900&amp;width=5&amp;angle=45"><img src="https://raw.githubusercontent.com/teles/tailwindcss-colorful-stripes/main/docs/images/caution-tape.png" alt="Caution tape stripes" width="260"></a>
      <strong>Caution tape</strong>
    </td>
  </tr>
  <tr>
    <td align="center">
      <a href="https://teles.dev.br/tailwindcss-colorful-stripes/?colors=red-500,orange-400,yellow-400,green-500,blue-500,purple-500&amp;angle=180"><img src="https://raw.githubusercontent.com/teles/tailwindcss-colorful-stripes/main/docs/images/rainbow.png" alt="Rainbow stripes" width="260"></a>
      <strong>Rainbow</strong>
    </td>
    <td align="center">
      <a href="https://teles.dev.br/tailwindcss-colorful-stripes/?colors=%23c0c0c0,%23c0c000,%2300c0c0,%2300c000,%23c000c0,%23c00000,%230000c0&amp;angle=90"><img src="https://raw.githubusercontent.com/teles/tailwindcss-colorful-stripes/main/docs/images/tv-off-the-air.png" alt="TV off the air stripes" width="260"></a>
      <strong>TV off the air</strong>
    </td>
    <td align="center">
      <a href="https://teles.dev.br/tailwindcss-colorful-stripes/?colors=blue-700_10,amber-50_2,sky-300_3,amber-50_2&amp;width=4&amp;angle=90"><img src="https://raw.githubusercontent.com/teles/tailwindcss-colorful-stripes/main/docs/images/deck-chair.png" alt="Deck chair stripes" width="260"></a>
      <strong>Deck chair</strong>
    </td>
  </tr>
  <tr>
    <td align="center">
      <a href="https://teles.dev.br/tailwindcss-colorful-stripes/?colors=white_5,sky-300_1px&amp;angle=180&amp;margin"><img src="https://raw.githubusercontent.com/teles/tailwindcss-colorful-stripes/main/docs/images/notebook.png" alt="Notebook stripes" width="260"></a>
      <strong>Notebook</strong>
    </td>
    <td align="center">
      <a href="https://teles.dev.br/tailwindcss-colorful-stripes/?colors=amber-400,orange-500,rose-500&amp;width=5&amp;angle=135&amp;once"><img src="https://raw.githubusercontent.com/teles/tailwindcss-colorful-stripes/main/docs/images/retro-sunset.png" alt="Retro sunset stripes" width="260"></a>
      <strong>Retro sunset</strong>
    </td>
    <td align="center">
      <a href="https://teles.dev.br/tailwindcss-colorful-stripes/?colors=%23ffefae,%23a72144,%23a1a39a&amp;width=4&amp;angle=90"><img src="https://raw.githubusercontent.com/teles/tailwindcss-colorful-stripes/main/docs/images/sanzo-wada-no-261.png" alt="Sanzo Wada No. 261 stripes" width="260"></a>
      <strong>Sanzo Wada No. 261</strong>
    </td>
  </tr>
</table>

## Install

```bash
npm install -D tailwindcss-colorful-stripes
```

Then add it to your CSS, after Tailwind:

```css
@import "tailwindcss";
@plugin "tailwindcss-colorful-stripes";
```

## Classes

| Class | What it does |
|---|---|
| `stripes-[red-500,white]` | Stripes in these colors. Without a width, they share the background equally |
| `stripes-w-4`, `stripes-w-1/4`, `stripes-w-[10%]` | Width of each stripe; the pattern repeats |
| `stripes-gap-4`, `stripes-gap-px` | Transparent gap after each stripe, with the same values as the width |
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

### Gaps

```html
<div class="stripes-[sky-300_1px] stripes-gap-5 stripes-180"></div>
```

One color and a gap are enough for ruled paper. When the stripes share the background equally, the gaps are taken from the total. A pattern that repeats also ends with a gap; `stripes-once-*` only has them between the stripes.

### Angle

As in any CSS gradient, the angle is the direction in which the colors advance, not the slope of the stripes: `stripes-90` makes vertical stripes, and `stripes-180` makes horizontal ones. Percentages are measured along that direction.

### Two layers

An element has one set of stripes, and `before:` gives it another. This is the notebook of the gallery, with its red margin:

```html
<div class="relative
            stripes-[white_5,sky-300_1px] stripes-180
            before:absolute before:inset-0
            before:stripes-once-[transparent_10,rose-400_1px] before:stripes-90"></div>
```

## Share what you made

The address of the playground keeps up with every change, so you can bookmark it or send it to someone:

```text
https://teles.dev.br/tailwindcss-colorful-stripes/?colors=red-500,amber-400,teal-600&width=4&angle=45
```

## Alternatives

Stripes in CSS are not new, and one of these may suit you better:

- **Tailwind CSS on its own**: `bg-[repeating-linear-gradient(...)]` is enough for a pattern you use once. You write each color stop by hand.
- [@designbycode/tailwindcss-stripes](https://github.com/designbycode/tailwindcss-stripes): animated stripes in one color, made for Tailwind CSS v3.
- [tailwindcss-gradients](https://github.com/benface/tailwindcss-gradients): linear, radial and conic gradients, also repeating, with the colors named in the config. Archived.
- [webspe.net](https://webspe.net/tools/en/stripe/): a visual editor for stripes, if you only need the CSS.
- [web-toolbox.dev](https://web-toolbox.dev/en/tools/css-background-pattern-generator): stripes, dots and grids in two colors, as CSS or Tailwind CSS.

## Development

```bash
pnpm install
pnpm test
pnpm playground
```

The playground compiles every change with the real Tailwind and this plugin, in the browser. `pnpm record` makes the images of this page again, from the playground itself.

## Credits

Inspired by [Kitty Giraudel's Sass mixin](https://css-tricks.com/striped-background-gradients/) from 2013. Born as [idea #46](https://awesome-ideas.dev/ideas/colorful-stripes/) on Awesome Ideas.

## License

[MIT](https://github.com/teles/tailwindcss-colorful-stripes/blob/main/LICENSE)
