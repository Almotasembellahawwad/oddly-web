import { appendFile, mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';

const maximumBytes = 16_384;

function reply(response, status, received = false) {
  response.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
  response.end(JSON.stringify({ received }));
}

function text(value) {
  return typeof value === 'string' ? value.trim() : '';
}

async function receive(request, response, directory) {
  if (request.method !== 'POST') return reply(response, 405);
  const origin = request.headers.origin;
  if (request.headers['sec-fetch-site'] === 'cross-site' ||
      (origin && origin !== 'http://' + request.headers.host && origin !== 'https://' + request.headers.host)) {
    return reply(response, 403);
  }
  if (request.headers['content-type']?.split(';')[0].trim() !== 'application/json') return reply(response, 415);
  if (Number(request.headers['content-length']) > maximumBytes) return reply(response, 413);

  const chunks = [];
  let length = 0;
  for await (const chunk of request) {
    length += chunk.length;
    if (length > maximumBytes) return reply(response, 413);
    chunks.push(chunk);
  }

  let body;
  try { body = JSON.parse(Buffer.concat(chunks).toString('utf8')); }
  catch { return reply(response, 400); }
  if (!body || typeof body !== 'object' || Array.isArray(body)) return reply(response, 400);
  const { kind } = body;
  const email = text(body.email);
  const name = text(body.name);
  const message = text(body.message);
  if (!['launch', 'contact'].includes(kind) || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return reply(response, 422);
  }
  if (kind === 'contact' && (!name || name.length > 100 || !message || message.length > 3000)) {
    return reply(response, 422);
  }

  const entry = kind === 'contact' ? { kind, email, name, message } : { kind, email };
  await mkdir(directory, { recursive: true, mode: 0o700 });
  await appendFile(resolve(directory, 'enquiries.jsonl'), JSON.stringify({ ...entry, receivedAt: new Date().toISOString() }) + '\n', { mode: 0o600 });
  return reply(response, 201, true);
}

export function enquiries() {
  const install = (server) => {
    const directory = resolve(process.env.ODDLY_INBOX_DIR || resolve(server.config.root, '.oddly-data'));
    server.middlewares.use((request, response, next) => {
      const pathname = request.url?.split('?')[0];
      if (pathname === '/.oddly-data' || pathname?.startsWith('/.oddly-data/')) return reply(response, 404);
      if (pathname !== '/api/enquiries') return next();
      void receive(request, response, directory).catch(() => {
        if (!response.headersSent && !response.destroyed) reply(response, 500);
      });
    });
  };
  return { name: 'oddly-enquiries', configureServer: install, configurePreviewServer: install };
}
