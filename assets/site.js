(() => {
  const viewer = document.querySelector('.viewer');
  const stage = viewer.querySelector('.viewer-stage');
  const enlarged = stage.querySelector('img');
  const heading = viewer.querySelector('h2');
  const sizeButton = viewer.querySelector('.viewer-size');
  let opener;

  function setSize(actual) {
    stage.classList.toggle('actual-size', actual);
    sizeButton.setAttribute('aria-pressed', String(actual));
    sizeButton.textContent = actual ? 'Ajustar a pantalla' : 'Tamaño real';
    stage.scrollTo(0, 0);
  }

  document.querySelectorAll('.image-preview').forEach(button => {
    button.addEventListener('click', () => {
      const source = button.querySelector('img');
      opener = button;
      heading.textContent = source.alt;
      enlarged.alt = source.alt;
      enlarged.src = source.src;
      setSize(false);
      viewer.showModal();
    });
  });
  sizeButton.addEventListener('click', () => setSize(!stage.classList.contains('actual-size')));
  viewer.querySelector('.viewer-close').addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', event => {
    if (event.target !== viewer) return;
    const bounds = viewer.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) viewer.close();
  });
  viewer.addEventListener('close', () => {
    enlarged.removeAttribute('src');
    opener?.focus({preventScroll: true});
  });
})();

if ('IntersectionObserver' in window) {
  const reveal = new IntersectionObserver((entries, observer) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('entered');
      observer.unobserve(entry.target);
    }
  }, {threshold: .12});
  document.querySelectorAll('[data-reveal]').forEach(element => reveal.observe(element));

  const journeyLinks = Array.from(document.querySelectorAll('.journey-nav a'));
  const journey = new IntersectionObserver(entries => {
    const active = entries.find(entry => entry.isIntersecting)?.target;
    if (!active) return;

    for (const link of journeyLinks) {
      if (link.hash === '#' + active.id) link.setAttribute('aria-current', 'step');
      else link.removeAttribute('aria-current');
    }
  }, {rootMargin: '-23% 0px -60% 0px'});
  journeyLinks.forEach(link => journey.observe(document.querySelector(link.hash)));
}
