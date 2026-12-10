/* Highlights the current section in the left-hand contents list. */
(() => {
  const links = [...document.querySelectorAll('.toc a')];
  if (!links.length || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      links.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === `#${en.target.id}`));
    });
  }, { rootMargin: '-80px 0px -70% 0px' });
  links.forEach((a) => {
    const el = document.querySelector(a.getAttribute('href'));
    if (el) io.observe(el);
  });
})();
