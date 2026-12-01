#!/usr/bin/env python3
"""Build getvbstools.com: home + one page per product (static, GitHub Pages).
Edit PRODUCTS, run `python3 _build/build_vbstools.py`, publish the folder.
Every text is a pair (English, French); the page shows English and site.js swaps to French through data-fr."""
import html, os

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
IG = 'https://www.instagram.com/vbs.tools/'
FB = 'https://www.facebook.com/vbs.tools'
VBS = 'https://www.videobridgesolutions.com'
GH = 'https://github.com/VideoBridgeSolutions/'
P2P_VERSION = '1.50.234'
GR = 'https://vbstools.gumroad.com/l/'
P2P_BUY = GR + 'pixel2pixel-pro'
P2P_RENEW = GR + 'pixel2pixel-renewal'

# status: available | beta | soon. download / buy: URL or '' (no download URL → « Ask for access » via Instagram)
# mock: which live mock-up the page draws (p2p | powercue | timer | timeline)
PRODUCTS = [
    dict(id='pixel2pixel', name='Pixel2Pixel', icon='pixel2pixel.png', status='available', mock='p2p', ac='#E62CF0', ac2='#2EE6C1',
         kick=('LED pixel maps', 'Pixel maps LED'),
         tag=('LED pixel maps, wiring, power and 3D', 'Pixel maps LED, câblage, alimentation et 3D'),
         punch=('From the LED wall to the media server, pixel to pixel.', 'Du mur LED au serveur média, pixel par pixel.'),
         desc=('Pixel maps, data wiring and power plans, a 3D stage with projectors and media server links, in one app built by people who run shows.',
               'Pixel maps, plans de câblage data et d’alimentation, scène 3D avec vidéoprojecteurs et liens vers les serveurs média, dans une seule app faite par des gens qui font des shows.'),
         pts=[('Pixel-accurate test patterns and outputs, Resolume XML', 'Mires au pixel près et outputs, XML Resolume'),
              ('Data wiring and power, Main / Backup, single or three phase', 'Câblage data et alimentation, Main / Backup, mono ou triphasé'),
              ('3D stage, projectors, MEDIA SERVER LINK, technical file', 'Scène 3D, vidéoprojecteurs, MEDIA SERVER LINK, dossier technique')],
         stats=[('1 px', ('pixel-accurate maps, any pitch', 'cartes au pixel près, tout pitch')),
                ('Main + Backup', ('data wiring, port by port', 'câblage data, port par port')),
                ('1 ⁄ 3 ph', ('circuits, distros, kVA', 'circuits, distris, kVA')),
                ('0 €', ('per month: a licence, not a subscription', 'par mois : une licence, pas un abonnement'))],
         plat='macOS · Windows', download=GH + 'VBS-Pixel2Pixel/releases/latest', buy=[(('Buy Pro', 'Acheter Pro'), P2P_BUY)]),
    dict(id='powercue', name='PowerCue', icon='powercue.png', status='beta', mock='powercue', ac='#34D17A', ac2='#B6FF6A',
         kick=('Presentation playback', 'Régie de présentations'),
         tag=('Live PowerPoint and Keynote playback for events', 'Régie de présentations PowerPoint et Keynote en direct'),
         punch=('One GO. Never the desktop.', 'Un GO. Jamais le bureau.'),
         desc=('PowerCue runs presentations back to back during live events without ever showing the desktop to the audience. Build a running order, check every file before the show, start each presentation with one GO, and mirror the playback on a Backup computer.',
               'PowerCue enchaîne les présentations pendant un événement sans jamais montrer le bureau au public. Préparez la conduite, contrôlez chaque fichier avant le direct, lancez chaque présentation d’un GO et doublez la régie avec un poste Backup en miroir.'),
         pts=[('Running order in sessions, with versions and a local copy of every file and its media', 'Conduite en sessions, avec versions et copie locale de chaque fichier et de ses médias'),
              ('Pre-show check: missing fonts, linked media, external links; GO stays blocked until fixed or accepted', 'Contrôle avant diffusion : polices manquantes, médias liés, liens externes ; le GO reste bloqué tant que ce n’est pas réglé ou accepté'),
              ('GO with no visible desktop: standby screen, BLACK, Stop at End or Follow, preload', 'GO sans bureau visible : écran d’attente, NOIR, Stop at End ou Follow, préchargement'),
              ('Segments for several speakers in one presentation, with a slide countdown per segment', 'Segments pour plusieurs intervenants dans une même présentation, avec décompte de diapos'),
              ('Presenter mode and confidence screen: next slide, notes, timer, animation counter, live output mirror', 'Mode Présentateur et écran retour : diapo suivante, notes, timer, compteur d’animations, recopie de la sortie'),
              ('Remotes: USB clicker, global shortcuts, web pages, HTTP API for Companion, direct-USB Stream Deck', 'Télécommandes : cliqueur USB, raccourcis globaux, pages web, API HTTP pour Companion, Stream Deck en USB direct'),
              ('Main / Backup mirror: the Backup replays every GO, slide and animation; manual takeover only', 'Main / Backup en miroir : le Backup rejoue chaque GO, diapo et animation ; reprise manuelle uniquement')],
         stats=[('1 GO', ('per presentation, desktop never shown', 'par présentation, bureau jamais visible')),
                ('Main + Backup', ('mirrored playback', 'régie en miroir')),
                ('PPT + Keynote', ('in the same running order', 'dans la même conduite')),
                ('Stream Deck', ('USB, Companion, HTTP', 'USB, Companion, HTTP'))],
         plat='Windows · macOS · PowerPoint · Keynote', shot=('powercue-run.jpg', ('PowerCue running order during a live session', 'La conduite PowerCue pendant une session en direct')),
         download=GH + 'VBS-PowerCue/releases', buy=[(('Buy Solo · 1 computer', 'Acheter Solo · 1 poste'), GR + 'powercue'), (('Buy Duo · Main + Backup', 'Acheter Duo · Main + Backup'), GR + 'powercue-duo')]),
    dict(id='vbs-timer', name='VBS Timer', icon='vbs-timer.png', status='available', mock='timer', ac='#2EE6C1', ac2='#FFB020',
         kick=('Show timer', 'Timer de show'),
         tag=('Show timer and clock for events and broadcast', 'Timer et horloge de show pour l’événementiel et l’audiovisuel'),
         punch=('Every second, on cue.', 'Chaque seconde, au top.'),
         desc=('VBS Timer drives a full-screen timer output while the operator prepares what comes next in a separate preview: nothing reaches the audience without an explicit send.',
               'VBS Timer pilote une sortie timer plein écran pendant que l’opérateur prépare la suite dans un aperçu séparé : rien n’arrive au public sans un envoi explicite.'),
         pts=[('Countdown, count up, clock and « until a time » modes', 'Modes compte à rebours, chrono, horloge et « jusqu’à une heure »'),
              ('Independent Preview and LIVE: change and test without touching what is on air', 'Préparation et LIVE indépendants : modifier et tester sans toucher à l’antenne'),
              ('One-click presets, LIVE outputs BLACK / CLOCK / TIMER with fades', 'Presets en un clic, sorties LIVE NOIR / HORLOGE / TIMER avec fondus'),
              ('Speaker signals: red digits, FLASH, MESSAGE under the timer, message presets', 'Signaux orateur : chiffres rouges, FLASH, MESSAGE sous le timer, presets de message'),
              ('Full visual customisation, global or per preset', 'Personnalisation visuelle complète, globale ou par preset'),
              ('Second-screen output, NDI® output, video background (NDI or capture card)', 'Sortie sur second écran, sortie NDI®, fond vidéo (NDI ou carte de capture)'),
              ('Stream Deck in native USB, Elgato plugin and Companion module, OSC and local HTTP API', 'Stream Deck en USB natif, plugin Elgato et module Companion, OSC et API HTTP locale')],
         stats=[('Preview / LIVE', ('nothing on air without a send', 'rien à l’antenne sans envoi')),
                ('NDI®', ('output and video background', 'sortie et fond vidéo')),
                ('FLASH', ('red digits, messages', 'chiffres rouges, messages')),
                ('OSC · HTTP', ('Stream Deck, Companion', 'Stream Deck, Companion'))],
         plat='Windows 10 / 11 · macOS (Apple silicon)',
         download=GH + 'VBS-Timer/releases/latest', buy=[(('Buy', 'Acheter'), GR + 'vbs-timer')]),
    dict(id='vbs-timeline', name='VBS Timeline', icon='vbs-timeline.png', status='beta', mock='timeline', ac='#7B8CFF', ac2='#C06BFF',
         kick=('Show control', 'Show control'),
         tag=('Show control for video and live-event control rooms', 'Show control pour la régie vidéo et événementielle'),
         punch=('The whole control room, on one timecode.', 'Toute la régie, sur un seul timecode.'),
         desc=('VBS Timeline keeps the machines of a control room in sync: Resolume Arena, Pixelhue, lighting desks (grandMA, DMX), timers, video players and built-in multitrack audio. Full 15-day trial, then a licence for two computers.',
               'VBS Timeline synchronise les machines de la régie : Resolume Arena, Pixelhue, console lumière (grandMA, DMX), timers, lecteurs vidéo et audio multipiste intégré. Essai complet de 15 jours, puis une licence pour deux ordinateurs.'),
         pts=[('Timeline: tracks and cues as in an editor, locked to LTC, Art-Net Timecode or the internal clock', 'Timeline : pistes et cues comme en montage, calées sur LTC, Art-Net Timecode ou l’horloge interne'),
              ('Pads: a grid of scenes, one click fires video, sound, light and timer together', 'Pads : une grille de scènes, un clic lance vidéo, son, lumière et timer ensemble'),
              ('Playlist: a GO / NEXT running order, with a countdown on an external screen or over NDI', 'Playlist : la conduite en GO / NEXT, avec décompte sur écran externe ou en NDI'),
              ('Remote control: Companion module (Stream Deck), HTTP API, Pilot web page, OSC', 'Pilotage à distance : module Companion (Stream Deck), API HTTP, page web Pilot, OSC'),
              ('Licence for 2 computers, valid 60 days offline', 'Licence pour 2 ordinateurs, valable 60 jours hors ligne')],
         stats=[('LTC', ('Art-Net Timecode or internal clock', 'Art-Net Timecode ou horloge interne')),
                ('3 modes', ('Timeline, Pads, Playlist', 'Timeline, Pads, Playlist')),
                ('15 days', ('full trial', 'd’essai complet')),
                ('2 computers', ('per licence, 60 days offline', 'par licence, 60 jours hors ligne'))],
         plat='Windows 10 / 11 · macOS (Apple silicon & Intel)',
         download=GH + 'VBS-Timeline/releases', buy=[(('Buy', 'Acheter'), GR + 'vbstimeline')]),
]

