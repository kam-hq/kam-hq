#!/usr/bin/env node
/**
 * UNLIT NIGHT — CLI Turn Runner
 * Usage:
 *   node game/play.js <action> [actor]
 *
 * Env overrides (used by GitHub Actions on the `game-state` branch):
 *   STATE_PATH   path to persistent state JSON (default: game/state.json)
 *   SVG_PATH     path to output animated SVG   (default: assets/unlit-world.svg)
 *   SUMMARY_PATH optional path to write turn summary markdown
 */

const fs = require('fs');
const path = require('path');
const { createInitialState, applyAction } = require('./engine');
const { renderSVG } = require('./render');

const action = process.argv[2] || 'render';
const actor = process.argv[3] || 'kam-hq';

const root = path.join(__dirname, '..');
const statePath = process.env.STATE_PATH || path.join(__dirname, 'state.json');
const svgPath = process.env.SVG_PATH || path.join(root, 'assets', 'unlit-world.svg');
const summaryPath = process.env.SUMMARY_PATH || '';

let state;
if (fs.existsSync(statePath)) {
  try {
    state = JSON.parse(fs.readFileSync(statePath, 'utf8'));
  } catch {
    state = createInitialState();
  }
} else {
  state = createInitialState();
}

let summary = 'Rendered current world state.';
if (action !== 'render') {
  const res = applyAction(state, action, actor);
  state = res.state;
  summary = res.summary;
}

fs.mkdirSync(path.dirname(statePath), { recursive: true });
fs.mkdirSync(path.dirname(svgPath), { recursive: true });

fs.writeFileSync(statePath, JSON.stringify(state, null, 2) + '\n', 'utf8');
fs.writeFileSync(svgPath, renderSVG(state), 'utf8');

if (summaryPath) {
  const found = state.relics.filter(r => r.found).length;
  const body = [
    `### Unlit Night — Turn #${state.turn}`,
    ``,
    `> ${summary}`,
    ``,
    `\`HP ${state.hero.hp}/${state.hero.maxHp}\` · \`MP ${state.hero.mp}/${state.hero.maxMp}\` · \`LV ${state.hero.lv}\` · \`RELICS ${found}/5\` · \`SECTOR [${state.hero.x},${state.hero.y}]\``,
    ``,
    `Return to [@kam-hq](https://github.com/kam-hq) to see the updated world.`
  ].join('\n');
  fs.writeFileSync(summaryPath, body + '\n', 'utf8');
}

console.log(summary);
console.log(`Wrote state -> ${statePath}`);
console.log(`Wrote SVG   -> ${svgPath} (${fs.statSync(svgPath).size} bytes)`);
