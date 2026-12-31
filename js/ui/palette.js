// ui/palette.js: The Colour lab (test mode, laptops): every named colour slot, preset and saved palettes, applied live.
// Each slot is a CSS variable --p-<id> used as var(--p-<id>,<original colour>) in css/, so with nothing set the page is the original.
// Palettes are kept in this browser only (localStorage "sprakvind-palettes"), never in S. Only while test mode is on (the game has one look: light, in both OS modes).

// [area, id, label, Original colour, follows slot (shown until changed), {suffix: alpha} for see-through copies]
const PALS = [
  ['Everywhere', 'g-bg', 'Page background (also light surfaces)', '#fffaf3'],
  ['Everywhere', 'g-page', 'Page behind the activities only', '#17181b'],
  ['Everywhere', 'g-pagetxt', 'Key hints on the page', '#c9c4bd'],
  ['Everywhere', 'g-card', 'Cards and boxes', '#fdf4ea'],
  ['Everywhere', 'g-ink', 'Text', '#2b1d16'],
  ['Everywhere', 'g-mute', 'Muted text', '#75604f'],
  ['Everywhere', 'g-line', 'Lines and borders', '#eddccd'],
  ['Everywhere', 'g-acc', 'Accent (buttons, titles)', '#b5452a'],
  ['Everywhere', 'g-acc2', 'Accent tint', '#f9e3d6'],
  ['Everywhere', 'g-prit', 'Text on accent buttons', '#ffffff'],
  ['Everywhere', 'g-coral', 'Focus ring', '#e0473a'],
  ['Everywhere', 'g-amber', 'Saffron highlight', '#f2a93b'],
  ['Status colours', 's-need', 'Need', '#e4d9cf'],
  ['Status colours', 's-shaky', 'Emerging', '#f08a2b'],
  ['Status colours', 's-get', 'Getting there', '#a8b94e'],
  ['Status colours', 's-solid', 'Solid', '#1fa64a'],
  ['Answer tiles', 'at-1', 'Tile 1 (circle)', '#d494ed'],
  ['Answer tiles', 'at-2', 'Tile 2 (triangle)', '#56aaf8'],
  ['Answer tiles', 'at-3', 'Tile 3 (hexagon)', '#f1b960'],
  ['Answer tiles', 'at-4', 'Tile 4 (star)', '#9ac55e'],
  ['Answer tiles', 'at-tx', 'Text and shapes on the tiles', '#2a2230'],
  ['Pack panel', 'g-pnl', 'Panel background', '#f8f6f3'],
  ['Pack panel', 'g-pnll', 'Panel border', '#f8f6f3'],
  ['Pack panel', 'g-pnlh', 'Heading', '#b5452a', 'g-acc'],
  ['Pack panel', 'pn-sub', 'Text under the heading', '#75604f', 'g-mute'],
  ['Pack panel', 'pn-tg', 'Toggles (All · In play, One · Many): track', '#ece3d9'],
  ['Pack panel', 'pn-tgt', 'Toggles: text', '#75604f', 'g-mute'],
  ['Pack panel', 'pn-tgon', 'Toggles: chosen', '#2b1d16', 'g-ink'],
  ['Pack panel', 'pn-tgont', 'Toggles: chosen text', '#ffffff'],
  ['Pack panel', 'pn-cneedt', 'Filter chip text: Need', '#2b1d16', 'g-ink'],
  ['Pack panel', 'pn-ring', 'Filter chip, chosen: ring', '#2b1d16', 'g-ink'],
  ['Pack panel', 'pn-all', '“Show all”', '#75604f', 'g-mute'],
  ['Pack panel', 'pn-row', 'Pack rows', '#ffffff'],
  ['Pack panel', 'pn-line', 'Lines between packs', '#e7e2dc'],
  ['Pack panel', 'g-pnlt', 'Pack names', '#2b1d16', 'g-ink'],
  ['Pack panel', 'pn-cnt', 'Word counts', '#75604f', 'g-mute'],
  ['Pack panel', 'pn-pneedt', 'Status pill text: Need', '#2b1d16', 'g-ink'],
  ['Pack panel', 'g-pnlhv', 'Pack row mouse-over', '#70c8ff'],
  ['Pack panel', 'g-pnlhvt', 'Pack names, mouse-over', '#2b1d16', 'g-pnlt'],
  ['Pack panel', 'pn-sel', 'Picked pack: row background', '#d4dbad'],
  ['Pack panel', 'pn-selb', 'Picked pack: edge and tick', '#2f3413'],
  ['Pack panel', 'pn-selt', 'Picked pack: name', '#2b1d16', 'g-pnlt'],
  ['Colour lab', 'lb-bg', 'Background', '#ffffff'],
  ['Colour lab', 'lb-ink', 'Text', '#2b1d16', 'g-ink'],
  ['Colour lab', 'lb-mute', 'Muted text', '#75604f', 'g-mute'],
  ['Colour lab', 'lb-line', 'Lines', '#e4dfd8'],
  ['Colour lab', 'lb-in', 'Inputs and buttons', '#f4f1ed'],
  ['Header', 'hd-bg', 'Background', '#121212'],
  ['Header', 'hd-text', 'Text and numbers', '#ffffff'],
  ['Header', 'hd-sub', 'Small labels', '#bdb5ad'],
  ['Header', 'hd-tab', 'Activity names', '#d7d0c9'],
  ['Header', 'hd-tabon', 'Activity name, chosen', '#ffffff'],
  ['Study Hall', 'sh-wd1', 'Desk, light wood', '#4b2f1d'],
  ['Study Hall', 'sh-wd2', 'Desk, dark wood', '#382214'],
  ['Study Hall', 'sh-cream', 'Text on the desk', '#f6ead6'],
  ['Study Hall', 'sh-cmute', 'Muted text on the desk', '#dcc8a8'],
  ['Study Hall', 'sh-paper', 'Index cards', '#fffdf6'],
  ['Study Hall', 'sh-pink', 'Card text', '#22303a'],
  ['Study Hall', 'sh-pmute', 'Card muted text', '#6a6152'],
  ['Study Hall', 'sh-rule', 'Card ruled lines', '#d3e2f1'],
  ['Study Hall', 'sh-redr', 'Card red line', '#e0605a'],
  ['Study Hall', 'sh-brass', 'Lamp and brass buttons', '#e3b04b'],
  ['Study Hall', 'sh-brassd', 'Text on brass', '#2a1808'],
  ['Study Hall', 'sh-hil', 'Highlighter', '#ffe76a'],
  ['Study Hall', 'sh-edge', 'Desk edge', '#2a180c'],
  ['Study Hall', 'sh-bar', 'Start bar', '#2c190c'],
  ['Study Hall', 'sh-pg', 'Page background here', '#fffaf3', 'g-bg'],
  ['Study Hall', 'sh-pnl', 'Pack panel here', '#fdf4ea', 'g-pnl'],
  ['Run', 'rn-rb1', 'Sky, top', '#1d2b53'],
  ['Run', 'rn-rb2', 'Sky, bottom', '#131c3d'],
  ['Run', 'rn-bar', 'Start bar', '#131c3d', 'rn-rb2'],
  ['Run', 'rn-rtx', 'Text', '#fff1e8'],
  ['Run', 'rn-ab', 'Tile borders', '#34427c'],
  ['Run', 'rn-at', 'Tiles', '#1a2552'],
  ['Run', 'rn-at2', 'Tiles, raised', '#25336b'],
  ['Run', 'rn-li', 'Lines', '#24316a'],
  ['Run', 'rn-off', 'Empty pips', '#2c3a72'],
  ['Run', 'rn-hov', 'Hover', '#6b7bc4'],
  ['Run', 'rn-am', 'Muted text', '#bcc3e3'],
  ['Run', 'rn-ag', 'Blue highlight', '#29adff'],
  ['Run', 'rn-acc', 'Yellow: button and choice', '#ffec27'],
  ['Run', 'rn-acct', 'Text on yellow', '#1d2b53'],
  ['Run', 'rn-accd', 'Button shadow', '#ab5236'],
  ['Run', 'rn-title', 'Title', '#ffec27'],
  ['Run', 'rn-pg', 'Page background here', '#fffaf3', 'g-bg'],
  ['Run', 'rn-pnl', 'Pack panel here', '#fdf4ea', 'g-pnl'],
  ['Casino', 'cs-felt', 'Felt', '#004046'],
  ['Casino', 'cs-rail', 'Rail', '#003237', '', { a93: 0.93 }],
  ['Casino', 'cs-bar', 'Start bar', '#003237', 'cs-rail', { a93: 0.93 }],
  ['Casino', 'cs-text', 'Text on the felt', '#f1faf8'],
  ['Casino', 'cs-fmute', 'Muted text on the felt', '#bfe1dd'],
  ['Casino', 'cs-card', 'Cards on the table', '#fbfdfc'],
  ['Casino', 'cs-mag', 'Magenta: choice', '#f25cab'],
  ['Casino', 'cs-magd', 'Magenta, dark', '#c81f7a'],
  ['Casino', 'cs-magt', 'Magenta tint', '#fde9f3'],
  ['Casino', 'cs-next', 'Next button', '#f25cab', 'cs-mag'],
  ['Casino', 'cs-nextt', 'Next button text', '#3a0a22'],
  ['Casino', 'cs-deal', 'Deal button', '#fbfdfc'],
  ['Casino', 'cs-dealt', 'Deal button text', '#0b3a3d'],
  ['Casino', 'cs-pg', 'Page background here', '#fffaf3', 'g-bg'],
  ['Casino', 'cs-pnl', 'Pack panel here', '#fdf4ea', 'g-pnl'],
  ['Market', 'mk-bg', 'Market background', '#ffffff'],
  ['Market', 'mk-border', 'Market border', '#e4ddd5'],
  ['Market', 'mk-stripe', 'Diagonal stripes', '#8a228b', '', { a045: 0.045 }],
  ['Market', 'mk-stripeb', 'Stripes as a solid colour (stronger; overrides the faint ones)', '#f5f5f5'],
  ['Market', 'mk-stripew', 'Stripes while serving', '#efe6ef', 'mk-stripeb'],
  ['Market', 'mk-form', 'Form while serving (solid)', '#ffffff'],
  ['Market', 'mk-forml', 'Form edge while serving', '#e4ddd5'],
  ['Market', 'mk-bar', 'Start bar', '#efe6ef'],
  ['Market', 'mk-barl', 'Start bar top line', '#efd7c1', 'mk-border'],
  ['Market', 'mk-text', 'Text', '#2b1d16', 'g-ink'],
  ['Market', 'mk-sub', 'Muted text', '#75604f', 'g-mute'],
  ['Market', 'mk-line', 'Lines', '#eddccd', 'g-line'],
  ['Market', 'mk-acc', 'Accent (buttons, choices)', '#660e67'],
  ['Market', 'mk-acc2', 'Accent tint', '#f9e3d6', 'g-acc2'],
  ['Market', 'mk-h', 'Section headings', '#2b1d16', 'mk-text'],
  ['Market', 'mk-h5', '“Shops” and “Services” labels', '#75604f', 'mk-sub'],
  ['Market', 'mk-sel', 'Chosen shop: edge and tick', '#660e67'],
  ['Market', 'mk-seg', 'Customer count: track', '#c8a1c9'],
  ['Market', 'mk-segt', 'Customer count: numbers', '#2b1d16', 'mk-text'],
  ['Market', 'mk-segs', 'Customer count: small labels', '#465c60'],
  ['Market', 'mk-segon', 'Customer count: chosen', '#fffaf3', 'mk-pg'],
  ['Market', 'mk-segont', 'Customer count: chosen number', '#660e67'],
  ['Market', 'mk-tg', 'Labels and order text toggles', '#2b1d16', 'mk-text'],
  ['Market', 'mk-go', 'Start button', '#660e67'],
  ['Market', 'mk-got', 'Start button text', '#ffffff', 'g-prit'],
  ['Market', 'mk-patt', 'Patience bar: track', '#efe3d4'],
  ['Market', 'mk-pat1', 'Patience bar: plenty', '#2f9a46'],
  ['Market', 'mk-pat2', 'Patience bar: getting short', '#f0a12b'],
  ['Market', 'mk-pat3', 'Patience bar: nearly gone', '#d64037'],
  ['Market', 'mk-title', 'Title', '#660e67'],
  ['Market', 'mk-card', 'Shop cards and shelf items', '#ffffff'],
  ['Market', 'mk-cardt', 'Shop names', '#3a1a0c'],
  ['Market', 'mk-tray', 'Counter tray and forms', '#ffffff'],
  ['Market', 'mk-trayl', 'Tray and form borders', '#ddd3c8'],
  ['Market', 'mk-ink', 'Text at the counter', '#2b1d16'],
  ['Market', 'mk-mute', 'Small text at the counter', '#6b5646'],
  ['Market', 'mk-shelf', 'Shelf wood', '#c99a68'],
  ['Market', 'mk-shelfe', 'Shelf edges', '#a8764a'],
  ['Market', 'mk-pg', 'Page background here', '#fffaf3', 'g-bg'],
  ['Market', 'mk-pnl', 'Pack panel here', '#fdf4ea', 'g-pnl'],
  ['Garden', 'gd-bg1', 'Background, top', '#34462d'],
  ['Garden', 'gd-bg2', 'Background, lower', '#1e1f1e'],
  ['Garden', 'gd-border', 'Border', '#3e5335'],
  ['Garden', 'gd-title', 'Title', '#cfe8a6'],
  ['Garden', 'gd-bed', 'Beds', '#d8e4d2'],
  ['Garden', 'gd-sum', 'Summary strip', '#3a4d32', '', { a70: 0.7 }],
  ['Garden', 'gd-bedl', 'Bed borders', '#2e4724'],
  ['Garden', 'gd-needt', 'Need count text', '#2b1d16'],
  ['Garden', 'gd-prac', 'Practise buttons', '#9e432a'],
  ['Garden', 'gd-ink', 'Text', '#eef2e6'],
  ['Garden', 'gd-mute', 'Muted text', '#b9c2a6'],
  ['Garden', 'gd-bedt', 'Text in the beds', '#000000'],
  ['Garden', 'gd-bedm', 'Muted text in the beds', '#4b5843'],
  ['Garden', 'gd-sumt', 'Filter strip text', '#eef2e6'],
  ['Garden', 'gd-summ', 'Filter strip muted text', '#c6cdb4'],
  ['Garden', 'gd-sumhv', 'Filter mouse-over', '#62775a', '', { a60: 0.6 }],
  ['Garden', 'gd-chip', '“Show all” button', '#cfe8a6'],
  ['Garden', 'gd-chipt', '“Show all” button text', '#1e2a17'],
  ['Garden', 'gd-pg', 'Page background here', '#fffaf3', 'g-bg'],
  ['Garden', 'gd-pnl', 'Pack panel here', '#fdf4ea', 'g-pnl'],
  ['Pet', 'pt-pnv', 'Navy', '#16233f'],
  ['Pet', 'pt-pa', 'Lamp yellow: choice', '#f6c453'],
  ['Pet', 'pt-pat', 'Text on lamp yellow', '#1d1503'],
  ['Pet', 'pt-pad', 'Lamp yellow, dark', '#b8871f'],
  ['Pet', 'pt-pal', 'Lamp yellow, light', '#fff4d6'],
  ['Pet', 'pt-pb', 'Cards', '#ffffff'],
  ['Pet', 'pt-pl', 'Card lines', '#d6daea'],
  ['Pet', 'pt-pm', 'Muted text on navy', '#c9d0e4'],
  ['Pet', 'pt-pk', 'Card text', '#1f2433'],
  ['Pet', 'pt-pkm', 'Card muted text', '#4f566e'],
  ['Pet', 'pt-pgold', 'Gold text', '#946a0c'],
  ['Pet', 'pt-text', 'Text on navy', '#f7f1e3'],
  ['Pet', 'pt-bg1', 'Room panel, top', '#1b2a4a'],
  ['Pet', 'pt-bg2', 'Room panel, lower', '#14213d'],
  ['Pet', 'pt-edge', 'Room panel edge', '#0f1a30'],
  ['Pet', 'pt-bar', 'Start bar', '#121d36'],
  ['Pet', 'pt-pg', 'Page background here', '#fffaf3', 'g-bg'],
  ['Pet', 'pt-pnl', 'Pack panel here', '#fdf4ea', 'g-pnl'],
  ['Witness', 'wt-bg', 'Station background', '#1d1e22'],
  ['Witness', 'wt-edge', 'Station edge', '#2c2d33'],
  ['Witness', 'wt-text', 'Text', '#ecebe6'],
  ['Witness', 'wt-mute', 'Muted text', '#b4b1a8'],
  ['Witness', 'wt-gold', 'Gold: bars and buttons', '#c9a24a'],
  ['Witness', 'wt-goldd', 'Gold shadow', '#7d6327'],
  ['Witness', 'wt-focus', 'Focus ring', '#f3dc93'],
  ['Witness', 'wt-manila', 'Case file (manila)', '#e3cf9f'],
  ['Witness', 'wt-mink', 'Case file text', '#2b2416'],
  ['Witness', 'wt-mmute', 'Case file muted text', '#5a4d30'],
  ['Witness', 'wt-paper', 'Statement paper', '#e9dcb5'],
  ['Witness', 'wt-tab', 'Tabs', '#4a4a52'],
  ['Witness', 'wt-truth', 'What really happened', '#fff8e4'],
  ['Witness', 'wt-pg', 'Page background here', '#fffaf3', 'g-bg'],
  ['Witness', 'wt-pnl', 'Pack panel here', '#fdf4ea', 'g-pnl'],
  ['Delivery', 'dv-card', 'Order card and tiles', '#ffffff'],
  ['Delivery', 'dv-line', 'Card and tile edges', '#e4ddd3'],
  ['Delivery', 'dv-line2', 'Empty slots and chips', '#d8d1c7'],
  ['Delivery', 'dv-mute', 'Labels and hints', '#7a7066'],
  ['Delivery', 'dv-bub', 'The order’s bubble', '#f6f3ee'],
  ['Delivery', 'dv-sel', 'Chosen: edges, numbers, map pins', '#4c7fd1'],
  ['Delivery', 'dv-selbg', 'Chosen: background', '#eaf1fc'],
  ['Delivery', 'dv-act', 'School bus: the child being placed', '#e0a100'],
  ['Delivery', 'dv-good', 'Right (result text)', '#2f7d47'],
  ['Delivery', 'dv-bad', 'Wrong (result text)', '#b23a32'],
  ['Delivery', 'dv-hurt', 'Ambulance: the body part chosen', '#e8636b'],
  ['Delivery', 'dv-badge', 'Test mode badge', '#ffe9a8'],
  ['Letter drop', 'ld-v', 'Vowels (1 point)', '#ffd43b'],
  ['Letter drop', 'ld-1', 'Commonest consonants (1 point)', '#69db7c'],
  ['Letter drop', 'ld-2', 'Common consonants (2 points)', '#38d9a9'],
  ['Letter drop', 'ld-3', 'Less common consonants (3 points)', '#4dabf7'],
  ['Letter drop', 'ld-4', 'Rare consonants (5 points)', '#da77f2'],
  ['Letter drop', 'ld-5', 'Rarest consonants (8 points)', '#ff6b6b'],
  ['Letter drop', 'ld-grid', 'Grid background', '#2b2233'],
  ['Trains', 'tr-pg1', 'Page: top', '#ffffff'],
  ['Trains', 'tr-pg2', 'Page: lower part', '#ffffff'],
  ['Trains', 'tr-card', 'Start screen: station card', '#f4f4f7'],
  ['Trains', 'tr-cargo', 'Start screen: “Sentences from” box', '#ffffff'],
  ['Trains', 'tr-tk', 'Choices: ticket', '#f4f4f7'],
  ['Trains', 'tr-tkb', 'Choices: band on top', '#ffd23f'],
  ['Trains', 'tr-tkt', 'Choices: text', '#2b2233'],
  ['Trains', 'tr-sel', 'Choices: chosen (band, ring and text)', '#c2382f'],
  ['Trains', 'tr-bar', 'Start bar', '#2b2233'],
  ['Trains', 'tr-bart', 'Start bar: text', '#ffffff'],
  ['Trains', 'tr-bars', 'Start bar: small text', '#cfcbd6']
].map(([a, id, l, d, i, al]) => ({ a, id, l, d, i: i || '', al: al || null }));
const PSL = Object.fromEntries(PALS.map(s => [s.id, s])),
  PAREAS = [...new Set(PALS.map(s => s.a))];
