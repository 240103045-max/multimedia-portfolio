export function mountAnimations(signal, playIntro) {
  const gsap = window.gsap;
  if (!gsap) return;

  const context = gsap.context(() => {
    if (playIntro) {
      gsap.timeline({ defaults: { ease: 'power3.out' } })
        .from('.greeting', { opacity: 0, y: 9, duration: .43 })
        .from('.title-mask > span', { yPercent: 115, duration: .94, stagger: .105 }, '-=.32')
        .from('.intro-copy', { opacity: 0, y: 14, duration: .6 }, '-=.59')
        .from('.specimen', { opacity: 0, y: 20, duration: .85 }, '-=.64');
    }

    if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const button = document.querySelector('[data-magnetic]');
    const arrow = button.querySelector('span');
    const moveX = gsap.quickTo(arrow, 'x', { duration: .35, ease: 'power3.out' });
    const moveY = gsap.quickTo(arrow, 'y', { duration: .35, ease: 'power3.out' });
    button.addEventListener('pointermove', (event) => {
      const rect = button.getBoundingClientRect();
      moveX((event.clientX - rect.left - rect.width / 2) * .095);
      moveY((event.clientY - rect.top - rect.height / 2) * .24);
    }, { signal });
    button.addEventListener('pointerleave', () => {
      moveX(0);
      moveY(0);
    }, { signal });

    const specimen = document.querySelector('.specimen');
    const shift = gsap.quickTo(specimen, 'y', { duration: .42, ease: 'power2.out' });
    const parallax = () => shift(Math.min(window.scrollY * .048, 26));
    window.addEventListener('scroll', parallax, { passive: true, signal });
  });
  signal.addEventListener('abort', () => context.revert(), { once: true });
}
