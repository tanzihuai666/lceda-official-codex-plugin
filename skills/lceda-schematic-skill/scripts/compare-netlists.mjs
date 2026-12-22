// Read only the simplified exports from eda.js netlist.
import { readFileSync, realpathSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

function index(snapshot) {
  if (!Array.isArray(snapshot?.parts) || !snapshot.parts.length) throw Error('Empty or missing parts');
  const items = new Map();
  for (const part of snapshot.parts) {
    const { ref, pins } = part;
    if (typeof ref !== 'string' || !ref.trim() || items.has(ref)) throw Error(`Invalid or duplicate ref: ${ref}`);
    if (!pins || typeof pins !== 'object' || Array.isArray(pins) || !Object.keys(pins).length) {
      throw Error(`Incomplete pin data: ${ref}`);
    }
    for (const [pin, net] of Object.entries(pins)) {
      if (!pin.trim() || typeof net !== 'string') throw Error(`Invalid pin data: ${ref}.${pin}`);
    }
    items.set(ref, part);
  }
  return items;
}

export function compare(before, after) {
  const a = index(before), b = index(after), changes = [];
  for (const ref of new Set([...a.keys(), ...b.keys()])) {
    const old = a.get(ref), next = b.get(ref);
    if (!old || !next) {
      changes.push({ ref, change: old ? 'removed' : 'added' });
      continue;
    }
    for (const field of ['name', 'device', 'footprint']) {
      if (old[field] !== next[field]) changes.push({ ref, field, before: old[field], after: next[field] });
    }
    for (const pin of new Set([...Object.keys(old.pins), ...Object.keys(next.pins)])) {
      const from = Object.hasOwn(old.pins, pin) ? old.pins[pin] : null;
      const to = Object.hasOwn(next.pins, pin) ? next.pins[pin] : null;
      if (from !== to) changes.push({ ref, pin, before: from, after: to });
    }
  }
  return { unchanged: changes.length === 0, partsBefore: a.size, partsAfter: b.size, changes };
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  try {
    const inputs = process.argv.slice(2);
    if (inputs.length !== 2 || realpathSync(inputs[0]) === realpathSync(inputs[1])) {
      throw Error('Expected separate before.json and after.json exports');
    }
    const result = compare(...inputs.map(file => JSON.parse(readFileSync(file, 'utf8').replace(/^\uFEFF/, ''))));
    console.log(JSON.stringify(result, null, 2));
    process.exitCode = result.unchanged ? 0 : 1;
  } catch (error) {
    console.error(error.message);
    process.exitCode = 2;
  }
}
