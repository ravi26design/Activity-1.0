/* Prototype start: skip sign-up and the first reflection, so the app opens straight on Home */
(function () {
  try {
    if (!S.onboarded) { S.onboarded = true; S.name = S.name || 'John'; }
    if (!S.history || !S.history.length) S.history = [{ date: today(), overall: 57, vals: { meds: 7, cravings: 5, risk: 5, stress: 5, emotions: 5, body: 5, drive: 4 }, raw: {} }];
    var __t=''; try{__t=localStorage.getItem('rudra_opt_tab')||''}catch(e){} if(__t==='c'||__t==='n'){ S.cActDone=null; S.cActDone=null; S.lastCheckin=null; S.focusDone=null; S.cpOpened={}; S.cpDrafts={}; } else if(S.lastCheckin !== today()) S.lastCheckin = today();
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
  var TABS=[['1','Option 1','1'],['2','Option 2','2'],['3','Option 3','3'],['l','Lesson Final','4'],['s','Skills Final','4'],['j','Journaling Final','4'],['c','Check + Activity','4']];
  var curTab='l'; try{curTab=localStorage.getItem(KEY+'_tab')||'l'}catch(e){}
  if(curTab==='n') curTab='c'; if(cur!=='4') curTab=cur; d.setAttribute('data-tab',curTab);
  bar.innerHTML=TABS.map(function(t){return '<button type="button" role="tab" data-o="'+t[2]+'" data-t="'+t[0]+'">'+t[1]+'</button>'}).join('');
  function paint(){ var c=d.getAttribute('data-tab'); [].forEach.call(bar.children,function(b){b.setAttribute('aria-selected',b.dataset.t===c)}) }
  bar.addEventListener('click',function(e){var b=e.target.closest('button'); if(!b)return; d.setAttribute('data-opt',b.dataset.o); d.setAttribute('data-tab',b.dataset.t); try{localStorage.setItem(KEY,b.dataset.o); localStorage.setItem(KEY+'_tab',b.dataset.t)}catch(x){} paint(); theme();
    /* every option starts from the Home page */
    try{ [].slice.call(document.querySelectorAll('.layer')).forEach(function(l){popLayer(l)}); S.cpPos=null; if(b.dataset.t==='c'||b.dataset.t==='n'){ S.cActDone=null; S.lastCheckin=null; S.focusDone=null; S.cpOpened={}; S.cpDrafts={}; } save(); go('home'); }catch(x){}
    setTimeout(function(){ if(b.dataset.t==='s'&&window.CP_SKILLS) window.CP_SKILLS(); if(b.dataset.t==='j'&&window.CP_JOURNAL) window.CP_JOURNAL(); if((b.dataset.t==='c'||b.dataset.t==='n')&&window.startCheckin) window.startCheckin(); },350); });
  document.body.appendChild(bar); paint();
  function theme(){ try{ applyTheme('light'); }catch(x){} }
  window.addEventListener('load',theme);
})();
