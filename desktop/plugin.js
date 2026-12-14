// Plain ESM: Hermes supplies the SDK and React. No build step or external service.
import { ROUTES_AREA, SIDEBAR_NAV_AREA } from '@hermes/plugin-sdk';
import { useState } from 'react';
import { jsx, jsxs } from 'react/jsx-runtime';

const id = 'hermes-plugin-starter-kit';
const name = 'Hermes Plugin Starter Kit';
const path = `/plugins-${id}`;

function Counter() {
  const [text, setText] = useState('Small tools save time.');
  // Match Python str.split(), including non-breaking spaces and control separators.
  const words = (text.match(/[^\p{White_Space}\u001c-\u001f]+/gu) || []).length;
  const chars = Array.from(text).length;
  return jsxs('section', {
    style: { padding: 24, height: '100%', overflow: 'auto' },
    children: [
      jsx('h1', { style: { fontSize: 20, fontWeight: 600 }, children: name }),
      jsx('p', { children: 'Count words here without sending text to the agent.' }),
      jsx('textarea', {
        'aria-label': 'Text to count', rows: 6, value: text, maxLength: 100000,
        onChange: event => setText(event.target.value),
        style: { display: 'block', width: '100%', margin: '16px 0', padding: 12,
          border: '1px solid var(--ui-stroke-secondary)', borderRadius: 8 }
      }),
      jsx('output', { children: `${words} word${words === 1 ? '' : 's'} · ${chars} character${chars === 1 ? '' : 's'}` }),
      jsx('button', { type: 'button', onClick: () => setText(''),
        style: { color: 'var(--ui-accent)', padding: 12 }, children: 'Clear' })
    ]
  });
}

export default {
  id, name,
  register(ctx) {
    ctx.register({ id: 'page', area: ROUTES_AREA, data: { path }, render: () => jsx(Counter, {}) });
    ctx.register({ id: 'nav', area: SIDEBAR_NAV_AREA, data: { path, label: name, codicon: 'edit' } });
  }
};