// presets: only the slots they change; everything else stays Original. The black header is the same in all of them.
const PPRE = {
  v3: {
    n: 'Default v1',
    d: 'The look until 13 Dec 2026: a near-black page, a light pack panel, a white Market with purple accents, magenta, blue, brown and teal answer tiles with white text, and a lighter Casino felt.',
    c: {}
  },
  v2: {
    n: 'Original v2',
    d: 'The look before Default v1: the cream page, pack panel and terracotta Market.',
    c: {
      'g-page': '#fffaf3',
      'g-pagetxt': '#75604f',
      'g-pnl': '#fdf4ea',
      'g-pnll': '#eddccd',
      'pn-line': '#eddccd',
      'pn-tgont': '#fffaf3',
      'lb-bg': '#fffaf3',
      'lb-in': '#fdf4ea',
      'lb-line': '#eddccd',
      'mk-bg': '#fbefe2',
      'mk-border': '#efd7c1',
      'mk-stripe': '#a0461e',
      'mk-card': '#fffaf2',
      'mk-tray': '#fffdf8',
      'mk-trayl': '#e2cdb7',
      'mk-form': '#fdf6ee',
      'mk-forml': '#efdcc9',
      'mk-bar': '#fbefe2',
      'mk-seg': '#f9e3d6',
      'g-pnlhv': '#fbebdf',
      'pn-sel': '#f8d8ce',
      'pn-selb': '#e0473a',
      'pn-row': '#fdf4ea',
      'mk-acc': '#b5452a',
      'mk-title': '#a23a20',
      'mk-sel': '#b5452a',
      'mk-segont': '#b5452a',
      'mk-go': '#b5452a'
    }
  },
  v1: {
    n: 'Original v1',
    d: 'The look before Original v2: the light Garden and the green Kiosk.',
    c: {
      'ks-bg': '#eaf3ec',
      'ks-border': '#d1e4d6',
      'ks-ink': '#1f2b2c',
      'gd-bg1': '#eaf6e2',
      'gd-bg2': '#f8fbf1',
      'gd-border': '#d4e8c8',
      'gd-title': '#2f6b1f',
      'gd-bed': '#ffffff',
      'gd-ink': '#2b1d16',
      'gd-mute': '#75604f',
      'gd-needt': '#2b1d16',
      'gd-sum': '#ffffff',
      'gd-bedl': '#e3ecdc',
      'gd-prac': '#b5452a',
      'gd-bedt': '#2b1d16',
      'gd-bedm': '#75604f',
      'gd-sumt': '#2b1d16',
      'gd-summ': '#75604f',
      'gd-sumhv': '#ffffff',
      'gd-chip': '#2b2118',
      'gd-chipt': '#ffffff',
      'g-page': '#fffaf3',
      'g-pagetxt': '#75604f',
      'g-pnl': '#fdf4ea',
      'g-pnll': '#eddccd',
      'pn-line': '#eddccd',
      'pn-tgont': '#fffaf3',
      'lb-bg': '#fffaf3',
      'lb-in': '#fdf4ea',
      'lb-line': '#eddccd',
      'mk-bg': '#fbefe2',
      'mk-border': '#efd7c1',
      'mk-stripe': '#a0461e',
      'mk-card': '#fffaf2',
      'mk-tray': '#fffdf8',
      'mk-trayl': '#e2cdb7',
      'mk-form': '#fdf6ee',
      'mk-forml': '#efdcc9',
      'mk-bar': '#fbefe2',
      'mk-seg': '#f9e3d6',
      'g-pnlhv': '#fbebdf',
      'pn-sel': '#f8d8ce',
      'pn-selb': '#e0473a',
      'pn-row': '#fdf4ea',
      'mk-acc': '#b5452a',
      'mk-title': '#a23a20',
      'mk-sel': '#b5452a',
      'mk-segont': '#b5452a',
      'mk-go': '#b5452a'
    }
  },
  wip: {
    n: 'WIP',
    d: 'Your work in progress: the Everywhere, Kiosk and Garden colours; everything else Original.',
    c: {
      'g-bg': '#f4f1ec',
      'g-card': '#faf8f4',
      'g-line': '#e4ddd3',
      'g-pnl': '#dedad4',
      'g-acc2': '#f3e2d8',
      'ks-bg': '#c2477a',
      'ks-border': '#b92d77',
      'ks-ink': '#2f7d4f',
      'gd-bg1': '#34462d',
      'gd-bg2': '#1e1f1e',
      'gd-border': '#3e5335',
      'gd-title': '#cfe8a6',
      'gd-bed': '#d8e4d2',
      'gd-ink': '#eef2e6',
      'gd-mute': '#b9c2a6',
      'gd-needt': '#2b1d16',
      'gd-sum': '#3a4d32',
      'gd-bedl': '#2e4724',
      'gd-prac': '#9e432a',
      'gd-bedt': '#000000',
      'gd-bedm': '#4b5843',
      'gd-sumt': '#eef2e6',
      'gd-summ': '#c6cdb4',
      'gd-sumhv': '#62775a',
      'gd-chip': '#cfe8a6',
      'gd-chipt': '#1e2a17',
      'g-page': '#fffaf3',
      'g-pagetxt': '#75604f',
      'g-pnll': '#eddccd',
      'pn-line': '#eddccd',
      'pn-tgont': '#fffaf3',
      'lb-bg': '#fffaf3',
      'lb-in': '#fdf4ea',
      'lb-line': '#eddccd',
      'mk-bg': '#fbefe2',
      'mk-border': '#efd7c1',
      'mk-stripe': '#a0461e',
      'mk-card': '#fffaf2',
      'mk-tray': '#fffdf8',
      'mk-trayl': '#e2cdb7',
      'mk-form': '#fdf6ee',
      'mk-forml': '#efdcc9',
      'mk-bar': '#fbefe2',
      'mk-seg': '#f9e3d6',
      'g-pnlhv': '#fbebdf',
      'pn-sel': '#f8d8ce',
      'pn-selb': '#e0473a',
      'pn-row': '#fdf4ea',
      'mk-acc': '#b5452a',
      'mk-title': '#a23a20',
      'mk-sel': '#b5452a',
      'mk-segont': '#b5452a',
      'mk-go': '#b5452a'
    }
  },
  white: {
    n: 'Clean white',
    d: 'White page and pack panel, a lighter Market, a dark green Garden, a deeper night room.',
    c: {
      'g-bg': '#ffffff',
      'g-card': '#faf9f7',
      'g-line': '#ebe5de',
      'g-pnl': '#ffffff',
      'mk-bg': '#fbf8f5',
      'mk-border': '#efe5db',
      'mk-stripe': '#b4441f',
      'mk-card': '#ffffff',
      'mk-tray': '#ffffff',
      'mk-trayl': '#e8dccf',
      'ks-bg': '#eef4f0',
      'gd-bg1': '#27432f',
      'gd-bg2': '#1d3425',
      'gd-border': '#2f4f39',
      'gd-title': '#b7e59a',
      'gd-bed': '#2a4632',
      'gd-ink': '#eef4e6',
      'gd-mute': '#b9cbb0',
      'pt-bg1': '#1a2747',
      'pt-bg2': '#111b33',
      'pt-pnv': '#131f3a',
      'pt-edge': '#0b1428',
      'gd-needt': '#2b1d16',
      'gd-sum': '#2a4632',
      'gd-bedl': '#2f4f39',
      'gd-prac': '#f2a07f',
      'ks-border': '#d1e4d6',
      'ks-ink': '#1f2b2c',
      'gd-bedt': '#eef4e6',
      'gd-bedm': '#b9cbb0',
      'gd-sumt': '#eef4e6',
      'gd-summ': '#b9cbb0',
      'gd-sumhv': '#ffffff',
      'gd-chip': '#2b2118',
      'gd-chipt': '#ffffff',
      'g-page': '#fffaf3',
      'g-pagetxt': '#75604f',
      'g-pnll': '#eddccd',
      'pn-line': '#eddccd',
      'pn-tgont': '#fffaf3',
      'lb-bg': '#fffaf3',
      'lb-in': '#fdf4ea',
      'lb-line': '#eddccd',
      'mk-form': '#fdf6ee',
      'mk-forml': '#efdcc9',
      'mk-bar': '#fbefe2',
      'mk-seg': '#f9e3d6',
      'g-pnlhv': '#fbebdf',
      'pn-sel': '#f8d8ce',
      'pn-selb': '#e0473a',
      'pn-row': '#fdf4ea',
      'mk-acc': '#b5452a',
      'mk-title': '#a23a20',
      'mk-sel': '#b5452a',
      'mk-segont': '#b5452a',
      'mk-go': '#b5452a'
    }
  },
  stone: {
    n: 'Warm stone',
    d: 'Warm grey page, a stone Market with darker stripes, a moss Garden, warm white pet cards.',
    c: {
      'g-bg': '#f4f1ec',
      'g-card': '#faf8f4',
      'g-line': '#e4ddd3',
      'g-pnl': '#faf8f4',
      'g-acc2': '#f3e2d8',
      'mk-bg': '#f1ebe4',
      'mk-border': '#e2d6c9',
      'mk-stripe': '#7a4a2e',
      'mk-card': '#fffdfa',
      'mk-tray': '#fffdfa',
      'mk-trayl': '#ddd0c2',
      'ks-bg': '#ecf0ea',
      'ks-border': '#d4ddd2',
      'gd-bg1': '#34462d',
      'gd-bg2': '#2a3a25',
      'gd-border': '#3e5335',
      'gd-title': '#cfe8a6',
      'gd-bed': '#3a4d32',
      'gd-ink': '#f1f3e8',
      'gd-mute': '#c3cbb2',
      'pt-bg1': '#1d2944',
      'pt-bg2': '#162038',
      'pt-pb': '#fbf7ee',
      'pt-pa': '#ffcf5a',
      'pt-pal': '#fff1cf',
      'gd-needt': '#2b1d16',
      'gd-sum': '#3a4d32',
      'gd-bedl': '#3e5335',
      'gd-prac': '#f0a884',
      'ks-ink': '#1f2b2c',
      'gd-bedt': '#f1f3e8',
      'gd-bedm': '#c3cbb2',
      'gd-sumt': '#f1f3e8',
      'gd-summ': '#c3cbb2',
      'gd-sumhv': '#ffffff',
      'gd-chip': '#2b2118',
      'gd-chipt': '#ffffff',
      'g-page': '#fffaf3',
      'g-pagetxt': '#75604f',
      'g-pnll': '#eddccd',
      'pn-line': '#eddccd',
      'pn-tgont': '#fffaf3',
      'lb-bg': '#fffaf3',
      'lb-in': '#fdf4ea',
      'lb-line': '#eddccd',
      'mk-form': '#fdf6ee',
      'mk-forml': '#efdcc9',
      'mk-bar': '#fbefe2',
      'mk-seg': '#f9e3d6',
      'g-pnlhv': '#fbebdf',
      'pn-sel': '#f8d8ce',
      'pn-selb': '#e0473a',
      'pn-row': '#fdf4ea',
      'mk-acc': '#b5452a',
      'mk-title': '#a23a20',
      'mk-sel': '#b5452a',
      'mk-segont': '#b5452a',
      'mk-go': '#b5452a'
    }
  },
  deep: {
    n: 'Deeper colours',
    d: 'Near-white page; deeper felt, sky, kiosk green and night room; a night Garden.',
    c: {
      'g-bg': '#fbf9f6',
      'g-pnl': '#ffffff',
      'g-card': '#fcfaf7',
      'cs-felt': '#0b5357',
      'cs-rail': '#083c40',
      'rn-rb1': '#18234a',
      'rn-rb2': '#0e1530',
      'mk-bg': '#f6eee6',
      'mk-border': '#e9d8c8',
      'mk-stripe': '#b04a22',
      'mk-card': '#ffffff',
      'mk-tray': '#ffffff',
      'ks-bg': '#e3ede7',
      'ks-border': '#c9ddd0',
      'ks-green': '#256b42',
      'gd-bg1': '#16291e',
      'gd-bg2': '#112219',
      'gd-border': '#22392b',
      'gd-title': '#9be07a',
      'gd-bed': '#1d3427',
      'gd-ink': '#e8f2e2',
      'gd-mute': '#a9bfa3',
      'pt-bg1': '#142240',
      'pt-bg2': '#0d1830',
      'pt-pnv': '#0f1c36',
      'pt-edge': '#08112a',
      'pt-pa': '#f8c74f',
      'gd-needt': '#2b1d16',
      'gd-sum': '#1d3427',
      'gd-bedl': '#22392b',
      'gd-prac': '#ec8b63',
      'ks-ink': '#1f2b2c',
      'gd-bedt': '#e8f2e2',
      'gd-bedm': '#a9bfa3',
      'gd-sumt': '#e8f2e2',
      'gd-summ': '#a9bfa3',
      'gd-sumhv': '#ffffff',
      'gd-chip': '#2b2118',
      'gd-chipt': '#ffffff',
      'g-page': '#fffaf3',
      'g-pagetxt': '#75604f',
      'g-pnll': '#eddccd',
      'pn-line': '#eddccd',
      'pn-tgont': '#fffaf3',
      'lb-bg': '#fffaf3',
      'lb-in': '#fdf4ea',
      'lb-line': '#eddccd',
      'mk-trayl': '#e2cdb7',
      'mk-form': '#fdf6ee',
      'mk-forml': '#efdcc9',
      'mk-bar': '#fbefe2',
      'mk-seg': '#f9e3d6',
      'g-pnlhv': '#fbebdf',
      'pn-sel': '#f8d8ce',
      'pn-selb': '#e0473a',
      'pn-row': '#fdf4ea',
      'mk-acc': '#b5452a',
      'mk-title': '#a23a20',
      'mk-sel': '#b5452a',
      'mk-segont': '#b5452a',
      'mk-go': '#b5452a'
    }
  },
  cool: {
    n: 'Cool white',
    d: 'Cool grey-white page and panel, a white Market, a dark teal-green Garden, a petrol-blue night room.',
    c: {
      'g-bg': '#f6f7f8',
      'g-card': '#fcfcfd',
      'g-line': '#e2e5e9',
      'g-pnl': '#ffffff',
      'g-pnll': '#e2e5e9',
      'g-acc2': '#f6e4dc',
      'mk-bg': '#ffffff',
      'mk-border': '#e9e3dd',
      'mk-stripe': '#c0502a',
      'mk-card': '#fbf8f5',
      'mk-tray': '#ffffff',
      'mk-trayl': '#e3d8cc',
      'ks-bg': '#eef3f2',
      'gd-bg1': '#1c3a34',
      'gd-bg2': '#16302a',
      'gd-border': '#264840',
      'gd-title': '#a6e3b0',
      'gd-bed': '#21423b',
      'gd-ink': '#eaf4f0',
      'gd-mute': '#a9c6be',
      'pt-bg1': '#173246',
      'pt-bg2': '#102434',
      'pt-pnv': '#12293a',
      'pt-edge': '#0b1c29',
      'gd-needt': '#2b1d16',
      'gd-sum': '#21423b',
      'gd-bedl': '#264840',
      'gd-prac': '#f2a07f',
      'ks-border': '#d1e4d6',
      'ks-ink': '#1f2b2c',
      'gd-bedt': '#eaf4f0',
      'gd-bedm': '#a9c6be',
      'gd-sumt': '#eaf4f0',
      'gd-summ': '#a9c6be',
      'gd-sumhv': '#ffffff',
      'gd-chip': '#2b2118',
      'gd-chipt': '#ffffff',
      'g-page': '#fffaf3',
      'g-pagetxt': '#75604f',
      'pn-line': '#eddccd',
      'pn-tgont': '#fffaf3',
      'lb-bg': '#fffaf3',
      'lb-in': '#fdf4ea',
      'lb-line': '#eddccd',
      'mk-form': '#fdf6ee',
      'mk-forml': '#efdcc9',
      'mk-bar': '#fbefe2',
      'mk-seg': '#f9e3d6',
      'g-pnlhv': '#fbebdf',
      'pn-sel': '#f8d8ce',
      'pn-selb': '#e0473a',
      'pn-row': '#fdf4ea',
      'mk-acc': '#b5452a',
      'mk-title': '#a23a20',
      'mk-sel': '#b5452a',
      'mk-segont': '#b5452a',
      'mk-go': '#b5452a'
    }
  }
};
// presets for Trains only (Dec 2026; the default is her pick, white and yellow): the page, the station card, the
// tickets and the start bar
Object.assign(PPRE, {
  trmeadow: {
    n: 'Trains: Meadow',
    d: 'Trains on a pale green page, green ticket bands, a deep green start bar.',
    c: {
      'tr-pg1': '#d9efcf',
      'tr-pg2': '#f3faef',
      'tr-cargo': '#e2f2d8',
      'tr-tkb': '#5aa84a',
      'tr-tkt': '#22361f',
      'tr-bar': '#1f4f3f'
    }
  },
  trsunset: {
    n: 'Trains: Sunset',
    d: 'Trains on a peach and lilac page, orange ticket bands, a plum start bar.',
    c: {
      'tr-pg1': '#ffd9c2',
      'tr-pg2': '#f3ecfb',
      'tr-cargo': '#ffe6d6',
      'tr-tkb': '#ff8a4c',
      'tr-tkt': '#3a2547',
      'tr-sel': '#8a3fb0',
      'tr-bar': '#4a2f5c',
      'tr-bars': '#e3d3ee'
    }
  },
  trnight: {
    n: 'Trains: Grey and navy',
    d: 'Trains on a light grey page, navy ticket bands and a navy start bar.',
    c: {
      'tr-pg1': '#e9ebf0',
      'tr-pg2': '#f6f7f9',
      'tr-cargo': '#e9ebf0',
      'tr-tkb': '#2f4170',
      'tr-tkt': '#1d2438',
      'tr-bar': '#1d2a4f',
      'tr-bars': '#c9d1e8'
    }
  }
});
// presets for the answer tiles only (Dec 2026; Arcade, Casino, Pet and the Study Hall share them): none darker than
// the default tiles, no brown; the light ones use dark text
Object.assign(PPRE, {
  atcopper: {
    n: 'Tiles: Copper',
    d: 'Answer tiles close to today but a little brighter: raspberry, blue, copper orange and teal, white text.',
    c: { 'at-1': '#b2457c', 'at-2': '#4a63c4', 'at-3': '#b85f2a', 'at-4': '#1b836d' }
  },
  atsorbet: {
    n: 'Tiles: Sorbet',
    d: 'Light answer tiles: pink, periwinkle, apricot and mint, dark text.',
    c: { 'at-1': '#f6b8cf', 'at-2': '#bccbf6', 'at-3': '#fcc79a', 'at-4': '#ade3d1', 'at-tx': '#2b2233' }
  },
  atfruit: {
    n: 'Tiles: Fruit bowl',
    d: 'Bright answer tiles: watermelon, sky blue, mango and lime green, dark text.',
    c: { 'at-1': '#ef7fa0', 'at-2': '#6aa9ec', 'at-3': '#f4a548', 'at-4': '#6cc78f', 'at-tx': '#1f1a2b' }
  },
  atdusty: {
    n: 'Tiles: Dusty pastels',
    d: 'Soft, greyed answer tiles: dusty rose, lavender blue, peach and sage, dark text.',
    c: { 'at-1': '#d692ab', 'at-2': '#97a8db', 'at-3': '#e8a576', 'at-4': '#8fc1b0', 'at-tx': '#2a2230' }
  }
});
// presets for the page, the pack panel and the Market only (everything else stays Original v2)
Object.assign(PPRE, {
  night: {
    n: 'Night page',
    d: 'A near-black page behind everything; the pack panel and the Market stay light, with less cream.',
    c: {
      'g-page': '#17181b',
      'g-pagetxt': '#c9c4bd',
      'g-pnl': '#f8f6f3',
      'g-pnll': '#f8f6f3',
      'pn-line': '#e7e2dc',
      'pn-tgont': '#ffffff',
      'lb-bg': '#ffffff',
      'lb-in': '#f4f1ed',
      'lb-line': '#e4dfd8',
      'mk-bg': '#f5f2ee',
      'mk-border': '#e4ddd5',
      'mk-stripe': '#8a3d1c',
      'mk-card': '#ffffff',
      'mk-tray': '#ffffff',
      'mk-trayl': '#ddd3c8',
      'mk-form': '#fbfaf8',
      'mk-forml': '#e4ddd5',
      'mk-bar': '#f5f2ee',
      'mk-seg': '#ebe5de',
      'mk-segon': '#ffffff',
      'g-pnlhv': '#fbebdf',
      'pn-sel': '#f8d8ce',
      'pn-selb': '#e0473a',
      'pn-row': '#fdf4ea',
      'mk-acc': '#b5452a',
      'mk-title': '#a23a20',
      'mk-sel': '#b5452a',
      'mk-segont': '#b5452a',
      'mk-go': '#b5452a'
    }
  },
  charcoal: {
    n: 'Charcoal page',
    d: 'A warm charcoal page, a warm white pack panel and a light stone Market.',
    c: {
      'g-page': '#2a2724',
      'g-pagetxt': '#d3ccc3',
      'g-pnl': '#fbf9f6',
      'g-pnll': '#fbf9f6',
      'pn-line': '#ebe5de',
      'pn-tgont': '#ffffff',
      'lb-bg': '#ffffff',
      'lb-in': '#f5f2ee',
      'mk-bg': '#f1ece6',
      'mk-border': '#e0d7cd',
      'mk-stripe': '#6e4a33',
      'mk-card': '#fffefc',
      'mk-tray': '#fffefc',
      'mk-trayl': '#d9cdc0',
      'mk-form': '#faf8f5',
      'mk-forml': '#e0d7cd',
      'mk-bar': '#f1ece6',
      'mk-seg': '#e7e0d8',
      'mk-segon': '#ffffff',
      'lb-line': '#eddccd',
      'g-pnlhv': '#fbebdf',
      'pn-sel': '#f8d8ce',
      'pn-selb': '#e0473a',
      'pn-row': '#fdf4ea',
      'mk-acc': '#b5452a',
      'mk-title': '#a23a20',
      'mk-sel': '#b5452a',
      'mk-segont': '#b5452a',
      'mk-go': '#b5452a'
    }
  },
  stonepg: {
    n: 'Stone page',
    d: 'A light warm-grey page, a white pack panel and a grey-stone Market with brown stripes.',
    c: {
      'g-page': '#ebe9e5',
      'g-pnl': '#ffffff',
      'g-pnll': '#e2ded8',
      'pn-line': '#eeebe6',
      'pn-tgont': '#ffffff',
      'lb-bg': '#f7f6f4',
      'lb-in': '#ffffff',
      'mk-bg': '#f3f1ee',
      'mk-border': '#e1dcd5',
      'mk-stripe': '#6b5240',
      'mk-card': '#ffffff',
      'mk-tray': '#ffffff',
      'mk-trayl': '#dcd3c9',
      'mk-form': '#fbfaf9',
      'mk-forml': '#e1dcd5',
      'mk-bar': '#f3f1ee',
      'mk-seg': '#e9e5e0',
      'mk-segon': '#ffffff',
      'g-pagetxt': '#75604f',
      'lb-line': '#eddccd',
      'g-pnlhv': '#fbebdf',
      'pn-sel': '#f8d8ce',
      'pn-selb': '#e0473a',
      'pn-row': '#fdf4ea',
      'mk-acc': '#b5452a',
      'mk-title': '#a23a20',
      'mk-sel': '#b5452a',
      'mk-segont': '#b5452a',
      'mk-go': '#b5452a'
    }
  },
  paper: {
    n: 'Paper white',
    d: 'A white page and pack panel, a near-white Market with clearer terracotta stripes.',
    c: {
      'g-page': '#ffffff',
      'g-pnl': '#ffffff',
      'g-pnll': '#ece8e3',
      'pn-line': '#f0ece7',
      'pn-tgont': '#ffffff',
      'lb-bg': '#faf9f7',
      'lb-in': '#ffffff',
      'mk-bg': '#fbfaf8',
      'mk-border': '#ece6df',
      'mk-stripe': '#b4441f',
      'mk-card': '#ffffff',
      'mk-tray': '#ffffff',
      'mk-trayl': '#e6dcd1',
      'mk-form': '#ffffff',
      'mk-forml': '#ece6df',
      'mk-bar': '#fbfaf8',
      'mk-seg': '#f1ece6',
      'mk-segon': '#ffffff',
      'g-pagetxt': '#75604f',
      'lb-line': '#eddccd',
      'g-pnlhv': '#fbebdf',
      'pn-sel': '#f8d8ce',
      'pn-selb': '#e0473a',
      'pn-row': '#fdf4ea',
      'mk-acc': '#b5452a',
      'mk-title': '#a23a20',
      'mk-sel': '#b5452a',
      'mk-segont': '#b5452a',
      'mk-go': '#b5452a'
    }
  },
  inkterra: {
    n: 'Ink panel, terracotta Market',
    d: 'A near-black pack panel with saffron accents; a warm terracotta Market with strong stripes and white cards.',
    c: {
      'g-pnl': '#1f2024',
      'g-pnll': '#1f2024',
      'pn-row': '#1f2024',
      'pn-line': '#30323a',
      'g-pnlh': '#f2a93b',
      'pn-sub': '#b9b3aa',
      'g-pnlt': '#f6f2ec',
      'pn-cnt': '#b9b3aa',
      'pn-pneedt': '#f6f2ec',
      'pn-cneedt': '#f6f2ec',
      'pn-ring': '#f2a93b',
      'pn-all': '#b9b3aa',
      'pn-tg': '#313236',
      'pn-tgt': '#b9b3aa',
      'pn-tgon': '#f2a93b',
      'pn-tgont': '#1f2024',
      'g-pnlhv': '#373942',
      'g-pnlhvt': '#ffffff',
      'pn-sel': '#41362a',
      'pn-selb': '#f2a93b',
      'pn-selt': '#ffffff',
      'lb-bg': '#ffffff',
      'lb-in': '#f4f1ed',
      'lb-line': '#e4dfd8',
      'mk-bg': '#e7a283',
      'mk-border': '#c9714d',
      'mk-stripeb': '#dc9273',
      'mk-card': '#fffaf5',
      'mk-cardt': '#3a1a0c',
      'mk-title': '#3a120a',
      'mk-text': '#2b1d16',
      'mk-h': '#2b1d16',
      'mk-sub': '#5b2c1a',
      'mk-h5': '#5b2c1a',
      'mk-acc': '#8f2f17',
      'mk-acc2': '#f6d4c3',
      'mk-sel': '#3b1d12',
      'mk-bar': '#f3c7b2',
      'mk-barl': '#c9714d',
      'mk-seg': '#f6d4c3',
      'mk-segon': '#ffffff',
      'mk-segont': '#8f2f17',
      'mk-segs': '#5b2c1a',
      'mk-go': '#3b1d12',
      'mk-got': '#ffffff',
      'mk-form': '#fffaf5',
      'mk-forml': '#c9714d',
      'mk-tray': '#fffdf9',
      'mk-trayl': '#c9714d',
      'g-page': '#fffaf3',
      'g-pagetxt': '#75604f',
      'mk-stripe': '#a0461e'
    }
  },
  navytile: {
    n: 'Navy panel, blue-tile Market',
    d: 'A navy pack panel with lamp-yellow accents, like the pet room; a blue-and-white Market with clear stripes.',
    c: {
      'g-pnl': '#26315c',
      'g-pnll': '#26315c',
      'pn-row': '#26315c',
      'pn-line': '#34417a',
      'g-pnlh': '#ffd54a',
      'pn-sub': '#b8c0dd',
      'g-pnlt': '#ffffff',
      'pn-cnt': '#b8c0dd',
      'pn-pneedt': '#ffffff',
      'pn-cneedt': '#ffffff',
      'pn-ring': '#ffd54a',
      'pn-all': '#b8c0dd',
      'pn-tg': '#333d66',
      'pn-tgt': '#b8c0dd',
      'pn-tgon': '#ffd54a',
      'pn-tgont': '#1c2547',
      'g-pnlhv': '#323f74',
      'g-pnlhvt': '#ffffff',
      'pn-sel': '#3f4f9e',
      'pn-selb': '#ffd54a',
      'pn-selt': '#ffffff',
      'lb-bg': '#ffffff',
      'lb-in': '#f4f1ed',
      'lb-line': '#e4dfd8',
      'mk-bg': '#eaf0fb',
      'mk-border': '#c8d4ee',
      'mk-stripeb': '#dce5f7',
      'mk-card': '#ffffff',
      'mk-cardt': '#1c2547',
      'mk-title': '#26315c',
      'mk-sub': '#4d5a7f',
      'mk-h5': '#4d5a7f',
      'mk-acc': '#2f4fb5',
      'mk-acc2': '#dbe4fa',
      'mk-sel': '#2f4fb5',
      'mk-bar': '#f5f8fd',
      'mk-barl': '#c8d4ee',
      'mk-seg': '#dce5f7',
      'mk-segon': '#ffffff',
      'mk-segont': '#2f4fb5',
      'mk-segs': '#3d4a70',
      'mk-go': '#26315c',
      'mk-got': '#ffd54a',
      'mk-form': '#ffffff',
      'mk-forml': '#c8d4ee',
      'mk-tray': '#ffffff',
      'mk-trayl': '#c8d4ee',
      'g-page': '#fffaf3',
      'g-pagetxt': '#75604f',
      'mk-stripe': '#a0461e'
    }
  },
  sage: {
    n: 'Sage panel and Market',
    d: 'A sage-green pack panel with a deeper green mouse-over and picks; a sage Market with green accents and a green Start button.',
    c: {
      'g-pnl': '#e3ebe1',
      'g-pnll': '#cfdcc9',
      'pn-row': '#e3ebe1',
      'pn-line': '#cfdcc9',
      'g-pnlh': '#2f5d3a',
      'pn-sub': '#4e6151',
      'g-pnlt': '#1f2a21',
      'pn-cnt': '#4e6151',
      'pn-all': '#4e6151',
      'pn-tg': '#d3dbd1',
      'pn-tgt': '#4e6151',
      'pn-tgon': '#2f5d3a',
      'pn-tgont': '#ffffff',
      'g-pnlhv': '#d2e2cd',
      'g-pnlhvt': '#14301c',
      'pn-sel': '#b3d1ba',
      'pn-selb': '#2f7d4a',
      'pn-selt': '#14301c',
      'lb-bg': '#f4f8f2',
      'lb-in': '#ffffff',
      'lb-line': '#cfdcc9',
      'mk-bg': '#dfe8d8',
      'mk-border': '#bfd0b5',
      'mk-stripeb': '#d0ddc6',
      'mk-card': '#ffffff',
      'mk-cardt': '#1f3a26',
      'mk-title': '#2f5d3a',
      'mk-sub': '#4e6151',
      'mk-h5': '#4e6151',
      'mk-acc': '#2f7d4a',
      'mk-acc2': '#cfe3c9',
      'mk-sel': '#2f7d4a',
      'mk-bar': '#eef3ea',
      'mk-barl': '#bfd0b5',
      'mk-seg': '#d0ddc6',
      'mk-segon': '#ffffff',
      'mk-segont': '#2f7d4a',
      'mk-segs': '#3e5544',
      'mk-go': '#2f5d3a',
      'mk-got': '#ffffff',
      'mk-form': '#fbfdf9',
      'mk-forml': '#bfd0b5',
      'mk-tray': '#ffffff',
      'mk-trayl': '#bfd0b5',
      'g-page': '#fffaf3',
      'g-pagetxt': '#75604f',
      'mk-stripe': '#a0461e'
    }
  },
  rose: {
    n: 'Rose panel, candy-stripe Market',
    d: 'A dusty-rose pack panel with the Kiosk pink for mouse-over and picks; a white-and-rose striped Market with pink accents.',
    c: {
      'g-pnl': '#f6e4e8',
      'g-pnll': '#ecccd3',
      'pn-row': '#f6e4e8',
      'pn-line': '#ecccd3',
      'g-pnlh': '#9c2f5f',
      'pn-sub': '#6e4a56',
      'g-pnlt': '#2b1820',
      'pn-cnt': '#6e4a56',
      'pn-all': '#6e4a56',
      'pn-tg': '#e6d4d8',
      'pn-tgt': '#6e4a56',
      'pn-tgon': '#9c2f5f',
      'pn-tgont': '#ffffff',
      'g-pnlhv': '#f0d3db',
      'g-pnlhvt': '#2b1820',
      'pn-sel': '#e7b6c7',
      'pn-selb': '#b84a7a',
      'pn-selt': '#2b1820',
      'lb-bg': '#fdf7f8',
      'lb-in': '#ffffff',
      'lb-line': '#ecccd3',
      'mk-bg': '#fdf3f5',
      'mk-border': '#efc9d3',
      'mk-stripeb': '#f6d9e1',
      'mk-card': '#ffffff',
      'mk-cardt': '#3a1424',
      'mk-title': '#9c2f5f',
      'mk-sub': '#6e4a56',
      'mk-h5': '#6e4a56',
      'mk-acc': '#b84a7a',
      'mk-acc2': '#f8dde6',
      'mk-sel': '#b84a7a',
      'mk-bar': '#ffffff',
      'mk-barl': '#efc9d3',
      'mk-seg': '#f8dde6',
      'mk-segon': '#ffffff',
      'mk-segont': '#9c2f5f',
      'mk-segs': '#5a3a46',
      'mk-go': '#b84a7a',
      'mk-got': '#ffffff',
      'mk-form': '#ffffff',
      'mk-forml': '#efc9d3',
      'mk-tray': '#ffffff',
      'mk-trayl': '#efc9d3',
      'g-page': '#fffaf3',
      'g-pagetxt': '#75604f',
      'mk-stripe': '#a0461e'
    }
  },
  boldstripe: {
    n: 'White panel, bold-stripe Market',
    d: 'A white pack panel with a terracotta mouse-over and picks; today’s Market colours with much stronger stripes and white cards, bar and form.',
    c: {
      'g-pnl': '#ffffff',
      'g-pnll': '#eeeae5',
      'pn-row': '#ffffff',
      'pn-line': '#efebe6',
      'g-pnlhv': '#fbeae3',
      'g-pnlhvt': '#2b1d16',
      'pn-sel': '#f6d3c6',
      'pn-selb': '#b5452a',
      'lb-bg': '#ffffff',
      'lb-in': '#f6f3ef',
      'mk-stripeb': '#f0d2b8',
      'mk-card': '#ffffff',
      'mk-tray': '#ffffff',
      'mk-bar': '#ffffff',
      'mk-seg': '#f6e4d6',
      'mk-segon': '#fbefe2',
      'mk-form': '#ffffff',
      'mk-forml': '#e8cdb4',
      'g-page': '#fffaf3',
      'g-pagetxt': '#75604f',
      'pn-tgont': '#fffaf3',
      'lb-line': '#eddccd',
      'mk-bg': '#fbefe2',
      'mk-border': '#efd7c1',
      'mk-stripe': '#a0461e',
      'mk-trayl': '#e2cdb7',
      'mk-acc': '#b5452a',
      'mk-title': '#a23a20',
      'mk-sel': '#b5452a',
      'mk-segont': '#b5452a',
      'mk-go': '#b5452a'
    }
  }
});
// Default v2 (13 Dec 2026, her pick) baked in the balanced answer tiles (dark text) and the deep teal Casino felt.
// Default v1 holds the colours they replaced, and every other preset keeps them where it didn't set its own.
// Next time: name the old look "Default v2" (key v4), and add the replaced colours the same way.
const PV1 = {
  'at-1': '#a3336b',
  'at-2': '#3a4ca6',
  'at-3': '#a0500c',
  'at-4': '#14705f',
  'at-tx': '#ffffff',
  'cs-felt': '#0f5e63',
  'cs-rail': '#0a4a4e'
};
for (const p of Object.values(PPRE)) p.c = { ...PV1, ...p.c };
const PKEY = 'sprakvind-palettes';
let PST = null,
  palT = 0;
