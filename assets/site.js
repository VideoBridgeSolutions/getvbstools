// VBS Tools site: EN / FR switch. English is the page text; each translatable element carries data-fr.
{
  const els = () => document.querySelectorAll('[data-fr]');
  for (const el of els()) if (!('en' in el.dataset)) el.dataset.en = el.textContent;
  const set = (l) => {
    document.documentElement.lang = l;
    for (const el of els()) el.textContent = l === 'fr' ? el.dataset.fr : el.dataset.en;
    for (const b of document.querySelectorAll('.lang button')) b.setAttribute('aria-pressed', String(b.dataset.l === l));
    try { localStorage.setItem('vbs-lang', l); } catch (_) {}
  };
  for (const b of document.querySelectorAll('.lang button')) b.addEventListener('click', () => set(b.dataset.l));
  let l = 'en';
  try { const s = localStorage.getItem('vbs-lang') || localStorage.getItem('p2p-lang'); if (s === 'fr' || s === 'en') l = s; else if ((navigator.language || '').startsWith('fr')) l = 'fr'; } catch (_) {}
  set(l);
}
