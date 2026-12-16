/* Paper type and syllabus-topic filters.  All data comes from the bundled question banks. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const paperSelect = $('paper-select');
  const modeSelect = $('filter-mode');
  const valueMenu = $('filter-value-menu');
  const valueSummary = $('filter-value-summary');
  const valueOptions = $('filter-value-options');
  const valueLabel = $('filter-value-label');
  const summary = $('filter-summary');
  if (!paperSelect || !modeSelect || !valueMenu || !valueSummary || !valueOptions) return;

  const GROUPS = (window.CHEMISTRY_CHAPTERS || []).map(c => [String(c.id), `Chapter ${c.id} · ${c.title}`, c.page]);
  window.CHEMISTRY_TOPIC_GROUPS = GROUPS;  // Backwards-compatible public name
  window.chemistryHasChapter = function(question, value) {
    const ids = Array.isArray(question.chapterIds) ? question.chapterIds : [question.chapterId];
    return ids.some(id => String(id) === String(value));
  };

  const paper2 = window.CHEMISTRY_PAPER2_META || [];
  const paper4 = window.CHEMISTRY_PAPER4_META || [];
  const paper6 = window.CHEMISTRY_P6_PAPERS || [];
  const p6Pages = paper6.flatMap(p=>p.qpPages.map(page=>({code:p.code,page:page.page,question:page.question,chapterIds:page.chapterIds||[21]})));
  window.CHEMISTRY_P6_PAGES=p6Pages;
  let selection = {
    paper2:{mode:'paper',paper:['all'],topic:['all']},
    paper4:{mode:'paper',paper:['paper41'],topic:['all']},
    paper6:{mode:'paper',paper:[paper6[0]?.code||'all'],topic:['all']}
  };
  function getType() {return paperSelect.value==='paper6'?'paper6':paperSelect.value==='paper4'?'paper4':'paper2';}
  const paperPattern = /^0620\/(\d{2})\/(F\/M|M\/J|O\/N)\/(\d{2})$/;
  const sessionRank = {'F/M':0,'M/J':1,'O/N':2};
  const sessionName = {'F/M':'Feb/Mar','M/J':'May/Jun','O/N':'Oct/Nov'};
  const paperInfo = code => {
    const match = paperPattern.exec(code);
    if (!match) return null;
    return {variant:Number(match[1]),session:match[2],year:2000+Number(match[3])};
  };
  // Newest year first, then Feb/Mar → May/Jun → Oct/Nov and variant 21/22/23 (or 41/42/43).
  const comparePaperCodes = (a,b) => {
    const x=paperInfo(a),y=paperInfo(b);
    if (!x || !y) return a.localeCompare(b);
    return y.year-x.year || sessionRank[x.session]-sessionRank[y.session] || x.variant-y.variant;
  };
  const niceName = code => {
    const info=paperInfo(code);
    return info?`0620/${info.variant} · ${sessionName[info.session]} ${info.year}`:code;
  };
  const paper4Codes = {
    paper41:'0620/41/M/J/26', paper42:'0620/42/M/J/26', paper43:'0620/43/M/J/26',
    paper42fm:'0620/42/F/M/26',
    paper42fm25:'0620/42/F/M/25',
    paper41mj25:'0620/41/M/J/25', paper42mj25:'0620/42/M/J/25', paper43mj25:'0620/43/M/J/25',
    paper41on25:'0620/41/O/N/25', paper42on25:'0620/42/O/N/25', paper43on25:'0620/43/O/N/25',
    paper42fm24:'0620/42/F/M/24',
    paper41mj24:'0620/41/M/J/24', paper42mj24:'0620/42/M/J/24', paper43mj24:'0620/43/M/J/24',
    paper41on24:'0620/41/O/N/24', paper42on24:'0620/42/O/N/24', paper43on24:'0620/43/O/N/24',
    paper41mj23:'0620/41/M/J/23', paper42mj23:'0620/42/M/J/23', paper43mj23:'0620/43/M/J/23',
    paper41on23:'0620/41/O/N/23', paper42on23:'0620/42/O/N/23', paper43on23:'0620/43/O/N/23',
    paper42fm22:'0620/42/F/M/22', paper41mj22:'0620/41/M/J/22', paper42mj22:'0620/42/M/J/22', paper43mj22:'0620/43/M/J/22',
    paper41on22:'0620/41/O/N/22', paper42on22:'0620/42/O/N/22', paper43on22:'0620/43/O/N/22',
    paper42fm21:'0620/42/F/M/21',
    paper41mj21:'0620/41/M/J/21',
    paper41on21:'0620/41/O/N/21', paper42on21:'0620/42/O/N/21', paper43on21:'0620/43/O/N/21', paper42mj21:'0620/42/M/J/21', paper43mj21:'0620/43/M/J/21'
  };
  function optionsFor(type,mode) {
    if(mode==='topic') {
      const entries = type==='paper2'?paper2:type==='paper4'?paper4:p6Pages;
      const counts = {};
      const partData = window.CHEMISTRY_P4_PART_SOURCES || {};
      const allSubparts = type==='paper4'?Object.values(partData).flatMap(p=>Object.values(p)):[];
      const forCount = type==='paper4'?allSubparts:entries;
      for (const item of forCount) for (const id of new Set(item.chapterIds || [item.chapterId])) {
        counts[String(id)] = (counts[String(id)] || 0) + 1;
      }
      return [{value:'all',label:`All 22 chapters (${forCount.length} ${type==='paper4'?'subquestions':type==='paper6'?'practical pages':'questions'})`},...GROUPS.map(([id,label,page])=>({value:id,label:`${label} · p.${page} (${counts[id]||0})`}))];
    }
    if(type==='paper4') {
      const entries=Object.entries(paper4Codes).sort((a,b)=>comparePaperCodes(a[1],b[1]));
      return [
        {value:'all',label:'All Paper 4 papers'},
        ...entries.map(([value,code])=>({value,label:niceName(code),year:paperInfo(code)?.year}))
      ];
    }
    if(type==='paper6'){
      const list=[...paper6].sort((a,b)=>comparePaperCodes(a.code,b.code));
      return [
        {value:'all',label:`All Paper 6 papers (${paper6.length})`},
        ...list.map(p=>({value:p.code,label:`${niceName(p.code)} · ${p.qpPages.length} pages`,year:paperInfo(p.code)?.year}))
      ];
    }
    const counts = paper2.reduce((a,p)=>(a[p.sourcePaper]=(a[p.sourcePaper]||0)+1,a),{});
    const codes=Object.keys(counts).sort(comparePaperCodes);
    return [{value:'all',label:`All papers (${paper2.length})`},
      ...codes.map(code=>({value:code,label:`${niceName(code)} · ${counts[code]} questions`,year:paperInfo(code)?.year}))];
  }
  function updateSelectionSummary(choices,selected) {
    const selectedChoices=choices.filter(choice=>selected.has(choice.value));
    const all=selected.has('all');
    const menuText=all ? selectedChoices[0]?.label : selectedChoices.length===1
      ? selectedChoices[0].label.replace(/\s*·\s*p\.\d+.*$/, '').replace(/\s*·\s*\d+ (?:questions|pages).*$/, '')
      : `${selectedChoices.length} selected`;
    valueSummary.textContent=menuText||'Choose selections';
    const mode=selection[getType()].mode;
    valueSummary.setAttribute('aria-label',`${mode==='topic'?'Choose textbook chapters':'Choose past papers'}: ${menuText||'no selection'}`);
  }
  function updateControls() {
    const type=getType(), s=selection[type];
    modeSelect.value=s.mode;
    valueLabel.textContent=s.mode==='topic'?'Textbook chapter':'Past paper';
    const choices=optionsFor(type,s.mode);
    const available=new Set(choices.map(choice=>choice.value));
    let selected=s[s.mode].filter(value=>available.has(value));
    if(selected.includes('all'))selected=['all'];
    if(!selected.length)selected=[choices[0].value];
    s[s.mode]=selected;
    const selectedSet=new Set(selected);
    const nodes=[];
    let lastYear=null;
    for(const choice of choices){
      if(s.mode==='paper' && choice.year && choice.year!==lastYear){
          const yearHeading=document.createElement('span');
          yearHeading.className='filter-choice-year';
          yearHeading.textContent=String(choice.year);
          nodes.push(yearHeading);
          lastYear=choice.year;
      }
      const label=document.createElement('label');
      label.className='filter-choice';
      const input=document.createElement('input');
      input.type='checkbox';
      input.value=choice.value;
      input.checked=selectedSet.has(choice.value);
      label.append(input,document.createTextNode(choice.label));
      nodes.push(label);
    }
    valueOptions.replaceChildren(...nodes);
    updateSelectionSummary(choices,selectedSet);
  }
  function announce() {
    const type=getType(), s=selection[type];
    const mode=s.mode, values=s[mode], all=values.includes('all');
    const selectedChoices=optionsFor(type,mode).filter(choice=>values.includes(choice.value));
    const title=all?selectedChoices[0]?.label||'All':`${values.length} selected`;
    const matchesPaper=(paper)=>all||values.includes(paper);
    const matchesTopic=(item)=>all||(item.chapterIds||[item.chapterId]).some(id=>values.includes(String(id)));
    let count=0, descriptor='questions';
    if(type==='paper6'){
      count=p6Pages.filter(pg=>mode==='paper'?matchesPaper(pg.code):matchesTopic(pg)).length;
      descriptor='practical pages';
    }else if(type==='paper4'){
      const parts=window.CHEMISTRY_P4_PART_SOURCES||{};
      count=Object.entries(parts).reduce((sum,[paper,entries])=>sum+Object.values(entries).filter(part=>mode==='paper'?matchesPaper(paper):matchesTopic(part)).length,0);
      descriptor='individual subquestions';
    }else{
      count=paper2.filter(q=>mode==='paper'?matchesPaper(q.sourcePaper):matchesTopic(q)).length;
      descriptor='MCQs';
    }
    summary.textContent=`${count} ${descriptor} · ${title}`;
    const value=values.length===1?values[0]:null;
    window.CHEMISTRY_FILTER_STATE={type,mode,value,values:[...values]};
    window.dispatchEvent(new CustomEvent('chemistry-filter-change',{detail:{type,mode,value,values:[...values]}}));
  }
  paperSelect.addEventListener('change',()=>{updateControls();announce()});
  modeSelect.addEventListener('change',()=>{
    const s=selection[getType()];s.mode=modeSelect.value;
    updateControls();announce();
  });
  valueOptions.addEventListener('change',event=>{
    if(!event.target.matches('input[type="checkbox"]'))return;
    const s=selection[getType()];
    const checked=[...valueOptions.querySelectorAll('input:checked')].map(input=>input.value);
    if(event.target.value==='all'&&event.target.checked)s[s.mode]=['all'];
    else {
      s[s.mode]=checked.filter(value=>value!=='all');
      if(!s[s.mode].length)s[s.mode]=['all'];
    }
    const selectedSet=new Set(s[s.mode]);
    valueOptions.querySelectorAll('input[type="checkbox"]').forEach(input=>{input.checked=selectedSet.has(input.value);});
    updateSelectionSummary(optionsFor(getType(),s.mode),selectedSet);
    announce();
  });
  document.addEventListener('click',event=>{if(!valueMenu.contains(event.target))valueMenu.open=false;});
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&valueMenu.open){valueMenu.open=false;valueSummary.focus();}});
  updateControls();announce();
})();
