#!/usr/bin/env node
// Unit Tools: a small MCP server that converts lengths, weights and temperatures. No dependencies, no network.
'use strict';
const readline = require('node:readline');
const VERSION = require('../manifest.json').version;

const FACTORS = {
  length: { mm: 0.001, cm: 0.01, m: 1, km: 1000, in: 0.0254, ft: 0.3048, yd: 0.9144, mi: 1609.344 },
  weight: { mg: 1e-6, g: 0.001, kg: 1, t: 1000, oz: 0.028349523125, lb: 0.45359237, st: 6.35029318 },
};
const TO_KELVIN = { c: (v) => v + 273.15, f: (v) => (v - 32) * 5 / 9 + 273.15, k: (v) => v };
const FROM_KELVIN = { c: (v) => v - 273.15, f: (v) => (v - 273.15) * 9 / 5 + 32, k: (v) => v };

function convert(value, from, to) {
  if (typeof value !== 'number' || !Number.isFinite(value)) throw new Error('value must be a number');
  const a = String(from).toLowerCase(), b = String(to).toLowerCase();
  if (TO_KELVIN[a] && FROM_KELVIN[b]) return FROM_KELVIN[b](TO_KELVIN[a](value));
  for (const units of Object.values(FACTORS)) if (a in units && b in units) return value * units[a] / units[b];
  throw new Error(`cannot convert ${from} to ${to}`);
}

const TOOLS = [{
  name: 'convert',
  description: 'Convert a value between units of length (mm cm m km in ft yd mi), weight (mg g kg t oz lb st) or temperature (C F K).',
  inputSchema: {
    type: 'object',
    properties: { value: { type: 'number' }, from: { type: 'string' }, to: { type: 'string' } },
    required: ['value', 'from', 'to'],
  },
}];

function answer(message) {
  const { method, params = {} } = message;
  if (method === 'initialize') return { protocolVersion: params.protocolVersion || '2025-06-18', capabilities: { tools: {} }, serverInfo: { name: 'unit-tools', version: VERSION } };
  if (method === 'ping') return {};
  if (method === 'tools/list') return { tools: TOOLS };
  if (method === 'tools/call') {
    if (params.name !== 'convert') throw Object.assign(new Error('unknown tool'), { code: -32602 });
    const { value, from, to } = params.arguments || {};
    try {
      const result = Number(convert(value, from, to).toPrecision(12));
      return { content: [{ type: 'text', text: `${value} ${from} = ${result} ${to}` }] };
    } catch (error) {
      return { content: [{ type: 'text', text: error.message }], isError: true };
    }
  }
  throw Object.assign(new Error('method not found'), { code: -32601 });
}

if (require.main === module) {
  readline.createInterface({ input: process.stdin }).on('line', (line) => {
    if (!line.trim()) return;
    let message;
    try { message = JSON.parse(line); } catch { return; }
    if (message.id === undefined) return; // a notification, nothing to answer
    let reply;
    try { reply = { jsonrpc: '2.0', id: message.id, result: answer(message) }; }
    catch (error) { reply = { jsonrpc: '2.0', id: message.id, error: { code: error.code || -32603, message: error.message } }; }
    process.stdout.write(JSON.stringify(reply) + '\n');
  });
}
module.exports = { convert };
