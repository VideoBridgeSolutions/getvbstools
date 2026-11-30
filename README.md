# getvbstools.com — VBS Tools site

Static site (no build step needed to host). Pages:

- `/` — VBS Tools home (software catalogue)
- `/pixel2pixel/` — Pixel2Pixel product page
- `/powercue/`, `/vbs-timer/`, `/vbs-timeline/` — product pages
- `404.html`, `CNAME` (getvbstools.com)

## Publish on GitHub Pages

This build has **no CNAME**: the site is served at https://videobridgesolutions.github.io/getvbstools/ .
When getvbstools.com is bought, rebuild with `python3 _build/build_vbstools.py` (adds CNAME, 404 links at `/`) and follow the steps below.


1. Create a public repository, for example `VideoBridgeSolutions/getvbstools`, and push the contents of this folder at its root.
2. Repository → Settings → Pages → Source: *Deploy from a branch*, branch `main`, folder `/ (root)`.
3. Custom domain: `getvbstools.com` (the `CNAME` file already holds it), then tick **Enforce HTTPS** once the certificate is issued.
4. At Cloudflare (DNS of getvbstools.com):
   - `CNAME` `www` → `videobridgesolutions.github.io` (DNS only, grey cloud)
   - apex `getvbstools.com`: `A` records → 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153 (DNS only)

## Edit content

Products, statuses, texts (EN / FR) and download links live in `_build/build_vbstools.py` (`PRODUCTS`).
Run `python3 _build/build_vbstools.py` to regenerate the pages. A product with no `download` URL shows « Ask for access » (Instagram).
The Pixel2Pixel page is generated from `_build/template.html`.
