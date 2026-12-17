// Service worker do Aurora: abre sem internet e carrega rápido depois da primeira visita.
const CACHE = 'aurora-v8' // mude ao trocar uma imagem mantendo o nome: elas vêm do cache primeiro
const BASE = ['/', '/manifest.webmanifest', '/icon-192.png', '/icon-512.png', '/favicon.png']

self.addEventListener('install', (e) => {
  // guarda também o JS e o CSS do build (os nomes mudam a cada versão, então lê do index.html)
  e.waitUntil((async () => {
    const c = await caches.open(CACHE)
    await c.addAll(BASE)
    const html = await (await c.match('/')).text()
    const arquivos = [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map((m) => m[1])
    await c.addAll(arquivos)
    await self.skipWaiting()
  })())
})

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()))
})

// clona antes de devolver: depois que a página lê a resposta, não dá mais para copiar
// arquivo que não existe volta como index.html (vercel.json): esse não pode ser guardado no lugar dele
const guarda = (req, res) => {
  const html = res.headers.get('content-type')?.includes('text/html')
  if (res.ok && (req === '/' || !html)) { const copia = res.clone(); caches.open(CACHE).then((c) => c.put(req, copia)) }
  return res
}

self.addEventListener('fetch', (e) => {
  const req = e.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  // páginas: tenta a rede (versão nova) e cai no app guardado se estiver offline
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then((r) => guarda('/', r)).catch(() => caches.match('/', { ignoreVary: true })))
    return
  }
  // fontes do Google: usa a guardada e atualiza por trás
  if (/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {
    e.respondWith(caches.match(req, { ignoreVary: true }).then((hit) => { const rede = fetch(req).then((r) => guarda(req, r)).catch(() => hit); return hit || rede }))
    return
  }
  // arquivos do próprio site (js, css, imagens da Lume): cache primeiro
  if (url.origin === location.origin) {
    e.respondWith(caches.match(req, { ignoreVary: true }).then((hit) => hit || fetch(req).then((r) => guarda(req, r))))
  }
})