# ---- Pixel2Pixel extras (its page is the richest: features, new, pricing, download, FAQ) ----
P2P_FEATS = [  # icon, (title EN, FR), (text EN, FR), pro
    ('grid', ('Pixel maps and test patterns', 'Cartes pixel et mires'), ('Checker, circles, labels, logos and gradients on every cabinet, pixel-accurate at any pitch, with presets and an eyedropper.', 'Damier, cercles, labels, logos et dégradés sur chaque dalle, au pixel près quel que soit le pitch, avec presets et pipette.'), 0),
    ('out', ('Outputs and Resolume', 'Outputs et Resolume'), ('Composition, slices and outputs named like Resolume, with Advanced Output XML import and export.', 'Composition, slices et outputs nommés comme dans Resolume, import et export du XML Advanced Output.'), 1),
    ('wand', ('Output optimiser', 'Optimiseur d’outputs'), ('Packs your screens into the fewest outputs, at standard or custom resolutions, with or without cutting screens.', 'Range vos écrans dans le moins d’outputs possible, en résolutions standard ou custom, en coupant ou non les écrans.'), 0),
    ('data', ('Data wiring', 'Câblage data'), ('Ports and processors computed per screen, serpentine or custom paths, Main and Backup, load of every port.', 'Ports et processeurs calculés par écran, serpentin ou chemins libres, Main et Backup, charge de chaque port.'), 1),
    ('bolt', ('Power planning', 'Alimentation'), ('Circuits per cabinet line, single or three phase L1 / L2 / L3, distros, earth leakage, kW and kVA.', 'Circuits par ligne de dalles, mono ou triphasé L1 / L2 / L3, distris, courant de fuite, kW et kVA.'), 1),
    ('lib', ('Cabinet library', 'Bibliothèque de dalles'), ('Brands and models with size, pixels, weight and power, updated online and usable offline, plus your own models.', 'Marques et modèles avec taille, pixels, poids et conso, mise à jour en ligne et utilisable hors ligne, plus vos modèles.'), 0),
    ('cube', ('3D stage', 'Scène 3D'), ('Flat, curved and folded screens, decks, a crowd and a 1.80 m figure, with the screens lighting the scene.', 'Écrans plats, courbes et pliés, praticables, public et silhouette 1,80 m, avec la lumière des écrans sur la scène.'), 1),
    ('proj', ('Projectors and blending', 'Vidéoprojecteurs et blending'), ('Barco, Panasonic, Epson and Christie bodies and lenses, throw and lens finder, edge blending, shadows on stage.', 'Corps et objectifs Barco, Panasonic, Epson et Christie, calcul de distance, choix d’objectif, blending, ombres sur scène.'), 1),
    ('link', ('MEDIA SERVER LINK', 'MEDIA SERVER LINK'), ('Send the screens and the stage to Disguise and Depence, exchange MVR files with your lighting and CAD software.', 'Envoi des écrans et de la scène vers Disguise et Depence, échange de fichiers MVR avec vos logiciels lumière et CAO.'), 1),
    ('file', ('Technical file', 'Dossier technique'), ('A PDF your crew can work from: front views, wiring, power, cabinet counts, title blocks in your own style.', 'Un PDF exploitable par l’équipe : vues de face, câblage, alim, nombre de dalles, cartouches à votre style.'), 1),
    ('phone', ('Viewer for the crew', 'Viewer pour l’équipe'), ('Read-only plans and 3D on iPhone, iPad and Android, updated when you publish the project.', 'Plans et 3D en lecture seule sur iPhone, iPad et Android, mis à jour quand vous publiez le projet.'), 1),
    ('off', ('Works offline', 'Fonctionne hors ligne'), ('Mac and Windows, English and French, no account and no connection needed on site.', 'Mac et Windows, anglais et français, sans compte ni connexion sur site.'), 0),
]
P2P_FAQ = [
    (('Is there a subscription?', 'Y a-t-il un abonnement ?'), ('No. You buy a licence once and keep it. A year of updates is included; renewing updates afterwards is optional.', 'Non. Vous achetez une licence une fois et la gardez. Un an de mises à jour est inclus ; les renouveler ensuite est facultatif.')),
    (('On how many computers can I use it?', 'Sur combien d’ordinateurs ?'), ('Two computers per licence, Mac or Windows. You can move the licence from one machine to another.', 'Deux ordinateurs par licence, Mac ou Windows. Vous pouvez déplacer la licence d’une machine à l’autre.')),
    (('What can the free version do?', 'Que fait la version gratuite ?'), ('Build screens and outputs with the cabinet library, test patterns and looks, and export the outputs. Wiring, power, 3D, projectors and the other exports are Pro.', 'Créer écrans et outputs avec la bibliothèque de dalles, les mires et les looks, et exporter les outputs. Câblage, alim, 3D, vidéoprojecteurs et les autres exports sont en Pro.')),
    (('Which processors and media servers?', 'Quels processeurs et serveurs média ?'), ('Wiring follows the port capacity of the main LED processors. Pixel maps and outputs go to Resolume (XML), Disguise, Depence and any server that reads a pixel map; MVR files go to lighting and CAD software.', 'Le câblage suit la capacité des ports des principaux processeurs LED. Pixel maps et outputs vont vers Resolume (XML), Disguise, Depence et tout serveur qui lit une pixel map ; les fichiers MVR vers les logiciels lumière et CAO.')),
    (('My cabinet is not in the library.', 'Ma dalle n’est pas dans la base.'), ('Create it in a minute from its data sheet (size, pixels, weight, power, available shapes). It stays in your library and in your projects.', 'Créez-la en une minute depuis sa fiche technique (taille, pixels, poids, conso, formes disponibles). Elle reste dans votre bibliothèque et vos projets.')),
    (('Do I need an internet connection?', 'Faut-il une connexion internet ?'), ('Only to activate the licence and to receive library and app updates. Everything else works offline.', 'Seulement pour activer la licence et recevoir les mises à jour de la base et de l’app. Tout le reste fonctionne hors ligne.')),
]
MARQUEE = ['Resolume Arena', 'Pixelhue', 'Disguise', 'Depence', 'grandMA', 'Art-Net', 'LTC', 'NDI®', 'OSC', 'Stream Deck', 'Companion', 'MVR', 'PowerPoint', 'Keynote', 'DMX']

