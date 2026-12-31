const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
for (const lang of ['ar', 'en']) test(`${lang}: Lucid is a card in the grid with a clip in both sizes for every scene`, () => {
  const page = fs.readFileSync(path.join(root, lang, 'index.html'), 'utf8');
  const grid = page.match(/<ol class="venture-grid"[\s\S]*?<\/ol>/)[0];
  assert.equal(grid.match(/<li/g).length, 7);
  const card = grid.match(/<a class="venture lucid"[\s\S]*?<\/a>/)[0];
  assert.match(card, /href="https:\/\/lucid\.athari\.dev\/"/);
  const clips = [...card.matchAll(/data-clip="([^"]+)"/g)].map(m => m[1]);
  assert.equal(clips.length, 4);
  for (const clip of clips) for (const end of ['.mp4', '-hd.mp4', '.webp']) assert.ok(fs.existsSync(path.join(root, clip + end)), clip + end);
  for (const [, file] of page.matchAll(/(?:src|href)="(\/(?:assets\/ventures|living)[^"?]*)/g)) assert.ok(fs.existsSync(path.join(root, file)), file);
  assert.ok(!page.includes('games.athari.dev'));
});
