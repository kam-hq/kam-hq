/**
 * UNLIT NIGHT — ASCII ARPG Game Engine (Ansenjeo-inspired)
 * Pure Node.js, zero dependencies.
 *
 * A 9x5 moonlit world inhabited by roaming nocturnal enemies,
 * a warm Ember Camp, Moonlit Shore, Ruined Causeway, Whispering Pines,
 * and 5 relics tied to kam-hq's flagship engineering systems.
 */

const WORLD_W = 9;
const WORLD_H = 5;

const BIOMES = [
  'PPPRRRSSS',
  'PPPRMMSSS',
  'PCCCCM~~~',
  'EECCW~~~~',
  'EEWW~~~~~'
];

const BIOME_NAMES = {
  P: 'Whispering Pines',
  R: 'Sunken Shrine',
  S: 'Moonlit Cliffs',
  M: 'Obsidian Spire',
  C: 'Ruined Causeway',
  E: 'Ember Camp',
  W: 'Ashen Shore',
  '~': 'Midnight Lake'
};

const RELIC_DEFS = [
  { id: 'vision',     name: 'Vision Totem',       repo: 'pashu-parichay',      x: 1, y: 0, desc: '90.9% mAP50 sight across 73 forms' },
  { id: 'cipher',     name: 'Cipher Seal',        repo: 'upi-fraud-detection', x: 5, y: 1, desc: 'Sub-50ms ward anchored in SHA-256' },
  { id: 'provenance', name: 'Vial of Provenance', repo: 'pharma-chain',        x: 3, y: 2, desc: 'Fourfold custody on immutable stone' },
  { id: 'ballot',     name: 'Ballot Runestone',   repo: 'chain-vote',          x: 7, y: 0, desc: 'One-soul one-mark consensus seal' },
  { id: 'oracle',     name: 'Glass Oracle',       repo: 'smart-mirror',        x: 2, y: 3, desc: 'Silent mirror reading wind & sky' }
];

const ENEMY_TEMPLATES = [
  { id: 'e1', name: 'Hollow Shade',  kind: 'shade', x: 2, y: 1, hp: 35, maxHp: 35, atk: 8,  xp: 25 },
  { id: 'e2', name: 'Reed Stalker',  kind: 'shade', x: 4, y: 2, hp: 40, maxHp: 40, atk: 10, xp: 30 },
  { id: 'e3', name: 'Night Hound',   kind: 'hound', x: 1, y: 2, hp: 45, maxHp: 45, atk: 11, xp: 35 },
  { id: 'e4', name: 'Ruin Warden',   kind: 'wyrm',  x: 6, y: 0, hp: 65, maxHp: 65, atk: 14, xp: 55 },
  { id: 'e5', name: 'Ashen Wyrm',    kind: 'wyrm',  x: 5, y: 1, hp: 90, maxHp: 90, atk: 16, xp: 90 }
];

function createInitialState() {
  return {
    version: 1,
    turn: 0,
    status: 'playing', // 'playing' | 'victory' | 'fallen'
    lastActor: 'kam-hq',
    lastAction: 'init',
    hero: {
      x: 1,
      y: 3,
      facing: 'right',
      hp: 100,
      maxHp: 100,
      mp: 50,
      maxMp: 50,
      lv: 1,
      xp: 0,
      nextXp: 50,
      atk: 22,
      torch: 100
    },
    camp: { x: 1, y: 3 },
    relics: RELIC_DEFS.map(r => ({ ...r, found: false })),
    enemies: ENEMY_TEMPLATES.map(e => ({ ...e, alive: true })),
    log: [
      'A cold moon rises over the Ashen Shore. The Ember Camp crackles.',
      'Seek the 5 relics scattered across the dark. [Click a move below]'
    ],
    adventurers: {},
    seed: 1337
  };
}

function getBiomeAt(x, y) {
  if (x < 0 || x >= WORLD_W || y < 0 || y >= WORLD_H) return '~';
  return BIOMES[y][x];
}

function isWalkable(x, y) {
  if (x < 0 || x >= WORLD_W || y < 0 || y >= WORLD_H) return false;
  return BIOMES[y][x] !== '~';
}

