# dashbeam.net

The website for [DashBeam](https://github.com/tonyantony300/dashbeam) (formerly AltSendme), a free, open-source app that sends files of any size straight from one device to another, encrypted, with no accounts and no cloud in between.

Live at **[dashbeam.net](https://dashbeam.net)** in 9 languages.

![DashBeam home page](docs/screenshots/home-light.jpg)

| Dark mode | Compare |
| --- | --- |
| ![Home page in dark mode](docs/screenshots/home-dark.jpg) | ![Comparison table](docs/screenshots/compare.jpg) |

| Downloads | Under the hood |
| --- | --- |
| ![Downloads page](docs/screenshots/downloads.jpg) | ![Under the hood article](docs/screenshots/under-the-hood.jpg) |

| Mobile | Mobile, dark |
| --- | --- |
| ![Home page on a phone](docs/screenshots/mobile-light.jpg) | ![Compare page on a phone in dark mode](docs/screenshots/mobile-dark.jpg) |

## Pages

| Route | What it is |
| --- | --- |
| `/` | Landing page: hero with the download button for the visitor's OS, ways to send, partners, platforms, video explainer, features, comparison table, community, FAQ |
| `/downloads` | Every build of v0.7.3 for macOS, Windows, Linux and Android, plus the CLI and the web app |
| `/compare` | How DashBeam compares with LocalSend, Blip, Magic Wormhole and PairDrop, with a page for each |
| `/compare/<rival>` | Data-driven pages against WeTransfer, Google Drive, Dropbox, AirDrop, email and Telegram (English) |
| `/under-the-hood` | A long-form article with interactive figures on how the peer-to-peer transfer works (English) |
| `/contact`, `/privacy` | Contact form and privacy policy |

Every page is prerendered at build time (148 static pages), including a styled 404.

## Stack

- [Next.js 16](https://nextjs.org) App Router with React 19
- [Tailwind CSS v4](https://tailwindcss.com), configured in `src/app/globals.css`
- [next-intl](https://next-intl.dev) for 9 locales: en, de, fr, ru, ja, zh, ko, it, th
- [next-themes](https://github.com/pacocoursey/next-themes) for light and dark mode
- [Base UI](https://base-ui.com) primitives (menus, accordion) and [Lucide](https://lucide.dev) icons
- Deployed on [Vercel](https://vercel.com) through the Vercel OSS program

## Getting started

Requires Node.js 20.9 or newer and [pnpm](https://pnpm.io).

```bash
git clone https://github.com/tonyantony300/dashbeam.net.git
cd dashbeam.net
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000). Other scripts: `pnpm build`, `pnpm start` and `pnpm lint`.

## Project structure

```
src/
  app/
    [locale]/          one folder per route; layout.js is the root layout
    global-not-found.js  static 404 for URLs that match no route
    globals.css        design tokens, utilities and Tailwind theme
    fonts.js           Hanken Grotesk and Geist Mono (next/font)
  components/          page sections, PageHero, Section, Header, Footer
    mocks/             the drawn app mock-ups used instead of screenshots
    under-the-hood/    article parts and interactive figures
    ui/                Base UI primitives (button, menu, accordion, ...)
  constants/           download links and sizes, survey flag
  content/             rival comparison data, privacy policy
  lib/                 SEO helpers, sitemap dates, tx() translation helper
locales/               one JSON catalogue per language
scripts/               maintenance scripts (sitemap dates)
```

## Design

The site uses one system across every page, built from "framed sheets":

- Each band of a page is a bordered white sheet (`Section` and the `sheet` utility), stacked at a shared width. A page is a stack of sheets.
- Square corners, hairlines instead of shadows, ink on white, and one copper accent (`--copper`) used sparingly: markers, tags and active states.
- Hanken Grotesk for all text, and Geist Mono only for real data such as versions, file sizes, hashes and commands.
- Light and dark themes come from the same tokens in `globals.css`.

Page openers use `PageHero` and section titles use `SectionOpener`, so headings keep the same scale everywhere.

## Translations

Copy lives in `locales/<locale>.json`. English (`en.json`) is the source of truth.

- Use `t("key")` for existing keys. For new text, `tx(t, "key", "English fallback")` from `src/lib/tx.js` renders the English fallback until the key exists in a catalogue.
- Add new keys to `en.json` first, then translate them into the other 8 catalogues.
- Rival pages (`rivals.*`) are published only in the locales listed for each rival in `src/content/rivals.js`.

## SEO

- Metadata, hreflang alternates and structured data come from `src/lib/seo.js`.
- `sitemap.xml` takes its `lastmod` dates from `src/lib/routeDates.json`. After changing page content, run `node scripts/update-route-dates.mjs` and commit the result.

## Contributing

Contributions are welcome:

1. Fork the repository and create a branch from `main`.
2. Make your change and check it locally with `pnpm dev` and `pnpm lint`.
3. Open a pull request against `main` that explains what you changed and why.

Bugs and feature requests for the app itself belong in the [DashBeam app repository](https://github.com/tonyantony300/dashbeam/issues).

<p align="center">
  Original design contribution by <a href="https://www.linkedin.com/in/shravankumarps/">Sharavan Kumar PS</a>
</p>
