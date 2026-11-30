#!/usr/bin/env python3
"""Build getvbstools.com: home + one page per product (static, GitHub Pages). Edit PRODUCTS, run, publish the folder."""
import html, os, re

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
IG = 'https://www.instagram.com/vbs.tools/'
FB = 'https://www.facebook.com/vbs.tools'
VBS = 'https://www.videobridgesolutions.com'

# status: available | beta | soon. download / buy: URL or '' (no URL → « Ask for access » via Instagram)
PRODUCTS = [
    dict(id='pixel2pixel', name='Pixel2Pixel', icon='pixel2pixel.png', status='available', page='pixel2pixel/',
         tag=('LED pixel maps, wiring, power and 3D', 'Pixel maps LED, câblage, alimentation et 3D'),
         pts=[('Pixel-accurate test patterns and outputs, Resolume XML', 'Mires au pixel près et outputs, XML Resolume'),
              ('Data wiring and power, Main / Backup, single or three phase', 'Câblage data et alimentation, Main / Backup, mono ou triphasé'),
              ('3D stage, projectors, MEDIA SERVER LINK, technical file', 'Scène 3D, vidéoprojecteurs, MEDIA SERVER LINK, dossier technique')],
         plat='macOS · Windows', download='https://github.com/VideoBridgeSolutions/VBS-Pixel2Pixel/releases/latest', buy=''),
    dict(id='powercue', name='PowerCue', icon='powercue.png', status='beta', page='powercue/',
         tag=('Live PowerPoint and Keynote playback for events', 'Régie de présentations PowerPoint et Keynote en direct'),
         desc=('PowerCue runs presentations back to back during live events without ever showing the desktop to the audience. Build a running order, check every file before the show, start each presentation with one GO, and mirror the playback on a Backup computer.',
               'PowerCue enchaîne les présentations pendant un événement sans jamais montrer le bureau au public. Préparez la conduite, contrôlez chaque fichier avant le direct, lancez chaque présentation d’un GO et doublez la régie avec un poste Backup en miroir.'),
         pts=[('Running order in sessions, with versions and a local copy of every file and its media', 'Conduite en sessions, avec versions et copie locale de chaque fichier et de ses médias'),
              ('Pre-show check: missing fonts, linked media, external links; GO stays blocked until fixed or accepted', 'Contrôle avant diffusion : polices manquantes, médias liés, liens externes ; le GO reste bloqué tant que ce n’est pas réglé ou accepté'),
              ('GO with no visible desktop: standby screen, BLACK, Stop at End or Follow, preload', 'GO sans bureau visible : écran d’attente, NOIR, Stop at End ou Follow, préchargement'),
              ('Segments for several speakers in one presentation, with a slide countdown per segment', 'Segments pour plusieurs intervenants dans une même présentation, avec décompte de diapos'),
              ('Presenter mode and confidence screen: next slide, notes, timer, animation counter, live output mirror', 'Mode Présentateur et écran retour : diapo suivante, notes, timer, compteur d’animations, recopie de la sortie'),
              ('Remotes: USB clicker, global shortcuts, web pages, HTTP API for Companion, direct-USB Stream Deck', 'Télécommandes : cliqueur USB, raccourcis globaux, pages web, API HTTP pour Companion, Stream Deck en USB direct'),
              ('Main / Backup mirror: the Backup replays every GO, slide and animation; manual takeover only', 'Main / Backup en miroir : le Backup rejoue chaque GO, diapo et animation ; reprise manuelle uniquement')],
         plat='Windows · macOS · PowerPoint · Keynote', shot=('powercue-run.jpg', 'PowerCue running order during a live session'),
         download='https://github.com/VideoBridgeSolutions/VBS-PowerCue/releases', buy=''),
    dict(id='vbs-timer', name='VBS Timer', icon='vbs-timer.png', status='available', page='vbs-timer/',
         tag=('Show timer and clock for events and broadcast', 'Timer et horloge de show pour l’événementiel et l’audiovisuel'),
         desc=('VBS Timer drives a full-screen timer output while the operator prepares what comes next in a separate preview: nothing reaches the audience without an explicit send.',
               'VBS Timer pilote une sortie timer plein écran pendant que l’opérateur prépare la suite dans un aperçu séparé : rien n’arrive au public sans un envoi explicite.'),
         pts=[('Countdown, count up, clock and « until a time » modes', 'Modes compte à rebours, chrono, horloge et « jusqu’à une heure »'),
              ('Independent Preview and LIVE: change and test without touching what is on air', 'Préparation et LIVE indépendants : modifier et tester sans toucher à l’antenne'),
              ('One-click presets, LIVE outputs BLACK / CLOCK / TIMER with fades', 'Presets en un clic, sorties LIVE NOIR / HORLOGE / TIMER avec fondus'),
              ('Speaker signals: red digits, FLASH, MESSAGE under the timer, message presets', 'Signaux orateur : chiffres rouges, FLASH, MESSAGE sous le timer, presets de message'),
              ('Full visual customisation, global or per preset', 'Personnalisation visuelle complète, globale ou par preset'),
              ('Second-screen output, NDI® output, video background (NDI or capture card)', 'Sortie sur second écran, sortie NDI®, fond vidéo (NDI ou carte de capture)'),
              ('Stream Deck in native USB, Elgato plugin and Companion module, OSC and local HTTP API', 'Stream Deck en USB natif, plugin Elgato et module Companion, OSC et API HTTP locale')],
         plat='Windows 10 / 11 · macOS (Apple silicon)', shot=None,
         download='https://github.com/VideoBridgeSolutions/VBS-Timer/releases/latest', buy=''),
    dict(id='vbs-timeline', name='VBS Timeline', icon='vbs-timeline.png', status='beta', page='vbs-timeline/',
         tag=('Show control for video and live-event control rooms', 'Show control pour la régie vidéo et événementielle'),
         desc=('VBS Timeline keeps the machines of a control room in sync: Resolume Arena, Pixelhue, lighting desks (grandMA, DMX), timers, video players and built-in multitrack audio. Full 15-day trial, then a licence for two computers.',
               'VBS Timeline synchronise les machines de la régie : Resolume Arena, Pixelhue, console lumière (grandMA, DMX), timers, lecteurs vidéo et audio multipiste intégré. Essai complet de 15 jours, puis une licence pour deux ordinateurs.'),
         pts=[('Timeline: tracks and cues as in an editor, locked to LTC, Art-Net Timecode or the internal clock', 'Timeline : pistes et cues comme en montage, calées sur LTC, Art-Net Timecode ou l’horloge interne'),
              ('Pads: a grid of scenes, one click fires video, sound, light and timer together', 'Pads : une grille de scènes, un clic lance vidéo, son, lumière et timer ensemble'),
              ('Playlist: a GO / NEXT running order, with a countdown on an external screen or over NDI', 'Playlist : la conduite en GO / NEXT, avec décompte sur écran externe ou en NDI'),
              ('Remote control: Companion module (Stream Deck), HTTP API, Pilot web page, OSC', 'Pilotage à distance : module Companion (Stream Deck), API HTTP, page web Pilot, OSC'),
              ('Licence for 2 computers, valid 60 days offline', 'Licence pour 2 ordinateurs, valable 60 jours hors ligne')],
         plat='Windows 10 / 11 · macOS (Apple silicon & Intel)', shot=None,
         download='https://github.com/VideoBridgeSolutions/VBS-Timeline/releases', buy=''),
]
# site root for absolute links (404 page): '/' on getvbstools.com, '/getvbstools/' on videobridgesolutions.github.io
BASE = os.environ.get('VBS_BASE', '/')
DOMAIN = os.environ.get('VBS_DOMAIN', 'getvbstools.com')
STATUS = {'available': ('Available', 'Disponible'), 'beta': ('Beta', 'Bêta'), 'soon': ('Coming soon', 'Bientôt')}
E = html.escape
CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>'
DL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/></svg>'

