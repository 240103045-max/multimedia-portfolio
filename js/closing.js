for (const section of document.querySelectorAll('.opening, .closing')) {
  const button = section.querySelector('button');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = false;
  let visible = false;
  let frame = 0;

  function update() {
    frame = 0;
    const rect = section.getBoundingClientRect();
    if (section.id !== 'contact') {
      const scrolled = Math.min(1, Math.max(0, -rect.top / rect.height));
      section.style.setProperty('--radius', 124 + 220 * scrolled ** 2 + '%');
      return;
    }
    const progress = Math.max(0, Math.min(1, (innerHeight - rect.top) / Math.min(innerHeight, rect.height)));
    const remaining = (1 - progress) ** 2;
    section.style.setProperty('--curve', .24 + .76 * remaining);
    section.style.setProperty('--lift', -Math.min(125, rect.height * .19) * remaining + 'px');
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }

  function sync() {
    button.hidden = reduced.matches;
    const active = visible && !paused && !reduced.matches;
    section.classList.toggle('moving', active);
    if (active) {
      window.addEventListener('scroll', schedule, { passive: true });
      window.addEventListener('resize', schedule);
      schedule();
    } else {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      cancelAnimationFrame(frame);
      frame = 0;
      section.style.removeProperty('--radius');
      section.style.removeProperty('--lift');
      section.style.removeProperty('--curve');
    }
  }

  button.addEventListener('click', () => {
    paused = !paused;
    button.textContent = paused ? 'Resume motion' : 'Pause motion';
    sync();
  });
  reduced.addEventListener('change', sync);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }, { rootMargin: '80px' }).observe(section);
}
