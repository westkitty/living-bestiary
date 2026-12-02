// Builds site/index.html from src/data.json. Run: node src/build.mjs
import fs from 'node:fs';
const root = new URL('..', import.meta.url).pathname;
const data = JSON.parse(fs.readFileSync(root + 'src/data.json', 'utf8'));
const esc = s => String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const margs = [['marg-snail','crawl'],['marg-hare','run'],['marg-dragon','coil'],['marg-bird','flit']];
const artCredit = 'Modern artwork: AI-generated illustration made for this site in 2026 in the manner of a medieval manuscript. It is not a historical image.';

function entry(c, i) {
  const first = c.tradition.trim();
  const letter = first[0];
  const rest = first.slice(1);
  const capColor = i % 2 ? 'red' : 'blue';
  const mL = margs[i % 4], mR = margs[(i + 2) % 4];
  const quote = c.quote ? `
      <blockquote class="quote reveal" ${/[\u3040-\u30ff\u4e00-\u9fff]/.test(c.quote) ? 'lang="' + (c.id==='amabie'?'ja':'zh') + '"' : (c.id==='bishop-fish' ? 'lang="fr"' : '')}>
        <p class="orig">${esc(c.quote)}</p>
        ${c.quoteTr ? `<p class="tr" lang="en">${esc(c.quoteTr)}</p>` : ''}
        <footer lang="en">${esc(c.quoteSrc)}</footer>
      </blockquote>` : `<p class="noquote reveal"><em>${esc(c.noQuote)}</em></p>`;
  const pd = c.pd ? `
      <figure class="pd reveal">
        <img src="assets/${c.pd.file}" alt="${esc(c.pd.title)}" loading="lazy" decoding="async">
        <figcaption><span class="tag hist">Historical image</span> ${esc(c.pd.title)}. <span class="lic">${esc(c.pd.license)}</span>. ${esc(c.pd.credit)}. <a href="${esc(c.pd.page)}" rel="noopener">Source &amp; license</a></figcaption>
      </figure>` : '';
  const link = c.linkOnly ? `<p class="linkonly reveal"><span class="tag hist">Historical image</span> <a href="${esc(c.linkOnly.page)}" rel="noopener">${esc(c.linkOnly.title)}</a></p>` : '';
  const srcs = c.sources.map(s => `<li><a href="${esc(s.url)}" rel="noopener">${esc(s.label)}</a></li>`).join('');
  return `
  <article class="entry" id="${c.id}" data-i="${i}">
    <img class="marg marg-l ${mL[1]}" src="assets/ui/${mL[0]}.webp" alt="" aria-hidden="true" loading="lazy">
    <img class="marg marg-r ${mR[1]}" src="assets/ui/${mR[0]}.webp" alt="" aria-hidden="true" loading="lazy">
    <header class="entry-head">
      <span class="numeral gilt">${c.num}</span>
      <h2>${esc(c.name)}</h2>
      ${c.alt ? `<p class="alt">also ${esc(c.alt)}</p>` : ''}
      <p class="culture">${esc(c.culture)}</p>
    </header>
    <figure class="miniature reveal">
      <div class="frame gilt"><img src="assets/art/${c.id}-600.webp" srcset="assets/art/${c.id}-600.webp 600w, assets/art/${c.id}.webp 1024w" sizes="(max-width: 700px) 92vw, 620px" width="1024" height="768" alt="Modern illustration of ${esc(c.name.replace(/^The /,'the '))} in illuminated-manuscript style" loading="lazy" decoding="async"></div>
      <figcaption><span class="tag modern">Modern artwork</span> AI-generated for this site (2026), painted in a medieval manner. Not a historical image.</figcaption>
    </figure>
    <div class="text">
      <h3 class="rubric">What the tradition says</h3>
      <p class="lead reveal"><span class="dropcap dc-${capColor}" aria-hidden="true"><span class="dc-frame"></span><span class="dc-letter">${esc(letter)}</span></span><span class="sr-only">${esc(letter)}</span>${esc(rest)}</p>
      <h3 class="rubric">Where and when</h3>
      <p class="reveal">${esc(c.where)}</p>
      ${quote}
      <h3 class="rubric">The strange detail</h3>
      <p class="reveal strange">${esc(c.strange)}</p>
      ${pd}${link}
      <details class="cites reveal"><summary>Sources for this entry (${c.sources.length})</summary><ol>${srcs}</ol></details>
    </div>
  </article>`;
}

