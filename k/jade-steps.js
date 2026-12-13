// Presentation only: app.js still handles validation, submission and tracking.
(() => {
  'use strict';
  const root = document.getElementById('application');
  const find = selector => root.querySelector(selector);
  const form = find('#lead-form');
  const amount = find('#amount-editor');
  const identity = find('.identity-fields');
  const fields = [find('#name'),find('#age'),find('#phone')];
  const warning = find('.warning-fieldset');
  const actions = find('.form-submit');
  const submit = find('#next');
  const back = find('#back');
  const answer = () => find('input[name="warning_account"]:checked');
  const last = fields.length + 1;
  let step = 0;

  function make(tag, cls, label) {
    const node = document.createElement(tag);
    node.className = cls;
    if (label) node.textContent = label;
    return node;
  }

  const banner = make('div','entry-banner');
  banner.append(find('.bar'),find('.application-heading'));
  root.prepend(banner);
  const meter = make('div','entry-meter');
  const caption = make('span','entry-state');
  caption.setAttribute('aria-live','polite');
  const track = make('div','entry-track');
  track.setAttribute('aria-hidden','true');
  const ticks = Array.from({length:last+1}, () => make('i',''));
  track.append(...ticks);
  meter.tabIndex = -1;
  meter.append(caption,track);
  form.prepend(meter);
  const previous = make('button','entry-prev','上一步');
  const advance = make('button','primary entry-advance','下一步');
  previous.type = advance.type = 'button';
  previous.dataset.prev = advance.dataset.advance = '';
  actions.prepend(previous, advance);

  function go(index, focus=true) {
    step = Math.min(last, Math.max(index,0));
    root.dataset.phase = String(step);
    caption.textContent = '第 '+(step+1)+' 題 / 共 '+(last+1)+' 題';
    ticks.forEach((tick,i) => tick.classList.toggle('ticked',i<=step));
    amount.hidden = step!==0;
    amount.open = step===0;
    identity.hidden = step===0 || step===last;
    fields.forEach((field,i) => { field.closest('label').hidden = step!==i+1; });
    warning.hidden = step!==last;
    previous.hidden = step===0;
    advance.hidden = step===last;
    submit.hidden = step!==last;
    actions.classList.toggle('has-prev',step>0);
    if (!focus) return;
    window.scrollTo(0,0);
    const input = fields[step-1];
    if (input) input.focus();
    else meter.focus({preventScroll:true});
  }

  function forward() {
    if (step===last) return;
    const input = fields[step-1];
    if (input) {
      const value = input.value.trim();
      let message = '';
      if (input.name==='age') {
        if (!/^\d{1,3}$/.test(value) || +value < 18 || +value > 100) message = '請填寫正確年齡。';
      } else if (!value) {
        message = input.name==='phone' ? '請填寫手機號碼。' : '請填寫本人真實姓名。';
      }
      if (message) {
        find('[data-error-for="'+input.name+'"]').textContent = message;
        input.classList.add('invalid');
        input.setAttribute('aria-invalid','true');
        input.focus();
        return;
      }
    }
    go(step+1);
  }

  previous.addEventListener('click',()=>go(step-1));
  advance.addEventListener('click',forward);
  // The K handler shows its own eligibility message once a choice is made.
  warning.addEventListener('change',()=>{
    if (answer()) find('[data-error-for="warning_account"]').textContent = '';
  });
  document.getElementById('apply').addEventListener('click',()=>go(0,false));
  form.addEventListener('keydown',event=>{
    if (event.key!=='Enter' || !fields.includes(event.target)) return;
    event.stopPropagation();
    if (event.isComposing) return;
    event.preventDefault();
    forward();
  },true);
  form.addEventListener('submit',event=>{
    if (root.hidden || step!==last) {
      event.preventDefault();
      event.stopImmediatePropagation();
      if (!root.hidden) forward();
    }
  },true);
  // Expose any field flagged by the original validator, even after autofill.
  form.addEventListener('submit',()=>{
    if (root.hidden) return;
    const invalid = fields.findIndex(input=>input.classList.contains('invalid'));
    if (invalid!==-1) go(invalid+1);
    else if (answer()?.value!=='非警示戶') (answer() || find('[name="warning_account"]')).focus();
  });
  new MutationObserver(()=>{
    const pending = submit.disabled && answer()?.value!=='警示戶';
    form.setAttribute('aria-busy',String(pending));
    form.inert = pending;
    back.disabled = previous.disabled = pending;
  }).observe(submit,{attributes:true,attributeFilter:['disabled']});
  go(0,false);
})();
