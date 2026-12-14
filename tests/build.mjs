import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

test('build includes the sample ZIP and exact local sources', () => {
  execFileSync(process.execPath, ['build.mjs']);
  const data = JSON.parse(readFileSync('dist/sample.json', 'utf8'));
  for (const [file, text] of Object.entries(data)) assert.equal(readFileSync(file, 'utf8'), text);
  assert.ok(readFileSync('dist/word-counter.zip').length > 1000);
  assert.match(readFileSync('dist/index.html', 'utf8'), /Hermes Plugin Starter Kit/);
});
