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

(() => {
'use strict';
const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const minimal = matchMedia('(prefers-reduced-motion: reduce)');
const icons = {
 mark: '<path fill="currentColor" stroke="none" d="M1 18 7 6h5l-6 12zm8 0 6-12h5l-6 12zM17 18l4-8 2 4-2 4z"/>',
 wallet: '<path d="M20 8V6.5H5a2 2 0 0 1-.4-4L16 1v5M3 5v13a3 3 0 0 0 3 3h14v-4m1-6h-5a3 3 0 1 0 0 6h5z"/><path d="M16 14h.2"/>',
 date: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18M7 15l3 3 6-5"/>',
 purpose: '<path d="m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5"/>',
 down: '<path d="m5 9 7 7 7-7"/>',
 right: '<path d="m9 5 7 7-7 7"/>',
 signal:'<path d="M2 13h5l3-8 4 14 3-8 2 2h3"/>',
 arrow:'<path d="M2 12h19M14 5l7 7-7 7"/>',
 close:'<path d="m6 6 12 12M6 18 18 6"/>'
};
for(const node of $$('[data-icon]')){
 node.setAttribute('aria-hidden','true');
 node.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+icons[node.dataset.icon]+'</svg>';
}

// Fine line screen prints on the monthly quote.
function decorate(){
 const lines=[];
 for(let i=0;i<33;i++){
  const p=i/32;
  const path='M80 132 Q172 '+(42+84*p)+' 258 '+(102+47*p)+' T370 '+(9-124*p);
  lines.push('<path d="'+path+'"/>');
 }
 $('.engraving').innerHTML='<svg viewBox="0 0 340 110" preserveAspectRatio="none" fill="none" stroke="currentColor" stroke-width=".62">'+lines.join('')+'</svg>';
}
decorate();
// Format the quote after the original C calculator has updated it.
const range=$('#amount');
let frame, current;
function setCurrency(node,value){
 const currency=document.createElement('small');
 currency.textContent='NT$';
 node.replaceChildren(currency,document.createTextNode(' '+value));
}
function update(first){
 const progress=(range.valueAsNumber-Number(range.min))/(Number(range.max)-Number(range.min));
 range.style.setProperty('--progress',progress*100+'%');
 document.body.style.setProperty('--position',progress);
 range.setAttribute('aria-valuetext','新台幣 '+range.valueAsNumber.toLocaleString('zh-TW')+' 元');
 setCurrency($('#amount-value'),range.valueAsNumber.toLocaleString('zh-TW'));
 const dst=$('#payment');
 const value=Number(dst.textContent.replace(/[^0-9]/g,''));
 cancelAnimationFrame(frame);
 const start=current??value, time=performance.now();
 function roll(now){
   const t=first||minimal.matches?1:Math.min(1,Math.max(0,(now-time)/240));
   current=start+(value-start)*(1-Math.pow(1-t,3));
   setCurrency(dst,Math.round(current).toLocaleString('zh-TW'));
   if(t<1)frame=requestAnimationFrame(roll);
 }
 roll(time);
 if(!first)document.dispatchEvent(new CustomEvent('reprice',{detail:{progress}}));
}
range.addEventListener('input',()=>update(false));
for(const b of $$('[data-term]'))b.addEventListener('click',()=>{
 update(false);
 if(!minimal.matches&&b.animate){
  b.animate([{transform:'scale(.92)'},{transform:'scale(1.04)'},{transform:'none'}],{duration:290});
  $('.engraving').animate([{translate:'0 0'},{translate:'-2% -8%'},{translate:'0 0'}],{duration:550});
 }
});
update(true);
for(const [id,selector] of [['#costs','#detail'],['#uses','#purpose']]){
 const modal=$(id);
 const close=()=>modal.close?modal.close():modal.removeAttribute('open');
 $(selector).onclick=()=>modal.showModal?modal.showModal():modal.setAttribute('open','');
 modal.querySelector('.dialog-head button').onclick=close;
 modal.addEventListener('click',e=>{
  if(e.target!==modal)return;
  const box=modal.getBoundingClientRect();
  if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)close();
 });
 for(const choice of modal.querySelectorAll('.purposes button')){
  choice.addEventListener('click',()=>{$('#purpose-value').textContent=choice.textContent;close()});
 }
}
const sparkles=[[77,13],[70,39],[85,52],[55,71],[91,68]];
for(const [i,[x,y]] of sparkles.entries()){
 const a=document.createElement('i');
 a.style.cssText='left:'+x+'%;top:'+y+'%;width:'+(i%2?12:18)+'px;animation-delay:'+(-.63*i)+'s;animation-duration:'+(3.3+i*.42)+'s';
 $('.motes').append(a);
}
const hero=$('.intro-module'), art=$('.art');
hero.addEventListener('pointermove',e=>{
 if(minimal.matches)return;
 const b=hero.getBoundingClientRect();
 art.style.setProperty('--parallax-x',3.5*((e.clientX-b.left)/b.width-.5)+'px');
 art.style.setProperty('--parallax-y',3*((e.clientY-b.top)/b.height-.5)+'px');
});
hero.addEventListener('pointerleave',()=>{art.style.removeProperty('--parallax-x');art.style.removeProperty('--parallax-y')});
let light;
document.addEventListener('reprice',()=>{
 if(minimal.matches||!art.animate)return;
 light?.cancel();
 light=$('.lustre').animate([{translate:'-110% 0'},{translate:'120% 0'}],{duration:830,easing:'ease-out'});
});
})();
