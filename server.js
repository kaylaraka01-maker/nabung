const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { URL } = require('node:url');

const root = __dirname;
const port = Number(process.env.PORT || 3000);
const maxBodySize = 1024 * 1024;
const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon'
};

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(body);
}

function makeVercelResponse(res) {
  return {
    status(code) { this.statusCode = code; return this; },
    json(payload) { sendJson(res, this.statusCode || 200, payload); },
    end(body = '') {
      if (!res.headersSent) res.writeHead(this.statusCode || 200);
      res.end(body);
    }
  };
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > maxBodySize) {
        reject(new Error('Payload terlalu besar.'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

async function handleApi(req, res, url) {
  const headers = Object.fromEntries(Object.entries(req.headers).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value]));
  const vercelReq = { method: req.method, headers, query: Object.fromEntries(url.searchParams.entries()) };
  const rawBody = await readBody(req);
  if (req.url.startsWith('/api/npay/callback')) {
    vercelReq.body = rawBody;
  } else if (rawBody.length) {
    try { vercelReq.body = JSON.parse(rawBody.toString('utf8')); }
    catch { return sendJson(res, 400, { ok: false, error: 'JSON request tidak valid.' }); }
  } else {
    vercelReq.body = {};
  }

  let handler;
  if (url.pathname === '/api/npay/create') handler = require('./api/npay/create');
  else if (url.pathname === '/api/npay/status') handler = require('./api/npay/status');
  else if (url.pathname === '/api/npay/callback') handler = require('./api/npay/callback');
  else return sendJson(res, 404, { ok: false, error: 'Endpoint tidak ditemukan.' });

  try {
    await handler(vercelReq, makeVercelResponse(res));
  } catch (error) {
    console.error('API_RUNTIME:', error);
    if (!res.headersSent) sendJson(res, 500, { ok: false, error: 'Terjadi kesalahan pada server.' });
  }
}

function safeFilePath(urlPath) {
  const decoded = decodeURIComponent(urlPath);
  const relative = decoded === '/' ? 'index.html' : decoded.replace(/^\/+/, '');
  const filePath = path.resolve(root, relative);
  return filePath.startsWith(root + path.sep) ? filePath : null;
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  try {
    if (url.pathname.startsWith('/api/')) return await handleApi(req, res, url);
    if (url.pathname === '/health') return sendJson(res, 200, { ok: true, service: 'tabungan-kita' });

    const filePath = safeFilePath(url.pathname);
    if (!filePath) return sendJson(res, 400, { ok: false, error: 'Path tidak valid.' });
    fs.stat(filePath, (error, stats) => {
      if (error || !stats.isFile()) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        return res.end('Halaman tidak ditemukan.');
      }
      const type = mimeTypes[path.extname(filePath).toLowerCase()] || 'application/octet-stream';
      res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-cache' });
      fs.createReadStream(filePath).pipe(res);
    });
  } catch (error) {
    console.error('HTTP_RUNTIME:', error);
    if (!res.headersSent) sendJson(res, 500, { ok: false, error: 'Server tidak dapat memproses permintaan.' });
  }
});

server.listen(port, '0.0.0.0', () => {
  console.log(`Tabungan Kita berjalan di port ${port}`);
});