BASE = os.environ.get('VBS_BASE', '/')                 # '/' on getvbstools.com, '/getvbstools/' on github.io
DOMAIN = os.environ.get('VBS_DOMAIN', 'getvbstools.com')
STATUS = {'available': ('Available', 'Disponible'), 'beta': ('Beta', 'Bêta'), 'soon': ('Coming soon', 'Bientôt')}
E = html.escape
SVG = lambda d, w='2': f'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{d}</svg>'
DL = SVG('<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/>')
ARR = SVG('<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>')
ICON = {
    'grid': '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/>',
    'out': '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>',
    'wand': '<path d="m15 4-11 11 5 5 11-11z"/><path d="M14 5l5 5"/><path d="M5 3v4M3 5h4M19 15v4M17 17h4"/>',
    'data': '<path d="M4 6h16M4 12h16M4 18h10"/><circle cx="18" cy="18" r="2"/>',
    'bolt': '<path d="M13 2 3 14h9l-1 8 10-12h-9z"/>',
    'lib': '<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/>',
    'cube': '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/>',
    'proj': '<circle cx="9" cy="13" r="3"/><path d="M12 12h8a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h2"/>',
    'link': '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
    'file': '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>',
    'phone': '<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 18h2"/>',
    'off': '<path d="M12 2v10"/><path d="M5.6 6.6a8 8 0 1 0 12.8 0"/>',
    'mac': '<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8"/><path d="M12 17v4"/>',
    'win': '<rect x="3" y="3" width="8" height="8"/><rect x="13" y="3" width="8" height="8"/><rect x="3" y="13" width="8" height="8"/><rect x="13" y="13" width="8" height="8"/>',
}

