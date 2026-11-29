// Checks the restock calculations against the built-in example shop.
// Run with: npm install && npm test
const { JSDOM } = require('jsdom');
const fs = require('fs');
const path = require('path');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true });
const T = dom.window.__test;

let failed = 0;
function check(name, got, want) {
  const ok = typeof want === 'number' ? Math.abs(got - want) < 0.05 : got === want;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}: got ${got}, expected ${want}`);
  if (!ok) failed++;
}
const opt = { cover: 6, z: 1.65 };
const { items, errors } = T.run(T.SAMPLE, opt);
const by = sku => items.find(i => i.sku === sku);
const count = s => items.filter(i => i.status === s).length;

check('reads all 16 products', items.length, 16);
check('no parse errors', errors.length, 0);
check('order now', count('now'), 4);
check('out of stock', count('out'), 1);
check('order soon', count('soon'), 3);
check('overstocked', count('over'), 3);
check('not selling', count('dead'), 1);

// Weighted demand: 0.7 x avg(last 4) + 0.3 x avg(first 4)
check('teacup weekly demand', by('MN-001').demand, 0.7 * 14.5 + 0.3 * 10.5);
// Out-of-stock product ignores the zero weeks after it ran out
check('tea tray demand ignores stock-out weeks', by('MN-005').demand, 0.7 * 7.5 + 0.3 * 8);
// Order quantities are whole packs
check('order quantities are whole packs', items.every(i => i.qty % i.pack === 0), true);
// Slow stock value at cost
check('slow stock value', items.reduce((s, i) => s + i.slowValue, 0), 35 * 9.5 + 25 * 11 + 120 * 1.4 + 60 * 1.9);
// Bad rows are reported, not silently used
check('bad row reported', T.parseCSV('X-1,Thing,5,7,1\n').errors.length, 1);

console.log(failed ? `\n${failed} check(s) failed` : '\nAll checks passed');
process.exit(failed ? 1 : 0);
