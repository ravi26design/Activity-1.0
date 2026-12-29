/* Prototype start: skip sign-up and the first reflection, so the app opens straight on Home */
(function () {
  try {
    if (!S.onboarded) { S.onboarded = true; S.name = S.name || 'John'; }
    if (!S.history || !S.history.length) S.history = [{ date: today(), overall: 57, vals: { meds: 7, cravings: 5, risk: 5, stress: 5, emotions: 5, body: 5, drive: 4 }, raw: {} }];
    if (S.lastCheckin !== today()) S.lastCheckin = today();
    S.firstMonday = null; save();
  } catch (e) { }
})();
/* belt and braces: these actions can never send the user back to sign-up */
window.addEventListener('DOMContentLoaded', function () { try { ['me-logout', 'me-reset', 'me-replay', 'lo-yes'].forEach(function (k) { ACT[k] = function () { }; }); } catch (e) { } });

/* design option switcher (Option 1 / 2 / 3 / Final) for the activity pages */
(function(){
  var KEY='rudra_opt', d=document.documentElement;
  var cur='1'; try{cur=localStorage.getItem(KEY)||'1'}catch(e){}
  d.setAttribute('data-opt',cur);
  var bar=document.createElement('div'); bar.className='opt-bar'; bar.setAttribute('role','tablist');
  bar.innerHTML=[1,2,3,4].map(function(n){return '<button type="button" role="tab" data-o="'+n+'">'+(n===4?'Final':'Option '+n)+'</button>'}).join('');
  function paint(){ var c=d.getAttribute('data-opt'); [].forEach.call(bar.children,function(b){b.setAttribute('aria-selected',b.dataset.o===c)}) }
  bar.addEventListener('click',function(e){var b=e.target.closest('button'); if(!b)return; d.setAttribute('data-opt',b.dataset.o); try{localStorage.setItem(KEY,b.dataset.o)}catch(x){} paint(); theme();
    /* every option starts from the Home page */
    try{ [].slice.call(document.querySelectorAll('.layer')).forEach(function(l){popLayer(l)}); S.cpPos=null; save(); go('home'); }catch(x){} });
  document.body.appendChild(bar); paint();
  function theme(){ try{ applyTheme('light'); }catch(x){} }
  window.addEventListener('load',theme);
})();