def t(pair, tag='span', cls='', attrs=''):
    c = f' class="{cls}"' if cls else ''
    return f'<{tag}{c}{attrs} data-fr="{E(pair[1])}">{E(pair[0])}</{tag}>'

def accent(p):
    return f'--ac:{p["ac"]};--ac2:{p["ac2"]}'

def head(title, root, desc, body_cls=''):
    return f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{E(title)}</title>
<meta name="description" content="{E(desc)}">
<meta name="theme-color" content="#05070e">
<meta property="og:title" content="{E(title)}">
<meta property="og:description" content="{E(desc)}">
<link rel="icon" href="{root}assets/icons/vbs-tools.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700;800;900&family=Geist+Mono:wght@500;700&display=swap">
<link rel="stylesheet" href="{root}assets/site.css">
</head>
<body class="{body_cls}">
'''

MARK = '<b>VBS</b><i></i><small>TOOLS</small>'

def nav(root, crumb=None, links=None):
    c = ''
    if crumb:
        c = f'<span class="sep" aria-hidden="true">/</span><a class="crumb" href="./"><img src="{root}assets/icons/{crumb["icon"]}" alt="">{E(crumb["name"])}</a>'
    if links is None:
        links = [(f'{root}#software', ('Software', 'Logiciels')), (f'{root}#about', ('About', 'À propos')), (f'{root}#contact', ('Contact', 'Contact'))]
    ln = ''.join(f'<a href="{h}" data-fr="{E(l[1])}">{E(l[0])}</a>' for h, l in links)
    return f'''<header class="nav" id="nav"><div class="in">
  <a class="mark" href="{root}" aria-label="VBS Tools">{MARK}</a>{c}
  <nav class="links" aria-label="Sections">{ln}</nav>
  <div class="lang" role="group" aria-label="Language"><button data-l="en" aria-pressed="true">EN</button><button data-l="fr" aria-pressed="false">FR</button></div>
</div></header>
'''

def footer(root):
    prods = ''.join(f'<a href="{root}{p["id"]}/">{E(p["name"])}</a>' for p in PRODUCTS)
    return f'''<footer class="foot"><div class="in">
  <div class="fcol"><a class="mark big" href="{root}" aria-label="VBS Tools">{MARK}</a>
    <p class="mut" data-fr="Logiciels pour l’image live, conçus en France par Video Bridge Solutions.">Software for live visuals, made in France by Video Bridge Solutions.</p></div>
  <div class="fcol"><b data-fr="Logiciels">Software</b>{prods}</div>
  <div class="fcol"><b data-fr="Suivre">Follow</b><a href="{IG}">Instagram @vbs.tools</a><a href="{FB}">Facebook</a><a href="{GH}">GitHub</a></div>
  <div class="fcol"><b>Video Bridge Solutions</b><a href="{VBS}">videobridgesolutions.com</a><span class="mut" data-fr="Prestations vidéo, événementiel et télévision">Video services, live events and television</span></div>
</div><div class="in fbase"><span>© Video Bridge Solutions</span><span>getvbstools.com</span></div></footer>
<script src="{root}assets/site.js"></script>
</body>
</html>
'''

def btn_dl(p, cls='pri'):
    if p['download']:
        lab = ('Download the beta', 'Télécharger la bêta') if p['status'] == 'beta' else ('Download', 'Télécharger')
        return f'<a class="btn {cls}" href="{E(p["download"])}">{DL}{t(lab)}</a>'
    return f'<a class="btn {cls}" href="{IG}">{DL}{t(("Ask for access", "Demander l’accès"))}</a>'

def actions(p, root, more=True):
    a = [btn_dl(p)]
    for lab, url in p['buy']: a.append(f'<a class="btn red" href="{E(url)}">{t(lab)}</a>')
    if more: a.append(f'<a class="btn ghost" href="{root}{p["id"]}/">{t(("Discover", "Découvrir"))}{ARR}</a>')
    return ''.join(a)

def chip(p):
    return t(STATUS[p['status']], 'span', 'st ' + p['status'])

def mock(p, size=''):
    return f'<div class="mock {size}" data-mock="{p["mock"]}" style="{accent(p)}" aria-hidden="true"></div>'

def marquee():
    items = ' <i aria-hidden="true">·</i> '.join(f'<span>{E(m)}</span>' for m in MARQUEE)
    return f'<div class="works"><div class="in"><b data-fr="Compatible avec">Works with</b><p>{items}</p></div></div>'

def home():
    tiles = ''
    for i, p in enumerate(PRODUCTS):
        tiles += f'''<a class="tile rv" href="{p["id"]}/" style="{accent(p)};--d:{i*70}ms">
  <div class="tile-mock">{mock(p, 'mini')}</div>
  <div class="tile-bd"><div class="tile-hd"><img src="assets/icons/{p["icon"]}" alt=""><div><h3>{E(p["name"])}</h3>{t(p["kick"], "span", "kick")}</div>{chip(p)}</div>
  {t(p["tag"], "p", "tile-p")}<span class="more">{t(("Learn more", "En savoir plus"))}{ARR}</span></div></a>'''
    scenes = ''
    for i, p in enumerate(PRODUCTS):
        pts = ''.join(f'<li data-fr="{E(b)}">{E(a)}</li>' for a, b in p['pts'][:3])
        scenes += f'''<section class="scene{' rev' if i % 2 else ''}" style="{accent(p)}" id="s-{p["id"]}"><div class="in">
  <div class="sc-txt rv">
    <div class="sc-id"><img src="assets/icons/{p["icon"]}" alt="{E(p["name"])} icon"><div><h2>{E(p["name"])}</h2>{t(p["tag"], "p", "mut")}</div></div>
    {t(p["desc"], "p", "sc-desc")}
    <ul class="ticks">{pts}</ul>
    <div class="sc-meta">{chip(p)}<span class="plat">{E(p["plat"])}</span></div>
    <div class="cta">{actions(p, "")}</div>
  </div>
  <div class="sc-mock rv" style="--d:100ms"><div class="monitor">{mock(p)}</div></div>
