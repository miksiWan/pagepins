import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'

const assets = {
  '/demo.css': 'text/css',
  '/demo.js': 'text/javascript',
  '/ev.svg': 'image/svg+xml',
  '/araba.svg': 'image/svg+xml',
}
const server = createServer(async (req, res) => {
  const path = new URL(req.url, 'http://127.0.0.1').pathname
  const asset = Object.hasOwn(assets, path)
  res.writeHead(200, {
    'content-type': (asset ? assets[path] : 'text/html') + '; charset=utf-8',
    'cache-control': 'no-store',
    'content-security-policy': "default-src 'self'; img-src 'self' data:; object-src 'none'",
  })
  res.end(await readFile('demo' + (asset ? path : '/index.html')))
})
server.listen(4173, '127.0.0.1', () => console.log('PagePins örnek sayfaları http://127.0.0.1:4173/ilan/ev'))
