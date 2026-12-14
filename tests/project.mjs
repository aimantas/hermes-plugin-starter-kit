import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { project, files, archive } from '../web/project.mjs';

const source = Object.fromEntries(await Promise.all(files.map(async file =>
  [file, await readFile(new URL('../' + file, import.meta.url), 'utf8')])));

test('rewrite tool and page identifiers consistently', () => {
  const out = project(source, 'daily-brief', 'both');
  assert.match(out['plugin.yaml'], /name: daily-brief\n/);
  assert.match(out['__init__.py'], /daily_brief_count/);
  assert.match(out['desktop/plugin.js'], /Daily Brief/);
  assert.ok(!Object.values(out).join('').includes('hermes-plugin-starter-kit'));
  assert.equal(archive('daily-brief', out).type, 'application/zip');
});

test('tool package has no desktop files', () => {
  const out = project(source, 'my-tool', 'tool');
  assert.ok(!out['desktop/plugin.js'] && !out['tests/desktop.mjs']);
  assert.ok(!out['README.md'].includes('node --test'));
});

test('standalone page has the desktop layout', () => {
  const out = project(source, 'my-panel', 'page');
  assert.ok(out['plugin.js'] && !out['plugin.yaml'] && !out['__init__.py']);
  assert.match(out['tests/desktop.mjs'], /\.\.\/plugin.js/);
});

test('reject invalid identifiers and modes', () => {
  for (const id of ['../foo', 'my app', 'con', 'nul', 'yes', 'null', 'true', 'off', 'co--de', 'a', 'ABC', '123', 'x'.repeat(43), 'tool\n']) {
    assert.throws(() => project(source, id, 'both'));
  }
  assert.throws(() => project(source, 'my-tool', 'other'));
});
