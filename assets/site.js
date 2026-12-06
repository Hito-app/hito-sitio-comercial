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

const stageLabels = ['Tu bici ingresó al taller.', 'Tu bici está en reparación.', 'Tu bici está lista para retirar.'];
const stageNotice = document.getElementById('stage-notice');
const stageButtons = document.querySelectorAll('[data-stage]');
for (const button of stageButtons) {
  button.addEventListener('click', () => {
    for (const item of stageButtons) item.setAttribute('aria-pressed', String(item === button));
    stageNotice.textContent = stageLabels[Number(button.dataset.stage)];
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.querySelector('.signal-notice').animate(
        [{transform:'translateY(6px)', opacity:0.6}, {transform:'none', opacity:1}],
        {duration:300}
      );
    }
  });
}

const bundle = document.getElementById('include-ai');
const pesos = new Intl.NumberFormat('es-AR', {useGrouping:true});
const planCards = Array.from(document.querySelectorAll('.plans article'), card => ({
  price: card.querySelector('[data-monthly]'),
  link: card.querySelector('.quote-link'),
  baseUrl: card.querySelector('.quote-link').href
}));
function updateBundle() {
  for (const {price, link, baseUrl} of planCards) {
    const total = Number(price.dataset.monthly) + (bundle.checked ? 25000 : 0);
    price.textContent = '$' + pesos.format(total);
    const url = new URL(baseUrl);
    if (bundle.checked) url.searchParams.set('text', url.searchParams.get('text') + ' Incluí el adicional HITO AI para WhatsApp.');
    link.href = url.href;
    price.nextElementSibling.textContent = bundle.checked ? 'ARS por mes con HITO AI' : 'ARS por mes';
  }
}
bundle.addEventListener('change', updateBundle);
updateBundle();
const calculator = document.querySelector('.calc');
const formatter = new Intl.NumberFormat('es-AR', {maximumFractionDigits: 1});
function updateEstimate() {
  const [queries, minutes] = Array.from(calculator.querySelectorAll('input'), input => {
    document.getElementById(input.id + '-valor').value = input.value;
    return Number(input.value);
  });
  const hours = queries * minutes * 26 / 60;
  document.getElementById('total').textContent = formatter.format(hours) + ' h';
  document.getElementById('saved').textContent = formatter.format(hours * 0.8) + ' h';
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
  for (const item of document.querySelectorAll('.signal, .eco-evidence, .ai-proof, .audience article, .plans article')) observer.observe(item);
}
