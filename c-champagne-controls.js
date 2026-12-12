(function () {
  'use strict';
  var amount = document.getElementById('amount');
  var terms = Array.from(document.querySelectorAll('[data-term]'));
  var purposes = Array.from(document.querySelectorAll('.purposes button'));
  var selectedTerm = 60;
  var rates = {24:.035,36:.03,60:.025,84:.02,120:.015,144:.015,180:.015,240:.015,300:.015,360:.015};
  var bands = [
    {end:200000,value:'10萬-20萬',mid:150000},
    {end:300000,value:'20萬-30萬',mid:250000},
    {end:500000,value:'30萬-50萬',mid:400000},
    {end:1000000,value:'50萬-100萬',mid:750000}
  ];
  var trackingKeys = ['utm_source','utm_medium','utm_campaign','utm_content','utm_term','source','fbclid','ttclid',
    'campaign_id','adset_id','ad_id','ad_name','placement','site_source_name'];
  var incoming = new URLSearchParams(location.search);
  var legacyKey = 'd_project_c_selected_amount';
  var preciseKey = 'd_project_c_copper_calc_amount';

  function load(key) {
    try { return sessionStorage.getItem(key) || ''; } catch (_) { return ''; }
  }
  function save(key,value) {
    try { sessionStorage.setItem(key,value); } catch (_) { /* URL is sufficient. */ }
  }
  function bandFor(value) { return bands.find(function (band) { return value <= band.end; }) || bands[3]; }
  function money(value) { return 'NT$ ' + Math.max(0,Math.round(value)).toLocaleString('zh-TW'); }
  var fromLink = bands.find(function (band) { return band.value === incoming.get('amount'); });
  var savedBand = bands.find(function (band) { return band.value === load(legacyKey); });
  var precise = Number(load(preciseKey));
  var validPrecise = Number.isInteger(precise) && precise >= 100000 && precise <= 1000000 && precise % 50000 === 0;
  if (fromLink) amount.value = fromLink.mid;
  else if (validPrecise && (!savedBand || bandFor(precise) === savedBand)) amount.value = precise;
  else if (savedBand) amount.value = savedBand.mid;

  function render() {
    var principal = Number(amount.value);
    var rate = rates[selectedTerm];
    var monthlyRate = rate / 12;
    var payment = principal * monthlyRate / (1 - Math.pow(1 + monthlyRate,-selectedTerm));
    document.getElementById('amount-value').textContent = money(principal);
    document.getElementById('payment').textContent = money(payment);
    document.getElementById('rate').textContent = (rate * 100).toFixed(1) + '%';
    document.getElementById('total').textContent = money(payment * selectedTerm);
    document.getElementById('interest').textContent = money(payment * selectedTerm - principal);
  }
  amount.addEventListener('input',render);
  terms.forEach(function (button) {
    var term = Number(button.dataset.term);
    button.setAttribute('aria-pressed',String(term === selectedTerm));
    button.addEventListener('click',function () {
      selectedTerm = term;
      terms.forEach(function (item) {
        item.classList.toggle('selected',item === button);
        item.setAttribute('aria-pressed',String(item === button));
      });
      render();
    });
  });
  purposes.forEach(function (button) {
    button.setAttribute('aria-pressed',String(button.classList.contains('selected')));
    button.addEventListener('click',function () {
      purposes.forEach(function (item) {
        item.classList.toggle('selected',item === button);
        item.setAttribute('aria-pressed',String(item === button));
      });
    });
  });
  document.getElementById('apply').addEventListener('click',function () {
    var band = bandFor(Number(amount.value));
    save(preciseKey,amount.value);
    save(legacyKey,band.value);
    var target = new URL('apply.html',location.href);
    trackingKeys.forEach(function (key) {
      var value = incoming.get(key);
      if (value) target.searchParams.set(key,value);
    });
    target.searchParams.set('amount',band.value);
    target.searchParams.set('v','2026072703');
    location.assign(target.href);
  });
  render();
}());

;
// Local display of user-supplied records, not a live feed or an approval notification.
// Relative times were supplied at this fixed instant. Never reset ages on page load.
(()=>{'use strict';
 const suppliedAt=Date.parse('2026-10-29T03:52:58Z');
 const records=[['臺北市','陳*華',50,2],['臺中市','黃*婷',80,5],['桃園市','李*傑',30,8],['新竹市','劉*宇',45,12],['彰化縣','王*志',60,14],['屏東縣','楊*雅',90,15],['苗栗縣','蔡*明',100,1]];
 const card=document.querySelector('.application-notice'),calculator=document.getElementById('calculator'),reduced=matchMedia('(prefers-reduced-motion: reduce)');let index=0,timer;
 function ageLabel(createdAt){const minutes=Math.floor((Date.now()-createdAt)/60000);if(minutes<0)return'已完成申請';if(minutes<1)return'剛剛完成申請';if(minutes<60)return minutes+'分鐘前完成申請';if(minutes<1440)return Math.floor(minutes/60)+'小時前完成申請';return Math.floor(minutes/1440)+'天前完成申請';}
 function hide(){card.classList.remove('is-visible');}
 function allowed(){return!document.hidden&&!calculator.hidden;}
 function show(){if(!allowed())return;const [city,name,amount,minutesAgo]=records[index],createdAt=suppliedAt-minutesAgo*60000;document.getElementById('notice-city').textContent=city;document.getElementById('notice-name').textContent=name;document.getElementById('notice-amount').textContent=amount;const time=document.getElementById('notice-time');time.textContent=ageLabel(createdAt);time.title=new Date(createdAt).toLocaleString('zh-TW',{timeZone:'Asia/Taipei'});card.classList.add('is-visible');if(!reduced.matches)timer=setTimeout(()=>{hide();index=(index+1)%records.length;timer=setTimeout(show,2600);},4200);}
 function restart(){clearTimeout(timer);hide();if(!allowed())return;if(reduced.matches){show();return;}timer=setTimeout(show,900);}
 document.addEventListener('visibilitychange',restart);new MutationObserver(restart).observe(calculator,{attributes:true,attributeFilter:['hidden']});reduced.addEventListener('change',restart);window.addEventListener('pagehide',()=>{clearTimeout(timer);hide();});window.addEventListener('pageshow',restart);restart();
})();

;
// Presentation only. Shared local preview script remains isolated from production.
(()=>{'use strict';const amount=document.getElementById('amount');function paint(){amount.style.setProperty('--fill',((Number(amount.value)-Number(amount.min))/(Number(amount.max)-Number(amount.min))*100)+'%');}amount.addEventListener('input',paint);paint();document.querySelectorAll('.purposes button').forEach(button=>button.addEventListener('click',()=>{document.getElementById('purpose-value').textContent=button.textContent;document.querySelector('.purpose-section').open=false;}));})();
