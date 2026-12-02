/* Unified floating overlay library for Paper 2, Paper 4, and Paper 6. */
(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const shell=$('learning-shell'), panel=$('learning-sidebar'), toggle=$('toggle-navigator');
  const paperSelect=$('paper-select'), backdrop=$('learning-sidebar-backdrop');
  if(!shell||!panel||!toggle||!paperSelect)return;
  let open=false;
  const content=shell.querySelector('.learning-content');
  const topbar=document.querySelector('.topbar');
  const pageInk=document.getElementById('chem-page-annotation-ui');
  function focusableControls(){
    return [...panel.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex="0"]')]
      .filter(el=>!el.closest('[hidden]')&&el.getClientRects().length>0);
  }
  panel.addEventListener('keydown',event=>{
    if(!open||event.key!=='Tab')return;
    const controls=focusableControls();
    if(!controls.length){event.preventDefault();panel.focus();return;}
    const active=document.activeElement;
    if(event.shiftKey && (active===controls[0]||active===panel||!panel.contains(active))){event.preventDefault();controls.at(-1).focus();}
    else if(!event.shiftKey && (active===controls.at(-1)||active===panel||!panel.contains(active))){event.preventDefault();controls[0].focus();}
  });
  function paint(){
    shell.classList.toggle('sidebar-open',open);
    shell.classList.toggle('sidebar-closed',!open);
    toggle.setAttribute('aria-expanded',String(open));
    toggle.setAttribute('aria-label',open?'Close practice library':'Open practice library');
    toggle.title=open?'Close practice library':'Open practice library';
    panel.setAttribute('aria-hidden',String(!open));
    if(backdrop)backdrop.tabIndex=open?0:-1;
    document.body.classList.toggle('library-drawer-open',open);
    if('inert' in panel)panel.inert=!open;
    // Prevent keyboard navigation into the page behind the foreground drawer.
    if(content)content.inert=open;
    if(topbar)topbar.inert=open;
    if(pageInk)pageInk.inert=open;
    panel.setAttribute('role','dialog');
    panel.setAttribute('aria-modal',String(open));
    if(open){panel.focus({preventScroll:true});}
    else if(panel.contains(document.activeElement)){toggle.focus({preventScroll:true});}
  }
  function close(){if(open){open=false;paint();}}
  toggle.addEventListener('click',()=>{open=!open;paint();});
  $('close-learning-sidebar')?.addEventListener('click',close);
  backdrop?.addEventListener('click',close);
  document.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&open)close();});
  paperSelect.addEventListener('change',()=>{updatePaperType();close();});
  ['filter-value','filter-mode'].forEach(id=>$(id)?.addEventListener('change',()=>{
    // Keep sidebar open when changing mode to permit the second choice;
    // selecting a specific paper/chapter returns to the practice view.
    if(id==='filter-value')close();
  }));
  ['question-nav-list','paper4-nav','p6-sidebar-nav'].forEach(id=>$(id)?.addEventListener('click',ev=>{
    if(ev.target.closest('button'))close();
  }));
  function updatePaperType(){
    const type=paperSelect.value;
    $('sidebar-paper2').hidden=type!=='paper2';
    $('sidebar-paper4').hidden=type!=='paper4';
    $('sidebar-paper6').hidden=type!=='paper6';
    syncSize();
  }
  function syncSize(){
    const raw=$('text-size-value')?.textContent||'100%';
    const scale=Math.min(2,Math.max(.8,parseInt(raw,10)/100||1));
    $('paper4-workspace')?.style.setProperty('--quiz-scale',scale);
    $('paper6-workspace')?.style.setProperty('--quiz-scale',scale);
  }
  ['increase-text','decrease-text','reset-text'].forEach(id=>$(id)?.addEventListener('click',syncSize));
  function syncSummary(){const x=$('filter-summary'),y=$('toolbar-filter-summary');if(x&&y)y.textContent=x.textContent;}
  window.addEventListener('chemistry-filter-change',syncSummary);
  panel.setAttribute('tabindex','-1');
  paint();updatePaperType();syncSummary();
})();
