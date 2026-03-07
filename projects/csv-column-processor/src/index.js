import { parseCsv, stringifyCsv } from './csv.js';
import { applyAdd, applyDrop, applyKeep, applyRename } from './operations.js';

export function processCsv(csvText, options = {}) {
  const rows = parseCsv(csvText);
  if (!rows.length) return '';

  let [headers, ...body] = rows;

  headers = applyRename(headers, options.rename);

  ({ headers, rows: body } = applyDrop(headers, body, options.drop));
  ({ headers, rows: body } = applyKeep(headers, body, options.keep));
  ({ headers, rows: body } = applyAdd(headers, body, options.add));

  return stringifyCsv([headers, ...body]);
}
