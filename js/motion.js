// Scroll reveal: titles and cards fade up as they come into view, staggered within a row.
// Re-runs whenever app.js redraws #app.
(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  document.documentElement.classList.add('motion');

  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-in');
      io.unobserve(e.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  function scan() {
    document.querySelectorAll('#app .section-title, #app .card, #app .category-header, #app .case-detail-header, #app .page-hero, #app .section-head').forEach((el) => {
      if (el.dataset.mo) return;
      el.dataset.mo = '1';
      const i = Array.prototype.indexOf.call(el.parentElement.children, el);
      el.style.setProperty('--mo-delay', Math.min(i, 6) * 80 + 'ms');
      io.observe(el);
    });
  }

  new MutationObserver(scan).observe(document.getElementById('app'), { childList: true, subtree: true });
  scan();
})();
