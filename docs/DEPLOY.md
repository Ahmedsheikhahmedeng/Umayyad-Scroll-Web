# Deployment guide

## Publish a prebuilt archive

Extract `release/Emevi-Camii-Web.zip` into the document root of a static host. The top level should contain `index.html`, `ar.html`, `media/`, `fonts/` and `licenses/`. The deployed site runs without Node.js.

The archive is about 75 MiB. Check that your host accepts individual files of at least 32 MiB. The largest video is about 31 MiB.

A portable build works without a domain and contains no local preview URLs. When the build knows the public origin, it also generates canonical URLs, alternate language tags, social preview image URLs and a sitemap. Visitors can switch languages in either build.

## Build for a domain

Use Node.js 22 or later and npm. Replace the example address with the HTTPS origin of your site.

```sh
npm ci
SITE_URL=https://example.org npm run build
```

Publish the contents of `dist/` at the root of a domain or subdomain. Leave paths, query strings and fragments out of `SITE_URL`.

To run the full test suite and produce both the deployment and source archives, install Google Chrome, `zip` and `unzip`, then run

```sh
SITE_URL=https://example.org npm run release
```

## Build from GitHub

| Setting | Value |
| --- | --- |
| Production branch | `main` |
| Project root | Repository root |
| Node.js version | `22` |
| Install command | `npm ci` |
| Build command | `npm run build` |
| Publish directory | `dist` |

Include development dependencies during installation because the build uses esbuild. The repository includes a [Netlify configuration](../netlify.toml).

The build uses `SITE_URL` first. If it is unset, the build checks `URL` on Netlify or `VERCEL_PROJECT_PRODUCTION_URL` on Vercel. Rebuild after configuring a custom domain.

## Verify the deployment

- Open `/` and `/ar.html`. Check the Arabic fonts and right-to-left layout.
- Scroll down from `/ar.html#tarihce` to open the north gate, then scroll back to close it. Seek to different points in both films.
- Check that `/arsiv-ar.html#kaynaklar` and `/arsiv.html#photography` open the correct lists.
- Confirm that an unknown path returns `404.html` with HTTP status 404. Avoid a catch-all redirect to the homepage.
- For a build with a public origin, confirm that `/robots.txt` points to `/sitemap.xml` and that the sitemap lists eight content pages.
- Verify that the server serves MP4 files as `video/mp4` and returns `206 Partial Content` for byte-range requests.

Run these checks against the published domain. The expected status codes are 200, 206 and 404, in that order.

```sh
SITE_URL=https://example.org
curl -sSI "$SITE_URL/ar.html"
curl -sS -D - -o /dev/null -r 0-1023 "$SITE_URL/media/umayyad-tour-desktop.mp4"
curl -sSI "$SITE_URL/missing/page"
```

Keep the last working deployment archive before publishing an update. To roll back, restore its contents to the same document root.
