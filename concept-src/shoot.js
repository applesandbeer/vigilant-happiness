// usage: node shoot.js <dpr> <outdir> <n...>
const { chromium } = require('playwright'), path = require('path'), http = require('http'), fs = require('fs');
const names = ['01-real-flight', '02-star-hopper', '03-dragon-rider', '04-smoke-jumpers', '05-deep-sea-scout', '06-dino-safari', '07-ring-ace', '08-santas-helper', '09-paper-pilot', '10-busy-bee', '11-smoke-jumpers-realistic', '12-devil-dog', '13-dive-dive', '14-dive-dive-periscope'];
(async () => {
  const [dpr, out, ...ns] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
  const types = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html' };
  const srv = http.createServer((q, r) => { const f = path.join(__dirname, q.url.split('?')[0]); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(0);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  for (const n of ns.length ? ns : names.map((_, i) => i + 1)) {
    const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: +dpr }); p.on('console', m => m.type() === 'error' && console.log(n, m.text().slice(0, 1500))); p.on('pageerror', e => console.log(n, String(e)));
    const t = Date.now(); await p.goto(`http://localhost:${srv.address().port}/index.html?s=${n}`); await p.waitForFunction(() => window.ready, null, { timeout: 300000 }); const r = await p.evaluate(() => window.ready); if (r !== 1) console.log(n, r);
    await p.screenshot({ path: path.join(out, names[n - 1] + '.png'), timeout: 200000 }); console.log(names[n - 1], Date.now() - t, 'ms'); await p.close();
  }
  await b.close(); srv.close();
})();
