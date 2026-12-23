'use strict';
const assert = require('node:assert');
const { spawnSync } = require('node:child_process');
const { convert } = require('./server/index.js');
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} is not ${b}`);
near(convert(1, 'mi', 'km'), 1.609344);
near(convert(100, 'C', 'F'), 212);
near(convert(1, 'lb', 'g'), 453.59237);
assert.throws(() => convert(1, 'kg', 'm'));
const lines = [
  { jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18' } },
  { jsonrpc: '2.0', method: 'notifications/initialized' },
  { jsonrpc: '2.0', id: 2, method: 'tools/list' },
  { jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'convert', arguments: { value: 10, from: 'km', to: 'mi' } } },
].map((m) => JSON.stringify(m)).join('\n') + '\n';
const run = spawnSync(process.execPath, ['server/index.js'], { input: lines, encoding: 'utf8' });
const replies = run.stdout.trim().split('\n').map((l) => JSON.parse(l));
assert.strictEqual(replies.length, 3);
assert.strictEqual(replies[1].result.tools[0].name, 'convert');
assert.strictEqual(replies[2].result.content[0].text, '10 km = 6.21371192237 mi');
console.log('all checks passed');
