// VBS Tools — page renderer, shared by the build (Node, _build/build.mjs) and the visual editor (/admin/).
// Everything shown on the site comes from content/site.json. Texts are { en, fr }: the page carries English,
// site.js swaps to French through data-fr. In edit mode every editable thing carries data-p (its path in
// site.json) and every section data-sec, so the editor can find what was clicked.

const E = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const SVG = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const DL = SVG('<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/>');
const ARR = SVG('<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>');
export const ICONS = {
  grid: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/>',
  out: '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>',
  wand: '<path d="m15 4-11 11 5 5 11-11z"/><path d="M14 5l5 5"/><path d="M5 3v4M3 5h4M19 15v4M17 17h4"/>',
  data: '<path d="M4 6h16M4 12h16M4 18h10"/><circle cx="18" cy="18" r="2"/>',
  bolt: '<path d="M13 2 3 14h9l-1 8 10-12h-9z"/>',
  lib: '<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/>',
  cube: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/>',
  proj: '<circle cx="9" cy="13" r="3"/><path d="M12 12h8a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h2"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
  file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>',
  phone: '<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 18h2"/>',
  off: '<path d="M12 2v10"/><path d="M5.6 6.6a8 8 0 1 0 12.8 0"/>',
  mac: '<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8"/><path d="M12 17v4"/>',
  win: '<rect x="3" y="3" width="8" height="8"/><rect x="13" y="3" width="8" height="8"/><rect x="3" y="13" width="8" height="8"/><rect x="13" y="13" width="8" height="8"/>',
  star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
};
const SHAPES = ['M2 2h7v16H2z', 'M2 2h16v7H2z', 'M2 2h7v7H2z', 'M2 2h16L2 18z', 'M2 2h8L2 18z', 'M18 18L2 18A16 16 0 0 1 18 2z'];

