# getvbstools.com

Static site for VBS Tools, published by GitHub Pages through a GitHub Action.

## How it works
- **All the content** (texts EN/FR, links, images, prices, sections, software list) lives in `content/site.json`.
- `assets/render.js` turns it into pages. The same file is used by the build (`node _build/build.mjs`) and by the editor.
- `.github/workflows/pages.yml` rebuilds and publishes the site on every change to `main`.

## Editing (no code)
Open **getvbstools.com/admin/** (protected by Cloudflare Access):
- click a text in the preview and type, in the language selected at the top (FR / EN);
- click an image to replace it, a button to change its text, link and style;
- hover a section to move, hide, duplicate, delete it or add a new one after it;
- **Logiciels** tab: add, reorder, hide or delete a software, its colours, icon, status, preview, download and buy links;
- **Site** tab: social links, common texts (buttons, menu, footer, 404) and the Google title / description of the page;
- **Publier** sends the changes to GitHub (images into `assets/uploads/`); the site is live 1–2 minutes later.

The first time, **GitHub** asks for a fine-grained token limited to this repository (Contents: read and write, Actions: read-only). It is kept only in that browser.

Drafts are kept in the browser until published; ↶ / ↷ undo and redo, **Tout annuler** goes back to the live version.

## Local build
`node _build/build.mjs` (Node 18+). `VBS_BASE=/getvbstools/ node _build/build.mjs` for a copy served from github.io.