function pushLog(state, msg) {
  state.log.push(msg);
  if (state.log.length > 3) state.log = state.log.slice(-3);
}

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function gainXp(state, amount) {
  state.hero.xp += amount;
  while (state.hero.xp >= state.hero.nextXp) {
    state.hero.xp -= state.hero.nextXp;
    state.hero.lv += 1;
    state.hero.maxHp += 15;
    state.hero.hp = state.hero.maxHp;
    state.hero.maxMp += 10;
    state.hero.mp = state.hero.maxMp;
    state.hero.atk += 5;
    state.hero.nextXp = Math.round(state.hero.nextXp * 1.45);
    pushLog(state, `★ LEVEL UP! You are now Lv.${state.hero.lv}. Flame & steel renewed.`);
  }
}

function findAdjacentOrSameEnemy(state) {
  const { x, y } = state.hero;
  // Prefer same tile, then cardinal neighbors
  const same = state.enemies.find(e => e.alive && e.x === x && e.y === y);
  if (same) return same;
  return state.enemies.find(e => e.alive && (Math.abs(e.x - x) + Math.abs(e.y - y)) === 1) || null;
}

function recordActor(state, actor) {
  const clean = String(actor || 'wanderer').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 24) || 'wanderer';
  state.lastActor = clean;
  state.adventurers[clean] = (state.adventurers[clean] || 0) + 1;
}

function checkVictory(state) {
  const foundAll = state.relics.every(r => r.found);
  if (foundAll && state.status === 'playing') {
    state.status = 'victory';
    pushLog(state, '◆ ALL 5 RELICS RECLAIMED! The Unlit Night yields to dawn.');
  }
}

function applyEnemyCounter(state, enemy) {
  if (!enemy || !enemy.alive || state.status !== 'playing') return;
  const dmg = Math.max(3, enemy.atk - Math.floor((state.hero.lv - 1) * 1.5));
  state.hero.hp = Math.max(0, state.hero.hp - dmg);
  pushLog(state, `${enemy.name} claws out of the dark for ${dmg} dmg!`);
  if (state.hero.hp <= 0) {
    state.status = 'fallen';
    pushLog(state, '✖ Your lantern shatters into embers. Click [New Run] to rise again.');
  }
}

