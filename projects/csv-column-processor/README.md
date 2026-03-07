# CSV Column Processor (P0 rebuild)

MVP core for processing CSV files by applying column-level operations.

## Features

- Parse CSV (supports quoted fields, escaped quotes, newline in quotes)
- Rename columns
- Drop columns
- Keep/select columns
- Add computed columns (concat, uppercase, lowercase)
- Output normalized CSV

## CLI

```bash
node src/cli.js \
  --input ./examples/in.csv \
  --output ./examples/out.csv \
  --rename old_name:new_name \
  --drop debug_col \
  --keep id,name,email \
  --add full_name:concat(first_name,last_name," ")
```

Multiple `--rename`, `--drop`, `--add` options are supported.

## Programmatic usage

```js
import { processCsv } from './src/index.js';

const out = processCsv(csvText, {
  rename: { old: 'new' },
  drop: ['temp'],
  keep: ['id', 'new'],
  add: [
    { name: 'label', op: 'concat', args: ['id', '-x'] }
  ]
});
```

## Status

This is a rebuild scaffold + core engine. API/UI layer still pending.