</div></section>'''
    return head('VBS Tools — Software for live video control rooms', '', 'VBS Tools by Video Bridge Solutions: Pixel2Pixel, PowerCue, VBS Timer and VBS Timeline, software for live events and broadcast control rooms.', 'home') + nav('') + f'''<main id="top">
<section class="hero2 split"><canvas class="cover" id="stage" aria-hidden="true"></canvas><div class="cover-shade" aria-hidden="true"></div><div class="hero-bg" aria-hidden="true"></div><div class="in">
  <div class="h2-txt">
  <p class="eyebrow" data-fr="VBS Tools · par Video Bridge Solutions">VBS Tools · by Video Bridge Solutions</p>
  <h1><span data-fr="Des logiciels pour la régie vidéo,">Software for the video control room,</span> <span class="grad" data-fr="conçus par une équipe qui fait des shows.">built by a crew that runs shows.</span></h1>
  <p class="lead" data-fr="Pixel maps LED, régie de présentations, timer de show et show control. Mac et Windows, pensés pour Resolume, Pixelhue et la régie événementielle et télévision.">LED pixel maps, presentation playback, show timer and show control. Mac and Windows, designed around Resolume, Pixelhue and live-event and broadcast control rooms.</p>
  <div class="cta"><a class="btn pri" href="#software">{t(("See the software", "Voir les logiciels"))}{ARR}</a><a class="btn ghost" href="#contact">{t(("Contact us", "Nous contacter"))}</a></div>
  </div>
  <div class="reel" aria-hidden="true"><div class="monitor">{''.join(f'<div class="reel-it{" on" if i == 0 else ""}" data-name="{E(p["name"])}" style="{accent(p)}">{mock(p)}</div>' for i, p in enumerate(PRODUCTS))}</div>
    <div class="reel-nav">{''.join(f'<span class="{"on" if i == 0 else ""}" style="{accent(p)}"><img src="assets/icons/{p["icon"]}" alt="">{E(p["name"])}</span>' for i, p in enumerate(PRODUCTS))}</div></div>
</div></section>
<section class="band first" id="software"><div class="in">
  <div class="tiles">{tiles}</div>
</div></section>
{marquee()}
{scenes}
<section class="band about" id="about"><div class="in">
  <div class="sec-hd rv"><p class="eyebrow" data-fr="À propos">About</p>
    <h2><span data-fr="Des outils nés">Tools born</span> <span class="grad" data-fr="sur le terrain">on show sites</span></h2></div>
  <div class="cols3">
    <div class="pillar rv"><span class="pn">01</span><h3 data-fr="Par des opérateurs">By operators</h3><p data-fr="VBS Tools est la gamme logicielle de Video Bridge Solutions, prestataire vidéo pour l’événementiel et la télévision en France. Chaque outil sert d’abord sur nos propres jobs.">VBS Tools is the software line of Video Bridge Solutions, a video provider for live events and television in France. Every tool first runs on our own jobs.</p></div>
    <div class="pillar rv" style="--d:70ms"><span class="pn">02</span><h3 data-fr="Dans votre chaîne">In your workflow</h3><p data-fr="Resolume Arena, Disguise, processeurs LED et switchers Pixelhue : les outils parlent aux systèmes que vous avez déjà en régie.">Resolume Arena, Disguise, LED processors and Pixelhue switchers: the tools talk to the systems already in your control room.</p></div>
    <div class="pillar rv" style="--d:140ms"><span class="pn">03</span><h3 data-fr="Testés avec vous">Tested with you</h3><p data-fr="Chaque version passe par un groupe de testeurs opérateurs avant sa sortie. Écrivez-nous pour rejoindre la prochaine bêta.">Every release goes through a group of operator testers first. Write to us to join the next beta.</p></div>
  </div>
</div></section>
{end_band(('A question, a demo, a beta?', 'Une question, une démo, une bêta ?'), ('The quickest way: a message on Instagram or Facebook @vbs.tools.', 'Le plus rapide : un message sur Instagram ou Facebook @vbs.tools.'),
          f'<a class="btn pri" href="{IG}">Instagram @vbs.tools</a><a class="btn ghost" href="{FB}">Facebook</a>', 'contact')}
</main>
''' + footer('')

def end_band(h, l, ctas, id_=''):
    i = f' id="{id_}"' if id_ else ''
    return f'''<section class="endband"{i}><div class="in rv"><div class="eb-box">
  <div>{t(h, "h2")}{t(l, "p", "lead")}</div>
  <div class="cta">{ctas}</div>
</div></div></section>'''

# ---------------------------------------------------------------- product pages
def phero(p, root, extra=''):
    FRV = {'15 days': '15 jours', '2 computers': '2 ordinateurs', '1 ⁄ 3 ph': '1 ⁄ 3 ph'}
    stats = ''.join(f'<div class="stat">{t((v, FRV.get(v, v)), "b")}{t(l)}</div>' for v, l in p['stats'])
    return f'''<section class="phero" style="{accent(p)}"><div class="haze" aria-hidden="true"><i></i><i></i></div><div class="in ph-grid">
  <div class="ph-txt">
    <div class="ph-id"><img src="{root}assets/icons/{p["icon"]}" alt="{E(p["name"])} icon">{t(p["kick"], "span", "kick")}{chip(p)}</div>
    <h1 class="mega">{E(p["name"])}</h1>
    {t(p["punch"], "p", "ph-punch")}
    {t(p["desc"], "p", "lead")}
    <div class="cta">{actions(p, root, more=False)}</div>
    {extra}
    <p class="plat">{E(p["plat"])}</p>
  </div>
  <div class="ph-mock"><div class="monitor tilt">{mock(p, 'big')}</div></div>
