import { state, subscribe } from './state.js';
import { flagSVG, getSize } from './renderer.js';
import { el, langSwitcher } from '../../js/core/ui.js';
import { t, registerMessages, initI18n, onLangChange } from '../../js/core/i18n.js';
import messages from './messages.js';
import step1 from './steps/step1-proportions.js';
import step2 from './steps/step2-regions.js';
import step3 from './steps/step3-region-colors.js';
import step4 from './steps/step4-emblems.js';
import step5 from './steps/step5-emblem-colors.js';
import step6 from './steps/step6-export.js';

registerMessages(messages);   // i testi dell'app vanno registrati prima di disegnare qualsiasi cosa

const STEPS = [step1, step2, step3, step4, step5, step6];
let current = 0;

const $ = id => document.getElementById(id);

// titolo e suggerimento di ogni step: chiavi step.<id>.title e step.<id>.hint (messages.js)
const stepTitle = s => t(`step.${s.id}.title`);

/** Pulsante di navigazione a due righe: azione piccola ("Avanti") + nome del passo di destinazione. Nascosto se non c'è. */
function setNav(btn, action, target, isPrev) {
  btn.hidden = !target;
  if (!target) return;
  const title = stepTitle(target);
  btn.replaceChildren(el('small', {}, action), el('span', {}, isPrev ? `← ${title}` : `${title} →`));
  btn.setAttribute('aria-label', `${action}: ${title}`);
}

function go(i) {
  current = Math.max(0, Math.min(STEPS.length - 1, i));
  const step = STEPS[current];
  $('step-title').textContent = `${current + 1}. ${stepTitle(step)}`;
  $('step-hint').textContent = t(`step.${step.id}.hint`);
  $('step-body').replaceChildren();
  $('preview-extra').replaceChildren();  // area sotto l'anteprima, che uno step può riempire
  step.render($('step-body'), $('preview-extra'));           // ogni step si disegna da solo e modifica lo stato con update()
  refreshPreview();                      // l'anteprima può cambiare da uno step all'altro (etichette)
  setNav($('prev'), t('nav.back'), STEPS[current - 1], true);    // i pulsanti dicono dove portano
  setNav($('next'), t('nav.next'), STEPS[current + 1], false);
  [...$('stepper').children].forEach((b, k) => b.classList.toggle('active', k === current));
}

const buildStepper = () => $('stepper').replaceChildren(...STEPS.map((s, i) =>
  el('button', { type: 'button', onclick: () => go(i) }, `${i + 1}. ${stepTitle(s)}`)));
$('prev').onclick = () => go(current - 1);
$('next').onclick = () => go(current + 1);

function refreshPreview() {
  const { W, H } = getSize(state);
  $('preview').style.setProperty('--flag-ratio', W / H);   // serve al CSS per far riempire l'anteprima
  // gli step che lo chiedono (showRegionLabels) vedono i nomi delle regioni sopra la bandiera
  $('preview').innerHTML = flagSVG(state, { labels: !!STEPS[current].showRegionLabels });
}
subscribe(refreshPreview);

initI18n();
$('lang-switch').append(langSwitcher());
buildStepper();
go(0);
onLangChange(() => { buildStepper(); go(current); });   // cambio lingua: ridisegna barra degli step, step corrente e anteprima
