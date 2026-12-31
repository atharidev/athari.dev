const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
for (const lang of ['ar', 'en']) test(`${lang}: Lucid's doors are real links with their own clip and still`, () => {
  const page = fs.readFileSync(path.join(root, lang, 'index.html'), 'utf8');
  const doors = page.match(/<a class="door[ "][\s\S]*?<\/a>/g);
  assert.equal(doors.length, 4);
  assert.equal(doors.filter(d => d.includes('class="door open"')).length, 1);
  for (const door of doors) {
    assert.match(door, /href="https:\/\/lucid\.athari\.dev\/"/);
    assert.match(door, /aria-label="[^"]+"/);
  }
  for (const [, file] of page.matchAll(/(?:src|data-clip|href)="(\/(?:assets\/ventures|living)[^"?]*)/g)) assert.ok(fs.existsSync(path.join(root, file)), file);
  assert.ok(!page.includes('games.athari.dev'));
});