</div>
<div class="in"><div class="stats">{stats}</div></div></section>'''

def others(p, root):
    o = ''.join(f'''<a class="tile sm rv" href="{root}{q["id"]}/" style="{accent(q)}"><div class="tile-bd"><div class="tile-hd"><img src="{root}assets/icons/{q["icon"]}" alt=""><div><h3>{E(q["name"])}</h3>{t(q["kick"], "span", "kick")}</div>{ARR}</div>{t(q["punch"], "p", "tile-p")}</div></a>''' for q in PRODUCTS if q['id'] != p['id'])
    return f'''<section class="band"><div class="in"><div class="sec-hd rv"><p class="eyebrow" data-fr="Dans la même régie">In the same control room</p><h2 data-fr="Les autres outils VBS">More VBS Tools</h2></div><div class="tiles three">{o}</div></div></section>'''

def cuelist(p):
    rows = ''.join(f'<li class="cue rv" style="--d:{i*60}ms"><span class="q">Q{i+1}</span><span class="cue-t" data-fr="{E(b)}">{E(a)}</span><span class="go" aria-hidden="true">GO</span></li>' for i, (a, b) in enumerate(p['pts']))
    return f'''<section class="band" style="{accent(p)}"><div class="in">
  <div class="sec-hd rv"><p class="eyebrow" data-fr="La conduite">The running order</p><h2 class="big" data-fr="Ce qu’il fait, cue par cue">What it does, cue by cue</h2></div>
  <ol class="cues">{rows}</ol>
</div></section>'''

def rider(p):
    rows = [(('Platform', 'Plateforme'), p['plat']), (('Status', 'Statut'), None)]
    out = ''
    for lab, val in rows:
        v = E(val) if val else t(STATUS[p['status']])
        out += f'<div><dt data-fr="{E(lab[1])}">{E(lab[0])}</dt><dd>{v}</dd></div>'
    return out

def shot(p, root):
    if not p.get('shot'): return ''
    f, alt = p['shot']
    return f'''<section class="band shotband" style="{accent(p)}"><div class="in rv"><figure class="frame glow"><img src="{root}assets/shots/{f}" alt="{E(alt[0])}" loading="lazy"><figcaption data-fr="{E(alt[1])}">{E(alt[0])}</figcaption></figure></div></section>'''

def product(p):
    root = '../'
    return head(f'{p["name"]} — {p["tag"][0]} · VBS Tools', root, f'{p["name"]}: {p["tag"][0]}. {p["desc"][0]}', 'prod') + nav(root, crumb=p) + f'''<main id="top">
{phero(p, root)}
{marquee()}
{shot(p, root)}
{cuelist(p)}
<section class="band rider" style="{accent(p)}"><div class="in rv"><div class="rider-box"><div><p class="eyebrow" data-fr="Fiche technique">Tech rider</p><h2>{E(p["name"])}</h2>{t(p["tag"], "p", "mut")}</div><dl>{rider(p)}</dl><div class="cta">{actions(p, root, more=False)}</div></div></div></section>
{others(p, root)}
{end_band((f'Ready for your next show?', 'Prêt pour votre prochain show ?'), ('Download it, try it on a real job, tell us what is missing.', 'Téléchargez-le, essayez-le sur un vrai job, dites-nous ce qui manque.'), actions(p, root, more=False) + f'<a class="btn ghost big" href="{IG}">Instagram @vbs.tools</a>')}
</main>
''' + footer(root)

def p2p_page():
    p = PRODUCTS[0]; root = '../'
    feats = ''.join(f'<div class="fcard rv" style="--d:{(i%3)*70}ms"><div class="ico">{SVG(ICON[k])}</div><h3 data-fr="{E(ti[1])}">{E(ti[0])}</h3><p data-fr="{E(tx[1])}">{E(tx[0])}</p>{"<span class=\"pro\">Pro</span>" if pro else ""}</div>' for i, (k, ti, tx, pro) in enumerate(P2P_FEATS))
    faq = ''.join(f'<details><summary data-fr="{E(q[1])}">{E(q[0])}</summary><p data-fr="{E(a[1])}">{E(a[0])}</p></details>' for q, a in P2P_FAQ)
    shapes = ['M2 2h7v16H2z', 'M2 2h16v7H2z', 'M2 2h7v7H2z', 'M2 2h16L2 18z', 'M2 2h8L2 18z', 'M18 18L2 18A16 16 0 0 1 18 2z']
    chips = ''.join(f'<span><svg viewBox="0 0 20 20" aria-hidden="true"><rect x="2" y="2" width="16" height="16" rx="1.5" fill="none" stroke="#5a6699"/><path d="{d}" fill="#dfe9f2"/></svg></span>' for d in shapes)
    li = lambda pairs: ''.join(f'<li data-fr="{E(b)}">{E(a)}</li>' for a, b in pairs)
    ver = f'<p class="ver"><span data-fr="Version gratuite disponible · dernière version">Free version available · latest build</span> <b>{P2P_VERSION}</b></p>'
    links = [('#features', ('Features', 'Fonctions')), ('#new', ("What's new", 'Nouveautés')), ('#pricing', ('Pricing', 'Tarifs')), ('#download', ('Download', 'Télécharger')), ('#faq', ('FAQ', 'FAQ'))]
    rel = p['download']; allrel = GH + 'VBS-Pixel2Pixel/releases'
    return head('Pixel2Pixel — LED pixel maps, wiring, power and 3D · VBS Tools', root, 'Pixel2Pixel: LED pixel maps, data wiring and power plans, a 3D stage with projectors and media server links. Mac and Windows, by VBS Tools.', 'prod') + nav(root, crumb=p, links=links) + f'''<main id="top">
{phero(p, root, ver)}
{marquee()}
<section class="band shotband" style="{accent(p)}"><div class="in">
  <figure class="frame glow rv"><img src="{root}assets/p2p/wiring.jpg" alt="Pixel2Pixel composition with three LED screens, data wiring and power figures" width="1400" height="818" loading="lazy"></figure>
  <div class="caps">
    <p class="rv"><b data-fr="Composition et outputs.">Composition and outputs.</b> <span data-fr="Placez chaque écran, découpez-le en outputs, exportez la pixel map et le XML Advanced Output de Resolume.">Place every screen, slice it into outputs, export the pixel map and the Resolume Advanced Output XML.</span></p>
    <p class="rv" style="--d:80ms"><b data-fr="Un câblage qui tombe juste.">Wiring that adds up.</b> <span data-fr="Ports, charge des ports, processeurs et circuits sont calculés pendant que vous dessinez, avec la charge de chaque ligne à l’écran.">Ports, port load, processors and circuits are computed while you draw, with the load of every line on screen.</span></p>
    <p class="rv" style="--d:160ms"><b data-fr="Prêt pour l’équipe.">Ready for the crew.</b> <span data-fr="Un dossier technique et un Viewer en lecture seule pour iPhone, iPad et Android emportent les mêmes plans sur site.">A technical file and a read-only Viewer for iPhone, iPad and Android carry the same plans to site.</span></p>
  </div>
