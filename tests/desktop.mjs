// Exercise the real plugin with minimal SDK/React stand-ins, not a native render.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

test('sidebar opens a local counter and edits update the result', async () => {
  const source = await readFile(new URL('../desktop/plugin.js', import.meta.url), 'utf8');
  const harness = `
    const ROUTES_AREA = 'routes', SIDEBAR_NAV_AREA = 'navigation';
    let value;
    function useState(initial) { return [value ?? initial, next => value = next]; }
    function jsx(tag, props) { return typeof tag === 'function' ? tag(props) : {tag, ...props}; }
    const jsxs = jsx;
  `;
  const body = source.replace(/^import .* from ['"](?:react|react\/jsx-runtime|@hermes\/plugin-sdk)['"];?$/gm, '');
  const plugin = (await import('data:text/javascript,' + encodeURIComponent(harness + body))).default;
  const entries = {};
  plugin.register({register(item) { entries[item.area] = item; }});
  assert.equal(plugin.id, 'hermes-plugin-starter-kit');
  assert.equal(entries.navigation.data.path, entries.routes.data.path);
  const render = () => entries.routes.render().children;
  const input = render().find(node => node.tag === 'textarea');
  input.onChange({target:{value:'Two  words.\nOne 🐝'}});
  assert.equal(render().find(node => node.tag === 'output').children, '4 words · 17 characters');
  render().find(node => node.tag === 'button').onClick();
  assert.equal(render().find(node => node.tag === 'textarea').value, '');
});
