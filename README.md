<p align="center">
  <img src="src/assets/logo/oddly_wordmark_blue.svg" width="180" alt="ODDLY">
</p>

<h1 align="center">Object 001</h1>

<p align="center">A portable speaker concept in Signal Orange aluminium and frosted glass.</p>

![Object 001 in the studio, with its perforated orange grille and engraved glass end cap](public/images/object-001/social.jpg)

ODDLY’s first audio object is presented through a scroll-driven 360° turntable, an exploded assembly and an interactive Sound Lab. The V4 model’s grille has 1,161 through-holes, each with a chamfered edge.

## Object study

| Material | Assembly |
| --- | --- |
| ![Macro showing the metal around the grille perforations](public/images/object-001/grille.webp) | ![Exploded view showing the grille, liner, controls, seals and glass caps](public/images/object-001/exploded.webp) |
| Anodised aluminium, chamfered perforations and a dark acoustic liner. | Separate caps, seals and controls from the V4 Blender model. |

![Object 001 beside a notebook, showing its carry loop and recessed USB-C port](public/images/object-001/desk.webp)

## Explore the site

| Page | What you’ll find |
| --- | --- |
| `/` · `/objects/` | The ODDLY homepage and collection. |
| `/objects/object-001/` | 72 rendered WebP frames, a manual angle slider and the exploded assembly. |
| `/sound-lab/` | The ODDLY signature motif, pitch controls and a live waveform. |
| `/process/` · `/about/` | The design process and the brand behind the object. |
| `/contact/` · `/bag/` · `/checkout/` | Enquiries, a browser-saved bag and launch updates. |

## Run locally

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
```

Run `npm run build` to create the site in `dist/`. Use `npm run preview` to check that build locally. The project uses React, TypeScript, Vite, Tailwind CSS, Framer Motion, Lenis and Web Audio.

## Publish to GitHub Pages

Set the Pages source to **GitHub Actions**, then run **Publish to GitHub Pages** from the Actions tab. The workflow builds for the repository’s base path and generates a separate HTML entry point for each route, page descriptions, canonical URLs, social previews, structured data and a sitemap. Local builds with no `ODDLY_SITE_URL` request `noindex`.

Local contact and launch submissions go to `.oddly-data/enquiries.jsonl`. Use `ODDLY_INBOX_DIR` to choose a separate private storage directory. To enable those forms on GitHub Pages, set the repository Actions variable `ODDLY_ENQUIRIES_URL` to a hosted HTTPS endpoint that accepts the same JSON payload and allows requests from the Pages origin. Object 001 is a concept, and checkout is currently a launch-interest form.