</div></section>
<section class="band" id="features" style="{accent(p)}"><div class="in">
  <div class="sec-hd rv"><p class="eyebrow" data-fr="Fonctions">Features</p><h2 class="big"><span data-fr="Tout ce qu’il y a entre le mur LED">Everything between the LED wall</span> <span class="grad" data-fr="et le serveur média.">and the media server.</span></h2>
  <p class="lead" data-fr="Les étapes réparties entre After Effects, tableurs et logiciels de processeur, dans un seul fichier projet.">The steps you used to spread over After Effects, spreadsheets and processor software, in one project file.</p></div>
  <div class="fgrid">{feats}</div>
</div></section>
<section class="band new" id="new" style="{accent(p)}"><div class="in">
  <div class="sec-hd rv"><p class="eyebrow" data-fr="Nouveau dans cette version">New in this version</p><h2 class="big" data-fr="Les dernières nouveautés">Fresh off the truck</h2></div>
  <div class="row">
    <div class="txt rv"><span class="tag" data-fr="Cabinets custom">Custom cabinets</span>
      <h3 data-fr="Mélangez les formes de dalles dans un écran">Mix cabinet shapes in one screen</h3>
      <p class="mut" data-fr="Demi-dalles, quarts, triangles, triangles pointus et coins arrondis sur n’importe quelle dalle, par glisser-déposer ou au pinceau.">Half and quarter cabinets, triangles, sharp triangles and radius corners on any tile, by drag and drop or with the brush.</p>
      <div class="chips">{chips}</div>
      <ul class="ticks">{li([('Outside the shape the pixels stay black: each cabinet keeps its resolution on the output, like your processor expects.', 'Hors de la forme, les pixels restent noirs : chaque dalle garde sa résolution sur l’output, comme l’attend votre processeur.'), ('Power, weight, phases and distros follow the real area of every cabinet.', 'Conso, poids, phases et distris suivent la surface réelle de chaque dalle.'), ('When the cabinet model declares its range, only those shapes are offered.', 'Quand le modèle de dalle déclare sa gamme, seules ces formes sont proposées.')])}</ul></div>
    <figure class="frame glow rv" style="--d:120ms"><img src="{root}assets/p2p/shapes.jpg" alt="LED screen with radius corners, half, quarter and triangle cabinets" loading="lazy"></figure>
  </div>
  <div class="row rev">
    <div class="txt rv"><span class="tag" data-fr="Taille par diagonale">Size by diagonal</span>
      <h3 data-fr="D’« un 150 pouces 16:9 » à des dalles entières">From “a 150-inch 16:9” to whole cabinets</h3>
      <p class="mut" data-fr="Tapez une diagonale en pouces ou en mètres et un format. Pixel2Pixel liste les cinq tailles en dalles entières les plus proches, avec taille réelle, diagonale, format, résolution et nombre de dalles. Un clic applique.">Type a diagonal in inches or metres and an aspect ratio. Pixel2Pixel lists the five closest sizes in whole cabinets, with real size, diagonal, ratio, resolution and cabinet count. One click applies.</p>
      <ul class="ticks">{li([('The diagonal of every screen is shown next to its size.', 'La diagonale de chaque écran s’affiche à côté de sa taille.'), ('An eyedropper on every colour field picks a colour anywhere on screen.', 'Une pipette sur chaque champ couleur prend une couleur n’importe où à l’écran.')])}</ul></div>
    <figure class="frame glow rv" style="--d:120ms"><img src="{root}assets/p2p/diag.jpg" alt="Size by diagonal dialog listing five cabinet layouts" loading="lazy"></figure>
  </div>
</div></section>
<section class="band price" id="pricing" style="{accent(p)}"><div class="in">
  <div class="sec-hd rv"><p class="eyebrow" data-fr="Tarifs">Pricing</p><h2 class="big"><span data-fr="Achetez-le une fois.">Buy it once.</span> <span class="grad" data-fr="Gardez-le.">Keep it.</span></h2>
  <p class="lead" data-fr="Pas d’abonnement. La licence est à vous à vie, avec un an de mises à jour inclus et deux ordinateurs par licence.">No subscription. The licence is yours for life, with a year of updates included and two computers per licence.</p></div>
  <div class="plans">
    <div class="plan rv"><h3>Free</h3><div class="amt">0 €</div><ul class="ticks">{li([('Screens, cabinet library, test patterns and looks', 'Écrans, bibliothèque de dalles, mires et looks'), ('Outputs and composition', 'Outputs et composition'), ('Export of the outputs (PNG)', 'Export des outputs (PNG)'), ('Mac and Windows, English and French', 'Mac et Windows, anglais et français')])}</ul><a class="btn ghost" href="#download">{t(("Download", "Télécharger"))}</a></div>
    <div class="plan hi rv" style="--d:100ms"><div class="ribbon" data-fr="Prix de lancement">Launch price</div><h3>Pro</h3><div class="amt">149 € <small data-fr="puis 199 €">then 199 €</small></div><ul class="ticks">{li([('Everything in Free', 'Tout le gratuit'), ('Data wiring and power, processors, Main / Backup', 'Câblage data et alimentation, processeurs, Main / Backup'), ('3D stage, projectors, blending and lens library', 'Scène 3D, vidéoprojecteurs, blending et bibliothèque d’objectifs'), ('Resolume XML import / export, MEDIA SERVER LINK, MVR', 'Import / export XML Resolume, MEDIA SERVER LINK, MVR'), ('Technical file (PDF), video export, Viewer sharing', 'Dossier technique (PDF), export vidéo, partage Viewer'), ('1 year of updates, then 59 € a year if you want them', '1 an de mises à jour, puis 59 € par an si vous le souhaitez')])}</ul><a class="btn red" href="{E(P2P_BUY)}">{t(("Buy Pixel2Pixel Pro", "Acheter Pixel2Pixel Pro"))}</a></div>
  </div>
  <p class="note"><span data-fr="Aucun abonnement : sans renouvellement des mises à jour, votre version continue de fonctionner.">No subscription: without the update renewal, your version keeps working for ever.</span> <a class="lnk" href="{E(P2P_RENEW)}" data-fr="Renouveler les mises à jour →">Renew updates →</a></p>
