import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import { gradeSoundMappings } from './grade-sound-mappings.mjs';

const scope = {};
new Function('window', fs.readFileSync('public/original/js/grade-sounds.js', 'utf8'))(scope);
const { assignments } = gradeSoundMappings(scope.CorexGradeSounds);
const matches = (file, fragment) => assignments.get('sounds/' + file).some(row => row.includes(fragment));

test('inventory mappings retain new inline junior targets and real historical banks', () => {
  assert.ok(matches('transport/helicopter.mp3', 'grade=0; table=5; strand=listening; category=transport; stage=standard;'));
  assert.ok(matches('transport/helicopter.mp3', 'grade=1; table=7; strand=listening; category=transport; stage=standard;'));
  assert.ok(matches('instruments/dombra.mp3', 'grade=2; table=9; strand=listening; category=instruments; stage=start;'));
});

test('optional stages include base recordings and inline extras remain in the junior standard banks', () => {
  assert.ok(matches('instruments/dombra.mp3', 'grade=0; table=5; strand=listening; category=instruments; stage=additional; codes=mapping pending'));
  for (const [, , , , , supplemental] of scope.CorexGradeSounds.supplementalRecordings) {
    assert.equal(assignments.get(supplemental).length, 2);
    for (const row of assignments.get(supplemental)) assert.match(row, /^grade=[01]; .*category=emotion; stage=standard;/);
  }
});