def t(pair, tag='span', cls=''):
    c = f' class="{cls}"' if cls else ''
    return f'<{tag}{c} data-fr="{E(pair[1])}">{E(pair[0])}</{tag}>'

def head(title, root, desc):
    return f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{E(title)}</title>
<meta name="description" content="{E(desc)}">
<link rel="icon" href="{root}assets/icons/vbs-tools.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700;800&display=swap">
<link rel="stylesheet" href="{root}assets/site.css">
</head>
<body>
'''

def nav(root, crumb=None, links=True):
    c = ''
    if crumb:
        c = f'<span class="sep" aria-hidden="true">/</span><a class="crumb" href="./"><img src="{root}assets/icons/{crumb["icon"]}" alt="">{E(crumb["name"])}</a>'
    ln = ''
    if links:
        ln = f'''<nav class="links" aria-label="Sections"><a href="{root}#software" data-fr="Logiciels">Software</a><a href="{root}#about" data-fr="À propos">About</a><a href="{root}#contact" data-fr="Contact">Contact</a></nav>'''
    return f'''<header class="nav"><div class="in">
  <a class="mark" href="{root}" aria-label="VBS Tools"><b>VBS</b><i></i><small>TOOLS</small></a>{c}
  {ln}
  <div class="lang" role="group" aria-label="Language"><button data-l="en" aria-pressed="true">EN</button><button data-l="fr" aria-pressed="false">FR</button></div>
