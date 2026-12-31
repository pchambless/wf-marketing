// Retakes the marketing site's app screenshots from the Demo Account on local dev. Read-only: opens pages and reports, saves nothing.
//   node scripts/retake-screenshots.mjs [name ...]              replaces the picture in site/features/<name>/images/
//   node scripts/retake-screenshots.mjs --out <dir> [name ...]  writes <dir>/<name>.png instead, for a look first
// Needs wf-server on localhost:3001 and the demo Chrome window, signed in to Demo Account:
//   google-chrome --user-data-dir=$HOME/.cache/wf-help-take-chrome --remote-debugging-port=9333 --app=http://localhost:3001/dashboard
// Look at the new pictures before they go live. If a picture's size changes, update its width and height in site/index.html.
import fs from 'node:fs';
import path from 'node:path';

const WIDTH = 700, SCALE = 2;   // a narrow report, so the text still reads at page size
// Shown in the pictures only: the demo kitchen carries a real place's name
const RELABEL = { 'Kitchen Hub - High Ridge': 'Main Street Kitchen' };

const J = JSON.stringify, vis = `(e=>e&&e.getBoundingClientRect().width>0)`;
const btn = t => `[...document.querySelectorAll('button')].find(b=>${vis}(b)&&b.textContent.trim()===${J(t)})`;
const cell = t => `[...document.querySelectorAll('td')].find(c=>${vis}(c)&&c.textContent.trim()===${J(t)})`;
const picker = n => `[...document.querySelectorAll('select')].filter(s=>!s.closest('form')&&!/_dd$/.test(s.id))[${n}]`;

// One story runs through them all: a lot of red peppers, the jelly and hot sauce made from it, and the shops that got them.
// The records live in the live app's Demo Account; dev gets them from its nightly copy.
// app page -> pickers -> row -> (button to the next page) -> report button. `page` also says which app page a picture depends on.
// `until` ends the picture just before the section with that heading. `file` is the picture's name when it is not screenshot.png.
// `screen` takes the app page itself at that width, not a report, with the row picked.
const SHOTS = {
  'ingredient-traceability': { page: 'ingredient-batches', pick: ['Produce', 'Red Peppers'], row: 'RP-261028-1', report: 'Rpt: Ingr Tree' },
  'recalls': { page: 'ingredient-batches', pick: ['Produce', 'Red Peppers'], row: 'RP-261028-1', next: 'Recall', report: 'View Recall Report', until: 'Product Batches and Shipments', file: 'recall-report.png' },
  'production-worksheets': { page: 'product-batches', pick: ['Jellies', 'Hot Pepper Jelly'], row: 'PJ-261103-1', report: 'Rpt: Worksheet' },
  'batch-mapping': { page: 'batch-mapping', pick: ['Jellies', 'Hot Pepper Jelly', 'PJ-261103-1'], row: 'Red Peppers', screen: 1280 },
  'intuitive-interface': { page: 'ingredients', pick: ['Spices'], row: 'Crushed Red Pepper', screen: 1280 },
  'shopping-trips': { page: 'shopping-trips', pick: ['Wed Oct 28, 2026'], row: 'Red Peppers', screen: 1280 },
  'shipments': { page: 'shipments', pick: ['Corner Market', 'Fri Nov 6, 2026'], report: 'Delivery note' },
};

const only = process.argv.slice(2);
const out = only[0] === '--out' ? only.splice(0, 2)[1] : null;
const target = n => out ? path.join(out, `${n}.png`) : path.join(import.meta.dirname, '../site/features', n, 'images', SHOTS[n].file ?? 'screenshot.png');
if (out === undefined || only.some(n => !SHOTS[n])) { console.error(`usage: retake-screenshots.mjs [--out <dir>] [${Object.keys(SHOTS).join('|')}]`); process.exit(2); }