function applyAction(rawState, rawAction, actor = 'wanderer') {
  const state = JSON.parse(JSON.stringify(rawState));
  const action = String(rawAction || '').toLowerCase().trim();

  if (action === 'reset') {
    const fresh = createInitialState();
    fresh.adventurers = state.adventurers || {};
    recordActor(fresh, actor);
    fresh.lastAction = 'reset';
    fresh.log = [
      `@${fresh.lastActor} rekindled the Ember Camp. A fresh night begins.`,
      '5 relics await in the dark. Choose your path.'
    ];
    return { state: fresh, summary: 'Started a new run at the Ember Camp.' };
  }

  if (state.status !== 'playing') {
    return {
      state,
      summary: state.status === 'victory'
        ? 'The night has already been conquered! Click [New Run] to play again.'
        : 'The wanderer has fallen. Click [New Run] to rekindle the fire.'
    };
  }

  recordActor(state, actor);
  state.turn += 1;
  state.lastAction = action;
  state.hero.torch = clamp(state.hero.torch - 2, 25, 100);

  let summary = '';
  const dirs = {
    north: { dx: 0, dy: -1, label: 'north' },
    south: { dx: 0, dy: 1, label: 'south' },
    east:  { dx: 1, dy: 0, label: 'east' },
    west:  { dx: -1, dy: 0, label: 'west' }
  };

  if (dirs[action]) {
    const { dx, dy, label } = dirs[action];
    if (dx > 0) state.hero.facing = 'right';
    if (dx < 0) state.hero.facing = 'left';
    const nx = state.hero.x + dx;
    const ny = state.hero.y + dy;
    if (!isWalkable(nx, ny)) {
      const msg = `@${state.lastActor} peered ${label} into deep midnight water. Path blocked.`;
      pushLog(state, msg);
      summary = msg;
    } else {
      state.hero.x = nx;
      state.hero.y = ny;
      const biome = BIOME_NAMES[getBiomeAt(nx, ny)] || 'Unknown';
      let msg = `@${state.lastActor} moved ${label} into ${biome} [${nx},${ny}].`;
      pushLog(state, msg);
      summary = msg;

      // Check relic pickup
      const relic = state.relics.find(r => !r.found && r.x === nx && r.y === ny);
      if (relic) {
        relic.found = true;
        const rMsg = `◆ Found ${relic.name} (${relic.repo})! +35 XP.`;
        pushLog(state, rMsg);
        summary += ' ' + rMsg;
        gainXp(state, 35);
        checkVictory(state);
      }

      // Check enemy presence
      const foe = state.enemies.find(e => e.alive && e.x === nx && e.y === ny);
      if (foe && state.status === 'playing') {
        const eMsg = `⚠ ${foe.name} (${foe.hp}/${foe.maxHp} HP) looms ahead! Strike or cast Ember.`;
        pushLog(state, eMsg);
        summary += ' ' + eMsg;
      }

      // Gentle MP recovery while wandering
      state.hero.mp = clamp(state.hero.mp + 4, 0, state.hero.maxMp);
    }
  } else if (action === 'strike') {
    const foe = findAdjacentOrSameEnemy(state);
    if (!foe) {
      const msg = `@${state.lastActor} slashed the cold mist. No enemy within reach.`;
      pushLog(state, msg);
      summary = msg;
    } else {
      const crit = ((state.turn + foe.hp) % 5 === 0);
      const dmg = state.hero.atk + (crit ? 12 : 0) + (state.turn % 5);
      foe.hp = Math.max(0, foe.hp - dmg);
      if (foe.hp === 0) {
        foe.alive = false;
        const msg = `@${state.lastActor} cleaved ${foe.name} for ${dmg}${crit ? ' CRIT' : ''}! +${foe.xp} XP.`;
        pushLog(state, msg);
        summary = msg;
        gainXp(state, foe.xp);
      } else {
        const msg = `@${state.lastActor} struck ${foe.name} for ${dmg}${crit ? ' CRIT' : ''} (${foe.hp}/${foe.maxHp} HP left).`;
        pushLog(state, msg);
        summary = msg;
        applyEnemyCounter(state, foe);
      }
    }
  } else if (action === 'ember') {
    const cost = 15;
    if (state.hero.mp < cost) {
      const msg = `@${state.lastActor} lacks MP for Ember (${state.hero.mp}/${cost}). Rest by the fire.`;
      pushLog(state, msg);
      summary = msg;
    } else {
      state.hero.mp -= cost;
      state.hero.torch = 100;
      const targets = state.enemies.filter(
        e => e.alive && (Math.abs(e.x - state.hero.x) + Math.abs(e.y - state.hero.y)) <= 1
      );
      if (targets.length === 0) {
        const msg = `@${state.lastActor} flared Ember — golden light rolls across the dark.`;
        pushLog(state, msg);
        summary = msg;
      } else {
        const dmg = Math.round(state.hero.atk * 1.45) + 6;
        const names = [];
        for (const t of targets) {
          t.hp = Math.max(0, t.hp - dmg);
          if (t.hp === 0) {
            t.alive = false;
            names.push(`${t.name} (banished!)`);
            gainXp(state, t.xp);
          } else {
            names.push(`${t.name} (${t.hp} HP)`);
          }
        }
        const msg = `@${state.lastActor} cast Ember for ${dmg} dmg -> ${names.join(', ')}.`;
        pushLog(state, msg);
        summary = msg;
        const survivor = targets.find(t => t.alive);
        if (survivor) applyEnemyCounter(state, survivor);
      }
    }
  } else if (action === 'rest') {
    const atCamp = (state.hero.x === state.camp.x && state.hero.y === state.camp.y);
    const healHp = atCamp ? 45 : 22;
    const healMp = atCamp ? 30 : 18;
    state.hero.hp = clamp(state.hero.hp + healHp, 0, state.hero.maxHp);
    state.hero.mp = clamp(state.hero.mp + healMp, 0, state.hero.maxMp);
    state.hero.torch = atCamp ? 100 : clamp(state.hero.torch + 25, 0, 100);
    const msg = atCamp
      ? `@${state.lastActor} warmed by Ember Camp (+${healHp} HP, +${healMp} MP, torch 100%).`
      : `@${state.lastActor} caught breath beneath the moon (+${healHp} HP, +${healMp} MP).`;
    pushLog(state, msg);
    summary = msg;
  } else {
    return { state, summary: `Unknown action "${action}". Use north, south, east, west, strike, ember, rest, or reset.` };
  }

  return { state, summary };
}

module.exports = {
  WORLD_W,
  WORLD_H,
  BIOMES,
  BIOME_NAMES,
  RELIC_DEFS,
  createInitialState,
  getBiomeAt,
  isWalkable,
  applyAction,
  findAdjacentOrSameEnemy
};
