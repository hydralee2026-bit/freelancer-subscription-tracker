import http from 'node:http';
import { pathToFileURL } from 'node:url';
import { processCsv } from '../index.js';

function normalizePayload(payload) {
  if (!payload || typeof payload !== 'object') {
    throw new Error('Request body must be a JSON object');
  }

  const csv = payload.csv ?? payload.csvText;
  if (typeof csv !== 'string') {
    throw new Error('`csv` must be a string');
  }

  const options = payload.ops ?? payload.options ?? {};
  if (options && typeof options !== 'object') {
    throw new Error('`ops` must be an object');
  }

  return { csv, options };
}

export function processPayload(payload) {
  const { csv, options } = normalizePayload(payload);
  return processCsv(csv, options);
}

async function readJsonBody(req) {
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(chunk);
  }

  const raw = Buffer.concat(chunks).toString('utf8');
  if (!raw.trim()) return {};

  try {
    return JSON.parse(raw);
  } catch {
    throw new Error('Invalid JSON body');
  }
}

export function createApiServer() {
  return http.createServer(async (req, res) => {
    if (req.method === 'POST' && req.url === '/process') {
      try {
        const body = await readJsonBody(req);
        const outputCsv = processPayload(body);
        res.writeHead(200, { 'content-type': 'text/csv; charset=utf-8' });
        res.end(outputCsv);
      } catch (error) {
        res.writeHead(400, { 'content-type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ error: error.message }));
      }
      return;
    }

    res.writeHead(404, { 'content-type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ error: 'Not found' }));
  });
}

export function startApiServer(port = Number(process.env.PORT) || 3000) {
  const server = createApiServer();
  server.listen(port, () => {
    console.log(`CSV processor API listening on http://localhost:${port}`);
  });
  return server;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  startApiServer();
}
