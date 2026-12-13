// GitHub Pages proje sitesinin davranışını taklit eden küçük statik sunucu (npm run test:pages).
// Dosyalar /mercek/ altında sunulur; bilinmeyen yolda 404.html, 404 durum koduyla döner.
import { createReadStream, existsSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join, normalize } from 'node:path'

const ROOT = new URL('../../dist-pages/', import.meta.url).pathname
const BASE = '/mercek/'
const PORT = Number(process.env.PORT ?? 4174)
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.json': 'application/json',
  '.txt': 'text/plain; charset=utf-8',
}

function send(res, status, file) {
  res.writeHead(status, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' })
  createReadStream(file).pipe(res)
}

createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url ?? '/', 'http://x').pathname)
  if (path.startsWith(BASE)) {
    let file = normalize(join(ROOT, path.slice(BASE.length)))
    if (file.startsWith(ROOT) && existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html')
    if (file.startsWith(ROOT) && existsSync(file)) return send(res, 200, file)
  }
  send(res, 404, join(ROOT, '404.html'))
}).listen(PORT)