</div></header>
<div class="gbar"></div>
'''

def footer(root):
    return f'''<footer class="band" style="padding-block:28px"><div class="in">
  <a class="mark" href="{root}" aria-label="VBS Tools"><b>VBS</b><i></i><small>TOOLS</small></a>
  <span><span data-fr="Logiciels de">Software by</span> <a href="{VBS}">Video Bridge Solutions</a> · <span data-fr="France">France</span></span>
  <span><a href="{IG}">Instagram</a> · <a href="{FB}">Facebook</a></span>
</div></footer>
<script src="{root}assets/site.js"></script>
</body>
</html>
'''

def actions(p, root, more=True):
    a = []
    if more and p.get('page'): a.append(f'<a class="btn" href="{root}{p["page"]}" data-fr="En savoir plus">Learn more</a>')
    if p['download']: a.append(f'<a class="btn pri" href="{E(p["download"])}">{DL}' + ('<span data-fr="Télécharger la bêta">Download the beta</span>' if p['status'] == 'beta' else '<span data-fr="Télécharger">Download</span>') + '</a>')
    else: a.append(f'<a class="btn pri" href="{IG}">{DL}<span data-fr="Demander l’accès">Ask for access</span></a>')
    if p['buy']: a.append(f'<a class="btn red" href="{E(p["buy"])}" data-fr="Acheter">Buy</a>')
    return ''.join(a)

def home():
    slots = ''.join(f'<a class="slot" href="{p["page"]}"><img src="assets/icons/{p["icon"]}" alt=""><b>{E(p["name"])}</b>{t(STATUS[p["status"]], "span", "st " + p["status"])}</a>' for p in PRODUCTS)
    cards = ''
    for p in PRODUCTS:
        pts = ''.join(f'<li data-fr="{E(b)}">{E(a)}</li>' for a, b in p['pts'][:3])
        plat = f'<span class="plat">{E(p["plat"])}</span>' if p['plat'] else ''
        cards += f'''<article class="prod"><img src="assets/icons/{p["icon"]}" alt="{E(p["name"])} icon">
  <div class="hd"><h3>{E(p["name"])}</h3>{t(p["tag"], "p", "mut")}<div style="display:flex;gap:12px;flex-wrap:wrap;align-items:center">{t(STATUS[p["status"]], "span", "st " + p["status"])}{plat}</div></div>
  <ul>{pts}</ul><div class="acts">{actions(p, "")}</div></article>'''
    return head('VBS Tools', '', 'VBS Tools: software for live visuals by Video Bridge Solutions — Pixel2Pixel, PowerCue, VBS Timer, VBS Timeline.') + nav('') + f'''<main id="top">
<section class="band hero"><div class="in"><div class="top">
  <div>
    <h1>VBS <span class="slate">Tools</span></h1>
    <p class="lead" style="margin-top:18px;font-size:clamp(20px,2vw,26px);color:var(--ink)" data-fr="Logiciels pour l’image live">Software for live visuals</p>
    <p class="lead" style="margin-top:12px" data-fr="Des outils faits par une équipe vidéo qui fait des shows : pixel maps LED, régie de présentations, timers de show et show control pour Resolume, Pixelhue et toute la régie.">Tools made by a video crew that runs shows: LED pixel maps, presentation playback, show timers and show control for Resolume, Pixelhue and the whole control room.</p>
    <div class="cta"><a class="btn pri" href="#software" data-fr="Voir les logiciels">See the software</a><a class="btn" href="pixel2pixel/" data-fr="Découvrir Pixel2Pixel">Discover Pixel2Pixel</a></div>
  </div>
  <div class="rack" aria-label="Software">{slots}</div>
