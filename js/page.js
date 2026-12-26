// Scrolling from the dial into the close-up, light on the brass, the screen waking up, and the change of page.
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)'), wide = matchMedia('(min-width: 900px) and (min-aspect-ratio: 1/1) and (min-height: 600px) and (max-height: 1600px)');
  const root = document.documentElement, stage = document.querySelector('.stage-1'), first = document.querySelector('.first'), sign = document.querySelector('.sign'), edge = document.querySelector('.edge');
  const top = document.querySelector('.top');
  let ticking = false; const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const paint = () => {
    ticking = false; if (top) document.body.classList.toggle('reading', top.getBoundingClientRect().bottom < innerHeight * .6); // Safari colours its bars from this
    if (still.matches) return;
    if (stage) {
      const p = wide.matches ? clamp(scrollY / (stage.offsetHeight - innerHeight)) : clamp(scrollY / (first.offsetHeight - innerHeight * .3));
      if (p !== paint.p) { paint.p = p; first.style.setProperty('--p', p.toFixed(4)); first.classList.toggle('past', wide.matches && p > .24); first.classList.toggle('gone', wide.matches && p > .62); dispatchEvent(new CustomEvent('dial-scroll', { detail: p })); }
    }
    if (sign) { const b = sign.getBoundingClientRect(); sign.style.setProperty('--s', clamp((innerHeight - b.top) / (innerHeight + b.height)).toFixed(4)); }
  };
  const ask = () => { if (!ticking) { ticking = true; requestAnimationFrame(paint); } };
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); paint();
  // On the career page the light on the brass follows the mouse.
  if (root.classList.contains('career') && matchMedia('(hover: hover)').matches) document.querySelector('.top').addEventListener('pointermove', e => { if (!still.matches) edge.style.setProperty('--x', (e.clientX / innerWidth * 100).toFixed(1) + '%'); });
  const seen = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) { e.target.classList.add('awake'); seen.unobserve(e.target); } }), { threshold: .35 });
  document.querySelectorAll('.monitor').forEach(m => seen.observe(m));
  // Home and Career share the brass: the dial becomes the close-up, and back.
  const dial = document.getElementById('dial'), name = v => { if (dial && scrollY < innerHeight * .5) dial.style.viewTransitionName = v; };
  const quiet = v => { v.ready.catch(() => { }); v.updateCallbackDone.catch(() => { }); return v.finished.catch(() => { }); };   // a skipped transition is not an error
  addEventListener('pageswap', e => { if (e.viewTransition) { name('brass'); quiet(e.viewTransition).then(() => name('')); } });
  addEventListener('pagereveal', e => { if (e.viewTransition) { root.classList.remove('opening'); name('brass'); quiet(e.viewTransition).then(() => name('')); } });
})();
