const http = require('http');
const fs = require('fs');
const path = require('path');
const { URL } = require('url');

const ROOT = path.resolve(__dirname, '..');
const DB_PATH = path.resolve(__dirname, 'db.json');

function readDb() {
  const raw = fs.readFileSync(DB_PATH, 'utf8');
  return JSON.parse(raw);
}

function writeDb(db) {
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf8');
}

function sendJson(res, status, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(body);
}

function safeJson(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', chunk => { data += chunk; if (data.length > 5_000_000) reject(new Error('payload_too_large')); });
    req.on('end', () => {
      try { resolve(data ? JSON.parse(data) : null); }
      catch (e) { reject(e); }
    });
  });
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
};

function serveStatic(req, res, pathname) {
  let filePath = path.join(ROOT, pathname);
  if (pathname === '/' || pathname === '') filePath = path.join(ROOT, 'index.html');

  const rel = path.relative(ROOT, filePath);
  if (rel.startsWith('..') || path.isAbsolute(rel) && rel.startsWith('..')) {
    res.writeHead(403); res.end('Forbidden'); return;
  }

  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    res.writeHead(404); res.end('Not found'); return;
  }

  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, {
    'Content-Type': MIME[ext] || 'application/octet-stream',
    'Cache-Control': ext === '.html' ? 'no-store' : 'public, max-age=300',
  });
  fs.createReadStream(filePath).pipe(res);
}

const server = http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://localhost');
  const pathname = u.pathname;

  if (pathname === '/api/state' && req.method === 'GET') {
    try {
      const db = readDb();
      sendJson(res, 200, db);
    } catch (e) {
      sendJson(res, 500, { error: 'read_failed' });
    }
    return;
  }

  if (pathname === '/api/state' && req.method === 'PUT') {
    try {
      const body = await safeJson(req);
      if (!body || typeof body !== 'object') { sendJson(res, 400, { error: 'invalid_body' }); return; }
      const next = {
        teachers: Array.isArray(body.teachers) ? body.teachers : [],
        posts: Array.isArray(body.posts) ? body.posts : [],
        config: body.config && typeof body.config === 'object' ? body.config : {},
        leads: Array.isArray(body.leads) ? body.leads : [],
        counters: body.counters && typeof body.counters === 'object' ? body.counters : { teacher: 1000, post: 1000, lead: 0 },
        updatedAt: body.updatedAt || new Date().toISOString(),
        version: body.version || 1,
      };
      writeDb(next);
      sendJson(res, 200, { ok: true });
    } catch (e) {
      sendJson(res, 500, { error: 'write_failed' });
    }
    return;
  }

  serveStatic(req, res, pathname);
});

const PORT = Number(process.env.PORT || 5173);
server.listen(PORT, '0.0.0.0', () => {
  process.stdout.write(`Server running at http://localhost:${PORT}/\n`);
});

