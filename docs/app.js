/* The Living Bestiary: scroll-driven animation using only transform/opacity.
   Motion can be switched off with the button; prefers-reduced-motion starts it off. */
(() => {
  const root = document.documentElement;
  const fill = document.querySelector('.ribbon-fill');
  const visible = new Set();
  let queued = false;
  window.__lbFrames = 0;
  function schedule() { if (!queued) { queued = true; requestAnimationFrame(frame); } }
  const btn = document.querySelector('.motion-toggle');
  const label = btn.querySelector('.mt-label');
  const mq = matchMedia('(prefers-reduced-motion: reduce)');
  const stored = () => { try { return localStorage.getItem('lb-motion'); } catch (e) { return null; } };
  const motionOn = () => !root.classList.contains('motion-off');
  function apply(on, persist) {
    root.classList.toggle('motion-off', !on);
    btn.setAttribute('aria-pressed', String(on));
    label.textContent = on ? 'Motion: on' : 'Motion: off';
    if (persist) { try { localStorage.setItem('lb-motion', on ? 'on' : 'off'); } catch (e) {} }
    if (on) schedule();
  }
  apply(stored() === 'on' ? true : stored() === 'off' ? false : !mq.matches, false);
  btn.addEventListener('click', () => apply(!motionOn(), true));
  mq.addEventListener?.('change', e => { if (stored() === null) apply(!e.matches, false); });

  // Reveal + drop-cap bloom when entering the viewport.
  const io = new IntersectionObserver(entries => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add('seen'); io.unobserve(e.target); }
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));

  // Track which entries are near the viewport; only those get per-frame updates.
  const entries = [...document.querySelectorAll('.entry')];
  const vis = new IntersectionObserver(list => {
    for (const e of list) e.isIntersecting ? visible.add(e.target) : visible.delete(e.target);
    schedule();
  }, { rootMargin: '25% 0px 25% 0px' });
  entries.forEach(el => vis.observe(el));

  function frame() {
    queued = false;
    window.__lbFrames++;
    const vh = innerHeight, max = root.scrollHeight - vh;
    fill.style.setProperty('--scroll', max > 0 ? (scrollY / max).toFixed(4) : '0');
    if (!motionOn()) return;
    for (const el of visible) {
      const r = el.getBoundingClientRect();
      // 0 when the entry's top meets the bottom of the screen, 1 when its bottom leaves the top.
      const p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
      el.style.setProperty('--p', p.toFixed(4));
    }
  }
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule);
  schedule();
})();
