function indexMap(headers) {
  const map = new Map();
  headers.forEach((h, i) => map.set(h, i));
  return map;
}

export function applyRename(headers, rename = {}) {
  return headers.map((h) => rename[h] ?? h);
}

export function applyDrop(headers, rows, drop = []) {
  if (!drop.length) return { headers, rows };
  const dropSet = new Set(drop);
  const keepIdx = headers
    .map((h, i) => ({ h, i }))
    .filter(({ h }) => !dropSet.has(h))
    .map(({ i }) => i);

  return {
    headers: keepIdx.map((i) => headers[i]),
    rows: rows.map((r) => keepIdx.map((i) => r[i] ?? ''))
  };
}

export function applyKeep(headers, rows, keep) {
  if (!keep?.length) return { headers, rows };
  const im = indexMap(headers);
  const keepIdx = keep.filter((name) => im.has(name)).map((name) => im.get(name));

  return {
    headers: keepIdx.map((i) => headers[i]),
    rows: rows.map((r) => keepIdx.map((i) => r[i] ?? ''))
  };
}

function evalExpr(op, args, rowObj) {
  const resolve = (token) => (token in rowObj ? rowObj[token] : token);

  if (op === 'concat') return args.map(resolve).join('');
  if (op === 'uppercase') return String(resolve(args[0] ?? '')).toUpperCase();
  if (op === 'lowercase') return String(resolve(args[0] ?? '')).toLowerCase();
  throw new Error(`Unsupported op: ${op}`);
}

export function applyAdd(headers, rows, add = []) {
  if (!add.length) return { headers, rows };
  const nextHeaders = [...headers, ...add.map((a) => a.name)];

  const nextRows = rows.map((r) => {
    const obj = Object.fromEntries(headers.map((h, i) => [h, r[i] ?? '']));
    const appended = add.map((expr) => evalExpr(expr.op, expr.args, obj));
    return [...r, ...appended];
  });

  return { headers: nextHeaders, rows: nextRows };
}
