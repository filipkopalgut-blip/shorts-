// usage: node render.js <video_dir> [workers] [t1 t2 ... for preview]
// renders raw 3D frames to <video_dir>/raw/f%05d.jpg (or previews to <video_dir>/prev3d/)
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const dir = path.resolve(process.argv[2]);
const workers = parseInt(process.argv[3] || '3');
const preview = process.argv.slice(4).map(Number);
const FPS = +(process.env.FPS || 30);
const VW = +(process.env.W || 1080), VH = +(process.env.H || 1920);
(async () => {
  const ARGS = { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--allow-file-access-from-files', '--disable-web-security'] };
  const b = await chromium.launch(ARGS);
  const browsers = [b];
  const url = 'file://' + __dirname + '/render.html?w=' + VW + '&h=' + VH + '&video=' + encodeURIComponent('file://' + dir + '/scene3d.js');
  async function page(br = b) {
    const p = await br.newPage({ viewport: { width: VW, height: VH } });
    p.on('pageerror', e => console.log('PAGE ERROR', e.message));
    p.on('console', m => { if (m.type() === 'error') console.log('CONSOLE', m.text()); });
    await p.goto(url); await p.waitForFunction('window.ready', null, { timeout: 120000 });
    return p;
  }
  async function shoot(p, t, file) {
    await p.evaluate(t => window.renderFrame(t), t);
    const data = await p.evaluate(() => document.getElementById('c').toDataURL('image/jpeg', 0.93));
    fs.writeFileSync(file, Buffer.from(data.split(',')[1], 'base64'));
  }
  if (preview.length) {
    fs.mkdirSync(dir + '/prev3d', { recursive: true });
    const p = await page();
    for (const t of preview) await shoot(p, t, `${dir}/prev3d/t${t.toFixed(2).padStart(5, '0')}.jpg`);
    await b.close(); return;
  }
  const src = fs.readFileSync(dir + '/scene3d.js', 'utf8');
  const DUR = parseFloat(src.match(/export const DUR\s*=\s*([\d.]+)/)[1]);
  const N = Math.round(DUR * FPS);
  fs.mkdirSync(dir + '/raw', { recursive: true });
  let next = 0, done = 0; const t0 = Date.now();
  // one browser per worker: each gets its own (software) GPU process, so workers really run in parallel
  await Promise.all(Array.from({ length: workers }, async (_, wi) => {
    const br = wi === 0 ? b : await chromium.launch(ARGS); if (wi) browsers.push(br);
    const p = await page(br);
    while (true) {
      const fi = next++; if (fi >= N) break;
      const f = `${dir}/raw/f${String(fi).padStart(5, '0')}.jpg`;
      if (!fs.existsSync(f)) await shoot(p, fi / FPS, f);
      if (++done % 150 === 0) console.log(done, '/', N, ((Date.now() - t0) / 1000).toFixed(0) + 's');
    }
  }));
  for (const br of browsers) await br.close();
})();
