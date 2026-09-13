#!/usr/bin/env node
// Dead-CSS checker for the TrueX prototype (plain Node, no deps).
//
// A class in styles.css counts as USED when its exact name appears as text in
// app.js or index.html (class attributes, querySelector strings, classList calls,
// template literals). Classes that can only be assembled at runtime via
// interpolation (`toast-${type}`) are reported separately as DYNAMIC-SUSPECT and
// never pruned automatically. Substring matching is used on purpose: it can only
// under-report dead classes, never over-report them.
//
// Usage:
//   node scripts/check-dead-css.mjs            # report only
//   node scripts/check-dead-css.mjs --prune    # remove rules whose selectors are 100% dead (fixpoint), rewrite styles.css
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const cssPath = join(root, 'styles.css');
const jsPath = join(root, 'app.js');
const htmlPath = join(root, 'index.html');
const syncPath = join(root, 'truexapp.html'); // synced copy — also consumes styles.css

const css = readFileSync(cssPath, 'utf8');
const js = readFileSync(jsPath, 'utf8');
const html = readFileSync(htmlPath, 'utf8');
const sync = readFileSync(syncPath, 'utf8');

// --- 1. usage corpus -------------------------------------------------------
const jsNoComments = js
  .replace(/\/\*[\s\S]*?\*\//g, ' ')
  .replace(/(^|[^:])\/\/[^\n]*/g, '$1 ');
const usageCorpus = jsNoComments + '\n' + html + '\n' + sync;

// Dynamic class fragments in template literals, e.g. `toast-${type}` / `${x}-val`
const dynamicPrefixes = [...jsNoComments.matchAll(/([a-zA-Z][a-zA-Z0-9_-]*)\s*\$\{/g)].map(m => m[1]);
const dynamicSuffixes = [...jsNoComments.matchAll(/\$\{\s*[^}]+\}\s*(-\s*)?([a-zA-Z][a-zA-Z0-9_-]*)/g)].map(m => m[2]);

function isDynamic(name) {
  if (dynamicPrefixes.some(p => name === p)) return true;
  if (dynamicPrefixes.some(p => name.startsWith(p)) && !usageCorpus.includes(name)) return true;
  return dynamicSuffixes.some(s => name.endsWith('-' + s) || name.endsWith(s));
}

const isUsed = name => usageCorpus.includes(name);

// --- 2. CSS rule parsing (brace-balanced, absolute offsets, comments intact) --
function* walkRules(src, base = 0, mediaStack = []) {
  let i = 0;
  while (i < src.length) {
    const at = src.indexOf('{', i);
    if (at === -1) break;
    const semi = src.indexOf(';', i);
    if (semi !== -1 && semi < at) { i = semi + 1; continue; }
    const header = src.slice(i, at).trim();
    let depth = 1, j = at + 1;
    while (j < src.length && depth > 0) {
      if (src[j] === '{') depth++;
      else if (src[j] === '}') depth--;
      j++;
    }
    const body = src.slice(at + 1, j - 1);
    if (header.startsWith('@media') || header.startsWith('@supports')) {
      yield* walkRules(body, base + at + 1, [...mediaStack, header]);
    } else if (header.startsWith('@')) {
      // @keyframes / @font-face etc. — no class selectors inside
    } else {
      yield {
        header,
        // selector text with comments blanked so commented-out selectors don't count
        selText: header.replace(/\/\*[\s\S]*?\*\//g, ''),
        mediaStack,
        start: base + i,
        end: base + j
      };
    }
    i = j;
  }
}

const selectorsOf = selText => selText.split(',').map(s => s.trim()).filter(Boolean);
const classesOf = sel => [...sel.matchAll(/\.(-?[a-zA-Z_][a-zA-Z0-9_-]*)/g)].map(m => m[1]);

// --- 3. classify -------------------------------------------------------------
function analyze(src) {
  const all = new Map();
  for (const rule of walkRules(src)) {
    for (const sel of selectorsOf(rule.selText)) {
      for (const cls of classesOf(sel)) {
        if (!all.has(cls)) all.set(cls, { used: isUsed(cls), dynamic: false });
      }
    }
  }
  for (const [name, info] of all) info.dynamic = !info.used && isDynamic(name);
  const dead = [...all.entries()].filter(([, v]) => !v.used && !v.dynamic).map(([k]) => k);
  const suspect = [...all.entries()].filter(([, v]) => v.dynamic).map(([k]) => k);
  return { dead: new Set(dead), suspect, total: all.size };
}

// Prunable when EVERY comma-separated selector references only dead classes.
function ruleIsDead(rule, deadSet) {
  const sels = selectorsOf(rule.selText);
  if (!sels.length) return false;
  return sels.every(sel => {
    const cls = classesOf(sel);
    return cls.length > 0 && cls.every(c => deadSet.has(c));
  });
}

// --- 4. report / prune --------------------------------------------------------
const prune = process.argv.includes('--prune');
const { dead, suspect, total } = analyze(css);

console.log(`classes in styles.css: ${total}`);
console.log(`used/dynamic-safe: ${total - dead.size - suspect.length}`);
console.log(`dynamic-suspect (manual review only): ${suspect.length}`);
console.log(`dead: ${dead.size}`);
if (suspect.length) console.log('\nDYNAMIC-SUSPECT:\n  ' + suspect.sort().join('\n  '));

if (!prune) {
  if (dead.size) console.log('\nDEAD:\n  ' + [...dead].sort().join('\n  '));
  process.exit(0);
}

let source = css;
let removedTotal = 0;
for (let round = 1; round <= 10; round++) {
  const pass = analyze(source);
  // re-walk the CURRENT source for pruning indices
  const deadRules = [...walkRules(source)].filter(r => ruleIsDead(r, pass.dead));
  if (!deadRules.length) break;
  let next = source;
  for (const r of deadRules.sort((a, b) => b.start - a.start)) {
    next = next.slice(0, r.start) + next.slice(r.end);
  }
  next = next.replace(/\n\s*\n\s*\n+/g, '\n\n');
  removedTotal += deadRules.length;
  source = next;
  console.log(`round ${round}: removed ${deadRules.length} rules`);
}
writeFileSync(cssPath, source);
const after = analyze(source);
console.log(`\npruned ${removedTotal} rules; remaining dead classes: ${after.dead.size}`);
if (after.dead.size) console.log('  ' + [...after.dead].sort().join('\n  '));
