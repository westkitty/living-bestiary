// Checks every citation and image-source link in src/data.json.
// Tries HEAD, then GET; records status, final URL and whether the host bot-blocks (401/403/429/503 challenge).
import fs from 'node:fs';
const data = JSON.parse(fs.readFileSync(new URL('../src/data.json', import.meta.url)));
const links = [];
for (const c of data.creatures) {
  for (const s of c.sources) links.push({ creature: c.name, kind: 'citation', label: s.label, url: s.url });
  if (c.pd) links.push({ creature: c.name, kind: 'image-source', label: c.pd.title, url: c.pd.page });
  if (c.linkOnly) links.push({ creature: c.name, kind: 'linked-image', label: c.linkOnly.title, url: c.linkOnly.page });
}
for (const s of data.general) links.push({ creature: '(general)', kind: 'citation', label: s.label, url: s.url });
const UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36 LivingBestiaryLinkCheck/1.0';
async function probe(url) {
  for (const method of ['HEAD', 'GET']) {
    try {
      const r = await fetch(url, { method, redirect: 'follow', headers: { 'User-Agent': UA, 'Accept': 'text/html,application/pdf,*/*' }, signal: AbortSignal.timeout(30000) });
      let challenge = false;
      if (method === 'GET' && r.ok) { const t = (await r.text()).slice(0, 4000); challenge = /Checking the security of your connection|Making sure you're not a bot|cf-challenge|Just a moment\.\.\./i.test(t); }
      if (r.ok && !challenge) return { status: r.status, method, final: r.url };
      if (method === 'GET') return { status: r.status, method, final: r.url, challenge };
    } catch (e) { if (method === 'GET') return { status: 0, method, error: String(e.cause?.code || e.message) }; }
  }
}
const out = [];
for (const l of links) { const r = await probe(l.url); const res = { ...l, ...r }; res.result = r.status >= 200 && r.status < 400 && !r.challenge ? 'OK' : ([401, 403, 429, 503].includes(r.status) || r.challenge ? 'BOT-BLOCKED' : 'BROKEN'); out.push(res); console.log(res.result.padEnd(12), r.status, l.url); }
const summary = { checkedAt: new Date().toISOString(), total: out.length, ok: out.filter(x => x.result === 'OK').length, botBlocked: out.filter(x => x.result === 'BOT-BLOCKED').length, broken: out.filter(x => x.result === 'BROKEN').length };
const perEntry = data.creatures.map(c => ({ creature: c.name, citations: out.filter(x => x.creature === c.name && x.kind === 'citation').length, workingCitations: out.filter(x => x.creature === c.name && x.kind === 'citation' && x.result === 'OK').length }));
fs.mkdirSync('test-output', { recursive: true });
fs.writeFileSync('test-output/link-check.json', JSON.stringify({ summary, perEntry, links: out }, null, 2));
console.log(JSON.stringify({ summary, perEntry }, null, 1));
process.exit(summary.broken === 0 && perEntry.every(p => p.workingCitations >= 1) ? 0 : 1);
