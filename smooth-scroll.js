/* Smooth, inertial page scrolling (Lenis). Native scroll on touch devices.
   Deliberately NOT disabled for prefers-reduced-motion: Windows reports "reduce" whenever
   "Animation effects" is off, which silently killed the effect for the site owner. */
(() => {
  if (typeof Lenis === "undefined") return;

  const lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    wheelMultiplier: 1,
  });
  window.lenis = lenis;

  const raf = (time) => { lenis.raf(time); requestAnimationFrame(raf); };
  requestAnimationFrame(raf);

  // in-page links (#playlist, #top …) glide with the same easing, below the fixed header
  const headerH = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) || 0;
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute("href");
    if (id === "#") return;
    const target = id === "#top" ? 0 : document.querySelector(id);
    if (target === null) return;
    e.preventDefault();
    lenis.scrollTo(target, { offset: target === 0 ? 0 : -headerH() });
    history.replaceState(null, "", id);
  });
})();
