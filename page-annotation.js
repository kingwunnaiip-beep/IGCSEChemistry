/* Whole-page Smart Annotation — locally saved per Paper 2 question / Paper 4 part.
   A pointer-transparent viewport canvas paints in DOCUMENT coordinates, so
   ordinary controls remain clickable even with the drawing tools selected. */
(() => {
  'use strict';
  const PREFIX = 'chemistry-0620-wholepage-annotation-v1:';
  const POS_KEY = 'chemistry-0620-annotation-fab-position-v1';
  const CACHE = new Map();
  const $ = id => document.getElementById(id);
  const clamp = (v,a,b) => Math.max(a,Math.min(b,v));
  const icon = (paths,view='0 0 24 24') => `<svg viewBox="${view}" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;
  const icons = {
    pen:icon('<path d="m12 19 7-7 2 2-7 7-4 1 1-4 7-7 2 2"/><path d="m3 21 4-1"/>'),
    move:icon('<path d="m5 3 13 9-7 1 3 7-3 1-3-7-5 5z"/>'),
    highlight:icon('<path d="m3 16 9-9 5 5-9 9H3z"/><path d="m13 6 2-2a2 2 0 0 1 3 0l2 2a2 2 0 0 1 0 3l-2 2"/><path d="M3 23h17"/>'),
    erase:icon('<path d="m21 16-5 5H8L3 16a2 2 0 0 1 0-3l10-10a2 2 0 0 1 3 0l5 5a2 2 0 0 1 0 3L10 22"/>'),
    undo:icon('<path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-2"/>'),
    redo:icon('<path d="m15 14 5-5-5-5"/><path d="M20 9H10a6 6 0 0 0 0 12h2"/>'),
    clear:icon('<path d="M3 6h18M8 6V4h8v2M6 6l1 15h10l1-15M10 10v7m4-7v7"/>'),
    expand:icon('<path d="M8 3H3v5M16 3h5v5M3 16v5h5m13-5v5h-5"/>'),
    download:icon('<path d="M12 3v13m-5-5 5 5 5-5M4 18v3h16v-3"/>'),
    eye:icon('<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>'),
    close:icon('<path d="M18 6 6 18M6 6l12 12"/>')
  };

  const canvas = document.createElement('canvas');
  canvas.id = 'chem-page-annotation-canvas';
  canvas.setAttribute('aria-hidden','true');
  document.body.append(canvas);
  const ui = document.createElement('div');
  ui.id = 'chem-page-annotation-ui';
  ui.innerHTML = `<button id="chem-page-annotation-fab" type="button" aria-label="Open whole-page annotation tools" aria-controls="chem-page-annotation-toolbar" aria-expanded="false" title="Annotate anywhere on the page">${icons.pen}</button>
    <section id="chem-page-annotation-toolbar" aria-label="Whole-page annotation tools" hidden>
      <div class="chem-page-toolbar-header"><span class="chem-page-toolbar-title">Annotate</span><span class="chem-page-save-status" id="chem-page-save-status" role="status" aria-live="polite">Autosave on</span><button type="button" class="chem-page-icon-button" data-page-action="close" aria-label="Close annotation tools" title="Close">${icons.close}</button></div>
      <div class="chem-page-tools-row" role="toolbar" aria-label="Drawing tools">
        <button type="button" data-page-tool="move" aria-label="Move or select" title="Move / Select (M)">${icons.move}</button>
        <button type="button" data-page-tool="pen" aria-label="Pen" title="Pen (P)">${icons.pen}</button>
        <button type="button" data-page-tool="highlight" aria-label="Highlighter" title="Highlight (H)">${icons.highlight}</button>
        <button type="button" data-page-tool="erase" aria-label="Eraser" title="Eraser (E)">${icons.erase}</button>
        <span class="chem-page-tool-separator" aria-hidden="true"></span>
        <label class="chem-page-color-control" title="Ink colour"><span class="sr-only">Ink colour</span><input id="chem-page-ink-color" type="color" value="#245a4b" aria-label="Ink or highlight colour"></label>
        <label class="chem-page-width-control" title="Brush width"><span class="sr-only">Brush width</span><input id="chem-page-ink-width" type="range" min="1" max="18" step="1" value="3" aria-label="Stroke width"></label>
      </div>
      <div class="chem-page-tools-row chem-page-secondary-tools" role="group" aria-label="Edit and export annotations">
        <button type="button" data-page-action="undo" aria-label="Undo" title="Undo (Ctrl+Z)">${icons.undo}</button>
        <button type="button" data-page-action="redo" aria-label="Redo" title="Redo (Ctrl+Shift+Z)">${icons.redo}</button>
        <button type="button" data-page-action="clear" aria-label="Clear page annotations" title="Clear marks (undoable)">${icons.clear}</button>
        <button type="button" data-page-action="visibility" aria-label="Hide annotations" title="Show / hide annotations">${icons.eye}</button>
        <button type="button" data-page-action="expand" aria-label="Expand annotation toolbar" title="Comfortable toolbar size">${icons.expand}</button>
        <button type="button" data-page-action="download" aria-label="Export whole-page annotations as PNG" title="Export transparent PNG — annotations only">${icons.download}</button>
      </div>
      <div class="chem-page-toolbar-footer"><span id="chem-page-tool-name">Pen · draw anywhere</span><span class="chem-page-keyhint">Move mode to scroll / select text</span></div>
    </section>`;
  document.body.append(ui);
  const fab = $('chem-page-annotation-fab');
  const toolbar = $('chem-page-annotation-toolbar');
  const status = $('chem-page-save-status');
  const colorPicker = $('chem-page-ink-color');
  const sizePicker = $('chem-page-ink-width');
  let open = false, tool = 'move', visible = true, expanded = false;
  let color = '#245a4b', penColor = color, highlightColor = '#f3cd40', size = 3;
  let saveTimer = null, activePointer = null, suppressGestureClick = false;
  let storageOK = true;
  let key = '', state = null;
  try {localStorage.setItem(PREFIX+'probe','1');localStorage.removeItem(PREFIX+'probe');}
  catch(_){storageOK=false;}

  function safeRead(storageKey, fallback) {
    try { const val = JSON.parse(localStorage.getItem(storageKey)||'null');return val===null?fallback:val; }
    catch(_) {return fallback;}
  }
  function findKey() {
    const paper = $('paper-select')?.value==='paper4'?'p4':$('paper-select')?.value==='paper6'?'p6':'p2';
    if(paper==='p6'){
      // Unlike the old `Q1 · QP page 2 · 1/387` key, this does not depend on filters.
      const code=$('p6-source-code')?.textContent?.trim()||$('p6-paper-choice')?.value||'paper6';
      const href=$('p6-qp-link')?.getAttribute('href')||'';
      const page=href.match(/#page=(\d+)/)?.[1]||$('p6-page-index')?.textContent?.match(/QP page\s+(\d+)/)?.[1]||'0';
      return 'p6:'+code+':page'+page;
    }
    if (paper==='p4') {
      const source=document.querySelector('#paper4-blocks .p4-source-top strong')?.textContent?.trim();
      const part=document.querySelector('#paper4-blocks .p4-isolated-part[data-part]')?.dataset.part;
      return 'p4:'+((source||(($('paper4-code-tag')?.textContent||'paper4')+' '+($('paper4-question-title')?.textContent||'q'))).replace(/\s+/g,' ')) + ':'+(part||'');
    }
    const index=document.querySelector('#question-nav-list .question-nav-item[aria-current="step"]')?.dataset.questionIndex;
    const fallback=($('question-count')?.textContent||'question').match(/Question\s+(\d+)/i)?.[1]||'0';
    return 'p2:'+(index??fallback);
  }
  function loadPage(pageKey) {
    if(CACHE.has(pageKey))return CACHE.get(pageKey);
    let raw=safeRead(PREFIX+pageKey,null);
    // Migrate saved Paper 6 marks from the older filter-dependent position keys.
    // Preserve old keys to avoid destructive data loss or a surprise reset.
    if(raw===null && pageKey.startsWith('p6:')){
      const parts=/^p6:(0620\/\d{2}\/(?:F\/M|M\/J|O\/N)\/\d{2}):page(\d+)$/.exec(pageKey);
      if(parts){
        const legacyStart=PREFIX+'p6:'+parts[1]+':Q';
        const legacyPage=' · QP page '+parts[2]+' · ';
        const collected=[],unique=new Set();
        try{
          for(let i=0;i<localStorage.length;i++){
            const candidate=localStorage.key(i)||'';
            if(!candidate.startsWith(legacyStart)||!candidate.includes(legacyPage))continue;
            const prior=safeRead(candidate,[]);
            if(!Array.isArray(prior))continue;
            for(const stroke of prior){
              const signature=JSON.stringify(stroke);
              if(!unique.has(signature)){unique.add(signature);collected.push(stroke);}
            }
          }
        }catch(_){}
        if(collected.length){raw=collected.slice(-1600);
          try{localStorage.setItem(PREFIX+pageKey,JSON.stringify(raw));}catch(_){}
        }
      }
    }
    const strokes=Array.isArray(raw)?raw.filter(s=>s&&['pen','highlight','erase','clear'].includes(s.mode)&& (s.mode==='clear'||Array.isArray(s.points))).slice(-1600):[];
    const loaded={strokes,redo:[]}; CACHE.set(pageKey,loaded); return loaded;
  }
  function report(message,failed=false){status.textContent=message;status.title=message;status.classList.toggle('is-error',failed);}
  function save() {
    if(saveTimer){clearTimeout(saveTimer);saveTimer=null;}
    if(!key||!state)return;
    if(!storageOK){report('Storage unavailable',true);return;}
    try {localStorage.setItem(PREFIX+key,JSON.stringify(state.strokes));report('Saved locally');}
    catch(_) {report('Storage full / blocked',true);}
  }
  function queueSave() {
    if(!storageOK){report('Storage unavailable',true);return;}
    report('Saving…');
    if(saveTimer)clearTimeout(saveTimer);
    saveTimer=setTimeout(save,450);
  }
  function switchPage() {
    const next=findKey();
    if(next===key)return;
    if(activePointer)finishStroke(true);
    save();
    key=next;state=loadPage(key);visible=true;
    updateTools();repaint();
    report(storageOK?(state.strokes.length?'Restored saved marks':'Autosave on'):'Storage unavailable',!storageOK);
  }
  function initCanvasSize() {
    const dpr=Math.min(2,Math.max(1,window.devicePixelRatio||1));
    const w=Math.max(1,innerWidth),h=Math.max(1,innerHeight);
    if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
      canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    }
    canvas.style.width=w+'px';canvas.style.height=h+'px';
    return dpr;
  }
  // New ink anchors to a stable section, so scrolling, inserted feedback and
  // most text-size/viewport changes do not shift drawings from the question.
  // Legacy absolute-coordinate strokes are still supported unchanged.
  const ANCHOR_SELECTORS=['.p4-main-context','.p4-answer-stage','.p4-qp-stage','.paper4-feedback',
    '#question-context','#answer-options','#feedback','#p6-question-image','#paper6-workspace',
    '#quiz-layout','#paper4-workspace'];
  function chooseAnchor(target){
    for(const selector of ANCHOR_SELECTORS){
      const node=target?.closest?.(selector);
      if(node&&node.getBoundingClientRect().width>1&&node.getBoundingClientRect().height>1)return selector;
    }
    const selected=$('paper-select')?.value;
    return selected==='paper6'?'#paper6-workspace':selected==='paper4'?'#paper4-workspace':'#quiz-layout';
  }
  function getAnchorBox(selector){
    const node=selector&&document.querySelector(selector);if(!node)return null;
    const r=node.getBoundingClientRect();
    if(r.width<1||r.height<1)return null;
    return {left:r.left+scrollX,top:r.top+scrollY,width:r.width,height:r.height};
  }
  function pointFor(ev,selector){
    const b=getAnchorBox(selector);
    return b?{x:(ev.pageX-b.left)/b.width,y:(ev.pageY-b.top)/b.height}:{x:ev.pageX,y:ev.pageY};
  }
  function pixelPoint(pt,entry){
    const b=entry.anchor&&getAnchorBox(entry.anchor);
    return b?{x:b.left+pt.x*b.width,y:b.top+pt.y*b.height}:pt;
  }
  function stroke(ctx,entry,dx=0,dy=0) {
    if(entry.mode==='clear'){ctx.clearRect(0,0,ctx.canvas.width,ctx.canvas.height);return;}
    const pts=entry.points;if(!pts?.length)return;
    ctx.save();
    ctx.globalCompositeOperation=entry.mode==='erase'?'destination-out':'source-over';
    ctx.globalAlpha=entry.mode==='highlight'?0.33:1;
    ctx.lineWidth=entry.mode==='erase'?Math.max(18,entry.size*4):entry.mode==='highlight'?Math.max(12,entry.size*5):Math.max(1,entry.size);
    ctx.lineCap='round';ctx.lineJoin='round';
    ctx.strokeStyle=entry.color||'#245a4b';ctx.fillStyle=entry.color||'#245a4b';
    const start=pixelPoint(pts[0],entry);ctx.beginPath();ctx.moveTo(start.x-dx,start.y-dy);
    if(pts.length===1) {ctx.arc(start.x-dx,start.y-dy,ctx.lineWidth/2,0,Math.PI*2);ctx.fill();}
    else {for(let i=1;i<pts.length;i++){const p=pixelPoint(pts[i],entry);ctx.lineTo(p.x-dx,p.y-dy);}ctx.stroke();}
    ctx.restore();
  }
  function paint(ctx,dx=0,dy=0) {
    if(!visible||!state)return;
    for(const entry of state.strokes)stroke(ctx,entry,dx,dy);
  }
  function repaint() {
    const dpr=initCanvasSize(),ctx=canvas.getContext('2d');if(!ctx)return;
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.clearRect(0,0,canvas.width/dpr,canvas.height/dpr);
    paint(ctx,scrollX,scrollY);
  }
  function isInk(){return open&&['pen','highlight','erase'].includes(tool);}
  function isInteractive(t) {return !!t?.closest?.('button,a,input,textarea,select,summary,label,[role="button"],[contenteditable="true"]');}
  function excluded(t) {return !!t?.closest?.('#chem-page-annotation-ui,.chem-draw-panel,#periodic-modal,#learning-sidebar,#toggle-navigator,#learning-sidebar-backdrop');}
  function onPointerDown(ev) {
    // A new intentional pointerdown always clears the previous stroke's click guard.
    suppressGestureClick=false;
    if(!isInk()||excluded(ev.target)||ev.isPrimary===false|| (ev.pointerType==='mouse'&&ev.button!==0))return;
    if(activePointer)return;
    const interactive=isInteractive(ev.target);
    const anchor=chooseAnchor(ev.target);
    activePointer={id:ev.pointerId,initial:{x:ev.pageX,y:ev.pageY},anchor,moved:false,interactive,started:false};
    if(!interactive) {startStroke();ev.preventDefault();}
  }
  function startStroke() {
    if(!activePointer||activePointer.started)return;
    activePointer.started=true;
    state.redo.length=0;
    state.strokes.push({mode:tool,color:color,size:size,anchor:activePointer.anchor,
      points:[pointFor({pageX:activePointer.initial.x,pageY:activePointer.initial.y},activePointer.anchor)]});
    repaint();queueSave();
  }
  function onPointerMove(ev) {
    if(!activePointer||ev.pointerId!==activePointer.id)return;
    const p=activePointer;
    const dist=Math.hypot(ev.pageX-p.initial.x,ev.pageY-p.initial.y);
    if(dist<5&&!p.started)return;
    if(!p.started)startStroke();
    if(dist>=5)p.moved=true;
    const curr=state.strokes.at(-1);
    if(curr&&curr.points?.length<5000){
      const prev=curr.points.at(-1);
      const next=pointFor(ev,curr.anchor);
      const b=getAnchorBox(curr.anchor);
      const distance=Math.hypot((next.x-prev.x)*(b?.width||1),(next.y-prev.y)*(b?.height||1));
      if(distance>1.3){curr.points.push(next);repaint();queueSave();}
    }
    if(ev.cancelable)ev.preventDefault();
  }
  function finishStroke(cancel=false) {
    if(!activePointer)return;
    const p=activePointer;activePointer=null;
    if(!p.started)return;
    suppressGestureClick=!!p.moved&&!cancel;
    save();repaint();updateTools();
  }
  function onPointerUp(ev) {if(activePointer&&ev.pointerId===activePointer.id)finishStroke();}
  function onPointerCancel(ev) {if(activePointer&&ev.pointerId===activePointer.id)finishStroke(true);}
  document.addEventListener('pointerdown',onPointerDown,true);
  window.addEventListener('pointermove',onPointerMove,{capture:true,passive:false});
  window.addEventListener('pointerup',onPointerUp,true);
  window.addEventListener('pointercancel',onPointerCancel,true);
  document.addEventListener('click',ev=>{
    if(suppressGestureClick && ev.detail!==0){
      suppressGestureClick=false;ev.preventDefault();ev.stopImmediatePropagation();
    }
  },true);

  function mode(next){
    if(activePointer)finishStroke(true);
    tool=next;
    if(next==='highlight')color=highlightColor;
    else if(next==='pen')color=penColor;
    colorPicker.value=color;
    updateTools();
  }
  function updateTools(){
    document.body.classList.toggle('chem-page-ink-active',isInk());
    ui.classList.toggle('chem-page-toolbar-open',open);
    fab.setAttribute('aria-expanded',String(open));
    fab.setAttribute('aria-label',open?'Close whole-page annotation tools':'Open whole-page annotation tools');
    toolbar.hidden=!open;
    toolbar.classList.toggle('chem-page-panel-expanded',expanded);
    toolbar.querySelectorAll('[data-page-tool]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.pageTool===tool)));
    toolbar.querySelector('[data-page-action="undo"]').disabled=!state?.strokes.length;
    toolbar.querySelector('[data-page-action="redo"]').disabled=!state?.redo.length;
    toolbar.querySelector('[data-page-action="clear"]').disabled=!state?.strokes.length;
    const vis=toolbar.querySelector('[data-page-action="visibility"]');
    vis.setAttribute('aria-pressed',String(visible));
    vis.setAttribute('aria-label',visible?'Hide annotations':'Show annotations');
    const exp=toolbar.querySelector('[data-page-action="expand"]');
    exp.setAttribute('aria-pressed',String(expanded));
    exp.setAttribute('aria-label',expanded?'Compact toolbar size':'Comfortable toolbar size');
    $('chem-page-tool-name').textContent={move:'Move · interact with the page',pen:'Pen · draw anywhere',highlight:'Highlighter · mark text',erase:'Eraser · remove strokes'}[tool];
    if(open)requestAnimationFrame(placeToolbar);
  }
  function exportPNG() {
    const w=Math.ceil(Math.max(document.documentElement.scrollWidth,innerWidth));
    const h=Math.ceil(Math.max(document.documentElement.scrollHeight,innerHeight));
    const max=16384,ratio=Math.min(1,max/w,max/h);
    const out=document.createElement('canvas');out.width=Math.round(w*ratio);out.height=Math.round(h*ratio);
    const ctx=out.getContext('2d');if(!ctx){report('Export unavailable',true);return;}
    ctx.setTransform(ratio,0,0,ratio,0,0);
    // A transparent PNG of the pen/highlight layer; the underlying website
    // cannot be captured by a browser canvas without a third-party library.
    for(const entry of state.strokes)stroke(ctx,entry,0,0);
    try {
      const a=document.createElement('a');a.download=('Chemistry-'+key).replace(/[^a-z0-9_-]/gi,'-')+'.png';a.href=out.toDataURL('image/png');document.body.append(a);a.click();a.remove();
      report('PNG exported (marks only)');
    } catch(_) {report('PNG export unavailable',true);}
  }
  toolbar.addEventListener('click',ev=>{
    const b=ev.target.closest('button');if(!b)return;
    if(b.dataset.pageTool){mode(b.dataset.pageTool);return;}
    const action=b.dataset.pageAction;
    if(action==='close') {open=false;mode('move');updateTools();}
    else if(action==='undo'&&state.strokes.length){state.redo.push(state.strokes.pop());queueSave();repaint();updateTools();}
    else if(action==='redo'&&state.redo.length){state.strokes.push(state.redo.pop());queueSave();repaint();updateTools();}
    else if(action==='clear'&&state.strokes.length){state.strokes.push({mode:'clear'});state.redo=[];queueSave();repaint();updateTools();}
    else if(action==='visibility'){visible=!visible;repaint();updateTools();}
    else if(action==='expand'){expanded=!expanded;updateTools();}
    else if(action==='download')exportPNG();
  });
  colorPicker.addEventListener('input',()=>{
    color=colorPicker.value;
    if(tool==='highlight')highlightColor=color;
    else penColor=color;
  });
  sizePicker.addEventListener('input',()=>{size=Number(sizePicker.value)||3;});

  const FAB_SIZE=54, PAD=10;
  let fabXY = safeRead(POS_KEY,null), draggingFAB=null, wasDragged=false;
  if(!fabXY||!Number.isFinite(fabXY.x)||!Number.isFinite(fabXY.y))fabXY={x:innerWidth-FAB_SIZE-24,y:innerHeight-FAB_SIZE-94};
  function placeFab(){
    fabXY.x=clamp(fabXY.x,PAD,Math.max(PAD,innerWidth-FAB_SIZE-PAD));
    fabXY.y=clamp(fabXY.y,PAD,Math.max(PAD,innerHeight-FAB_SIZE-PAD));
    fab.style.left=fabXY.x+'px';fab.style.top=fabXY.y+'px';
  }
  function placeToolbar(){
    if(toolbar.hidden)return;
    const width=toolbar.offsetWidth,height=toolbar.offsetHeight;
    let x=fabXY.x+FAB_SIZE/2-width/2;
    let y=fabXY.y-height-12;
    if(y<8)y=fabXY.y+FAB_SIZE+10;
    if(y+height>innerHeight-8)y=Math.max(8,innerHeight-height-8);
    x=clamp(x,8,Math.max(8,innerWidth-width-8));
    // On short viewports the tall vertical strip might cover the draggable
    // pencil button. Dock it beside the button so both remain reachable.
    const crossesFab = x < fabXY.x + FAB_SIZE + 5 && x + width > fabXY.x - 5
      && y < fabXY.y + FAB_SIZE + 5 && y + height > fabXY.y - 5;
    if(crossesFab){
      const left=fabXY.x-width-10, right=fabXY.x+FAB_SIZE+10;
      if(left>=8)x=left;
      else if(right+width<=innerWidth-8)x=right;
    }
    toolbar.style.left=x+'px';toolbar.style.top=y+'px';
  }
  fab.addEventListener('pointerdown',ev=>{
    if(ev.button!==0)return;
    wasDragged=false;
    draggingFAB={id:ev.pointerId,x:ev.clientX,y:ev.clientY,startX:fabXY.x,startY:fabXY.y};
    try{fab.setPointerCapture(ev.pointerId)}catch(_){}
  });
  fab.addEventListener('pointermove',ev=>{
    if(!draggingFAB||draggingFAB.id!==ev.pointerId)return;
    const dx=ev.clientX-draggingFAB.x,dy=ev.clientY-draggingFAB.y;
    if(Math.hypot(dx,dy)>5)wasDragged=true;
    if(!wasDragged)return;
    fabXY.x=draggingFAB.startX+dx;fabXY.y=draggingFAB.startY+dy;
    placeFab();placeToolbar();ev.preventDefault();
  });
  fab.addEventListener('pointerup',ev=>{
    if(!draggingFAB||draggingFAB.id!==ev.pointerId)return;
    draggingFAB=null;
    if(wasDragged&&storageOK)try{localStorage.setItem(POS_KEY,JSON.stringify(fabXY));}catch(_){}
  });
  fab.addEventListener('pointercancel',()=>{draggingFAB=null;});
  fab.addEventListener('click',ev=>{
    if(wasDragged){ev.preventDefault();wasDragged=false;return;}
    open=!open;
    mode(open?'pen':'move');
    updateTools();
  });
  document.addEventListener('keydown',ev=>{
    if(!open)return;
    if(ev.key==='Escape'){open=false;mode('move');updateTools();fab.focus();return;}
    const typing=ev.target.closest?.('input,textarea,[contenteditable="true"]');
    if(typing)return;
    if((ev.ctrlKey||ev.metaKey)&&ev.key.toLowerCase()==='z'){
      ev.preventDefault();toolbar.querySelector(ev.shiftKey?'[data-page-action="redo"]':'[data-page-action="undo"]').click();return;
    }
    const t={m:'move',p:'pen',h:'highlight',e:'erase'}[ev.key.toLowerCase()];
    if(t&&!ev.altKey&&!ev.ctrlKey&&!ev.metaKey){mode(t);ev.preventDefault();}
  });
  let scheduled=false;
  function scheduleRefresh(){if(scheduled)return;scheduled=true;requestAnimationFrame(()=>{scheduled=false;switchPage();repaint();});}
  const watched=['question-nav-list','question-count','paper4-blocks','paper4-question-title','p6-page-index'];
  for(const id of watched){const el=$(id);if(el)new MutationObserver(scheduleRefresh).observe(el,{subtree:true,childList:true,characterData:true,attributes:id==='question-nav-list',attributeFilter:id==='question-nav-list'?['aria-current']:undefined});}
  $('paper-select')?.addEventListener('change',scheduleRefresh);
  window.addEventListener('chemistry-paper6-page-change',scheduleRefresh);
  window.addEventListener('chemistry-filter-change',scheduleRefresh);
  window.addEventListener('resize',()=>{placeFab();placeToolbar();scheduleRefresh();});
  window.addEventListener('scroll',repaint,{passive:true});
  window.addEventListener('pagehide',save);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)save();});
  placeFab();switchPage();updateTools();
  window.ChemistryPageAnnotation={getKey:()=>key, getStrokes:()=>state?.strokes||[], setTool:mode, flush:save};
})();
