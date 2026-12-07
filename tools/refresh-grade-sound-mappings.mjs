import assert from 'node:assert/strict';
import fs from 'node:fs';
import { gradeSoundMappings } from './grade-sound-mappings.mjs';

const output = 'docs/trello-verification/audio-inventory.json';
const rows = JSON.parse(fs.readFileSync(output, 'utf8'));
const scope = {};
new Function('window', fs.readFileSync('public/original/js/grade-sounds.js', 'utf8'))(scope);
const { assignments, profiles } = gradeSoundMappings(scope.CorexGradeSounds);
const registered = rows.filter(row => row.gradeSound);
assert.equal(new Set(registered.map(row => row.path)).size, registered.length, 'Duplicate grade sound path');
assert.deepEqual(new Set(registered.map(row => row.path)), new Set(assignments.keys()),
  'Register new recordings, hashes, and provenance explicitly before regenerating mappings');
let changed = 0;
for (const row of registered) {
  const updated = assignments.get(row.path);
  if (JSON.stringify(row.programMapping) === JSON.stringify(updated)) continue;
  row.programMapping = updated;
  changed++;
}
if (changed) fs.writeFileSync(output, JSON.stringify(rows, null, 2) + '\n');
console.log(JSON.stringify({ profiles, recognitionPaths: registered.length, changed }));