</div></div></section>

<section class="band" id="software" style="padding-top:0"><div class="in">
  <h2 data-fr="Les logiciels">The software</h2>
  <p class="lead" style="margin-top:14px" data-fr="Chacun règle un problème qu’on rencontre en régie, show après show.">Each one fixes a problem we meet in the control room, show after show.</p>
  <div class="prods">{cards}</div>
</div></section>

<section class="band about" id="about"><div class="in">
  <h2 data-fr="Faits sur le terrain">Made on show sites</h2>
  <div class="cols3">
    <div class="card"><h3 data-fr="Par des opérateurs">By operators</h3><p data-fr="VBS Tools est la gamme logicielle de Video Bridge Solutions, prestataire vidéo pour l’événementiel et la télévision en France. Chaque outil sert d’abord sur nos propres jobs.">VBS Tools is the software line of Video Bridge Solutions, a video provider for live events and television in France. Every tool first runs on our own jobs.</p></div>
    <div class="card"><h3 data-fr="Dans votre chaîne">In your workflow</h3><p data-fr="Resolume Arena, Disguise, processeurs LED et switchers Pixelhue : les outils parlent aux systèmes que vous avez déjà en régie.">Resolume Arena, Disguise, LED processors and Pixelhue switchers: the tools talk to the systems already in your control room.</p></div>
    <div class="card"><h3 data-fr="Testés avec vous">Tested with you</h3><p data-fr="Chaque version passe par un groupe de testeurs opérateurs avant sa sortie. Écrivez-nous pour rejoindre la prochaine bêta.">Every release goes through a group of operator testers first. Write to us to join the next beta.</p></div>
  </div>
</div></section>

<section class="band end" id="contact"><div class="in">
  <h2 data-fr="Une question, une démo, une bêta ?">A question, a demo, a beta?</h2>
  <p class="lead" style="margin:14px auto 0" data-fr="Le plus rapide : un message sur Instagram ou Facebook @vbs.tools.">The quickest way: a message on Instagram or Facebook @vbs.tools.</p>
  <div class="cta"><a class="btn pri" href="{IG}">Instagram @vbs.tools</a><a class="btn" href="{FB}">Facebook</a><a class="btn" href="{VBS}">Video Bridge Solutions</a></div>
</div></section>
</main>
''' + footer('')

def product(p):
    root = '../'
    feats = ''.join(f'<div class="feat">{CHECK}<span data-fr="{E(b)}">{E(a)}</span></div>' for a, b in p['pts'])
    plat = f'<span><b data-fr="Plateforme">Platform</b> {E(p["plat"])}</span>' if p['plat'] else ''
    others = ''.join(f'<a class="slot" href="{root}{q["page"]}"><img src="{root}assets/icons/{q["icon"]}" alt=""><b>{E(q["name"])}</b>{t(q["tag"], "span", "mut")}</a>' for q in PRODUCTS if q['id'] != p['id'])
    return head(p['name'] + ' — VBS Tools', root, f'{p["name"]}: {p["tag"][0]}. By VBS Tools.') + nav(root, crumb=p) + f'''<main id="top">
<section class="band phero"><div class="in">
  <div class="top"><img src="{root}assets/icons/{p["icon"]}" alt="{E(p["name"])} icon">
    <div><h1 style="font-size:clamp(40px,6vw,72px)">{E(p["name"])}</h1>{t(p["tag"], "p", "lead")}</div></div>
  {('<p class="lead" style="margin-top:26px" data-fr="' + E(p["desc"][1]) + '">' + E(p["desc"][0]) + '</p>') if p.get("desc") else ""}
  <div class="facts">{t(STATUS[p["status"]], "span", "st " + p["status"])}{plat}</div>
  <div class="cta">{actions(p, root, more=False)}</div>
