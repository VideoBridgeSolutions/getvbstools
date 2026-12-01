# getvbstools.com — VBS Tools site

Static site (no build step needed to host). Pages:

- `/` — VBS Tools home (software catalogue)
- `/pixel2pixel/` — Pixel2Pixel product page
- `/powercue/`, `/vbs-timer/`, `/vbs-timeline/` — product pages
- `404.html`, `CNAME` (getvbstools.com)

## Publish on GitHub Pages

1. Create a public repository, for example `VideoBridgeSolutions/getvbstools`, and push the contents of this folder at its root.
2. Repository → Settings → Pages → Source: *Deploy from a branch*, branch `main`, folder `/ (root)`.
3. Custom domain: `getvbstools.com` (the `CNAME` file already holds it), then tick **Enforce HTTPS** once the certificate is issued.
4. At Cloudflare (DNS of getvbstools.com):
   - `CNAME` `www` → `videobridgesolutions.github.io` (DNS only, grey cloud)
   - apex `getvbstools.com`: `A` records → 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153 (DNS only)

## Edit content

Products, statuses, texts (EN / FR) and download links live in `_build/build_vbstools.py` (`PRODUCTS`).
Run `python3 _build/build_vbstools.py` to regenerate the pages. A product with no `download` URL shows « Ask for access » (Instagram).
All pages, the Pixel2Pixel page included, come from `_build/build_vbstools.py` (`P2P_FEATS`, `P2P_FAQ`, `P2P_VERSION`, `P2P_BUY`).
Look and motion live in `assets/site.css` and `assets/site.js` (LED wall hero, live app mock-ups, EN / FR switch).

## Editing the texts (no code)
Open `/admin/` on the site (getvbstools.com/admin/). Click any text in the page preview, change the French and English versions, then **Download textes.json** and upload it to the `content/` folder of this repository (Add file → Upload files → Commit). The site picks it up in 1–2 minutes.
- Each text is identified by a key (`data-k`) made from its original English wording; the same wording used in several places changes everywhere at once.
- `content/textes.json` is applied in the browser on every page; running `_build/build_vbstools.py` also bakes it into the HTML (originals kept in `data-oen` / `data-ofr`, so removing a key restores the original).
- Not editable from /admin/: product names, platform lines, prices and the app previews.
