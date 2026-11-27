import { createServer } from 'node:http';

const port = Number(process.env.PORT ?? 8787);
const host = process.env.HOST ?? '127.0.0.1';
const cloudinaryConfigured = [
  'CLOUDINARY_CLOUD_NAME',
  'CLOUDINARY_API_KEY',
  'CLOUDINARY_API_SECRET',
].every((key) => Boolean(process.env[key]?.trim()));

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT must be an integer between 1 and 65535.');
}

const server = createServer((request, response) => {
  let pathname;
  try {
    pathname = new URL(request.url, `http://${request.headers.host ?? 'localhost'}`).pathname;
  } catch {
    response.writeHead(400, { 'content-type': 'application/json; charset=utf-8' });
    response.end(JSON.stringify({ error: 'Invalid request URL.' }));
    return;
  }

  if (pathname !== '/api/health') {
    response.writeHead(404, { 'content-type': 'application/json; charset=utf-8' });
    response.end(JSON.stringify({ error: 'Not found.' }));
    return;
  }

  if (request.method !== 'GET') {
    response.writeHead(405, {
      allow: 'GET',
      'content-type': 'application/json; charset=utf-8',
    });
    response.end(JSON.stringify({ error: 'Method not allowed.' }));
    return;
  }

  response.writeHead(200, {
    'cache-control': 'no-store',
    'content-type': 'application/json; charset=utf-8',
  });
  response.end(JSON.stringify({
    status: 'ok',
    cloudinaryConfigured,
  }));
});

server.on('error', (error) => {
  console.error('Cloudinary API server failed:', error);
  process.exitCode = 1;
});

server.listen(port, host, () => {
  console.log(`Backend ready at http://${host}:${port}`);
});