function palLoad() {
  if (PST) return;
  let v = null;
  try {
    v = JSON.parse(localStorage.getItem(PKEY) || 'null');
  } catch (e) {}
  PST = Object.assign(
    { act: 'o', saved: {}, drafts: {}, open: false, folds: {} },
    v && typeof v === 'object' ? v : {}
  );
  if (PST.act !== 'o' && !palBaseOf(PST.act)) PST.act = 'o';
}
function palSave() {
  clearTimeout(palT);
  palT = setTimeout(() => {
    try {
      localStorage.setItem(PKEY, JSON.stringify(PST));
    } catch (e) {}
  }, 150);
}
// a palette is "o" (Original), "p:<preset>" or "s:<saved name>"
function palBaseOf(a) {
  if (a === 'o') return {};
  if (a.startsWith('p:')) return PPRE[a.slice(2)] ? PPRE[a.slice(2)].c : null;
  return PST.saved[a.slice(2)] || null;
}
const palVals = () => PST.drafts[PST.act] || palBaseOf(PST.act) || {};
const palDirty = () => !!PST.drafts[PST.act];
const palName = a => (a === 'o' ? 'Default' : a.startsWith('p:') ? PPRE[a.slice(2)].n : a.slice(2));
const palEff = (id, v) => {
  v = v || palVals();
  const s = PSL[id];
  return v[id] || (s.i ? palEff(s.i, v) : s.d);
};
const palOn = () => !!(S && S.petTest) && !PHONE.matches;
const hexRgb = h => {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const palHex = t => {
  t = String(t || '')
    .trim()
    .toLowerCase();
  if (!t.startsWith('#')) t = '#' + t;
  if (/^#[0-9a-f]{3}$/.test(t)) t = '#' + [...t.slice(1)].map(c => c + c).join('');
  return /^#[0-9a-f]{6}$/.test(t) ? t : null;
};
// put the palette on the page: one CSS variable per changed slot (and its see-through copies); nothing at all for Original
function palApply() {
  const st = document.documentElement.style,
    v = palOn() ? palVals() : {};
  for (const s of PALS) {
    const c = v[s.id];
    if (c) st.setProperty('--p-' + s.id, c);
    else st.removeProperty('--p-' + s.id);
    if (s.al)
      for (const [k, a] of Object.entries(s.al)) {
        if (c) {
          const [r, g, b] = hexRgb(c);
          st.setProperty(`--p-${s.id}-${k}`, `rgba(${r},${g},${b},${a})`);
        } else st.removeProperty(`--p-${s.id}-${k}`);
      }
  }
}
// called after every side-panel paint and when test mode changes
function palSync() {
  palLoad();
  const ov = $('#ovw'),
    has = $('#pal');
  if (!palOn()) {
    if (has) has.remove();
    palApply();
    return;
  }
  if (!has && ov) {
    const leg = $('#minileg');
    const d = document.createElement('details');
    d.className = 'pal';
    d.id = 'pal';
    d.open = !!PST.open;
    ov.insertBefore(d, leg);
    palPaint();
  }
  palApply();
}
function palPaint() {
  const d = $('#pal');
  if (!d) return;
  const a = PST.act,
    v = palVals(),
    sv = a.startsWith('s:'),
    dirty = palDirty();
  const opt = (k, n) =>
    `<option value="${esc(k)}"${k === a ? ' selected' : ''}>${esc(n)}${PST.drafts[k] ? ' •' : ''}</option>`;
  const saved = Object.keys(PST.saved).sort((x, y) => x.localeCompare(y));
  const nChg = ar => PALS.filter(s => s.a === ar && v[s.id]).length;
  const row = s => {
    const e = palEff(s.id, v),
      own = !!v[s.id];
    return (
      `<div class="palsl${own ? ' chg' : ''}" data-id="${s.id}"><label for="pc-${s.id}">${esc(s.l)}</label>` +
      `<input type="color" id="pc-${s.id}" value="${e}"><input type="text" class="palhx" value="${e}" maxlength="7" spellcheck="false" aria-label="${esc(s.l)}: hex code">` +
      `<button type="button" class="palrs" data-rs="${s.id}" title="Back to Original" aria-label="${esc(s.l)}: back to Original"${own ? '' : ' disabled'}>↺</button></div>`
    );
  };
  d.innerHTML =
    `<summary><span>Colour lab</span><small>test mode</small></summary><div class="palin">` +
    `<label class="palpk"><span>Palette</span><select id="palsel"><optgroup label="Presets">${opt('o', 'Default')}${Object.entries(
      PPRE
    )
      .map(([k, p]) => opt('p:' + k, p.n))
      .join('')}</optgroup>` +
    `${saved.length ? `<optgroup label="Saved">${saved.map(n => opt('s:' + n, n)).join('')}</optgroup>` : ''}</select></label>` +
    `<p class="palds">${a === 'o' ? 'The game as it is today (Default v2, 13 Dec 2026).' : a.startsWith('p:') ? esc(PPRE[a.slice(2)].d) : 'Saved in this browser.'}</p>` +
    `<p class="palst"${dirty ? '' : ' hidden'}><b>Unsaved changes</b><button type="button" data-pa="revert">Undo changes</button></p>` +
    `<div class="palrow"><input type="text" id="palnm" maxlength="40" placeholder="Name" aria-label="Palette name" value="${sv ? esc(a.slice(2)) : ''}"><button type="button" data-pa="saveas">Save as new</button></div>` +
    `<div class="palrow">${sv ? `<button type="button" data-pa="save"${dirty ? '' : ' disabled'}>Save</button><button type="button" data-pa="rename">Rename</button><button type="button" data-pa="del">Delete</button>` : '<span class="palhint">Changes to a preset: save them as a new palette.</span>'}</div>` +
    PAREAS.map(ar => {
      const n = nChg(ar);
      return `<details class="palar" data-ar="${esc(ar)}"${PST.folds[ar] ? ' open' : ''}><summary>${esc(ar)}${n ? ` <small>${n} changed</small>` : ''}</summary>${PALS.filter(
        s => s.a === ar
      )
        .map(row)
        .join('')}</details>`;
    }).join('') +
    `<details class="palar palio"${PST.folds._io ? ' open' : ''} data-ar="_io"><summary>Export or import</summary><p class="palhint">Export shows this palette as text: copy it to keep it or to send it. To import, paste one here (or a list of them, to add them all at once).</p>` +
    `<textarea id="palio" rows="5" spellcheck="false" aria-label="Palette as text"></textarea><div class="palrow"><button type="button" data-pa="export">Export</button><button type="button" data-pa="copy">Copy</button><button type="button" data-pa="import">Import</button></div></details>` +
    `</div>`;
}
// a colour changed: keep it in this palette's unsaved changes and show it at once
function palSet(id, hex) {
  const a = PST.act,
    v = Object.assign({}, palVals());
  if (hex) v[id] = hex;
  else delete v[id];
  const base = palBaseOf(a) || {},
    same = Object.keys(v).length === Object.keys(base).length && Object.keys(v).every(k => base[k] === v[k]);
  if (same) delete PST.drafts[a];
  else PST.drafts[a] = v;
  palSave();
  palApply();
  palRefresh();
}
// update the swatches, the "changed" marks and the counts without rebuilding the panel (keeps focus and folds)
function palRefresh() {
  const d = $('#pal');
  if (!d) return;
  const v = palVals();
  d.querySelectorAll('.palsl').forEach(r => {
    const id = r.dataset.id,
      e = palEff(id, v),
      c = r.querySelector('input[type=color]'),
      t = r.querySelector('.palhx');
    if (c.value !== e) c.value = e;
    if (document.activeElement !== t) t.value = e;
    r.classList.toggle('chg', !!v[id]);
    r.querySelector('.palrs').disabled = !v[id];
  });
  d.querySelectorAll('.palar[data-ar]').forEach(x => {
    const ar = x.dataset.ar;
    if (ar === '_io') return;
    const n = PALS.filter(s => s.a === ar && v[s.id]).length,
      sm = x.querySelector('summary');
    let k = sm.querySelector('small');
    if (n) {
      if (!k) {
        k = document.createElement('small');
        sm.append(' ', k);
      }
      k.textContent = `${n} changed`;
    } else if (k) k.remove();
  });
  const dirty = palDirty(),
    st = d.querySelector('.palst'),
    sb = d.querySelector('[data-pa=save]'),
    o = d.querySelector(`#palsel option[value="${CSS.escape(PST.act)}"]`);
  if (st) st.hidden = !dirty;
  if (sb) sb.disabled = !dirty;
  if (o) o.textContent = palName(PST.act) + (dirty ? ' •' : '');
}
function palNameOk(n) {
  n = (n || '').trim().slice(0, 40);
  if (!n) {
    toast(tr('Type a name first'));
    return null;
  }
  if (n === 'Original' || n === 'Default' || Object.values(PPRE).some(p => p.n === n)) {
    toast(tr('That name is taken by a preset'));
    return null;
  }
  return n;
}
function palDo(k) {
  const a = PST.act,
    nm = $('#palnm');
  if (k === 'revert') {
    delete PST.drafts[a];
  } else if (k === 'saveas') {
    const n = palNameOk(nm && nm.value);
    if (!n) return;
    if (PST.saved[n] && 's:' + n !== a) {
      toast(tr('A palette with that name exists: pick another name'));
      return;
    }
    PST.saved[n] = Object.assign({}, palVals());
    delete PST.drafts[a];
    delete PST.drafts['s:' + n];
    PST.act = 's:' + n;
    toast(tr('Saved as *').replace('*', n));
  } else if (k === 'save' && a.startsWith('s:')) {
    PST.saved[a.slice(2)] = Object.assign({}, palVals());
    delete PST.drafts[a];
    toast(tr('Saved'));
  } else if (k === 'rename' && a.startsWith('s:')) {
    const n = palNameOk(nm && nm.value),
      o = a.slice(2);
    if (!n || n === o) return;
    if (PST.saved[n]) {
      toast(tr('A palette with that name exists: pick another name'));
      return;
    }
    PST.saved[n] = PST.saved[o];
    delete PST.saved[o];
    if (PST.drafts[a]) {
      PST.drafts['s:' + n] = PST.drafts[a];
      delete PST.drafts[a];
    }
    PST.act = 's:' + n;
  } else if (k === 'del' && a.startsWith('s:')) {
    const b = $('#pal [data-pa=del]');
    if (!b.dataset.sure) {
      b.dataset.sure = 1;
      b.textContent = tr('Delete? Click again');
      return;
    }
    delete PST.saved[a.slice(2)];
    delete PST.drafts[a];
    PST.act = 'o';
    toast(tr('Palette deleted'));
  } else if (k === 'export') {
    const io = $('#palio'),
      v = palVals();
    io.value = JSON.stringify({ format: 'sprakvind-palette/1', name: palName(a), colors: v }, null, 1);
    io.select();
    return;
  } else if (k === 'copy') {
    const io = $('#palio');
    if (!io.value) palDo('export');
    try {
      navigator.clipboard.writeText(io.value).then(
        () => toast(tr('Copied')),
        () => {
          io.select();
          toast(tr('Press Ctrl+C (or ⌘C) to copy'));
        }
      );
    } catch (e) {
      io.select();
      toast(tr('Press Ctrl+C (or ⌘C) to copy'));
    }
    return;
  } else if (k === 'import') {
    // one palette, or a list of them ([{...}, {...}]) saved all at once
    let o = null;
    try {
      o = JSON.parse($('#palio').value);
    } catch (e) {}
    const list = (Array.isArray(o) ? o : [o]).filter(p => p && p.colors && typeof p.colors === 'object');
    if (!list.length) {
      toast(tr('That isn’t a palette: paste the text from Export'));
      return;
    }
    let m = '';
    for (const p of list) {
      const v = {};
      for (const [id, h] of Object.entries(p.colors)) {
        const x = palHex(h);
        if (PSL[id] && x) v[id] = x;
      }
      let n =
        String(p.name || 'Imported')
          .trim()
          .slice(0, 40) || 'Imported';
      if (n === 'Original' || n === 'Default' || Object.values(PPRE).some(q => q.n === n)) n += ' (copy)';
      m = n;
      let i = 2;
      while (PST.saved[m]) m = n + ' ' + i++;
      PST.saved[m] = v;
    }
    PST.act = 's:' + m;
    toast(
      list.length > 1
        ? tr('Imported # palettes').replace('#', list.length)
        : tr('Imported as *').replace('*', m)
    );
  }
  palSave();
  palApply();
  palPaint();
}
document.addEventListener('input', e => {
  const r = e.target.closest('#pal .palsl');
  if (!r) return;
  const id = r.dataset.id;
  if (e.target.type === 'color') palSet(id, e.target.value.toLowerCase());
  else if (e.target.classList.contains('palhx')) {
    const h = palHex(e.target.value);
    e.target.classList.toggle('bad', !h && e.target.value.trim() !== '');
    if (h) palSet(id, h);
  }
});
document.addEventListener('focusout', e => {
  if (e.target.matches && e.target.matches('#pal .palhx')) {
    e.target.classList.remove('bad');
    palRefresh();
  }
});
document.addEventListener('change', e => {
  if (e.target.id === 'palsel') {
    PST.act = e.target.value;
    palSave();
    palApply();
    palPaint();
  }
});
document.addEventListener('click', e => {
  const t = e.target.closest('#pal [data-pa],#pal [data-rs]');
  if (!t) return;
  if (t.dataset.rs) return palSet(t.dataset.rs, null);
  palDo(t.dataset.pa);
});
document.addEventListener(
  'toggle',
  e => {
    const t = e.target;
    if (!t.matches) return;
    if (t.id === 'pal') {
      PST.open = t.open;
      palSave();
    } else if (t.matches('#pal .palar')) {
      PST.folds[t.dataset.ar] = t.open;
      palSave();
    }
  },
  true
);
// a window that becomes phone-sized (or stops being one) adds or removes the lab
try {
  PHONE.addEventListener('change', () => palSync());
} catch (e) {}