</div></section>
{('<section class="band" style="padding-top:0"><div class="in"><div style="border:1px solid var(--line);border-radius:14px;overflow:hidden;box-shadow:0 30px 60px -30px #000"><img src="' + root + 'assets/shots/' + p['shot'][0] + '" alt="' + E(p['shot'][1]) + '" loading="lazy"></div></div></section>') if p.get('shot') else ''}
<section class="band" style="padding-top:0"><div class="in">
  <h2 data-fr="Ce qu’il fait">What it does</h2>
  <div class="feats">{feats}</div>
</div></section>
<section class="band about"><div class="in">
  <h2 data-fr="Les autres outils VBS">More VBS Tools</h2>
  <div class="rack" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));margin-top:28px">{others}</div>
</div></section>
</main>
''' + footer(root)

def p2p_page():
    s = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'template.html')).read()
    s = s.replace('{{icon}}', '../assets/icons/pixel2pixel.png')
    for k in ['wiring', 'shapes', 'diag']: s = s.replace('{{shot_' + k + '}}', '../assets/p2p/' + k + '.jpg')
    # VBS Tools mark + breadcrumb in the nav, shared language key
    s = s.replace('<a class="brand" href="#top" aria-label="Pixel2Pixel"><img src="../assets/icons/pixel2pixel.png" alt=""><span>Pixel<span class="two">2</span>Pixel</span></a>',
                  '<a class="mark" href="../" aria-label="VBS Tools"><b>VBS</b><i></i><small>TOOLS</small></a><span class="sep" aria-hidden="true">/</span><a class="brand" href="#top" aria-label="Pixel2Pixel"><img src="../assets/icons/pixel2pixel.png" alt=""><span>Pixel<span class="two">2</span>Pixel</span></a>', 1)
    s = s.replace("</style>", ".mark{display:inline-flex;flex-direction:column;align-items:center;gap:3px;color:var(--ink);line-height:1}.mark b{font-size:20px;font-weight:800}.mark i{display:block;width:100%;height:2px;background:linear-gradient(90deg,#E62CF0,#4F6BFF 50%,#2EE6C1)}.mark small{font-size:9px;letter-spacing:.32em;font-weight:600;padding-left:.32em}.mark:hover{text-decoration:none}.sep{color:var(--line);font-size:22px}\n</style>", 1)
    s = s.replace("localStorage.setItem('p2p-lang', l)", "localStorage.setItem('vbs-lang', l)").replace("localStorage.getItem('p2p-lang')", "(localStorage.getItem('vbs-lang') || localStorage.getItem('p2p-lang'))")
    s = s.replace('<title>Pixel2Pixel — LED pixel maps</title>', '<title>Pixel2Pixel — VBS Tools</title>')
    s = s.replace('<span><a href="https://github.com/VideoBridgeSolutions/VBS-Pixel2Pixel/releases">GitHub</a>', '<span><a href="../">VBS Tools</a> · <a href="https://github.com/VideoBridgeSolutions/VBS-Pixel2Pixel/releases">GitHub</a>')
    assert '{{' not in s
    return s

os.makedirs(OUT, exist_ok=True)
open(f'{OUT}/index.html', 'w').write(home())
for p in PRODUCTS:
    os.makedirs(f'{OUT}/{p["id"]}', exist_ok=True)
    open(f'{OUT}/{p["id"]}/index.html', 'w').write(p2p_page() if p['id'] == 'pixel2pixel' else product(p))
if DOMAIN: open(f'{OUT}/CNAME', 'w').write(DOMAIN + '\n')
elif os.path.exists(f'{OUT}/CNAME'): os.remove(f'{OUT}/CNAME')
open(f'{OUT}/404.html', 'w').write(head('Page not found — VBS Tools', BASE, 'VBS Tools') + nav(BASE, links=False) + f'<main class="band"><div class="in"><h2 data-fr="Page introuvable">Page not found</h2><p class="lead" style="margin-top:14px"><a href="{BASE}" data-fr="Retour à l’accueil VBS Tools">Back to VBS Tools</a></p></div></main>' + footer(BASE))
print('built', sorted(os.listdir(OUT)))