// ---- what the editor can add, with a starting content (also used to show the section names) ----
const T = (en, fr) => ({ en, fr: fr == null ? en : fr });
const LINK = (en, fr, url = '#', style = 'pri', icon = '') => ({ label: T(en, fr), url, style, icon });
export const SECTION_TYPES = {
  text: { name: 'Titre et texte', make: () => ({ type: 'text', eyebrow: T('Section', 'Section'), title: T('A new section', 'Une nouvelle section'), lead: T('Write something here.', 'Écrivez quelque chose ici.'), buttons: [] }) },
  videos: { name: 'Didacticiels (vidéos YouTube)', make: () => ({ type: 'videos', eyebrow: T('Tutorials', 'Didacticiels'), title: T('Learn it in a few minutes', 'Prise en main en quelques minutes'), lead: T('', ''), items: [T('Getting started', 'Premiers pas'), T('Preparing a show', 'Préparer un show'), T('Going live', 'Passer en direct')].map((title) => ({ url: '', title, duration: '' })) }) },
  gallery: { name: 'Galerie de captures', make: () => ({ type: 'gallery', eyebrow: T('Screenshots', 'Captures'), title: T('See it in action', 'En situation'), lead: T('', ''), cols: 3, items: [1, 2, 3].map(() => ({ image: 'assets/p2p/wiring.jpg', caption: T('Caption', 'Légende') })) }) },
  image: { name: 'Image ou capture animée', make: () => ({ type: 'shot', image: 'assets/p2p/wiring.jpg', alt: T('Image', 'Image'), caption: T('Caption', 'Légende'), captions: [] }) },
  features: { name: 'Cartes de fonctions', make: () => ({ type: 'features', eyebrow: T('Features', 'Fonctions'), title1: T('A title', 'Un titre'), title2: T('in colour.', 'en couleur.'), lead: T('', ''), items: [{ icon: 'star', title: T('Feature', 'Fonction'), text: T('Describe it.', 'Décrivez-la.'), pro: false }, { icon: 'check', title: T('Feature', 'Fonction'), text: T('Describe it.', 'Décrivez-la.'), pro: false }, { icon: 'bolt', title: T('Feature', 'Fonction'), text: T('Describe it.', 'Décrivez-la.'), pro: false }] }) },
  rows: { name: 'Texte + image en alternance', make: () => ({ type: 'rows', eyebrow: T('New', 'Nouveau'), title: T('What’s new', 'Nouveautés'), rows: [{ tag: T('Tag', 'Étiquette'), title: T('A title', 'Un titre'), text: T('Some text.', 'Du texte.'), shapes: false, ticks: [T('A point', 'Un point')], image: 'assets/p2p/shapes.jpg', alt: T('Image', 'Image') }] }) },
  pricing: { name: 'Tarifs', make: () => ({ type: 'pricing', eyebrow: T('Pricing', 'Tarifs'), title1: T('Buy it once.', 'Achetez-le une fois.'), title2: T('Keep it.', 'Gardez-le.'), lead: T('', ''), plans: [{ name: T('Licence'), amount: T('0 €'), small: null, ribbon: null, highlight: true, ticks: [T('A point', 'Un point')], button: LINK('Buy', 'Acheter', '#', 'red') }], note: null, note_link: null }) },
  downloads: { name: 'Téléchargements', make: () => ({ type: 'downloads', eyebrow: T('Download', 'Télécharger'), title: T('Get it', 'Téléchargez-le'), lead: T('', ''), cards: [{ icon: 'mac', title: T('macOS'), text: T('', ''), button: LINK('Download', 'Télécharger', '#', 'pri', 'dl') }, { icon: 'win', title: T('Windows'), text: T('', ''), button: LINK('Download', 'Télécharger', '#', 'pri', 'dl') }] }) },
  faq: { name: 'Questions (FAQ)', make: () => ({ type: 'faq', eyebrow: T('FAQ'), title: T('Questions', 'Questions'), items: [{ q: T('A question?', 'Une question ?'), a: T('The answer.', 'La réponse.') }] }) },
  pillars: { name: 'Trois colonnes', make: () => ({ type: 'pillars', eyebrow: T('About', 'À propos'), title1: T('A title', 'Un titre'), title2: T('in colour', 'en couleur'), items: [1, 2, 3].map((n) => ({ num: '0' + n, title: T('Title', 'Titre'), text: T('Text.', 'Texte.') })) }) },
  cta: { name: 'Bandeau d’appel (contact)', make: () => ({ type: 'cta', title: T('A question?', 'Une question ?'), text: T('Write to us.', 'Écrivez-nous.'), buttons: [LINK('Contact us', 'Nous contacter', '#', 'pri')] }) },
  works: { name: 'Compatible avec', make: () => ({ type: 'works', label: T('Works with', 'Compatible avec'), items: ['Resolume Arena', 'Pixelhue'] }) },
  cues: { name: 'Liste des fonctions (Q1, Q2…)', product: true, make: () => ({ type: 'cues', eyebrow: T('The running order', 'La conduite'), title: T('What it does, cue by cue', 'Ce qu’il fait, cue par cue') }) },
  rider: { name: 'Fiche technique', product: true, make: () => ({ type: 'rider', eyebrow: T('Tech rider', 'Fiche technique') }) },
  others: { name: 'Les autres logiciels', make: () => ({ type: 'others', eyebrow: T('In the same control room', 'Dans la même régie'), title: T('More VBS Tools', 'Les autres outils VBS') }) },
  tiles: { name: 'Cartes des logiciels', home: true, make: () => ({ type: 'tiles' }) },
  scenes: { name: 'Présentation de chaque logiciel', home: true, make: () => ({ type: 'scenes' }) },
};
export const SECTION_NAMES = { hero_home: 'Haut de page (accueil)', product_hero: 'Haut de page (logiciel)', shot: 'Image', ...Object.fromEntries(Object.entries(SECTION_TYPES).map(([k, v]) => [k, v.name])) };
export const newProduct = () => ({
  id: 'nouveau-logiciel', name: 'Nouveau logiciel', icon: 'assets/icons/vbs-tools.png', status: 'soon', mock: 'image', image: 'assets/p2p/wiring.jpg', ac: '#4F6BFF', ac2: '#2EE6C1', hidden: true,
  kick: T('Category', 'Catégorie'), tag: T('One line about it', 'Une ligne pour le présenter'), punch: T('A punchline.', 'Une accroche.'), desc: T('A description.', 'Une description.'),
  pts: [T('A first point', 'Un premier point')], stats: [{ v: T('1'), l: T('key figure', 'chiffre clé') }], plat: 'macOS · Windows', download: '', access_url: '', buy: [],
  page: { title: 'Nouveau logiciel · VBS Tools', desc: '', nav: null, sections: [{ type: 'product_hero', note: null }, SECTION_TYPES.cues.make(), SECTION_TYPES.rider.make(), SECTION_TYPES.others.make(), { type: 'cta', title: T('Ready for your next show?', 'Prêt pour votre prochain show ?'), text: T('Try it on a real job.', 'Essayez-le sur un vrai job.'), buttons: [LINK('Instagram @vbs.tools', 'Instagram @vbs.tools', 'https://www.instagram.com/vbs.tools/', 'ghost')], product_actions: true }] },
});

