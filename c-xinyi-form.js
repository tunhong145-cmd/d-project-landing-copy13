(() => {
  'use strict';
  const form = document.getElementById('lead-form');
  const bands = [...form.querySelectorAll('.bands button')];
  const ticks = [...form.querySelectorAll('.entry-track i')];
  const fields = ['name', 'age', 'phone'].map(id => document.getElementById(id));
  const meter = form.querySelector('.entry-state');
  function updateMeter() {
    const selected = bands.find(b => b.getAttribute('aria-pressed') === 'true');
    const count = Number(!!selected) + fields.filter(el => el.value.trim()).length
                  + Number(!!form.querySelector('input[name="warning_account"]:checked'));
    meter.textContent = '已填 ' + count + ' / 5 項';
    ticks.forEach((tick,i) => tick.classList.toggle('ticked',i < count));
  }
  for (const band of bands) {
    band.addEventListener('click', () => {
      if (form.getAttribute('aria-busy') === 'true') return;
      // Keep reloads, the old entry link and the saved order in agreement.
      const url = new URL(location.href);
      url.searchParams.set('amount', band.dataset.amount);
      try { history.replaceState(history.state, '', url); } catch (_) { /* local file preview */ }
      updateMeter();
    });
  }
  for (const input of fields) {
    input.addEventListener('input', () => {
      input.classList.remove('invalid');
      form.querySelector('[data-error-for="'+input.id+'"]').textContent = '';
    });
  }
  form.addEventListener('input',updateMeter);
  form.addEventListener('change',updateMeter);
  window.addEventListener('pageshow',updateMeter);
  updateMeter();
})();
