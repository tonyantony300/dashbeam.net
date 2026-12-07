# Self-hosted fonts

Loaded by `src/app/fonts.js` through `next/font/local`, so builds never depend on Google Fonts responding.

| File | Source | Weight axis |
| --- | --- | --- |
| `HankenGrotesk-wght400-600.woff2` | `google/fonts` `ofl/hankengrotesk/HankenGrotesk[wght].ttf` | 400 to 600 |
| `GeistMono-wght400-500.woff2` | `google/fonts` `ofl/geistmono/GeistMono[wght].ttf` | 400 to 500 |

Both are licensed under the SIL Open Font License 1.1 (`OFL-*.txt`). Every glyph is kept, so all scripts the fonts cover still render.

## Regenerate

Needs fonttools with brotli (`brew install fonttools`).

```sh
curl -sSfLo HankenGrotesk.ttf "https://github.com/google/fonts/raw/main/ofl/hankengrotesk/HankenGrotesk%5Bwght%5D.ttf"
curl -sSfLo GeistMono.ttf "https://github.com/google/fonts/raw/main/ofl/geistmono/GeistMono%5Bwght%5D.ttf"
fonttools varLib.instancer HankenGrotesk.ttf wght=400:600 -o h.ttf
fonttools varLib.instancer GeistMono.ttf wght=400:500 -o g.ttf
pyftsubset h.ttf --unicodes='*' --layout-features='*' --flavor=woff2 --output-file=HankenGrotesk-wght400-600.woff2
pyftsubset g.ttf --unicodes='*' --layout-features='*' --flavor=woff2 --output-file=GeistMono-wght400-500.woff2
```

If you widen a weight range, update `weight` in `src/app/fonts.js` to match.
