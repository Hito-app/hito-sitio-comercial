import {offerFor} from './offers.mjs';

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

const bundle = document.getElementById('include-ai');
const pesos = new Intl.NumberFormat('es-AR');
const money = amount => '$' + pesos.format(amount) + ' ARS';
const cards = document.querySelectorAll('.plans article');

function updateBundle() {
  for (const card of cards) {
    const {plan} = card.querySelector('.plan-start').dataset;
    const suffix = bundle.checked ? '-ai' : '';
    const monthly = offerFor(plan, 'mensual' + suffix);
    const annual = offerFor(plan, 'anual' + suffix);
    card.querySelector('.price').textContent = '$' + pesos.format(monthly.amount);
    card.querySelector('.price + small').textContent = monthly.ai ? 'ARS por mes con WhatsApp AI' : 'ARS por mes';
    card.querySelector('.annual').textContent = 'Licencia anual · ' + money(annual.amount) + ' por año';
  }
}
bundle.addEventListener('change', updateBundle);
updateBundle();

const checkout = document.querySelector('.checkout');
const form = document.getElementById('checkout-form');
const options = form.querySelector('.checkout-options');
const status = form.querySelector('.checkout-status');
const fallback = checkout.querySelector('.checkout-fallback');
let activePlan;
let submitting = false;

for (const trigger of document.querySelectorAll('.plan-start')) {
  trigger.addEventListener('click', () => {
    if (submitting) return;
    activePlan = trigger.dataset.plan;
    checkout.querySelector('h2 span').textContent = activePlan;
    status.textContent = '';
    fallback.hidden = true;
    options.replaceChildren();

    for (const option of ['mensual', 'mensual-ai', 'anual', 'anual-ai']) {
      const {annual, ai, amount} = offerFor(activePlan, option);
      const button = document.createElement('button');
      button.type = 'submit';
      button.name = 'option';
      button.value = option;
      button.className = 'checkout-offer';
      const label = document.createElement('strong');
      label.textContent = 'Contratá ' + activePlan + (ai ? ' + WhatsApp AI' : '');
      const price = document.createElement('span');
      price.textContent = money(amount) + (annual ? ' por año' : ' por mes');
      button.append(label, price);
      options.append(button);
    }
    checkout.showModal();
  });
}
checkout.querySelector('.checkout-close').addEventListener('click', () => checkout.close());
form.addEventListener('submit', async event => {
  event.preventDefault();
  if (submitting) return;

  const option = event.submitter?.value;
  const offer = offerFor(activePlan, option);
  if (!offer) return;
  const data = new FormData(form);
  const phone = data.get('phone').trim();
  const digits = phone.replace(/\D/g, '');
  if (!data.get('firstName').trim() || !data.get('lastName').trim() ||
      !/^\+?[0-9 ()-]+$/.test(phone) || digits.length < 8 || digits.length > 15) {
    status.textContent = 'Revisá el nombre, el apellido y el número de teléfono.';
    return;
  }

  submitting = true;
  for (const button of options.children) button.disabled = true;
  status.textContent = 'Guardando tus datos para continuar a Mercado Pago…';
  fallback.hidden = true;
  try {
    const response = await fetch('/api/contratacion', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({...Object.fromEntries(data), plan: activePlan, option}),
      signal: AbortSignal.timeout(15000)
    });
    if (!response.ok || (await response.json()).ok !== true) throw new Error('Lead delivery failed');
    status.textContent = 'Te estamos llevando a Mercado Pago.';
    window.location.assign(offer.url);
  } catch {
    status.textContent = 'No pudimos enviar tus datos. Podés reintentar o contactarnos por WhatsApp.';
    fallback.hidden = false;
  } finally {
    submitting = false;
    for (const button of options.children) button.disabled = false;
  }
});

if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const diagram = document.querySelector('.flow-after');
  const seal = diagram.querySelector('.flow-seal');
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    seal.animate(
      [{transform: 'scale(1.18) rotate(-7deg)', opacity: 0.24}, {transform: 'none', opacity: 1}],
      {duration: 600, easing: 'cubic-bezier(.2,.8,.2,1)'}
    );
    diagram.classList.add('flow-connected');
    observer.disconnect();
  }, {threshold: 0.45});
  observer.observe(diagram);
}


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
  for (const item of document.querySelectorAll('.repair-note, .shared-views, .ai-proof, .audience article, .plans article')) observer.observe(item);
}
