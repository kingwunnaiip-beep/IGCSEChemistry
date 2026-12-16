/* Paper 6 original practical pages, unified By Paper / By Chapter sidebar. */
(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const picker=$('paper-select'),region=$('paper6-workspace'),legacy=$('p6-paper-choice');
  const bank=window.CHEMISTRY_P6_PAPERS||[];
  if(!picker||!region||!legacy||!bank.length)return;
  const byCode=new Map(bank.map((p,index)=>[p.code,index]));
  bank.forEach(p=>legacy.appendChild(new Option(p.label,p.code)));
  const notes=$('p6-notes'), nav=$('p6-sidebar-nav'), info=$('p6-sidebar-hint');
  let visible=[], cursor=0, saveTimer=0, msPageChoices=[], msPageIndex=0;
  let filter={mode:'paper',values:[bank[0].code]};
  let p6SearchTerm='';
  const chapters=window.CHEMISTRY_CHAPTERS||[];
  const key=(paper,page)=>'dr-king-wunna-0620-p6-notes-v1-'+paper.code.replaceAll('/','-')+'-page'+page.page;
  const selectedEntry=()=>visible[cursor];
  const selectedPaper=()=>bank[selectedEntry()?.setIndex||0];
  function persist(){
    clearTimeout(saveTimer);
    const entry=selectedEntry(); if(!entry)return;
    const p=selectedPaper(),page=p.qpPages[entry.pageIndex];
    try{localStorage.setItem(key(p,page),notes.value);$('p6-save-status').textContent='✓ Saved in this browser';}
    catch(_){$('p6-save-status').textContent='Local save unavailable';}
  }
  function showMSPage(){
    const item=msPageChoices[msPageIndex];if(!item)return;
    const p=selectedPaper();
    $('p6-ms-image').src=item.image;
    $('p6-ms-image').alt='Official Cambridge '+p.code+' mark-scheme page '+item.page;
    $('p6-ms-link').href='source_papers/'+p.ms+'#page='+item.page;
    $('p6-ms-page-position').textContent='MS page '+item.page+' · '+(msPageIndex+1)+'/'+msPageChoices.length;
    $('p6-ms-prev-page').disabled=msPageIndex===0;
    $('p6-ms-next-page').disabled=msPageIndex===msPageChoices.length-1;
  }
  function revealMarking(p,page){
    const q=page.question,starts=p.msStarts||{};
    const target=Number(starts[q]||p.msPages[0]?.page||5);
    const nextStart=Object.entries(starts).filter(([n,pg])=>Number(n)>q&&Number(pg)>target)
      .map(([,pg])=>Number(pg)).sort((a,b)=>a-b)[0]||Number.MAX_SAFE_INTEGER;
    // The same MS page can contain several questions; preserve it rather than hiding marking rows.
    msPageChoices=p.msPages.filter(x=>x.page>=target&&x.page<=nextStart);
    if(!msPageChoices.length)msPageChoices=p.msPages.filter(x=>x.page>=target).slice(0,1);
    if(!msPageChoices.length)msPageChoices=p.msPages.slice(0,1);
    msPageIndex=0;showMSPage();
    $('p6-ms-ref').textContent='Official Cambridge marking pages for Question '+q+'. Marking rows can share a page with adjacent questions.';
    $('p6-ms-next').href='source_papers/'+p.ms;
  }
  function paperNavMarkup(){
    const groups=new Map();
    visible.forEach((entry,pos)=>{
      const p=bank[entry.setIndex],q=p.qpPages[entry.pageIndex].question;
      if(!groups.has(p.code))groups.set(p.code,new Map());
      if(!groups.get(p.code).has(q))groups.get(p.code).set(q,pos);
    });
    const multiple=groups.size>1;
    return [...groups].map(([code,qs])=>{
      const active=selectedEntry();
      const currentQ=active?bank[active.setIndex].qpPages[active.pageIndex].question:null;
      const buttons=[...qs].map(([q,pos])=>`<button type="button" data-p6-pos="${pos}" class="${active?.setIndex===visible[pos].setIndex&&currentQ===q?'is-current':''}" aria-label="${code} Question ${q}">Q${q}</button>`).join('');
      return `<div class="p6-sidebar-paper">${multiple?`<span class="p6-sidebar-paper-title">${code}</span>`:''}<div class="p6-sidebar-question-list">${buttons}</div></div>`;
    }).join('');
  }
  function updateNav(){
    if(!nav)return;
    nav.innerHTML=paperNavMarkup();
    info.textContent=filter.mode==='topic' ? 'Showing practical questions tagged to the selected textbook chapter. Some questions span more than one page.' : 'Choose a main question below; use Previous / Next page to move through its content.';
  }
  function render(){
    const entry=selectedEntry();if(!entry)return;
    const p=bank[entry.setIndex],page=p.qpPages[entry.pageIndex];
    legacy.value=p.code;
    $('p6-source-code').textContent=p.code;
    $('p6-page-index').textContent='Q'+page.question+' · QP page '+page.page+' · '+(cursor+1)+'/'+visible.length;
    const names=(page.chapterIds||[21]).map(id=>'Ch '+id).join(' · ');
    $('p6-chapter-tag').textContent=names;
    $('p6-chapter-tag').title=(page.chapterIds||[21]).map(id=>`Chapter ${id} · ${chapters[id-1]?.title||''}`).join(' | ');
    $('p6-question-image').src=page.image;
    $('p6-question-image').alt='Original Cambridge '+p.code+' question paper PDF page '+page.page;
    $('p6-qp-link').href='source_papers/'+p.qp+'#page='+page.page;
    $('p6-prev').disabled=cursor===0;
    $('p6-next').disabled=cursor===visible.length-1;
    $('p6-ms-details').open=false;
    revealMarking(p,page);
    try{notes.value=localStorage.getItem(key(p,page))||'';}catch(_){notes.value='';}
    $('p6-save-status').textContent='Notes autosave locally';
    updateNav();
    window.dispatchEvent(new CustomEvent('chemistry-paper6-page-change',{detail:{paper:p.code,page:page.page}}));
  }
  function applyFilter(mode,values){
    values=Array.isArray(values)&&values.length?values:['all'];
    const all=values.includes('all');
    const old=selectedEntry(); const oldCode=old?bank[old.setIndex].code:null;
    const oldPage=old?bank[old.setIndex].qpPages[old.pageIndex].page:null;
    if(old)persist();
    filter={mode,values:[...values]};
    visible=[];
    bank.forEach((p,setIndex)=>{
      if(mode==='paper'&&!all&&!values.includes(p.code))return;
      p.qpPages.forEach((pg,pageIndex)=>{
        if(mode==='topic'&&!all&&!(pg.chapterIds||[21]).some(id=>values.includes(String(id))))return;
        visible.push({setIndex,pageIndex});
      });
    });
    const index=visible.findIndex(({setIndex,pageIndex})=>bank[setIndex].code===oldCode&&bank[setIndex].qpPages[pageIndex].page===oldPage);
    cursor=index>=0?index:0;
    if(!visible.length){
      info.textContent='No Paper 6 pages are tagged to this chapter yet. Choose another chapter.';
      nav.innerHTML='';
      $('p6-question-image').removeAttribute('src');
      $('p6-source-code').textContent='No matching practical pages';
      $('p6-ms-details').open=false;
      $('p6-prev').disabled=true;$('p6-next').disabled=true;
      $('p6-chapter-tag').textContent='';
      return;
    }
    render();
  }
  $('paper6-search')?.addEventListener('input',event=>{
    p6SearchTerm=event.target.value;
    const term=p6SearchTerm.trim().toLowerCase();
    if(!term){applyFilter(filter.mode,filter.values);return;}
    applyFilter(filter.mode,filter.values);
    visible=visible.filter(({setIndex,pageIndex})=>{
      const p=bank[setIndex],page=p.qpPages[pageIndex];
      const chapterNames=(page.chapterIds||[21]).map(id=>`Chapter ${id} ${chapters[id-1]?.title||''}`).join(' ');
      return [p.code,p.label,`Question ${page.question}`,`Page ${page.page}`,chapterNames].join(' ').toLowerCase().includes(term);
    });
    cursor=0;
    if(!visible.length){
      info.textContent='No Paper 6 questions match this search.';
      nav.innerHTML='';
      $('p6-prev').disabled=true;$('p6-next').disabled=true;
      $('p6-question-image').removeAttribute('src');
      return;
    }
    render();
  });
  picker.addEventListener('change',()=>{
    const on6=picker.value==='paper6';
    region.hidden=!on6;
    if(on6){$('quiz-layout').hidden=true;$('paper4-workspace').hidden=true;render();}
    $('sidebar-paper2').hidden=picker.value!=='paper2';
    $('sidebar-paper4').hidden=picker.value!=='paper4';
    $('sidebar-paper6').hidden=!on6;
  });
  window.addEventListener('chemistry-filter-change',e=>{
    const {type,mode,value,values}=e.detail||{};
    if(type==='paper6')applyFilter(mode,Array.isArray(values)&&values.length?values:[value||'all']);
  });
  // Avoid discarding work when moving to a page in another paper or chapter.
  function goto(pos){if(pos<0||pos>=visible.length)return;persist();cursor=pos;render();region.scrollIntoView({block:'start',behavior:'smooth'});}
  $('p6-next').addEventListener('click',()=>goto(cursor+1));
  $('p6-prev').addEventListener('click',()=>goto(cursor-1));
  nav.addEventListener('click',e=>{const b=e.target.closest('[data-p6-pos]');if(b)goto(Number(b.dataset.p6Pos));});
  $('p6-ms-prev-page').addEventListener('click',()=>{msPageIndex=Math.max(0,msPageIndex-1);showMSPage();});
  $('p6-ms-next-page').addEventListener('click',()=>{msPageIndex=Math.min(msPageChoices.length-1,msPageIndex+1);showMSPage();});
  $('p6-reset-notes')?.addEventListener('click',()=>{
    const paper=selectedPaper();
    if(!paper)return;
    if(!window.confirm(`Reset all saved notes for ${paper.code}? This cannot be undone.`))return;
    clearTimeout(saveTimer);
    notes.value='';
    try{
      paper.qpPages.forEach(page=>localStorage.removeItem(key(paper,page)));
      $('p6-save-status').textContent='Notes reset for this paper';
    }catch(_){
      $('p6-save-status').textContent='Notes cleared here · browser storage could not be cleared';
    }
  });
  notes.addEventListener('input',()=>{clearTimeout(saveTimer);$('p6-save-status').textContent='Saving…';saveTimer=setTimeout(persist,400);});
  window.addEventListener('pagehide',()=>{if(picker.value==='paper6'&&visible.length)persist();});
  const state=window.CHEMISTRY_FILTER_STATE;
  if(state?.type==='paper6')applyFilter(state.mode,Array.isArray(state.values)&&state.values.length?state.values:[state.value||'all']);
  else applyFilter('paper',[bank[0].code]);
})();
