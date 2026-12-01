// rubiks-cube-solver-01 entry: two-phase (cubejs-derived, MIT, see NOTICE) with a shared node budget
// across the set: first try a deep search for <=19 moves, then <=20, falling back to the first
// solution of at most 22 moves so every instance is answered inside the wall budget.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const DEEP_NODES = 25_000_000;   // per cube, per depth attempt
const TOTAL_NODES = 260_000_000; // shared across the set for the deep attempts

const ids = readdirSync(I).sort();
initTables();
let shared = TOTAL_NODES;
for (const id of ids) {
  const cube = Cube.fromFacelets(readFileSync(join(I, id, 'cube.txt'), 'utf8').trim());
  let moves = null;
  // deep attempts, sharing a node budget across the set
  for (const maxLen of [19, 20]) {
    if (shared <= 0) break;
    const r = solve(cube, { maxLength: maxLen, nodes: Math.min(DEEP_NODES, shared) });
    shared -= r.nodes;
    if (r.moves) { moves = r.moves; break; }
  }
  if (!moves) moves = solve(cube, { maxLength: 22, first: true }).moves;
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), (moves ?? []).map(moveName).join(' ') + '\n');
}

