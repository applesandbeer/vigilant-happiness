// Renders the backdrop and plane sprite used by ../joystick-test. usage: node art.js <outdir> <bg|plane>
const { chromium } = require('playwright'), path = require('path'), http = require('http'), fs = require('fs');
(async () => {
  const [out, what] = process.argv.slice(2), bg = what === 'bg', srv = http.createServer((q, r) => fs.readFile(path.join(__dirname, q.url.split('?')[0]), (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html' }[path.extname(q.url.split('?')[0])] || 'application/octet-stream' }); r.end(d); })).listen(0);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: bg ? { width: 1440, height: 900 } : { width: 1000, height: 420 }, deviceScaleFactor: bg ? 1.6 : 1.4 });
  p.on('pageerror', e => console.log(String(e))); await p.goto(`http://localhost:${srv.address().port}/index.html?s=${bg ? '11&bg=1' : '15'}`); await p.waitForFunction(() => window.ready, null, { timeout: 100000 }); console.log(what, await p.evaluate(() => window.ready));
  await p.screenshot({ path: path.join(out, what + '.png'), omitBackground: !bg }); await b.close(); srv.close();
})();
