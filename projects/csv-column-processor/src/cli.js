#!/usr/bin/env node
import fs from 'node:fs';
import { processCsv } from './index.js';

function parseArgv(argv) {
  const opts = { rename: {}, drop: [], keep: null, add: [] };

  for (let i = 2; i < argv.length; i++) {
    const k = argv[i];
    const v = argv[i + 1];

    if (k === '--input') {
      opts.input = v;
      i++;
    } else if (k === '--output') {
      opts.output = v;
      i++;
    } else if (k === '--rename') {
      const [from, to] = v.split(':');
      opts.rename[from] = to;
      i++;
    } else if (k === '--drop') {
      opts.drop.push(v);
      i++;
    } else if (k === '--keep') {
      opts.keep = v.split(',').map((s) => s.trim()).filter(Boolean);
      i++;
    } else if (k === '--add') {
      // format: newcol:op(arg1,arg2,...)
      const [name, expr] = v.split(':');
      const m = expr.match(/^(\w+)\((.*)\)$/);
      if (!m) throw new Error(`Invalid --add expression: ${v}`);
      const op = m[1];
      const args = m[2]
        .split(',')
        .map((x) => x.trim())
        .map((x) => (x.startsWith('"') && x.endsWith('"') ? x.slice(1, -1) : x));
      opts.add.push({ name, op, args });
      i++;
    }
  }

  if (!opts.input || !opts.output) {
    throw new Error('Usage: --input <path> --output <path> [--rename a:b] [--drop c] [--keep a,b] [--add new:concat(a,b)]');
  }

  return opts;
}

function main() {
  const opts = parseArgv(process.argv);
  const raw = fs.readFileSync(opts.input, 'utf8');
  const out = processCsv(raw, {
    rename: opts.rename,
    drop: opts.drop,
    keep: opts.keep,
    add: opts.add
  });
  fs.writeFileSync(opts.output, out, 'utf8');
  process.stdout.write(`Wrote: ${opts.output}\n`);
}

main();