const toc = data.creatures.map(c => `<li><a href="#${c.id}"><span class="gilt-text">${c.num}</span> ${esc(c.name)}</a> <small>${esc(c.culture.split(/[(,]/)[0].trim())}</small></li>`).join('');
const allSources = data.creatures.map(c => `<li><strong>${c.num}. ${esc(c.name)}</strong><ul>${c.sources.map(s=>`<li><a href="${esc(s.url)}" rel="noopener">${esc(s.label)}</a></li>`).join('')}</ul></li>`).join('');
const general = data.general.map(s=>`<li><a href="${esc(s.url)}" rel="noopener">${esc(s.label)}</a></li>`).join('');
const credits = data.creatures.map(c => {
  let r = `<li><strong>${c.num}. ${esc(c.name)}</strong>: miniature: <em>modern artwork, AI-generated for this site (2026)</em>.`;
  if (c.pd) r += ` Historical image: ${esc(c.pd.title)}. ${esc(c.pd.license)}. ${esc(c.pd.credit)}. <a href="${esc(c.pd.page)}" rel="noopener">Source</a>.`;
  if (c.linkOnly) r += ` Linked (not reproduced): <a href="${esc(c.linkOnly.page)}" rel="noopener">${esc(c.linkOnly.title)}</a>.`;
  return r + '</li>';
}).join('');

const html = `<!doctype html>
<html lang="en" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>The Living Bestiary: twelve lesser-known creatures from real sources</title>
<meta name="description" content="A scroll-driven illuminated manuscript of twelve real but lesser-known creatures from world folklore and medieval bestiaries, each with cited historical sources.">
<meta property="og:title" content="The Living Bestiary">
<meta property="og:description" content="Twelve lesser-known creatures from world folklore and medieval bestiaries, with sources.">
<meta property="og:image" content="assets/art/bonnacon.webp">
<link rel="icon" href="assets/ui/favicon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,400;0,600;1,400&family=UnifrakturMaguntia&family=Cinzel:wght@600&family=Cinzel+Decorative:wght@700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="styles.css">
<script>document.documentElement.classList.remove("no-js");try{var m=localStorage.getItem('lb-motion');if(m==='off'||(m===null&&matchMedia('(prefers-reduced-motion: reduce)').matches))document.documentElement.classList.add('motion-off')}catch(e){}</script>
</head>
<body>
<a class="skip" href="#contents">Skip to contents</a>
<div class="ribbon" aria-hidden="true"><div class="ribbon-fill"></div></div>
<button class="motion-toggle" type="button" aria-pressed="true" title="Turn animation on or off"><span class="mt-icon" aria-hidden="true">✦</span> <span class="mt-label">Motion: on</span></button>
<main class="codex">
  <header class="title-page">
    <p class="incipit">Here begins</p>
    <h1 class="gilt-text">The Living Bestiary</h1>
    <p class="subtitle">Twelve real but lesser-known creatures from world folklore and the medieval bestiaries, told from the sources</p>
    <p class="note">Each entry says what the tradition claims, where and when it comes from, and one strange detail, with a link to the source. The painted miniatures are <strong>modern artwork made for this site</strong>. Historical images are labelled, credited and licensed.</p>
    <nav id="contents" aria-label="Contents">
      <h2 class="rubric center">Contents</h2>
      <ol class="toc">${toc}</ol>
      <p class="toc-extra"><a href="#sources">Sources</a> · <a href="#credits">Image credits</a> · <a href="#method">How this was made</a></p>
    </nav>
  </header>
${data.creatures.map(entry).join('\n')}
  <section class="back-matter" id="sources">
    <h2 class="gilt-text">Sources</h2>
    <p>Every claim above comes from the sources below. Where we quote a translation, the translator is named in the entry. Our own translations are marked.</p>
    <ol class="biblio">${allSources}</ol>
    <h3 class="rubric">General references</h3>
    <ul class="biblio">${general}</ul>
  </section>
  <section class="back-matter" id="credits">
    <h2 class="gilt-text">Image credits</h2>
    <p><strong>All twelve painted miniatures, the illuminated drop-cap frames and the marginal creatures</strong> (snail-knight, trumpeting hare, little dragon, bird on a vine) are <strong>modern artwork, AI-generated for this site in 2026</strong> in imitation of medieval styles. They are not historical images and are not evidence for any tradition.</p>
    <ol class="biblio">${credits}</ol>
    <p>Fonts: EB Garamond, UnifrakturMaguntia and Cinzel, via Google Fonts (SIL Open Font License).</p>
  </section>
  <section class="back-matter" id="method">
    <h2 class="gilt-text">How this was made</h2>
    <p>The creatures and claims were taken only from digitised manuscripts, library and museum collections, scholarly publications and primary texts. Anything we could not source was left out. Each citation link was checked by machine before publishing. A few institutional sites block automated checks; those are marked in the source list and paired with a working copy where one exists.</p>
    <p>Animation uses only transforms and opacity and is triggered as you scroll. Use the <em>Motion</em> button to turn it off. If your device asks for reduced motion, it starts off.</p>
    <p class="colophon">Explicit liber bestiarum.</p>
  </section>
</main>
<script src="app.js" defer></script>
</body>
</html>`;
fs.writeFileSync(root + 'docs/index.html', html);
console.log('built', html.length, 'bytes');
