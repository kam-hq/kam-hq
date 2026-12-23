/**
 * UNLIT NIGHT — Procedural ASCII Lighting Shader -> Animated GitHub-Safe SVG
 * Inspired by Ansenjeo's "Unlit Night" nocturnal ASCII ARPG aesthetic.
 *
 * Uses pure SVG + SMIL + CSS @keyframes (zero JS) so GitHub renders it natively
 * with flickering torchlight, rising ASCII embers, shimmering moonlit water,
 * drifting fog bands, twinkling stars, and dynamic biome-aware scenes.
 */

const { BIOMES, BIOME_NAMES, WORLD_W, WORLD_H, getBiomeAt } = require('./engine');

const COLS = 104;
const SCENE_ROWS = 26;
const CHAR_W = 8.4;
const LINE_H = 15.5;
const PAD_X = 24;
const HEADER_H = 42;
const HUD_H = 128;
const SVG_W = Math.round(PAD_X * 2 + COLS * CHAR_W);
const SVG_H = Math.round(HEADER_H + SCENE_ROWS * LINE_H + HUD_H);

// Deterministic hash for natural procedural variation
function hash(x, y, s = 0) {
  let n = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function mixHex(a, b, t) {
  const k = clamp01(t);
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const r = Math.round(((pa >> 16) & 255) * (1 - k) + ((pb >> 16) & 255) * k);
  const g = Math.round(((pa >> 8) & 255) * (1 - k) + ((pb >> 8) & 255) * k);
  const bl = Math.round((pa & 255) * (1 - k) + (pb & 255) * k);
  return '#' + ((1 << 24) + (r << 16) + (g << 8) + bl).toString(16).slice(1);
}

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Color ramps matching Ansenjeo's Unlit Night nocturnal mood
const PALETTE = {
  skyDark:   '#0c1526',
  skyMoon:   '#a8c0e8',
  moonCore:  '#eef4ff',
  starDim:   '#3b4f73',
  starBright:'#dce8ff',
  mtnFar:    '#142038',
  mtnLit:    '#4b648f',
  waterDeep: '#091628',
  waterMid:  '#17345a',
  waterLit:  '#7aa6e0',
  grassDark: '#0d221f',
  grassMid:  '#1f473c',
  grassLit:  '#467e66',
  pineDark:  '#0c1d1a',
  pineMid:   '#1a3a30',
  pineLit:   '#3e6e58',
  stoneDark: '#202938',
  stoneLit:  '#7384a0',
  fireInner: '#fff3b8',
  fireMid:   '#ffae42',
  fireOuter: '#df5a20',
  fireFade:  '#611e10',
  heroCloak: '#a7bddc',
  heroCore:  '#f0f6ff',
  heroLantern:'#ffd478',
  enemyBody: '#2b1b29',
  enemyEdge: '#9e384e',
  enemyEye:  '#ff4d63',
  relicGold: '#ffd966',
  relicGlow: '#fff4c2',
  hudBg:     '#060b14',
  hudBorder: '#1d2b44',
  hudMuted:  '#64789a',
  hudText:   '#cdd9f0',
  hpColor:   '#ff5c6c',
  mpColor:   '#5da9ff',
  xpColor:   '#4fd18b',
  amber:     '#ffb347'
};

// Build a clean ASCII art sprite matrix
const SPRITES = {
  heroRight: [
    '  o  ',
    ' /|\\*',
    ' / \\ '
  ],
  heroLeft: [
    '  o  ',
    '* /|\\',
    ' / \\ '
  ],
  // Menacing horned Ashen Wyrm / Wraith silhouette (inspired by Unlit Night monsters!)
  wyrm: [
    '   /\\     /\\     ',
    '  (  \\___/  )    ',
    '  <  o   o  >~~  ',
    '   \\  ===  /  ~~ ',
    '  /|\\~~~~~|/|    ',
    ' /  |#####|  \\   '
  ],
  shade: [
    '   .-"""-.  ',
    '  /  o o  \\ ',
    ' |   ___   |',
    '  \\ /~~~\\ / ',
    '   |/| |\\|  ',
    '   "~" "~"  '
  ],
  hound: [
    '    /\\_/\\   ',
    '  =( o.o )= ',
    '  /  \\_/  \\ ',
    ' /|   |   |\\'
  ],
  relic: [
    '  .  ',
    ' /|\\ ',
    '< ◆ >',
    ' \\|/ ',
    '  \'  '
  ],
  ruinArch: [
    '  ╔══════════════╗  ',
    '  ║  ░░  ══  ░░  ║  ',
    '  ║              ║  ',
    '  ║              ║  ',
    '  █▓            ▓█  ',
    '  ██            ██  '
  ],
  spire: [
    '      /\\      ',
    '     /##\\     ',
    '    |::::|    ',
    '    |o##o|    ',
    '   /|::::|\\   ',
    '  / |####| \\  '
  ]
};

function drawSprite(grid, sprite, topRow, leftCol, role, colorFn) {
  for (let r = 0; r < sprite.length; r++) {
    const rowIdx = topRow + r;
    if (rowIdx < 0 || rowIdx >= SCENE_ROWS) continue;
    const line = sprite[r];
    for (let c = 0; c < line.length; c++) {
      const ch = line[c];
      if (ch === ' ') continue;
      const colIdx = leftCol + c;
      if (colIdx < 0 || colIdx >= COLS) continue;
      grid[rowIdx][colIdx] = {
        ch,
        fg: colorFn(ch, r, c),
        role,
        spriteChar: true
      };
    }
  }
}

function makeBar(cur, max, width) {
  const ratio = max > 0 ? clamp01(cur / max) : 0;
  const full = Math.round(ratio * width);
  return '█'.repeat(full) + '░'.repeat(Math.max(0, width - full));
}

function renderSVG(state) {
  const biomeCode = getBiomeAt(state.hero.x, state.hero.y);
  const biomeName = BIOME_NAMES[biomeCode] || 'Ashen Shore';
  const atCamp = (state.hero.x === state.camp.x && state.hero.y === state.camp.y);
  const activeEnemy = state.enemies.find(e => e.alive && e.x === state.hero.x && e.y === state.hero.y) || null;
  const activeRelic = state.relics.find(r => !r.found && r.x === state.hero.x && r.y === state.hero.y) || null;
  const nearbyEnemy = !activeEnemy
    ? state.enemies.find(e => e.alive && (Math.abs(e.x - state.hero.x) + Math.abs(e.y - state.hero.y)) === 1)
    : null;

  // Dynamic light coordinates inside the 104x26 character scene
  const moonX = 80;
  const moonY = 4;
  const campX = atCamp ? 50 : (biomeCode === 'E' ? 46 : -100);
  const campY = atCamp ? 20 : 20;
  const heroX = atCamp ? 38 : 34;
  const heroY = 19;
  const lanternX = heroX + (state.hero.facing === 'right' ? 3 : -2);
  const lanternY = heroY;
  const enemyX = activeEnemy ? 66 : (nearbyEnemy ? 74 : -100);
  const enemyY = 17;
  const relicX = activeRelic ? 58 : -100;
  const relicY = 16;

  // Scene seed varies subtly per sector so every tile feels alive & unique
  const secSeed = state.hero.x * 19 + state.hero.y * 37 + 11;

  // Initialize character grid
  const grid = Array.from({ length: SCENE_ROWS }, () =>
    Array.from({ length: COLS }, () => ({ ch: ' ', fg: PALETTE.skyDark, role: 'bg' }))
  );

  // Layer 1: Nocturnal Sky, Twinkling Stars & Moon
  for (let r = 0; r < 15; r++) {
    for (let c = 0; c < COLS; c++) {
      const md = Math.hypot((c - moonX) * 0.55, r - moonY);
      const n = hash(c, r, secSeed);
      if (md < 2.2) {
        const moonChars = ['@', '#', 'O', 'Q'];
        grid[r][c] = { ch: moonChars[Math.floor(n * moonChars.length)], fg: PALETTE.moonCore, role: 'moon' };
      } else if (md < 3.6) {
        grid[r][c] = { ch: md < 2.9 ? 'o' : ':', fg: mixHex(PALETTE.skyMoon, PALETTE.moonCore, 0.5), role: 'moonHalo' };
      } else if (md < 7.5) {
        if (n > 0.72) {
          grid[r][c] = { ch: md < 5.2 ? '.' : '`', fg: mixHex(PALETTE.skyDark, PALETTE.skyMoon, (7.5 - md) / 7.5 * 0.65), role: 'moonHalo' };
        }
      } else {
        // Subtle nocturnal sky mist & stars
        if (n > 0.985 && r < 10) {
          grid[r][c] = { ch: n > 0.994 ? '+' : '*', fg: PALETTE.starBright, role: 'star' };
        } else if (n > 0.962 && r < 11) {
          grid[r][c] = { ch: '.', fg: PALETTE.starDim, role: 'starDim' };
        } else if (r >= 6 && r <= 10 && Math.sin(c * 0.12 + r * 0.9 + secSeed) > 0.72 && n > 0.55) {
          grid[r][c] = { ch: '~', fg: '#162540', role: 'fog' };
        }
      }
    }
  }

  // Layer 2: Distant Moonlit Mountain Range
  for (let c = 0; c < COLS; c++) {
    const h1 = Math.sin(c * 0.08 + secSeed * 0.2) * 2.2 + Math.cos(c * 0.19 + 1.3) * 1.4;
    const h2 = Math.sin(c * 0.05 + 2.4 + secSeed * 0.1) * 2.6;
    const peakRow = Math.round(11.5 - Math.max(h1, h2));
    for (let r = peakRow; r < 16; r++) {
      if (r < 0 || r >= SCENE_ROWS) continue;
      const slopeLit = clamp01(1 - Math.hypot((c - moonX) * 0.4, r - moonY) / 34);
      const isEdge = (r === peakRow);
      const ch = isEdge
        ? (Math.cos(c * 0.19 + 1.3) > 0 ? '/' : '\\')
        : (r === peakRow + 1 ? '^' : (hash(c, r, 5) > 0.55 ? ':' : '.'));
      grid[r][c] = {
        ch,
        fg: mixHex(PALETTE.mtnFar, PALETTE.mtnLit, isEdge ? 0.35 + slopeLit * 0.6 : slopeLit * 0.35),
        role: 'mtn'
      };
    }
  }

  // Layer 3: Biome Backdrop (Pines, Ruins, Spire, Cliffs)
  const pineDensity = biomeCode === 'P' ? 0.85 : (biomeCode === 'R' || biomeCode === 'S' ? 0.35 : 0.45);
  for (let c = 2; c < COLS - 2; c += 4) {
    // Keep hero, camp, enemy & center clearings open
    if (c > 26 && c < 76) continue;
    if (hash(c, 7, secSeed) > pineDensity) continue;
    const treeH = 5 + Math.floor(hash(c, 13, secSeed) * 4);
    const baseR = 19;
    for (let layer = 0; layer < treeH; layer++) {
      const r = baseR - treeH + layer;
      if (r < 7 || r >= 20) continue;
      const half = Math.floor(layer * 0.55);
      for (let dx = -half; dx <= half; dx++) {
        const cc = c + dx;
        if (cc < 0 || cc >= COLS) continue;
        const ch = dx === -half ? '/' : (dx === half ? '\\' : (layer === treeH - 1 ? '|' : (hash(cc, r, 3) > 0.45 ? '^' : '*')));
        const moonLit = clamp01(1 - Math.hypot((cc - moonX) * 0.5, r - moonY) / 36);
        grid[r][cc] = {
          ch,
          fg: mixHex(PALETTE.pineDark, PALETTE.pineLit, moonLit * 0.7),
          role: 'pine'
        };
      }
    }
  }

  // Ancient structures depending on biome
  if (biomeCode === 'R' || biomeCode === 'C') {
    drawSprite(grid, SPRITES.ruinArch, 13, 44, 'ruin', (ch) =>
      (ch === '█' || ch === '▓') ? '#3b4a62' : '#586a87'
    );
  } else if (biomeCode === 'M') {
    drawSprite(grid, SPRITES.spire, 12, 46, 'ruin', (ch) =>
      ch === 'o' ? PALETTE.enemyEye : '#4b5a76'
    );
  }

  // Layer 4: Moonlit Water Strip (gives the unmistakable Unlit Night shore look!)
  const hasLake = (biomeCode === 'W' || biomeCode === 'E' || biomeCode === 'S' || biomeCode === 'R');
  if (hasLake) {
    for (let r = 16; r <= 18; r++) {
      for (let c = 0; c < COLS; c++) {
        const n = hash(c, r, secSeed + 9);
        const moonReflect = Math.exp(-Math.pow((c - moonX) / (5.5 + (r - 16) * 2.1), 2));
        const wave = Math.sin(c * 0.45 + r * 2.1);
        let ch = wave > 0.4 ? '~' : (wave < -0.5 ? '-' : '.');
        if (moonReflect > 0.55) ch = wave > 0.2 ? '=' : '~';
        else if (moonReflect > 0.25 && n > 0.5) ch = '~';
        const fg = mixHex(PALETTE.waterDeep, PALETTE.waterLit, clamp01(moonReflect * 0.92 + (n > 0.7 ? 0.08 : 0)));
        grid[r][c] = { ch, fg, role: moonReflect > 0.35 ? 'waterLit' : 'water' };
      }
    }
  }

  // Layer 5: Wind-Swept Grass & Ground with Real Dynamic Radial Lighting
  for (let r = 19; r < SCENE_ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const n = hash(c, r, secSeed + 21);
      // Base grass density increases toward foreground
      const grassSet = r <= 20
        ? ['.', ',', '\'', '-', '`', ';']
        : [',', '\'', ';', '/', '\\', '"', 'v', 'w', '`'];
      let ch = n > 0.16 ? grassSet[Math.floor(hash(c, r, 41) * grassSet.length)] : ' ';
      if (biomeCode === 'C' && r >= 20 && r <= 22 && c > 24 && c < 80 && n > 0.35) {
        ch = n > 0.75 ? '=' : (n > 0.5 ? '_' : '.');
      }

      // Compute multi-light radial illumination!
      const dMoon = Math.hypot((c - moonX) * 0.55, (r - moonY) * 0.9);
      const moonI = clamp01(1 - dMoon / 48) * 0.42;

      const dCamp = atCamp ? Math.hypot((c - campX) * 0.55, (r - campY) * 1.15) : 999;
      const campI = atCamp ? clamp01(1 - dCamp / 16.5) : 0;

      const torchRadius = 6 + (state.hero.torch / 100) * 6;
      const dHero = Math.hypot((c - lanternX) * 0.55, (r - lanternY) * 1.15);
      const heroI = clamp01(1 - dHero / torchRadius) * 0.85;

      const fireI = Math.max(campI, heroI * 0.78);
      const dEnemy = enemyX > 0 ? Math.hypot((c - enemyX - 6) * 0.55, (r - enemyY - 2) * 1.2) : 999;
      const enemyI = enemyX > 0 ? clamp01(1 - dEnemy / 11) * 0.55 : 0;

      // Luminance upgrades glyph density (true ASCII shader effect!)
      if (fireI > 0.55 && ch === ' ') ch = '.';
      if (fireI > 0.72 && n > 0.4) ch = r % 2 === 0 ? ',' : '"';

      let fg = mixHex(PALETTE.grassDark, PALETTE.grassLit, moonI + 0.12);
      if (fireI > 0.05) {
        const warm = fireI > 0.68
          ? mixHex(PALETTE.fireMid, PALETTE.fireInner, (fireI - 0.68) / 0.32)
          : (fireI > 0.32
            ? mixHex(PALETTE.fireOuter, PALETTE.fireMid, (fireI - 0.32) / 0.36)
            : mixHex(PALETTE.fireFade, PALETTE.fireOuter, fireI / 0.32));
        fg = mixHex(fg, warm, clamp01(fireI * 1.05));
      }
      if (enemyI > 0.1) {
        fg = mixHex(fg, PALETTE.enemyEdge, enemyI * 0.8);
      }

      grid[r][c] = { ch, fg, role: fireI > 0.45 ? 'grassLit' : 'grass' };
    }
  }

  // Layer 6: Actors (Campfire, Relic, Enemies, Hero)
  if (atCamp) {
    // Stone ring + glowing fire pit
    const fireLines = [
      '   ^   ',
      '  /*\\  ',
      ' (###) ',
      'o====o '
    ];
    drawSprite(grid, fireLines, campY - 2, campX - 3, 'fire', (ch, r) => {
      if (r === 0) return PALETTE.fireMid;
      if (r === 1) return ch === '*' ? PALETTE.fireInner : PALETTE.fireMid;
      if (r === 2) return ch === '#' ? PALETTE.fireInner : PALETTE.fireOuter;
      return ch === 'o' ? PALETTE.stoneLit : PALETTE.fireFade;
    });
  }

  if (activeRelic) {
    drawSprite(grid, SPRITES.relic, relicY, relicX, 'relic', (ch) =>
      ch === '◆' ? PALETTE.relicGlow : PALETTE.relicGold
    );
  }

  if (activeEnemy || nearbyEnemy) {
    const foe = activeEnemy || nearbyEnemy;
    const spr = SPRITES[foe.kind] || SPRITES.shade;
    const topR = foe.kind === 'wyrm' ? 15 : (foe.kind === 'hound' ? 18 : 16);
    drawSprite(grid, spr, topR, enemyX, 'enemy', (ch) => {
      if (ch === 'o') return PALETTE.enemyEye;
      if (ch === '~' || ch === '=') return PALETTE.enemyEdge;
      return mixHex(PALETTE.enemyEdge, PALETTE.heroCloak, 0.25);
    });
  }

  // Hero / Wanderer
  const heroSprite = state.hero.facing === 'left' ? SPRITES.heroLeft : SPRITES.heroRight;
  drawSprite(grid, heroSprite, heroY - 1, heroX, 'hero', (ch) => {
    if (ch === '*') return PALETTE.heroLantern;
    if (ch === 'o') return PALETTE.heroCore;
    return PALETTE.heroCloak;
  });

  // Hero shadow ground glow line
  const statusTag = state.status === 'victory'
    ? 'DAWN RECLAIMED'
    : (state.status === 'fallen' ? 'LANTERN EXTINGUISHED' : biomeName.toUpperCase());

  // Render SVG text lines with run-length color grouping for tiny fast SVG!
  const textLines = [];
  for (let r = 0; r < SCENE_ROWS; r++) {
    const y = (HEADER_H + r * LINE_H + 12).toFixed(1);
    let spans = '';
    let c = 0;
    while (c < COLS) {
      const cell = grid[r][c];
      // Merge adjacent cells sharing exact color and role
      let end = c + 1;
      while (end < COLS && grid[r][end].fg === cell.fg && grid[r][end].role === cell.role) {
        end++;
      }
      const chunk = grid[r].slice(c, end).map(x => x.ch).join('');
      if (chunk.trim().length > 0) {
        const cls = cell.role === 'star'
          ? ' class="twinkle"'
          : (cell.role === 'waterLit'
            ? ' class="shimmer"'
            : (cell.role === 'fire'
              ? ' class="flicker"'
              : (cell.role === 'relic'
                ? ' class="pulse"'
                : (cell.role === 'enemy' ? ' class="breathe"' : ''))));
        const x = (PAD_X + c * CHAR_W).toFixed(1);
        spans += `<tspan x="${x}" fill="${cell.fg}"${cls}>${escapeXml(chunk)}</tspan>`;
      }
      c = end;
    }
    if (spans) {
      textLines.push(`<text y="${y}" xml:space="preserve" class="mono">${spans}</text>`);
    }
  }

  // Build live minimap (9x5)
  const minimapRows = [];
  for (let y = 0; y < WORLD_H; y++) {
    let rowStr = '';
    for (let x = 0; x < WORLD_W; x++) {
      if (x === state.hero.x && y === state.hero.y) rowStr += '@';
      else if (x === state.camp.x && y === state.camp.y) rowStr += 'F';
      else if (state.relics.some(r => !r.found && r.x === x && r.y === y)) rowStr += '◆';
      else if (state.enemies.some(e => e.alive && e.x === x && e.y === y)) rowStr += '!';
      else if (BIOMES[y][x] === '~') rowStr += '~';
      else if (BIOMES[y][x] === 'P') rowStr += '^';
      else rowStr += '.';
    }
    minimapRows.push(rowStr);
  }

  const foundRelics = state.relics.filter(r => r.found).length;
  const hpBar = makeBar(state.hero.hp, state.hero.maxHp, 12);
  const mpBar = makeBar(state.hero.mp, state.hero.maxMp, 10);
  const xpBar = makeBar(state.hero.xp, state.hero.nextXp, 10);
  const torchBar = makeBar(state.hero.torch, 100, 8);

  const log0 = state.log[state.log.length - 2] || '';
  const log1 = state.log[state.log.length - 1] || '';

  // Animated rising ASCII ember particles (pure SMIL, GitHub-safe!)
  const emberSpecs = atCamp
    ? [
        { x: PAD_X + (campX + 0) * CHAR_W, y0: HEADER_H + (campY - 2) * LINE_H, dy: -90, dur: '3.2s', ch: '*' },
        { x: PAD_X + (campX - 1.5) * CHAR_W, y0: HEADER_H + (campY - 1.5) * LINE_H, dy: -115, dur: '4.1s', ch: '·' },
        { x: PAD_X + (campX + 1.8) * CHAR_W, y0: HEADER_H + (campY - 2) * LINE_H, dy: -105, dur: '3.7s', ch: '^' },
        { x: PAD_X + (campX + 0.6) * CHAR_W, y0: HEADER_H + (campY - 1) * LINE_H, dy: -135, dur: '4.6s', ch: '.' },
        { x: PAD_X + (campX - 0.5) * CHAR_W, y0: HEADER_H + (campY - 2) * LINE_H, dy: -82, dur: '2.9s', ch: '′' }
      ]
    : [
        { x: PAD_X + lanternX * CHAR_W, y0: HEADER_H + (heroY - 0.5) * LINE_H, dy: -46, dur: '3.1s', ch: '·' },
        { x: PAD_X + (lanternX + 1) * CHAR_W, y0: HEADER_H + (heroY - 0.2) * LINE_H, dy: -58, dur: '3.9s', ch: '.' }
      ];

  const emberNodes = emberSpecs.map((e, i) => `
    <text x="${e.x.toFixed(1)}" y="${e.y0.toFixed(1)}" class="mono" font-size="13" fill="${i % 2 === 0 ? PALETTE.fireInner : PALETTE.fireMid}">
      ${escapeXml(e.ch)}
      <animate attributeName="y" from="${e.y0.toFixed(1)}" to="${(e.y0 + e.dy).toFixed(1)}" dur="${e.dur}" repeatCount="indefinite" begin="${(i * 0.6).toFixed(1)}s" />
      <animate attributeName="opacity" values="0;1;0.85;0" dur="${e.dur}" repeatCount="indefinite" begin="${(i * 0.6).toFixed(1)}s" />
    </text>`).join('');

  // Dynamic enemy HP badge right above enemy if engaged
  const enemyHud = activeEnemy
    ? `<text x="${(PAD_X + 64 * CHAR_W).toFixed(1)}" y="${(HEADER_H + 14.5 * LINE_H).toFixed(1)}" class="mono" font-size="11.5" fill="${PALETTE.enemyEye}">${escapeXml(activeEnemy.name.toUpperCase())} [${activeEnemy.hp}/${activeEnemy.maxHp} HP]</text>`
    : '';

  const relicBanner = activeRelic
    ? `<text x="${(PAD_X + 54 * CHAR_W).toFixed(1)}" y="${(HEADER_H + 15.2 * LINE_H).toFixed(1)}" class="mono pulse" font-size="11.5" fill="${PALETTE.relicGlow}">◆ ${escapeXml(activeRelic.name.toUpperCase())}</text>`
    : '';

  const hudTop = HEADER_H + SCENE_ROWS * LINE_H + 4;
  const mx = SVG_W - PAD_X - 108;

  // Dynamic warm radial halo behind campfire/lantern (pure SVG gradient + SMIL pulse)
  const haloX = (PAD_X + (atCamp ? campX : lanternX) * CHAR_W).toFixed(1);
  const haloY = (HEADER_H + (atCamp ? campY - 1 : heroY) * LINE_H).toFixed(1);
  const moonSvgX = (PAD_X + moonX * CHAR_W).toFixed(1);
  const moonSvgY = (HEADER_H + moonY * LINE_H).toFixed(1);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${SVG_W}" height="${SVG_H}" viewBox="0 0 ${SVG_W} ${SVG_H}" role="img" aria-label="Unlit Night — Interactive ASCII ARPG by kam-hq">
  <defs>
    <radialGradient id="moonGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#a8c4f0" stop-opacity="0.28" />
      <stop offset="45%" stop-color="#4e6e9e" stop-opacity="0.10" />
      <stop offset="100%" stop-color="#04070d" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="fireGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#ffb84d" stop-opacity="0.34" />
      <stop offset="40%" stop-color="#d9591c" stop-opacity="0.14" />
      <stop offset="100%" stop-color="#04070d" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="skyFade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#040812" />
      <stop offset="55%" stop-color="#07101f" />
      <stop offset="100%" stop-color="#04070d" />
    </linearGradient>
    <style>
      .mono {
        font-family: 'JetBrains Mono', 'Fira Code', 'Cascadia Code', Consolas, 'Courier New', monospace;
        font-size: 13px;
        letter-spacing: 0.4px;
      }
      .hud {
        font-family: 'JetBrains Mono', 'Fira Code', 'Cascadia Code', Consolas, 'Courier New', monospace;
        font-size: 12px;
      }
      .twinkle { animation: twinkle 3.6s ease-in-out infinite; }
      .shimmer { animation: shimmer 2.8s ease-in-out infinite; }
      .flicker { animation: flicker 0.42s steps(2, end) infinite; }
      .pulse   { animation: pulse 2.2s ease-in-out infinite; }
      .breathe { animation: breathe 3.2s ease-in-out infinite; }
      @keyframes twinkle { 0%, 100% { opacity: 1; } 50% { opacity: 0.35; } }
      @keyframes shimmer { 0%, 100% { opacity: 0.95; } 50% { opacity: 0.55; } }
      @keyframes flicker { 0%, 100% { opacity: 1; } 50% { opacity: 0.78; } }
      @keyframes pulse   { 0%, 100% { opacity: 1; } 50% { opacity: 0.6; } }
      @keyframes breathe { 0%, 100% { opacity: 1; } 50% { opacity: 0.75; } }
    </style>
  </defs>

  <!-- Outer nocturnal frame -->
  <rect x="0" y="0" width="${SVG_W}" height="${SVG_H}" rx="12" fill="#04070d" stroke="${PALETTE.hudBorder}" stroke-width="1.5" />
  <rect x="12" y="${HEADER_H}" width="${SVG_W - 24}" height="${SCENE_ROWS * LINE_H}" rx="6" fill="url(#skyFade)" />

  <!-- Volumetric dynamic lighting halos (moon + campfire/lantern) -->
  <circle cx="${moonSvgX}" cy="${moonSvgY}" r="185" fill="url(#moonGlow)">
    <animate attributeName="r" values="178;192;178" dur="7s" repeatCount="indefinite" />
  </circle>
  <circle cx="${haloX}" cy="${haloY}" r="${atCamp ? 165 : 105}" fill="url(#fireGlow)">
    <animate attributeName="r" values="${atCamp ? '156;176;160;172;156' : '98;112;102;109;98'}" dur="2.1s" repeatCount="indefinite" />
    <animate attributeName="opacity" values="0.9;1;0.82;0.98;0.9" dur="1.7s" repeatCount="indefinite" />
  </circle>

  <!-- Top Terminal Header -->
  <text x="${PAD_X}" y="27" class="hud" fill="${PALETTE.moonCore}" font-weight="bold">UNLIT NIGHT</text>
  <text x="${PAD_X + 102}" y="27" class="hud" fill="${PALETTE.hudMuted}">// ${escapeXml(statusTag)}</text>
  <text x="${SVG_W - PAD_X}" y="27" text-anchor="end" class="hud" fill="${PALETTE.hudMuted}">SECTOR [${state.hero.x},${state.hero.y}]  ·  TURN #${state.turn}  ·  LAST: @${escapeXml(state.lastActor)}</text>
  <line x1="12" y1="${HEADER_H - 1}" x2="${SVG_W - 12}" y2="${HEADER_H - 1}" stroke="${PALETTE.hudBorder}" stroke-width="1" />

  <!-- Corner reticle marks -->
  <text x="16" y="${HEADER_H + 14}" class="hud" fill="#2c4166">┌</text>
  <text x="${SVG_W - 24}" y="${HEADER_H + 14}" class="hud" fill="#2c4166">┐</text>
  <text x="16" y="${HEADER_H + SCENE_ROWS * LINE_H - 5}" class="hud" fill="#2c4166">└</text>
  <text x="${SVG_W - 24}" y="${HEADER_H + SCENE_ROWS * LINE_H - 5}" class="hud" fill="#2c4166">┘</text>

  <!-- Procedural ASCII Scene Layer -->
  <g>
    ${textLines.join('\n    ')}
  </g>

  <!-- Floating Labels & Rising ASCII Embers -->
  ${enemyHud}
  ${relicBanner}
  ${emberNodes}

  <!-- Subtle Drifting Fog Band -->
  <text x="30" y="${(HEADER_H + 16.3 * LINE_H).toFixed(1)}" class="mono" fill="#283d5e" opacity="0.24" xml:space="preserve">~~~  ...   ~~~~      ...   ~~~    ....   ~~~   ...    ~~~~<animate attributeName="x" values="20;130;20" dur="18s" repeatCount="indefinite" /></text>

  <!-- Bottom RPG HUD Deck -->
  <rect x="12" y="${hudTop}" width="${SVG_W - 24}" height="${HUD_H - 16}" rx="6" fill="${PALETTE.hudBg}" stroke="${PALETTE.hudBorder}" stroke-width="1" />

  <!-- Stats Column -->
  <text x="${PAD_X}" y="${hudTop + 24}" class="hud" xml:space="preserve"><tspan fill="${PALETTE.hpColor}">HP</tspan> <tspan fill="${PALETTE.hpColor}">${hpBar}</tspan> <tspan fill="${PALETTE.hudText}">${String(state.hero.hp).padStart(3,' ')}/${state.hero.maxHp}</tspan>   <tspan fill="${PALETTE.mpColor}">MP</tspan> <tspan fill="${PALETTE.mpColor}">${mpBar}</tspan> <tspan fill="${PALETTE.hudText}">${String(state.hero.mp).padStart(2,' ')}/${state.hero.maxMp}</tspan>   <tspan fill="${PALETTE.relicGold}">◆ ${foundRelics}/5</tspan></text>
  <text x="${PAD_X}" y="${hudTop + 44}" class="hud" xml:space="preserve"><tspan fill="${PALETTE.xpColor}">LV ${state.hero.lv}</tspan> <tspan fill="${PALETTE.xpColor}">${xpBar}</tspan> <tspan fill="${PALETTE.hudMuted}">${state.hero.xp}/${state.hero.nextXp} XP</tspan>     <tspan fill="${PALETTE.amber}">FLAME</tspan> <tspan fill="${PALETTE.amber}">${torchBar}</tspan> <tspan fill="${PALETTE.hudMuted}">${state.hero.torch}%</tspan></text>

  <!-- Event Log -->
  <line x1="${PAD_X}" y1="${hudTop + 56}" x2="${mx - 20}" y2="${hudTop + 56}" stroke="#162238" stroke-width="1" />
  <text x="${PAD_X}" y="${hudTop + 75}" class="hud" fill="${PALETTE.hudMuted}">&gt; ${escapeXml(log0.slice(0, 86))}</text>
  <text x="${PAD_X}" y="${hudTop + 94}" class="hud" fill="${PALETTE.moonCore}">&gt; ${escapeXml(log1.slice(0, 86))}<tspan class="flicker" fill="${PALETTE.amber}"> _</tspan></text>

  <!-- Live 9x5 Minimap -->
  <line x1="${mx - 12}" y1="${hudTop + 10}" x2="${mx - 12}" y2="${hudTop + HUD_H - 26}" stroke="#162238" stroke-width="1" />
  <text x="${mx}" y="${hudTop + 20}" class="hud" font-size="10.5" fill="${PALETTE.hudMuted}">MAP (@ F ◆ !)</text>
  ${minimapRows.map((row, idx) =>
    `<text x="${mx}" y="${hudTop + 37 + idx * 14}" class="hud" xml:space="preserve">${row.split('').map(ch => {
      const col = ch === '@' ? PALETTE.heroCore
        : ch === 'F' ? PALETTE.amber
        : ch === '◆' ? PALETTE.relicGold
        : ch === '!' ? PALETTE.enemyEye
        : ch === '~' ? '#2c5488'
        : ch === '^' ? '#2d5c4e'
        : '#495a78';
      return `<tspan fill="${col}">${escapeXml(ch)} </tspan>`;
    }).join('')}</text>`
  ).join('\n  ')}
</svg>`;
}

module.exports = { renderSVG, SVG_W, SVG_H };
