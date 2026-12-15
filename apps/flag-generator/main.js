import { state, subscribe } from './state.js';
import { flagSVG, getSize } from './renderer.js';
import { el } from '../../js/core/ui.js';
import step1 from './steps/step1-proportions.js';
import step2 from './steps/step2-regions.js';
import step3 from './steps/step3-region-colors.js';
import step4 from './steps/step4-emblems.js';
import step5 from './steps/step5-emblem-colors.js';
import step6 from './steps/step6-export.js';

const STEPS = [step1, step2, step3, step4, step5, step6];
let current = 0;

const $ = id => document.getElementById(id);

function go(i) {
  current = Math.max(0, Math.min(STEPS.length - 1, i));
  const step = STEPS[current];
  $('step-title').textContent = `${current + 1}. ${step.title}`;
  $('step-hint').textContent = step.hint;
  $('step-body').replaceChildren();
  $('preview-extra').replaceChildren();  // area sotto l'anteprima, che uno step può riempire
  step.render($('step-body'), $('preview-extra'));           // ogni step si disegna da solo e modifica lo stato con update()
  refreshPreview();                      // l'anteprima può cambiare da uno step all'altro (etichette)
  $('prev').disabled = current === 0;
  $('next').disabled = current === STEPS.length - 1;
  [...$('stepper').children].forEach((b, k) => b.classList.toggle('active', k === current));
}

$('stepper').append(...STEPS.map((s, i) =>
  el('button', { type: 'button', onclick: () => go(i) }, `${i + 1}. ${s.title}`)));
$('prev').onclick = () => go(current - 1);
$('next').onclick = () => go(current + 1);

function refreshPreview() {
  const { W, H } = getSize(state);
  $('preview').style.setProperty('--flag-ratio', W / H);   // serve al CSS per far riempire l'anteprima
  // gli step che lo chiedono (showRegionLabels) vedono i nomi delle regioni sopra la bandiera
  $('preview').innerHTML = flagSVG(state, { labels: !!STEPS[current].showRegionLabels });
}
subscribe(refreshPreview);
go(0);
