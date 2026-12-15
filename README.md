# ODDLY® — Object 001 Web Experience

Built with React, TypeScript, Vite, Tailwind CSS, Framer Motion (`LazyMotion` + `domAnimation`), Lenis smooth scroll, and a Web Audio sprite system. Matches [hero_reference_2560x1440.png](hero_reference_2560x1440.png) and [ODDLY_Brand_Guidelines_v1.pdf](ODDLY_Brand_Guidelines_v1.pdf).

## Project Structure

```text
public/
  audio/               # A minor pentatonic hardware audio sprite (.webm opus + .m4a aac)
  fonts/               # Self-hosted WOFF2 fonts (Archivo Black, Inter, IBM Plex Mono)
  images/              # Optimized AVIF, WebP, and PNG product & macro renders
  textures/            # Tileable 512px light grain overlay (noise_light_tile_512.png)
  favicon.ico          # Brand icons
src/
  assets/
    graphics/          # Cleaned vector graphics from 03_graphics/
    logo/              # Cleaned ODDLY® wordmarks & marks from 01_logo/
  audio/
    soundEngine.ts     # Lazy-loaded Web Audio sprite player, AnalyserNode, StereoPanner
  components/
    BagDrawer.tsx      # Interactive Bag counter panel (ESC-closable, data-lenis-prevent)
    FixedProductStage.tsx # Hero entrance, 1-viewport scroll scrub, orbit split, pointer parallax
    GrainOverlay.tsx   # Fixed full-viewport noise texture overlay
    Header.tsx         # Scroll hide/show header, static wordmark, SOUND toggle, rolling BAG digits
    Hero.tsx           # Hero composition, split-line reveal, Scramble, telemetry & ticker
    MaterialStudy.tsx  # Section 2: Warm White circle wipe, parallax macros, pointer crosshair
    ObjectSpec.tsx     # Section 3: Interactive hotspots, macro crossfade, count-up spec table
    ProductCursor.tsx  # 12px->56px Warm White ring cursor (DRAG / OPEN / TURN IT UP)
    RevealPrimitives.tsx # Reusable RuleReveal, ImageClipReveal, and NumberCountUp
    ScrambleText.tsx   # Accessible letter-scramble reveal & hover effect
    SoundLabFooter.tsx # Section 4 AnalyserNode waveform + Section 5 wordmark, marquee & PAUSE MOTION
  context/
    MotionControlContext.tsx # OS reduced motion + user PAUSE MOTION + Lenis smooth scroll bridge
    SoundContext.tsx   # Sound OFF/ON state (localStorage), volume, hero reignite
  styles/
    fonts.css          # @font-face declarations + metric-matched fallback overrides
    tokens.css         # Single source of truth for color, typography & motion tokens
    index.css          # Tailwind CSS entry, @theme binding, base, marquee & slider styles
  App.tsx              # Root layout wrapped in LazyMotion, MotionConfig, Sound & Motion providers
```

## Design & Motion Tokens

All color, typography, line weight, grain, and motion tokens live in **`src/styles/tokens.css`** (and `@theme` in **`src/styles/index.css`**):
- Colors: `--color-electric-blue`, `--color-signal-orange`, `--color-warm-white`, `--color-carbon`, `--color-deep-blue`, `--color-burnt-orange`
- Easing: `--ease-out` (`cubic-bezier(0.16, 1, 0.3, 1)`), `--ease-inout` (`cubic-bezier(0.65, 0, 0.35, 1)`)
- Durations: `--duration-micro` (150ms), `--duration-ui` (300ms), `--duration-reveal` (800ms), `--duration-wipe` (800ms), `--duration-hero` (2200ms)

## Scripts

- `npm run dev` — Start local Vite dev server
- `npm run build` — Typecheck (`tsc -b`) and build optimized production bundle in `dist/`
- `npm run preview` — Preview production build locally

## Site routes

- `/` is the ODDLY homepage.
- `/objects` and `/objects/object-001` open the collection and product experience. The product page uses the V4 WebP sequence in `public/images/object-001/orbit` and provides both a scroll-controlled view and an angle slider.
- `/sound-lab`, `/process`, `/about`, and `/contact` are standalone pages.
- `/bag` keeps saved items in the browser. `/checkout` collects launch interest for the current concept.

The contact and launch forms post to `/api/enquiries`. Both `npm run dev` and `npm run preview` run that endpoint and write submissions to `.oddly-data/enquiries.jsonl`. Set `ODDLY_INBOX_DIR` to use a separate private, persistent storage directory. A static deployment of `dist/` needs an equivalent server endpoint and a fallback to `index.html` for the page routes. Form records are stored for follow-up. Payment and email delivery require live service integrations.

## GitHub Pages

Choose **GitHub Actions** as the Pages source, then run **Publish to GitHub Pages**. The workflow builds with the Pages URL and repository path, creates HTML for each route, and generates canonical URLs, social metadata, structured data and a sitemap. A build without `ODDLY_SITE_URL` uses `noindex` for local review. To enable forms on Pages, set the repository Actions variable `ODDLY_ENQUIRIES_URL` to a hosted HTTPS endpoint that accepts the same JSON contract and allows requests from the Pages origin. Forms show an unavailable state until that URL is configured.
