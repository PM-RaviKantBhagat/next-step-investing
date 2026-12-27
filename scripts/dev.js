/* Local server: static files from public/ plus the one function. */
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import ask from '../api/ask.js';

const root = fileURLToPath(new URL('../public/', import.meta.url));
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };
const port = process.env.PORT || 3000;

createServer(async (req, res) => {
  const path = new URL(req.url, 'http://x').pathname;
  res.status = c => { res.statusCode = c; return res; };
  res.json = o => { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(o)); };
  if (path === '/api/ask') {
    let raw = '';
    for await (const c of req) raw += c;
    try { req.body = JSON.parse(raw); } catch { req.body = undefined; }
    return ask(req, res);
  }
  try {
    const file = join(root, normalize(path === '/' ? 'index.html' : path));
    if (!file.startsWith(root)) throw 0;
    const data = await readFile(file);
    res.setHeader('Content-Type', TYPE[extname(file)] || 'application/octet-stream');
    res.end(data);
  } catch { res.status(404).end('Not found'); }
}).listen(port, () => console.log('http://localhost:' + port));
