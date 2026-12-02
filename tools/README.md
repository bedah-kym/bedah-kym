# README assets

Scripts that draw the SVGs in `../assets` for the profile README.

```sh
cd tools
npm install
npm run build
```

Commit the regenerated files in `../assets`. The build is deterministic: running it with no changes leaves the SVGs byte-for-byte the same.

| Script | Writes | Edit it when |
|---|---|---|
| `build-brand.mjs` | `header-retro.svg`, `rule-dark.svg`, `rule-light.svg`, `ai-mark.svg` | the header tagline (`tag`) or headline, or brand colours change |
| `build-terminal.mjs` | `terminal.svg` | Kazi Core ships a new version (`KAZI_VERSION`), or the session text changes (`lines`) |

Text is turned into SVG paths with [opentype.js](https://github.com/opentypejs/opentype.js) and fonts from [Fontsource](https://fontsource.org/), because GitHub shows SVGs as images, where web fonts don't load. Colours, fonts and the wordmark geometry follow `BRAND.md` in `bedah-kym/devportfolio`.

Two values also live in `../README.md` and need changing by hand: the Kazi Core version in the `~/srv` table, and the header's tagline and headline in its `alt` text.