const tabs = await (await fetch('http://127.0.0.1:9333/json/list')).json();
const tab = tabs.find(t => t.type === 'page' && t.url.startsWith('http://localhost:3001'));
if (!tab) throw new Error('no localhost:3001 window on port 9333');
const ws = new WebSocket(tab.webSocketDebuggerUrl);
await new Promise(r => ws.addEventListener('open', r, { once: true }));
let id = 0; const waiting = new Map();
ws.addEventListener('message', e => { const m = JSON.parse(e.data); waiting.get(m.id)?.(m); waiting.delete(m.id); });
const send = (method, params = {}) => new Promise((ok, no) => {
  const i = ++id, t = setTimeout(() => no(new Error(`${method} timed out`)), 10000);
  waiting.set(i, m => { clearTimeout(t); m.error ? no(new Error(m.error.message)) : ok(m.result); });
  ws.send(J({ id: i, method, params }));
});
const run = async expression => (await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result?.value;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const until = async (expr, what) => {
  const end = Date.now() + 8000;
  while (!(await run(`!!(${expr})`))) { if (Date.now() > end) throw new Error(`gave up waiting for ${what}`); await sleep(120); }
};
const idle = `!document.querySelector('.loading-overlay.active')`;

try {
  const account = await run(`document.querySelector('.account-name')?.textContent.trim()`);
  if (account !== 'Demo Account') throw new Error(`the window is in ${account ?? 'no account'}; switch it to Demo Account`);
  if (out) fs.mkdirSync(out, { recursive: true });
  for (const [name, s] of Object.entries(SHOTS).filter(([n]) => !only.length || only.includes(n))) {
    await send('Emulation.clearDeviceMetricsOverride');
    await run(`window.__old=1; location.href='http://localhost:3001/${s.page}'; 1`);
    await until(`!window.__old&&location.pathname==='/${s.page}'&&${picker(0)}`, s.page);
    for (const [n, t] of s.pick.entries()) {
      const match = `(o=>{const x=o.text.trim();return x===${J(t)}||x.endsWith('.'+${J(t)})||x.startsWith(${J(t)}+' ')})`;
      await until(`[...(${picker(n)}?.options||[])].some(${match})&&${idle}`, t);
      await run(`(()=>{const s=${picker(n)},o=[...s.options].find(${match});s.tomselect?s.tomselect.setValue(o.value):(s.value=o.value,s.dispatchEvent(new Event('change',{bubbles:true})))})()`);
    }
    if (s.row) { await until(cell(s.row), s.row); await run(`${cell(s.row)}.click()`); }
    if (s.next) { await until(`${btn(s.next)}&&${idle}`, s.next); await sleep(500); await run(`${btn(s.next)}.click()`); }
    if (s.screen) {
      await sleep(1000);
      await until(idle, `${name} to load`);
      await send('Emulation.setDeviceMetricsOverride', { width: s.screen, height: 700, deviceScaleFactor: SCALE, mobile: false });
      await sleep(200);
      const zoom = s.screen / await run('innerWidth');
      await send('Emulation.setDeviceMetricsOverride', { width: Math.round(s.screen * zoom), height: 700, deviceScaleFactor: SCALE / zoom, mobile: false });
      await sleep(500);
      // customers have no Admin menu, and the signed-in name is nobody's business
      const left = await run(`(()=>{const text=e=>[...e.childNodes].filter(n=>n.nodeType===3).map(n=>n.data).join('').replace(/[^A-Za-z ]/g,'').trim();
        const out=[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='Log Out')??[...document.querySelectorAll('a,input')].find(b=>(b.textContent||b.value).trim()==='Log Out');
        const top=out?.getBoundingClientRect();
        for(const e of document.querySelectorAll('body *')){const r=e.getBoundingClientRect();if(!r.width||!text(e))continue;
          if(text(e)==='Admin'&&r.top<200)e.style.visibility='hidden';
          if(top&&e!==out&&!out.contains(e)&&r.left>innerWidth*.7&&r.right<=top.left&&r.top<top.bottom&&r.bottom>top.top)e.style.visibility='hidden'}
        return !!out})()`);
      if (!left) throw new Error('no Log Out button, so the signed-in name may still show');
      // end just under the lowest thing on the page
      const h = await run(`Math.ceil(Math.max(...[...document.querySelectorAll('table,form')].filter(${vis}).map(t=>t.getBoundingClientRect().bottom)))+16`);
      const { data } = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width: s.screen * zoom, height: h * zoom, scale: 1 } });
      fs.writeFileSync(target(name), Buffer.from(data, 'base64'));
      console.log(`${path.relative('.', target(name))}  ${s.screen * SCALE}x${h * SCALE}  from /${s.page}`);
      continue;
    }
    await until(`${btn(s.report)}&&${idle}`, s.report);
    await sleep(500);
    await run(`${btn(s.report)}.click()`);
    await until(`document.querySelector('#report_modal_body .report')&&document.querySelector('#report_modal_body td')&&${idle}`, `${name} report`);
    await send('Emulation.setDeviceMetricsOverride', { width: WIDTH, height: 1000, deviceScaleFactor: SCALE, mobile: false });
    await sleep(200);
    const zoom = WIDTH / await run('innerWidth');   // the window's own Chrome zoom (often 125%): page px x zoom = capture px
    await send('Emulation.setDeviceMetricsOverride', { width: Math.round(WIDTH * zoom), height: 1000, deviceScaleFactor: SCALE / zoom, mobile: false });
    // lift the report out of its pop-up, and drop what a reader does not need (print button, print time)
    await run(`(()=>{const b=document.querySelector('#report_modal_body');document.body.replaceChildren(b);
      b.style.cssText='max-height:none;overflow:visible;padding:0;width:${WIDTH}px;background:#fff';document.body.style.cssText='margin:0;padding:0;border:0;background:#fff';
      b.querySelectorAll('.header-right').forEach(e=>e.style.visibility='hidden');
      const w=document.createTreeWalker(b,NodeFilter.SHOW_TEXT);for(let t;t=w.nextNode();)for(const [a,c] of Object.entries(${J(RELABEL)}))t.data=t.data.replaceAll(a,c)})()`);
    if (s.until) {
      const cut = await run(`(()=>{const b=document.querySelector('#report_modal_body');
        const h=[...b.querySelectorAll('h1,h2,h3,h4,h5,div,strong')].find(e=>e.textContent.trim()===${J(s.until)});if(!h)return false;
        const y=h.parentElement.getBoundingClientRect().top;b.style.height=(y-b.getBoundingClientRect().top)+'px';b.style.overflow='hidden';return true})()`);
      if (!cut) throw new Error(`no "${s.until}" heading in the ${name} report`);
    }
    await sleep(400);
    const box = await run(`(()=>{const r=document.querySelector('#report_modal_body').getBoundingClientRect();return {x:r.x*${zoom},y:r.y*${zoom},width:r.width*${zoom},height:r.height*${zoom}}})()`);
    const { data } = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { ...box, scale: 1 } });
    fs.writeFileSync(target(name), Buffer.from(data, 'base64'));
    console.log(`${path.relative('.', target(name))}  ${Math.round(box.width * SCALE / zoom)}x${Math.round(box.height * SCALE / zoom)}  from /${s.page}`);
  }
} catch (e) { console.error(`retake-screenshots: ${e.message}`); process.exitCode = 1; }
finally {
  await send('Emulation.clearDeviceMetricsOverride').catch(() => {});
  await run(`location.href='http://localhost:3001/dashboard'; 1`).catch(() => {});
  ws.close();
}
