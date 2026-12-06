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

const comparisonButtons = document.querySelectorAll('[data-mode]');
function selectMode(mode) {
  for (const button of comparisonButtons) {
    const selected = button.dataset.mode === mode;
    button.setAttribute('aria-pressed', String(selected));
    document.getElementById(button.getAttribute('aria-controls')).hidden = !selected;
  }
}
for (const button of comparisonButtons) {
  button.addEventListener('click', () => selectMode(button.dataset.mode));
}
selectMode('sin');

const calculator = document.querySelector('.calc');
const formatter = new Intl.NumberFormat('es-AR', {maximumFractionDigits: 1});
function updateEstimate() {
  const [queries, minutes, percent] = Array.from(calculator.querySelectorAll('input'), input => {
    document.getElementById(input.id + '-valor').value = input.value;
    return Number(input.value);
  });
  const hours = queries * minutes * 26 / 60;
  document.getElementById('total').textContent = formatter.format(hours) + ' h';
  document.getElementById('saved').textContent = formatter.format(hours * percent / 100) + ' h';
}
calculator.addEventListener('input', updateEstimate);
updateEstimate();
document.body.classList.add('enhanced');

if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.animate([{transform:'translateY(12px)', opacity:.8}, {transform:'none', opacity:1}], {duration:420, easing:'ease-out'});
        observer.unobserve(entry.target);
      }
    }
  });
  for (const item of document.querySelectorAll('.ticket, .orbit, .statement, .chat, .audience article, .plans article')) observer.observe(item);
}
