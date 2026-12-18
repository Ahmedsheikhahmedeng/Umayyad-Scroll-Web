# Umayyad Mosque, Damascus

Explore the Umayyad Mosque in **English and Arabic**. Scroll to watch the mosque rise from its floor plan, then open the north gate and walk across the courtyard into the prayer hall.

[Open the English tour](https://ahmedsheikhahmedeng.github.io/Umayyad-Scroll-Web/) · [Open the Arabic tour](https://ahmedsheikhahmedeng.github.io/Umayyad-Scroll-Web/ar.html)

![The English homepage of the Umayyad Mosque tour, showing the courtyard at sunset](public/media/share.jpg)

## Explore the tour

The first film shows how the mosque’s architectural elements fit together. The sequence is an artistic reconstruction of the building as it stands today. A historical timeline traces how the site changed over the centuries.

In the second film, a moving marker on the floor plan follows your route. On-screen annotations point out details such as the ablution fountain and the mosaics above the arches. The photographic guide pairs ten architectural features with descriptions and image credits.

- **Control the films** by scrolling in either direction. Press Space to play or pause. The left and right arrow keys move one second at a time, or one frame when the timeline has focus. With reduced motion enabled, use the playback controls.
- **Switch languages** without losing your place in a film, your selected photo, or the day you are viewing. The Arabic edition uses a right-to-left layout. The site remembers your language in the browser.
- **Plan a visit** with the next prayer time and the daily timetable. The site calculates times using the mosque’s coordinates, the `Asia/Damascus` time zone, and the Muslim World League method. The mosque’s actual calls to prayer and congregational prayer times may differ.

## Run locally

Install Node.js 22 or later and npm. From the project root, run

```sh
npm ci
npm run dev
```

Open the [English homepage](http://127.0.0.1:4478/) or [Arabic homepage](http://127.0.0.1:4478/ar.html).

`npm run dev` builds the site and starts the preview server. After editing source files, run `npm run build` in a second terminal and refresh the browser. To serve an existing build, use `npm start`. To choose another port, run `node scripts/serve.mjs dist --port 4490`.

| Page | English | Arabic |
| --- | --- | --- |
| Home | `index.html` | `ar.html` |
| Architectural reconstruction · 15 seconds | `architecture.html` | `architecture-ar.html` |
| Walking tour · 30 seconds | `tour.html` | `tour-ar.html` |
| History, sources and photography credits | `arsiv.html` | `arsiv-ar.html` |

On either homepage, `#tarihce` takes you to the closed north gate and `#walk` opens the tour. On the history pages, `#kaynaklar` links to written sources and `#photography` to image credits.

## Project structure

The site uses JavaScript, GSAP and Lenis for scrolling and animation, Adhan for prayer times, and esbuild to bundle the static site.

| Path | Purpose |
| --- | --- |
| `src/pages.mjs` | Shared page templates for both languages |
| `src/content.mjs`, `src/reading.mjs`, `src/lang.mjs` | Architecture, history, visitor information and interface translations |
| `src/references.mjs` | Sources by topic and photo credits by filename |
| `src/main.js`, `src/times.js` | Navigation, gallery, language switching, sound and prayer times |
| `src/story.js`, `src/tour-frame.js` | Scroll progress and the north gate animation |
| `src/films.js`, `src/preview.js`, `src/guide.js`, `src/tour-data.mjs` | Video playback, annotations and floor plan tracking |
| `src/styles/` | Site and credits stylesheets |
| `public/` | Videos, images, audio, fonts and license files |
| `scripts/`, `tests/` | Build scripts, preview server, packaging and browser tests |
| `docs/` | Deployment instructions, design notes and the original project brief |

Edit `src/` and `public/`. Each build replaces `dist/` and copies the contents of `public/` into it. Local backups, unused originals, test artifacts and generated archives stay outside the repository.

On portrait screens with WebCodecs, scrolling decodes full-size frames from the original H.264 movies. The player keeps up to ten decoded frames and reuses the download for native playback. Browsers without WebCodecs and visitors using data saver or reduced motion keep native playback. No additional mobile image sequence is needed.

The build reads frame offsets from the two portrait MP4s. Replacement footage should use a single, silent 30 fps AVC track with regular keyframes, no B-frames and fast-start metadata. The build checks the sample layout in `scripts/video-index.mjs`.

## Test

Tests use Playwright with Google Chrome. Each test command builds the site, starts a temporary server on a free port and shuts it down when finished.

| Command | Coverage |
| --- | --- |
| `npm run test:deploy` | Internal links, assets, video byte ranges, 404 responses, metadata and axe accessibility checks |
| `npm run test:story` | Scroll progression, gate animation, language switching and reduced motion |
| `npm run test:languages` | Responsive layouts, Arabic font rendering, translations and standalone films |
| `npm test` | All of the above, plus mobile frame quality, delayed video, the gallery, sound, time zones, prayer times and playback controls |

To also check the mobile player in WebKit, install it with `npx playwright install webkit` and run `WEBKIT=1 node scripts/test.mjs mobile-scroll`.

## Deploy

The [GitHub Pages workflow](.github/workflows/pages.yml) builds and publishes `dist/` on every push to `main`.

For other static hosts, run `npm run build` and publish the contents of `dist/`. Set `SITE_URL` to the public HTTPS base URL before building to generate the sitemap, canonical URLs and social preview links.

To test and package the project, run `npm run release` with `zip` and `unzip` installed. It creates two verified archives.

| Archive | Contents |
| --- | --- |
| `release/Emevi-Camii-Web.zip` | Static files ready to publish |
| `release/Emevi-Camii-Kaynak.zip` | Editable source, assets, documentation, scripts and tests |

See the [deployment guide](docs/DEPLOY.md) for hosting settings and checks to run after publishing.
