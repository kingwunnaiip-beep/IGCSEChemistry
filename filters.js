/* Paper type and syllabus-topic filters.  All data comes from the bundled question banks. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const paperSelect = $('paper-select');
  const modeSelect = $('filter-mode');
  const valueSelect = $('filter-value');
  const valueLabel = $('filter-value-label');
  const summary = $('filter-summary');
  if (!paperSelect || !modeSelect || !valueSelect) return;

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
  let selection = {paper2:{mode:'paper',paper:'all',topic:'all'},paper4:{mode:'paper',paper:'paper41',topic:'all'},paper6:{mode:'paper',paper:paper6[0]?.code||'all',topic:'all'}};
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
  function updateControls() {
    const type=getType(), s=selection[type];
    modeSelect.value=s.mode;
    valueLabel.textContent=s.mode==='topic'?'Textbook chapter':'Past paper';
    const choices=optionsFor(type,s.mode);
    const requested=s[s.mode];
    const nodes=[];
    let yearGroup=null, lastYear=null;
    for(const choice of choices){
      if(s.mode==='paper' && choice.year){
        if(choice.year!==lastYear){
          yearGroup=document.createElement('optgroup');
          yearGroup.label=String(choice.year);
          nodes.push(yearGroup);
          lastYear=choice.year;
        }
        yearGroup.appendChild(new Option(choice.label,choice.value));
      }else{
        nodes.push(new Option(choice.label,choice.value));
      }
    }
    valueSelect.replaceChildren(...nodes);
    valueSelect.value=choices.some(o=>o.value===requested)?requested:choices[0].value;
    s[s.mode]=valueSelect.value;
    valueSelect.setAttribute('aria-label',s.mode==='topic'?'Choose a textbook chapter':'Choose a past paper');
  }
  function announce() {
    const type=getType(), s=selection[type];
    const mode=s.mode, value=s[mode];
    const title=valueSelect.options[valueSelect.selectedIndex]?.textContent?.replace(/\s*\(\d+\)$/, '')||'All';
    let count=0, descriptor='questions';
    if(type==='paper6'){
      count=p6Pages.filter(pg=>value==='all'||(mode==='paper'?pg.code===value:pg.chapterIds?.some(id=>String(id)===String(value)))).length;
      descriptor='practical pages';
    }else if(type==='paper4'){
      const parts=window.CHEMISTRY_P4_PART_SOURCES||{};
      count=Object.entries(parts).reduce((sum,[paper,entries])=>sum+Object.values(entries).filter(part=>(value==='all'||(mode==='paper'?paper===value:part.chapterIds?.some(id=>String(id)===String(value))))).length,0);
      descriptor='individual subquestions';
    }else{
      count=paper2.filter(q=>value==='all'||(mode==='paper'?q.sourcePaper===value:window.chemistryHasChapter(q,value))).length;
      descriptor='MCQs';
    }
    summary.textContent=`${count} ${descriptor} · ${title}`;
    window.CHEMISTRY_FILTER_STATE={type,mode,value};
    window.dispatchEvent(new CustomEvent('chemistry-filter-change',{detail:{type,mode,value}}));
  }
  paperSelect.addEventListener('change',()=>{updateControls();announce()});
  modeSelect.addEventListener('change',()=>{
    const s=selection[getType()];s.mode=modeSelect.value;
    updateControls();announce();
  });
  valueSelect.addEventListener('change',()=>{
    const s=selection[getType()];s[s.mode]=valueSelect.value;announce();
  });
  updateControls();announce();
})();
