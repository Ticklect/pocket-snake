// Verify that the two embedded engines agree with the terminal protocol.
const path = require('path'),
  fs = require('fs'),
  vm = require('vm');
const assert = require('node:assert/strict'),
  { spawnSync } = require('child_process');
const root = path.resolve(__dirname, '..'),
  build = path.join(root, 'build');
const html = fs.readFileSync(
  path.resolve(__dirname, process.env.SNAKE_HTML || '../build/Pocket-Snake.html'),
  'utf8'
);
const bytes = Buffer.from(html.match(/atob\('([^']+)'\)/)[1], 'base64');
const web = new WebAssembly.Instance(new WebAssembly.Module(bytes)).exports;
const compat = vm.runInNewContext(
  html.slice(html.indexOf('function compat()'), html.indexOf('const engine =')) + ';compat()'
);
const stream = [];
let n = 501;
for (let i = 0; i < 20000; i++) {
  n = (Math.imul(1664525, n) + 1013904223) >>> 0;
  stream.push(i % 100 === 0 ? 5 : i % 27 < 7 ? 7 : n % 11 < 6 ? 7 : (n >>> 8) % 7);
}
const r = spawnSync(process.argv[2] || path.join(build, 'snake_host'), [], {
  input: Buffer.from(stream),
  maxBuffer: 8000000,
});
assert.equal(r.status, 0, r.stderr?.toString());
const rows = r.stdout.toString().trim().split('\n');
assert.equal(rows.length, stream.length);
const scores = new Set();
for (let i = 0; i < stream.length; i++) {
  const k = stream[i];
  for (const engine of [web, compat]) {
    if (k === 7) engine.tick();
    else engine.input(k);
    const s = Array.from({ length: 8 + engine.get(7) }, (_, j) => engine.get(j));
    scores.add(s[4]);
    s.splice(7, 1);
    assert.equal(s.join(' '), rows[i], 'Different game state at step ' + i);
  }
}
assert.ok(scores.size >= 2);
console.log(stream.length + ' identical states across host, WebAssembly and JS fallback.');