export function renderPage(site, pageId, opts = {}) {
  const ED = !!opts.edit, root = opts.root != null ? opts.root : '';
  const S = site.settings, LB = site.labels;
  const prods = site.products.map((p, i) => ({ p, i })).filter((x) => ED || !x.p.hidden);
  const P = (path) => (ED && path ? ` data-p="${path}"` : '');
  const K = (kind) => (ED ? ` data-kind="${kind}"` : '');
  const url = (u) => E(!u ? '#' : /^(https?:|mailto:|tel:|#|\/)/.test(u) ? u : root + u);
  const src = (u) => E(opts.asset && opts.asset(u) ? opts.asset(u) : !u ? '' : /^(https?:|data:)/.test(u) ? u : root + u);
  const t = (v, path, tag = 'span', cls = '', attrs = '') => (v == null ? '' : `<${tag}${cls ? ` class="${cls}"` : ''}${attrs}${P(path)} data-fr="${E(v.fr != null ? v.fr : v.en)}">${E(v.en)}</${tag}>`);
  const plain = (s, path, tag = 'span', cls = '') => `<${tag}${cls ? ` class="${cls}"` : ''}${P(path)}${K('plain')}>${E(s)}</${tag}>`;
  const accent = (p) => `--ac:${E(p.ac)};--ac2:${E(p.ac2)}`;
  const link = (l, path, extraCls = '') => {
    if (!l) return '';
    if (l.style === 'link') return `<a class="lnk${extraCls}" href="${url(l.url)}"${P(path)}${K('link')}>${t(l.label, path + '.label')}</a>`;
    return `<a class="btn ${E(l.style || 'pri')}${extraCls}" href="${url(l.url)}"${P(path)}${K('link')}>${l.icon === 'dl' ? DL : ''}${t(l.label, path + '.label')}${l.icon === 'arr' ? ARR : ''}</a>`;
  };
  const buttons = (arr, path) => (arr || []).map((l, i) => link(l, `${path}.${i}`)).join('');
  const chip = (p, i) => t(LB['status_' + p.status] || LB.status_soon, ED ? `labels.status_${p.status}` : '', 'span', 'st ' + E(p.status));
  // a picture, an animated GIF or a video clip (.mp4 / .webm: plays muted, in a loop, like an animated capture)
  const isVid = (v) => /\.(mp4|webm|mov)(\?|$)/i.test(String(v || ''));
  const img = (path, value, alt, altPath, attrs = '') => isVid(value)
    ? `<video src="${src(value)}" autoplay muted loop playsinline preload="metadata" aria-label="${E(alt ? alt.en : '')}"${P(path)}${K('image')}></video>`
    : `<img src="${src(value)}" alt="${E(alt ? alt.en : '')}"${attrs}${P(path)}${K('image')}>`;
  const mock = (p, i, size = '') => (p.mock === 'image' || !p.mock)
    ? `<div class="mock ${size} mock-img" style="${accent(p)}">${img(`products.${i}.image`, p.image, null)}</div>`
    : `<div class="mock ${size}" data-mock="${E(p.mock)}" style="${accent(p)}" aria-hidden="true"></div>`;
  const icon = (p, i, alt = '') => img(`products.${i}.icon`, p.icon, alt ? { en: alt } : null);
  const actions = (p, i, more = true) => {
    const a = [];
    const dl = p.download ? (p.status === 'beta' ? LB.download_beta : LB.download) : LB.ask_access;
    const href = p.download || p.access_url || S.access_url || S.instagram;
    a.push(`<a class="btn pri" href="${url(href)}"${P(`products.${i}`)}${K('prodbtn')}>${DL}${t(dl, ED ? (p.download ? (p.status === 'beta' ? 'labels.download_beta' : 'labels.download') : 'labels.ask_access') : '')}</a>`);
    (p.buy || []).forEach((b, j) => a.push(`<a class="btn red" href="${url(b.url)}"${P(`products.${i}.buy.${j}`)}${K('link')}>${t(b.label, `products.${i}.buy.${j}.label`)}</a>`));
    if (more) a.push(`<a class="btn ghost" href="${root}${E(p.id)}/">${t(LB.discover, 'labels.discover')}${ARR}</a>`);
    return a.join('');
  };
  const secHd = (s, sp, big = true) => `<div class="sec-hd rv">${t(s.eyebrow, sp + '.eyebrow', 'p', 'eyebrow')}${s.title1 || s.title2
    ? `<h2${big ? ' class="big"' : ''}>${t(s.title1, sp + '.title1')} ${t(s.title2, sp + '.title2', 'span', 'grad')}</h2>`
    : t(s.title, sp + '.title', 'h2', big ? 'big' : '')}${s.lead && (s.lead.en || s.lead.fr || ED) ? t(s.lead, sp + '.lead', 'p', 'lead') : ''}${paras(s, sp)}</div>`;
  const anchor = (s) => (s.anchor ? ` id="${E(s.anchor)}"` : '');
  const paras = (s, sp) => (s.paras || []).map((x, j) => t(x, `${sp}.paras.${j}`, 'p', 'lead para')).join('');

  // ---- sections ----
  const R = {
    hero_home(s, sp) {
      const reel = s.reel ? `<div class="reel" aria-hidden="true"><div class="monitor">${prods.map(({ p, i }, n) => `<div class="reel-it${n === 0 ? ' on' : ''}" style="${accent(p)}">${mock(p, i)}</div>`).join('')}</div>
    <div class="reel-nav">${prods.map(({ p, i }, n) => `<span class="${n === 0 ? 'on' : ''}" style="${accent(p)}"><img src="${src(p.icon)}" alt="">${E(p.name)}</span>`).join('')}</div></div>` : '';
      return `<section class="hero2 split"${anchor(s)}>${s.cover ? '<canvas class="cover" id="stage" aria-hidden="true"></canvas><div class="cover-shade" aria-hidden="true"></div>' : ''}<div class="hero-bg" aria-hidden="true"></div><div class="in">
  <div class="h2-txt">${t(s.eyebrow, sp + '.eyebrow', 'p', 'eyebrow')}
  <h1>${t(s.title1, sp + '.title1')} ${t(s.title2, sp + '.title2', 'span', 'grad')}</h1>
  ${t(s.lead, sp + '.lead', 'p', 'lead')}${paras(s, sp)}
  <div class="cta"${P(sp + '.buttons')}${K('buttons')}>${buttons(s.buttons, sp + '.buttons')}</div></div>
  ${reel}
</div></section>`;
    },
    tiles(s, sp) {
      return `<section class="band first"${anchor(s)}><div class="in">${s.eyebrow || s.title || (s.paras || []).length ? secHd(s, sp, false) : ''}<div class="tiles">${prods.map(({ p, i }, n) => `<a class="tile rv${p.hidden ? ' is-hidden' : ''}" href="${root}${E(p.id)}/" style="${accent(p)};--d:${n * 70}ms">
  <div class="tile-mock">${mock(p, i, 'mini')}</div>
  <div class="tile-bd"><div class="tile-hd">${icon(p, i)}<div>${plain(p.name, `products.${i}.name`, 'h3')}${t(p.kick, `products.${i}.kick`, 'span', 'kick')}</div>${chip(p, i)}</div>
  ${t(p.tag, `products.${i}.tag`, 'p', 'tile-p')}<span class="more">${t(LB.learn_more, 'labels.learn_more')}${ARR}</span></div></a>`).join('')}</div></div></section>`;
    },
    works(s, sp) {
      const items = (s.items || []).map((m, j) => plain(m, `${sp}.items.${j}`)).join('');
      return `<div class="works"${anchor(s)}><div class="in">${t(s.label, sp + '.label', 'b')}<p>${items}</p>${paras(s, sp)}</div></div>`;
    },
    scenes(s, sp) {
      return ((s.paras || []).length ? `<section class="band"><div class="in"><div class="sec-hd">${paras(s, sp)}</div></div></section>` : '') + prods.map(({ p, i }, n) => `<section class="scene${n % 2 ? ' rev' : ''}${p.hidden ? ' is-hidden' : ''}" style="${accent(p)}" id="s-${E(p.id)}"><div class="in">
  <div class="sc-txt rv">
    <div class="sc-id">${icon(p, i, p.name + ' icon')}<div>${plain(p.name, `products.${i}.name`, 'h2')}${t(p.tag, `products.${i}.tag`, 'p', 'mut')}</div></div>
    ${t(p.desc, `products.${i}.desc`, 'p', 'sc-desc')}
    <ul class="ticks">${(p.pts || []).slice(0, 3).map((x, j) => t(x, `products.${i}.pts.${j}`, 'li')).join('')}</ul>
    <div class="sc-meta">${chip(p, i)}${plain(p.plat, `products.${i}.plat`, 'span', 'plat')}</div>
    <div class="cta">${actions(p, i)}</div>
  </div>
  <div class="sc-mock rv" style="--d:100ms"><div class="monitor">${mock(p, i)}</div></div>
</div></section>`).join('\n');
    },
    pillars(s, sp) {
      return `<section class="band about"${anchor(s)}><div class="in">${secHd(s, sp, false)}
  <div class="cols3">${(s.items || []).map((it, j) => `<div class="pillar rv" style="--d:${j * 70}ms">${plain(it.num, `${sp}.items.${j}.num`, 'span', 'pn')}${t(it.title, `${sp}.items.${j}.title`, 'h3')}${t(it.text, `${sp}.items.${j}.text`, 'p')}</div>`).join('')}</div>
</div></section>`;
    },
    text(s, sp) {
      return `<section class="band"${anchor(s)}><div class="in">${secHd(s, sp)}${(s.buttons || []).length ? `<div class="cta"${P(sp + '.buttons')}${K('buttons')}>${buttons(s.buttons, sp + '.buttons')}</div>` : ''}</div></section>`;
    },
    cta(s, sp, ctx) {
      let btns = buttons(s.buttons, sp + '.buttons');
      if (s.product_actions && ctx.p) btns = actions(ctx.p, ctx.i, false) + btns;
      return `<section class="endband"${anchor(s)}><div class="in rv"><div class="eb-box">
  <div>${t(s.title, sp + '.title', 'h2')}${t(s.text, sp + '.text', 'p', 'lead')}${paras(s, sp)}</div>
  <div class="cta"${P(sp + '.buttons')}${K('buttons')}>${btns}</div>
</div></div></section>`;
    },
    product_hero(s, sp, { p, i }) {
      const note = s.note ? `<p class="ver">${t(s.note.text, sp + '.note.text')} ${plain(s.note.value, sp + '.note.value', 'b')}</p>` : '';
      return `<section class="phero" style="${accent(p)}"${anchor(s)}><div class="haze" aria-hidden="true"><i></i><i></i></div><div class="in ph-grid">
  <div class="ph-txt">
    <div class="ph-id">${icon(p, i, p.name + ' icon')}${t(p.kick, `products.${i}.kick`, 'span', 'kick')}${chip(p, i)}</div>
    ${plain(p.name, `products.${i}.name`, 'h1', 'mega')}
    ${t(p.punch, `products.${i}.punch`, 'p', 'ph-punch')}
    ${t(p.desc, `products.${i}.desc`, 'p', 'lead')}${paras(s, sp)}
    <div class="cta">${actions(p, i, false)}</div>
    ${note}
    ${plain(p.plat, `products.${i}.plat`, 'p', 'plat')}
  </div>
  <div class="ph-mock"><div class="monitor tilt">${mock(p, i, 'big')}</div></div>
</div>
<div class="in"><div class="stats">${(p.stats || []).map((st, j) => `<div class="stat">${t(st.v, `products.${i}.stats.${j}.v`, 'b')}${t(st.l, `products.${i}.stats.${j}.l`)}</div>`).join('')}</div></div></section>`;
    },
    shot(s, sp, ctx) {
      const caps = (s.captions || []).length ? `<div class="caps">${s.captions.map((c, j) => `<p class="rv" style="--d:${j * 80}ms">${t(c.title, `${sp}.captions.${j}.title`, 'b')} ${t(c.text, `${sp}.captions.${j}.text`)}</p>`).join('')}</div>` : '';
      return `<section class="band shotband" style="${ctx.p ? accent(ctx.p) : ''}"${anchor(s)}><div class="in"><figure class="frame glow rv">${img(sp + '.image', s.image, s.alt, '', ' loading="lazy"')}${s.caption ? t(s.caption, sp + '.caption', 'figcaption') : ''}</figure>${caps}${(s.paras || []).length ? `<div class="sec-hd" style="margin:28px 0 0">${paras(s, sp)}</div>` : ''}</div></section>`;
    },
    cues(s, sp, { p, i }) {
      return `<section class="band" style="${accent(p)}"${anchor(s)}><div class="in">${secHd(s, sp)}
  <ol class="cues">${(p.pts || []).map((x, j) => `<li class="cue rv" style="--d:${j * 60}ms"><span class="q">Q${j + 1}</span>${t(x, `products.${i}.pts.${j}`, 'span', 'cue-t')}<span class="go" aria-hidden="true">GO</span></li>`).join('')}</ol>
</div></section>`;
    },
    rider(s, sp, { p, i }) {
      return `<section class="band rider" style="${accent(p)}"${anchor(s)}><div class="in rv"><div class="rider-box"><div>${t(s.eyebrow, sp + '.eyebrow', 'p', 'eyebrow')}${plain(p.name, `products.${i}.name`, 'h2')}${t(p.tag, `products.${i}.tag`, 'p', 'mut')}${paras(s, sp)}</div>
<dl><div>${t(LB.rider_platform, 'labels.rider_platform', 'dt')}<dd>${plain(p.plat, `products.${i}.plat`)}</dd></div><div>${t(LB.rider_status, 'labels.rider_status', 'dt')}<dd>${chip(p, i)}</dd></div></dl>
<div class="cta">${actions(p, i, false)}</div></div></div></section>`;
    },
    others(s, sp, ctx) {
      const list = prods.filter((x) => !ctx.p || x.p.id !== ctx.p.id);
      return `<section class="band"${anchor(s)}><div class="in">${secHd(s, sp, false)}<div class="tiles three">${list.map(({ p: q, i: k }) => `<a class="tile sm rv" href="${root}${E(q.id)}/" style="${accent(q)}"><div class="tile-bd"><div class="tile-hd">${icon(q, k)}<div>${plain(q.name, `products.${k}.name`, 'h3')}${t(q.kick, `products.${k}.kick`, 'span', 'kick')}</div>${ARR}</div>${t(q.punch, `products.${k}.punch`, 'p', 'tile-p')}</div></a>`).join('')}</div></div></section>`;
    },
    features(s, sp, ctx) {
      return `<section class="band" style="${ctx.p ? accent(ctx.p) : ''}"${anchor(s)}><div class="in">${secHd(s, sp)}
  <div class="fgrid">${(s.items || []).map((it, j) => `<div class="fcard rv" style="--d:${(j % 3) * 70}ms"><div class="ico"${P(`${sp}.items.${j}.icon`)}${K('icon')}>${SVG(ICONS[it.icon] || ICONS.star)}</div>${t(it.title, `${sp}.items.${j}.title`, 'h3')}${t(it.text, `${sp}.items.${j}.text`, 'p')}${it.pro ? '<span class="pro">Pro</span>' : ''}</div>`).join('')}</div>
</div></section>`;
    },
    rows(s, sp, ctx) {
      const chips = SHAPES.map((d) => `<span><svg viewBox="0 0 20 20" aria-hidden="true"><rect x="2" y="2" width="16" height="16" rx="1.5" fill="none" stroke="#5a6699"/><path d="${d}" fill="#dfe9f2"/></svg></span>`).join('');
      return `<section class="band new" style="${ctx.p ? accent(ctx.p) : ''}"${anchor(s)}><div class="in">${secHd(s, sp)}
${(s.rows || []).map((r, j) => `<div class="row${j % 2 ? ' rev' : ''}">
    <div class="txt rv">${t(r.tag, `${sp}.rows.${j}.tag`, 'span', 'tag')}${t(r.title, `${sp}.rows.${j}.title`, 'h3')}${t(r.text, `${sp}.rows.${j}.text`, 'p', 'mut')}${r.shapes ? `<div class="chips">${chips}</div>` : ''}
      <ul class="ticks">${(r.ticks || []).map((x, m) => t(x, `${sp}.rows.${j}.ticks.${m}`, 'li')).join('')}</ul></div>
    <figure class="frame glow rv" style="--d:120ms">${img(`${sp}.rows.${j}.image`, r.image, r.alt, '', ' loading="lazy"')}</figure>
  </div>`).join('\n')}
</div></section>`;
    },
    pricing(s, sp, ctx) {
      return `<section class="band price" style="${ctx.p ? accent(ctx.p) : ''}"${anchor(s)}><div class="in">${secHd(s, sp)}
  <div class="plans">${(s.plans || []).map((pl, j) => `<div class="plan${pl.highlight ? ' hi' : ''} rv" style="--d:${j * 100}ms">${pl.ribbon ? t(pl.ribbon, `${sp}.plans.${j}.ribbon`, 'div', 'ribbon') : ''}${t(pl.name, `${sp}.plans.${j}.name`, 'h3')}<div class="amt">${t(pl.amount, `${sp}.plans.${j}.amount`)}${pl.small ? ' ' + t(pl.small, `${sp}.plans.${j}.small`, 'small') : ''}</div>
    <ul class="ticks">${(pl.ticks || []).map((x, m) => t(x, `${sp}.plans.${j}.ticks.${m}`, 'li')).join('')}</ul>${link(pl.button, `${sp}.plans.${j}.button`)}</div>`).join('')}</div>
  ${s.note || s.note_link ? `<p class="note">${t(s.note, sp + '.note')} ${link(s.note_link, sp + '.note_link')}</p>` : ''}
</div></section>`;
    },
    downloads(s, sp, ctx) {
      return `<section class="band dl" style="${ctx.p ? accent(ctx.p) : ''}"${anchor(s)}><div class="in">${secHd(s, sp)}
  <div class="dlg">${(s.cards || []).map((c, j) => `<div class="fcard rv" style="--d:${j * 80}ms"><div class="ico"${P(`${sp}.cards.${j}.icon`)}${K('icon')}>${SVG(ICONS[c.icon] || ICONS.file)}</div>${t(c.title, `${sp}.cards.${j}.title`, 'h3')}${t(c.text, `${sp}.cards.${j}.text`, 'p')}${link(c.button, `${sp}.cards.${j}.button`)}</div>`).join('')}</div>
</div></section>`;
    },
    gallery(s, sp, ctx) {
      const cols = Math.max(1, Math.min(4, +s.cols || 3));
      return `<section class="band" style="${ctx.p ? accent(ctx.p) : ''}"${anchor(s)}><div class="in">${s.eyebrow || s.title ? secHd(s, sp) : ''}
  <div class="gal" style="--cols:${cols}">${(s.items || []).map((it, j) => `<figure class="frame glow rv" style="--d:${(j % cols) * 70}ms">${img(`${sp}.items.${j}.image`, it.image, it.caption, '', ' loading="lazy"')}${it.caption && (it.caption.en || it.caption.fr || ED) ? t(it.caption, `${sp}.items.${j}.caption`, 'figcaption') : ''}</figure>`).join('')}</div>
</div></section>`;
    },
    videos(s, sp, ctx) {
      // YouTube links → clickable thumbnails (played in a window on the page); no link yet → « coming soon » card
      const ytId = (u) => { const m = String(u || '').match(/(?:youtu\.be\/|[?&]v=|\/shorts\/|\/embed\/|\/live\/)([\w-]{11})/); return m ? m[1] : ''; };
      return `<section class="band" style="${ctx.p ? accent(ctx.p) : ''}"${anchor(s)}><div class="in">${secHd(s, sp)}
  <div class="yts">${(s.items || []).map((it, j) => { const id = ytId(it.url); const ip = `${sp}.items.${j}`;
        return `<${id ? `a href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener" data-yt="${id}"` : 'div'} class="yt rv${id ? '' : ' soon'}" style="--d:${(j % 3) * 70}ms"><span class="yt-th"${P(ip)}${K('video')}${id ? ` style="background-image:url(https://i.ytimg.com/vi/${id}/hqdefault.jpg)"` : ''}>${id ? '<i class="yt-play" aria-hidden="true"></i>' : t(LB.status_soon, 'labels.status_soon', 'em')}${it.duration ? `<b class="yt-d">${E(it.duration)}</b>` : ''}</span>${t(it.title, `${ip}.title`, 'span', 'yt-t')}</${id ? 'a' : 'div'}>`; }).join('')}</div>
</div></section>`;
    },
    faq(s, sp) {
      return `<section class="band faq"${anchor(s)}><div class="in">${secHd(s, sp)}
  <div class="faqs rv">${(s.items || []).map((it, j) => `<details${ED ? ' open' : ''}>${t(it.q, `${sp}.items.${j}.q`, 'summary')}${t(it.a, `${sp}.items.${j}.a`, 'p')}</details>`).join('')}</div>
</div></section>`;
    },
  };

  // ---- page shell ----
  const page = pageId === 'home' ? site.home : pageId === '404' ? null : (site.products.find((p) => p.id === pageId) || {}).page;
  const pIdx = site.products.findIndex((p) => p.id === pageId);
  const ctx = pIdx >= 0 ? { p: site.products[pIdx], i: pIdx } : {};
  const pagePath = pageId === 'home' ? 'home' : `products.${pIdx}.page`;
  const title = pageId === '404' ? 'Page not found — VBS Tools' : page.title;
  const desc = pageId === '404' ? 'VBS Tools' : page.desc;
  const MARK = '<b>VBS</b><i></i><small>TOOLS</small>';
  const navLinks = page && page.nav ? page.nav.map((l, j) => `<a href="${url(l.url)}"${P(`${pagePath}.nav.${j}`)}${K('link')}>${t(l.label, `${pagePath}.nav.${j}.label`)}</a>`).join('')
    : [['#software', 'nav_software'], ['#about', 'nav_about'], ['#contact', 'nav_contact']].map(([h, k]) => `<a href="${root}${h}">${t(LB[k], 'labels.' + k)}</a>`).join('');
  const crumb = ctx.p ? `<span class="sep" aria-hidden="true">/</span><a class="crumb" href="./"><img src="${src(ctx.p.icon)}" alt="">${E(ctx.p.name)}</a>` : '';
  let body;
  if (pageId === '404') {
    body = `<main><section class="hero2"><div class="in"><p class="eyebrow">404</p>${t(LB.notfound_title, 'labels.notfound_title', 'h1')}${t(LB.notfound_text, 'labels.notfound_text', 'p', 'lead')}
<div class="cta"><a class="btn pri big" href="${root || '/'}">${t(LB.notfound_back, 'labels.notfound_back')}${ARR}</a></div></div></section></main>`;
  } else {
    body = '<main id="top">\n' + page.sections.map((s, j) => {
      if (s.hidden && !ED) return '';
      const sp = `${pagePath}.sections.${j}`;
      const fn = R[s.type]; if (!fn) return '';
      let html = fn(s, sp, ctx);
      if (ED) html = `<div class="ed-sec${s.hidden ? ' is-hidden' : ''}" data-sec="${sp}" data-type="${E(s.type)}">${html}</div>`;
      return html;
    }).join('\n') + '\n</main>';
  }
  const footProds = prods.map(({ p, i }) => `<a href="${root}${E(p.id)}/">${E(p.name)}</a>`).join('');
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${opts.baseHref ? `<base href="${E(opts.baseHref)}">\n` : ''}<title>${E(title)}</title>
<meta name="description" content="${E(desc)}">
<meta name="theme-color" content="#05070e">
<meta property="og:title" content="${E(title)}">
<meta property="og:description" content="${E(desc)}">
<link rel="icon" href="${root}assets/icons/vbs-tools.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700;800;900&family=Geist+Mono:wght@500;700&display=swap">
<link rel="stylesheet" href="${root}assets/site.css${opts.ver ? '?v=' + opts.ver : ''}">
</head>
<body class="${pageId === 'home' ? 'home' : 'prod'}">
<header class="nav" id="nav"><div class="in">
  <a class="mark" href="${root || './'}" aria-label="VBS Tools">${MARK}</a>${crumb}
  <nav class="links" aria-label="Sections">${navLinks}</nav>
  <div class="lang" role="group" aria-label="Language"><button data-l="en" aria-pressed="true">EN</button><button data-l="fr" aria-pressed="false">FR</button></div>
</div></header>
${body}
<footer class="foot"><div class="in">
  <div class="fcol"><a class="mark big" href="${root || './'}" aria-label="VBS Tools">${MARK}</a>${t(LB.footer_tagline, 'labels.footer_tagline', 'p', 'mut')}</div>
  <div class="fcol">${t(LB.footer_software, 'labels.footer_software', 'b')}${footProds}</div>
  <div class="fcol">${t(LB.footer_follow, 'labels.footer_follow', 'b')}<a href="${url(S.instagram)}"${P('settings.instagram')}${K('url')}>${E(S.instagram_label)}</a><a href="${url(S.facebook)}"${P('settings.facebook')}${K('url')}>Facebook</a><a href="${url(S.github)}"${P('settings.github')}${K('url')}>GitHub</a></div>
  <div class="fcol"><b>Video Bridge Solutions</b><a href="${url(S.vbs_url)}"${P('settings.vbs_url')}${K('url')}>${E(S.vbs_label)}</a>${t(LB.footer_vbs_line, 'labels.footer_vbs_line', 'span', 'mut')}</div>
</div><div class="in fbase">${plain(S.copyright, 'settings.copyright')}<span>${E(S.domain)}</span></div></footer>
<script src="${root}assets/site.js${opts.ver ? '?v=' + opts.ver : ''}"></script>
</body>
</html>
`;
}

// pages to write: [path, pageId, root]
export function pageList(site) {
  return [['index.html', 'home', ''], ...site.products.filter((p) => !p.hidden).map((p) => [`${p.id}/index.html`, p.id, '../']), ['404.html', '404', '/']];
}
