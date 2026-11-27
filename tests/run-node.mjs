// Runs the engine tests in Node: `node tests/run-node.mjs` (Node 18+).
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { extractEngine, run } from './engine.test.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const html = readFileSync(path.join(here, '..', 'index.html'), 'utf8');
new Function(extractEngine(html))();

const results = run(globalThis.TBPEngine);
let failed = 0;
for (const r of results) {
    if (r.ok) console.log('  ok    ' + r.name);
    else { failed++; console.log('  FAIL  ' + r.name + '\n        ' + r.error); }
}
console.log(`\n${results.length - failed}/${results.length} passed`);
process.exit(failed ? 1 : 0);
