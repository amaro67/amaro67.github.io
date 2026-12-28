import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { example } from '../site/content.mjs';
import { readOrder } from '../site/order.js';

const cases = JSON.parse(readFileSync(new URL('./orders.json', import.meta.url), 'utf8'));
for (const { lines, expect } of cases) {
  test(lines.join(' / '), () => assert.deepEqual(readOrder(lines).map((r) => [r.label, r.value ?? r.ask]), expect));
}
test('the page shows the first case', () => assert.deepEqual(cases[0].lines, example.lines));
test('every question has at least two answers', () => {
  for (const r of cases.flatMap((c) => readOrder(c.lines))) if (r.ask) assert.ok(r.options.length >= 2);
});
test('a line with a number is never dropped in silence', () => {
  const words = ['5', 'pens', 'not', '1,500', 'or', 'boxes', 'of', 'and', 'Friday', 'call', '+41', 'paper', '-', 'per', 'week', 'zwei', 'if', '3.5', 'kg', 'please', 'to', 'deliver', '(', '😀'];
  let seed = 11;
  const next = (n) => { seed = (seed * 16807) % 2147483647; return seed % n; };
  for (let i = 0; i < 5000; i++) {
    const line = Array.from({ length: 1 + next(7) }, () => words[next(words.length)]).join(' ');
    if (/\d/.test(line)) assert.ok(readOrder([line]).length > 0, line);
  }
});
test('long input stays fast', () => {
  const t = performance.now();
  for (const s of ['a '.repeat(300), '1 '.repeat(300), 'need '.repeat(120), '1,'.repeat(300), ' '.repeat(600)]) readOrder([s]);
  assert.ok(performance.now() - t < 200);
});