</div></section>
<section class="band dl" id="download" style="{accent(p)}"><div class="in">
  <div class="sec-hd rv"><p class="eyebrow" data-fr="Télécharger">Download</p><h2 class="big" data-fr="Installez, branchez, mappez.">Install, patch, map.</h2>
  <p class="lead" data-fr="Les installeurs sont publiés sur GitHub à chaque version. L’app vous prévient quand une nouvelle version sort et demande avant de l’installer.">Installers are published on GitHub with every release. The app tells you when a new version is out and asks before installing it.</p></div>
  <div class="dlg">
    <div class="fcard rv"><div class="ico">{SVG(ICON['mac'])}</div><h3>macOS</h3><p data-fr="Universel (Apple silicon et Intel), signé par Video Bridge Solutions.">Universal (Apple silicon and Intel), signed by Video Bridge Solutions.</p><a class="btn pri" href="{rel}">{DL}{t(("Download .dmg", "Télécharger le .dmg"))}</a></div>
    <div class="fcard rv" style="--d:80ms"><div class="ico">{SVG(ICON['win'])}</div><h3>Windows</h3><p data-fr="Windows 10 et 11, installeur 64 bits.">Windows 10 and 11, 64-bit installer.</p><a class="btn pri" href="{rel}">{DL}{t(("Download .exe", "Télécharger le .exe"))}</a></div>
    <div class="fcard rv" style="--d:160ms"><div class="ico">{SVG(ICON['lib'])}</div><h3 data-fr="Manuel et notes de version">Manual and release notes</h3><p data-fr="Le manuel utilisateur (anglais et français) et les notes de chaque version accompagnent chaque release.">The user manual (English and French) and the notes of every version sit with each release.</p><a class="btn ghost" href="{allrel}">{t(("All releases", "Toutes les versions"))}</a></div>
  </div>
</div></section>
<section class="band faq" id="faq"><div class="in">
  <div class="sec-hd rv"><p class="eyebrow">FAQ</p><h2 class="big" data-fr="Questions">Questions</h2></div>
  <div class="faqs rv">{faq}</div>
</div></section>
{others(p, root)}
{end_band(('Your next show, pixel to pixel', 'Votre prochain show, pixel par pixel'), ('Start free, move to Pro when the wiring and the 3D matter.', 'Commencez gratuitement, passez en Pro quand le câblage et la 3D comptent.'),
          f'<a class="btn pri big" href="#download">{DL}{t(("Download for Mac & Windows", "Télécharger pour Mac et Windows"))}</a><a class="btn red big" href="#pricing">{t(("Get Pro", "Passer en Pro"))}</a>')}
</main>
''' + footer(root)

def page404():
    return head('Page not found — VBS Tools', BASE, 'VBS Tools') + nav(BASE) + f'''<main><section class="hero2"><div class="in">
<p class="eyebrow">404</p><h1 data-fr="Page introuvable.">Page not found.</h1>
<p class="lead" data-fr="Cette page n’existe pas ou a changé d’adresse.">This page does not exist or has moved.</p>
<div class="cta"><a class="btn pri big" href="{BASE}">{t(("Back to VBS Tools", "Retour à VBS Tools"))}{ARR}</a></div></div></section></main>
''' + footer(BASE)

os.makedirs(OUT, exist_ok=True)
# ---- editable texts: every translatable element gets data-k (hash of its original English text);
# content/textes.json (made with /admin/) overrides those texts, here at build time and in the browser at run time
import hashlib, json, re
TXT = os.path.join(OUT, 'content', 'textes.json')
OVR = json.load(open(TXT, encoding='utf-8')) if os.path.exists(TXT) else {}
TAG = re.compile(r'<(\w+)((?:(?!data-fr=)[^>])*?) data-fr="([^"]*)">([^<]*)</\1>')
def keyed(doc):
    def sub(m):
        tag, attrs, fr, en = m.groups()
        k = hashlib.sha1(html.unescape(en).encode()).hexdigest()[:10]
        o = OVR.get(k)
        orig = ''
        if o:
            orig = f' data-oen="{en}" data-ofr="{fr}"'
            en, fr = E(o.get('en', html.unescape(en)), quote=False), E(o.get('fr', html.unescape(fr)))
        return f'<{tag}{attrs} data-k="{k}"{orig} data-fr="{fr}">{en}</{tag}>'
    return TAG.sub(sub, doc)
def write(path, doc):
    open(path, 'w', encoding='utf-8').write(keyed(doc))

os.makedirs(OUT, exist_ok=True)
write(f'{OUT}/index.html', home())
for p in PRODUCTS:
    os.makedirs(f'{OUT}/{p["id"]}', exist_ok=True)
    write(f'{OUT}/{p["id"]}/index.html', p2p_page() if p['id'] == 'pixel2pixel' else product(p))
if DOMAIN: open(f'{OUT}/CNAME', 'w').write(DOMAIN + '\n')
elif os.path.exists(f'{OUT}/CNAME'): os.remove(f'{OUT}/CNAME')
write(f'{OUT}/404.html', page404())
if not os.path.exists(TXT):
    os.makedirs(os.path.dirname(TXT), exist_ok=True); open(TXT, 'w').write('{}\n')
print('built', sorted(os.listdir(OUT)), len(OVR), 'text overrides')
