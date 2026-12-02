/* Paper 4 diagram annotations — spacious, responsive canvas.
   All drawing stays on-device. Existing v1 strokes remain readable. */
(() => {
  'use strict';
  const ROOT = document.getElementById('paper4-blocks');
  if (!ROOT) return;
  const CACHE = new Map();
  const STORAGE_PREFIX = 'dr-king-wunna-0620-annotation-v1-';
  // Retain v1 keys so existing drawings are restored after this update.
  const saveTimers = new Map();
  let storageAvailable = false;
  try {
    const probe = STORAGE_PREFIX+'storage-check';
    localStorage.setItem(probe,'1');
    localStorage.removeItem(probe);
    storageAvailable = true;
  } catch (_) { /* Some private/file browsing contexts disable persistence. */ }
  const noteStatus = (panel,message) => {
    if (!panel || !panel.isConnected) return;
    const status=panel.querySelector('.chem-draw-save-status');
    if(status) status.textContent=message;
  };
  const clamp = (v,a,b) => Math.min(b,Math.max(a,v));
  const deviceScale = () => Math.min(2,Math.max(1,window.devicePixelRatio || 1));
  let expandedPanel = null;
  // A stroke may finish over a nearby link/button. Only clicks whose pointer
  // originally went down on a drawing canvas can be suppressed. A fresh tap
  // directly on Next / Previous / Check Answer remains fully clickable.
  let lastPointerDown = null;
  let lastFinishedStroke = null;
  document.addEventListener('pointerdown',ev=>{
    const origin=ev.target;
    lastPointerDown={id:ev.pointerId,time:performance.now(),
      fromCanvas:!!origin.closest?.('.chem-draw-surface canvas')};
  },true);
  document.addEventListener('click',ev=>{
    if(ev.detail===0 || !ev.target.closest?.('button,a,summary,label,input,select'))return;
    if(!lastPointerDown?.fromCanvas || !lastFinishedStroke?.moved)return;
    if(lastPointerDown.id!==lastFinishedStroke.id)return;
    if(performance.now()-lastFinishedStroke.time>700)return;
    ev.preventDefault();
    ev.stopImmediatePropagation();
  },true);

  function getState(panel) {
    const key = panel.dataset.chemDraw;
    if (CACHE.has(key)) return CACHE.get(key);
    let strokes = [];
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_PREFIX+key) || '[]');
      if (Array.isArray(parsed)) strokes = parsed.slice(0,1000).filter(s =>
        s && ['pen','highlight','erase','clear'].includes(s.mode) &&
        (s.mode==='clear' || Array.isArray(s.points)));
    } catch (_) { /* Private browsing and some file URLs may disallow storage. */ }
    const state = {strokes,redo:[],tool:'move',color:'#163b35',inkColor:'#163b35',highlightColor:'#f2c94c',size:3,enabled:false,pointer:null,moved:false,origin:null,
      notice:!storageAvailable?'Browser storage unavailable · only saved until tab closes':
        strokes.length?'Restored saved annotations':'Autosave on · this browser'};
    CACHE.set(key,state);
    return state;
  }
  function persistKey(key,st,panel) {
    if(saveTimers.has(key)) {clearTimeout(saveTimers.get(key));saveTimers.delete(key);}
    if(!storageAvailable){
      st.notice='Browser storage unavailable · only saved until tab closes';
      noteStatus(panel,st.notice);return;
    }
    try {
      localStorage.setItem(STORAGE_PREFIX+key,JSON.stringify(st.strokes));
      st.notice='✓ Autosaved in this browser';
    } catch (_) {
      st.notice='Not saved · browser storage full or blocked';
    }
    noteStatus(panel,st.notice);
  }
  function persist(panel,st) {persistKey(panel.dataset.chemDraw,st,panel);}
  function queueSave(panel,st) {
    const key=panel.dataset.chemDraw;
    noteStatus(panel,storageAvailable?'Saving…':'Browser storage unavailable · only saved until tab closes');
    if(saveTimers.has(key))return; // throttle while a stroke is being drawn
    saveTimers.set(key,setTimeout(()=>persistKey(key,st,panel),450));
  }
  function flushAll() {
    for(const [key,st] of CACHE) {
      if(st.pointer!==null || saveTimers.has(key))persistKey(key,st,null);
    }
  }
  function surfaceRect(panel) {
    const canvas=panel.querySelector('.chem-draw-surface canvas');
    return canvas?.getBoundingClientRect();
  }
  // Return the *visible picture* dimensions, not the image element's large
  // object-fit frame. Needed for accurate annotations and exported PNG images.
  function imageBox(panel) {
    const img=panel.querySelector('.chem-draw-surface img');
    const stage=surfaceRect(panel);
    if(!img || !stage || !img.naturalWidth || !img.naturalHeight) return null;
    const frame=img.getBoundingClientRect();
    const scale=Math.min(frame.width/img.naturalWidth,frame.height/img.naturalHeight);
    const width=img.naturalWidth*scale, height=img.naturalHeight*scale;
    return {x:frame.left-stage.left+(frame.width-width)/2,
            y:frame.top-stage.top+(frame.height-height)/2,width,height};
  }
  function strokeSpace(panel,x,y) {
    if(panel.dataset.chemDrawKind!=='figure') return 'surface';
    const b=imageBox(panel);
    if(!b) return 'surface';
    return x>=b.x && x<=b.x+b.width && y>=b.y && y<=b.y+b.height
      ? 'image' : 'surface';
  }
  function coords(ev,panel,space) {
    const rect=surfaceRect(panel);
    if(!rect)return {x:0,y:0};
    const x=clamp(ev.clientX-rect.left,0,rect.width);
    const y=clamp(ev.clientY-rect.top,0,rect.height);
    const b=space==='image'?imageBox(panel):null;
    if(b && b.width && b.height)
      return {x:(x-b.x)/b.width,y:(y-b.y)/b.height};
    return {x:x/Math.max(1,rect.width),y:y/Math.max(1,rect.height)};
  }
  function transformPoint(point,stroke,w,h,b,kind) {
    // Legacy image strokes used [0..1] coordinates across the source image.
    // Keep them aligned even when the surrounding canvas becomes much wider.
    const space=stroke.space || (kind==='figure'?'image':'surface');
    if(space==='image' && b)
      return {x:b.x+point.x*b.width,y:b.y+point.y*b.height};
    return {x:point.x*w,y:point.y*h};
  }
  function drawStroke(ctx,stroke,w,h,b,kind) {
    if(stroke.mode==='clear'){ctx.clearRect(0,0,w,h);return;}
    const points=stroke.points||[];
    if(!points.length) return;
    ctx.save();
    ctx.globalCompositeOperation=stroke.mode==='erase'?'destination-out':'source-over';
    ctx.globalAlpha=stroke.mode==='highlight' ? 0.32 : 1;
    ctx.lineCap='round';ctx.lineJoin='round';
    ctx.strokeStyle=stroke.mode==='erase'?'#000':(stroke.color||'#163b35');
    ctx.fillStyle=ctx.strokeStyle;
    ctx.lineWidth=stroke.mode==='erase'?Math.max(14,(stroke.size||3)*4):
      stroke.mode==='highlight'?Math.max(13,(stroke.size||3)*5):Math.max(1,stroke.size||3);
    if(points.length===1){
      const p=transformPoint(points[0],stroke,w,h,b,kind);
      ctx.beginPath();ctx.arc(p.x,p.y,ctx.lineWidth/2,0,Math.PI*2);ctx.fill();
    } else {
      const p=transformPoint(points[0],stroke,w,h,b,kind);
      ctx.beginPath();ctx.moveTo(p.x,p.y);
      for(let i=1;i<points.length;i++){
        const n=transformPoint(points[i],stroke,w,h,b,kind);ctx.lineTo(n.x,n.y);
      }
      ctx.stroke();
    }
    ctx.restore();
  }
  function updateTools(panel,st) {
    panel.dataset.drawEnabled=String(st.enabled);
    panel.dataset.drawMode=st.enabled ? st.tool : 'move';
    panel.querySelectorAll('[data-draw-action]').forEach(button=>{
      const action=button.dataset.drawAction;
      if(['move','pen','highlight','erase'].includes(action)) {
        const selected=action===(st.enabled ? st.tool : 'move');
        button.setAttribute('aria-pressed',String(selected));
        button.classList.toggle('is-current-tool',selected);
      }
      if(action==='toggle'){
        button.setAttribute('aria-pressed',String(st.enabled));
        button.textContent=st.enabled?'✓ Drawing on':'✎ Draw';
      }
      if(action==='expand'){
        const opened=panel.classList.contains('chem-draw-expanded');
        button.textContent=opened?'⤢ Close':'⛶ Expand';
        button.setAttribute('aria-pressed',String(opened));
      }
      if(action==='undo'||action==='clear')button.disabled=st.strokes.length===0;
      if(action==='redo')button.disabled=st.redo.length===0;
    });
    const input=panel.querySelector('[data-draw-color]');
    if(input && input.value!==st.color)input.value=st.color;
    const status=panel.querySelector('.chem-draw-mode-status');
    if(status)status.textContent=st.enabled?
      `${st.tool==='highlight'?'Highlight':st.tool==='erase'?'Erase':'Draw'} mode · page buttons stay clickable`:
      'Move/Select · scroll, select text or use page buttons';
  }

  function repaint(panel) {
    if(!panel || !panel.isConnected) return;
    const canvas=panel.querySelector('.chem-draw-surface canvas');
    if(!canvas)return;
    const rect=canvas.getBoundingClientRect();
    const w=rect.width,h=rect.height;
    if(w<2||h<2)return;
    const ratio=deviceScale();
    const cw=Math.max(1,Math.round(w*ratio)),ch=Math.max(1,Math.round(h*ratio));
    if(canvas.width!==cw)canvas.width=cw;
    if(canvas.height!==ch)canvas.height=ch;
    const ctx=canvas.getContext('2d');
    if(!ctx)return;
    ctx.setTransform(ratio,0,0,ratio,0,0);
    ctx.clearRect(0,0,w,h);
    const kind=panel.dataset.chemDrawKind;
    const box=imageBox(panel);
    for(const stroke of getState(panel).strokes) drawStroke(ctx,stroke,w,h,box,kind);
  }
  function start(ev,panel) {
    const st=getState(panel);
    if(!st.enabled || (ev.pointerType==='mouse' && ev.button!==0))return;
    if(st.pointer!==null)return;
    const canvas=panel.querySelector('.chem-draw-surface canvas');
    ev.preventDefault();
    st.pointer=ev.pointerId;st.redo.length=0;
    st.origin={x:ev.clientX,y:ev.clientY};st.moved=false;
    const r=surfaceRect(panel);
    const space=strokeSpace(panel,ev.clientX-r.left,ev.clientY-r.top);
    st.strokes.push({mode:st.tool,color:st.color,size:st.size,space,points:[coords(ev,panel,space)]});
    try{canvas.setPointerCapture(ev.pointerId);}catch(_){}
    repaint(panel);updateTools(panel,st);queueSave(panel,st);
  }
  function move(ev,panel) {
    const st=getState(panel);
    if(st.pointer!==ev.pointerId)return;
    ev.preventDefault();
    const stroke=st.strokes[st.strokes.length-1];
    if(!stroke || stroke.mode==='clear')return;
    if(st.origin && Math.hypot(ev.clientX-st.origin.x,ev.clientY-st.origin.y)>5)st.moved=true;
    const point=coords(ev,panel,stroke.space);
    const prev=stroke.points[stroke.points.length-1];
    if(Math.hypot(point.x-prev.x,point.y-prev.y)<0.0013)return;
    stroke.points.push(point);
    if(stroke.points.length>4500)stroke.points=stroke.points.filter((_,i)=>i%2===0);
    repaint(panel);queueSave(panel,st);
  }
  function finish(ev,panel) {
    const st=getState(panel);
    if(st.pointer!==ev.pointerId)return;
    ev.preventDefault();
    lastFinishedStroke={id:ev.pointerId,time:performance.now(),moved:st.moved};
    st.pointer=null;st.origin=null;st.moved=false;
    persist(panel,st);updateTools(panel,st);
  }
  function setExpanded(panel,on) {
    if(on && expandedPanel && expandedPanel!==panel) setExpanded(expandedPanel,false);
    panel.classList.toggle('chem-draw-expanded',on);
    expandedPanel=on?panel:null;
    document.body.classList.toggle('chem-draw-view-open',on);
    if(!on && panel.isConnected){
      const toggle=panel.querySelector('[data-draw-action="expand"]');
      if(toggle)toggle.focus({preventScroll:true});
    }
    updateTools(panel,getState(panel));
    requestAnimationFrame(()=>repaint(panel));
  }
  async function downloadPNG(panel) {
    const layer=panel.querySelector('.chem-draw-surface canvas');
    if(!layer)return;
    const rect=layer.getBoundingClientRect(),factor=2;
    const w=Math.round(rect.width*factor),h=Math.round(rect.height*factor);
    const image=document.createElement('canvas');image.width=w;image.height=h;
    const ctx=image.getContext('2d');if(!ctx)return;
    ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h);
    const original=panel.querySelector('.chem-draw-surface img');
    if(original){
      try{
        if(!original.complete)await original.decode();
        const b=imageBox(panel);
        if(b) ctx.drawImage(original,b.x*factor,b.y*factor,b.width*factor,b.height*factor);
      } catch(_){ /* Export annotations even when source image cannot be decoded. */ }
    }
    // The drawing layer always fills the stage, unlike the centred source image.
    ctx.drawImage(layer,0,0,w,h);
    try{
      const a=document.createElement('a');
      a.download=(panel.dataset.chemDraw||'chemistry-drawing').replace(/[^a-z\d_-]/gi,'-')+'.png';
      a.href=image.toDataURL('image/png');
      document.body.append(a);a.click();a.remove();
    } catch(_){window.alert('Could not save the drawing. Please try taking a screenshot.');}
  }
  function handleAction(ev,panel) {
    const button=ev.target.closest('[data-draw-action]');
    if(!button)return;
    const st=getState(panel),action=button.dataset.drawAction;
    if(action==='toggle'){
      st.enabled=!st.enabled;
      st.tool=st.enabled?'pen':'move';
      if(st.enabled)st.color=st.inkColor;
    }
    else if(action==='move'){st.tool='move';st.enabled=false;}
    else if(action==='pen'){
      st.tool='pen';st.enabled=true;st.color=st.inkColor;
    }
    else if(action==='highlight'){
      st.tool='highlight';st.enabled=true;st.color=st.highlightColor;
    }
    else if(action==='erase'){st.tool='erase';st.enabled=true;}
    else if(action==='undo'&&st.strokes.length){st.redo.push(st.strokes.pop());persist(panel,st);repaint(panel);}
    else if(action==='redo'&&st.redo.length){st.strokes.push(st.redo.pop());persist(panel,st);repaint(panel);}
    else if(action==='clear'&&st.strokes.length){st.strokes.push({mode:'clear'});st.redo=[];persist(panel,st);repaint(panel);}
    else if(action==='expand'){setExpanded(panel,!panel.classList.contains('chem-draw-expanded'));return;}
    else if(action==='download'){downloadPNG(panel);}
    updateTools(panel,st);
  }
  const observer=typeof ResizeObserver!=='undefined'?new ResizeObserver(entries=>{
    for(const entry of entries)repaint(entry.target.closest('.chem-draw-panel'));
  }):null;
  function mount(panel){
    if(panel.dataset.drawMounted)return;
    panel.dataset.drawMounted='true';
    const st=getState(panel),canvas=panel.querySelector('.chem-draw-surface canvas');
    canvas.addEventListener('pointerdown',ev=>start(ev,panel));
    canvas.addEventListener('pointermove',ev=>move(ev,panel));
    canvas.addEventListener('pointerup',ev=>finish(ev,panel));
    canvas.addEventListener('pointercancel',ev=>finish(ev,panel));
    canvas.addEventListener('lostpointercapture',ev=>{
      if(st.pointer===ev.pointerId){st.pointer=null;persist(panel,st);}
    });
    canvas.addEventListener('keydown',ev=>{
      if((ev.ctrlKey||ev.metaKey)&&!ev.altKey&&ev.key.toLowerCase()==='z'){
        ev.preventDefault();
        handleAction({target:panel.querySelector('[data-draw-action="'+(ev.shiftKey?'redo':'undo')+'"]')},panel);
      }
    });
    panel.addEventListener('click',ev=>handleAction(ev,panel));
    panel.querySelector('[data-draw-color]')?.addEventListener('input',ev=>{
      st.color=ev.target.value;
      if(st.tool==='highlight')st.highlightColor=st.color;else st.inkColor=st.color;
      if(st.tool==='move'||st.tool==='erase'){st.tool='pen';st.enabled=true;}
      updateTools(panel,st);
    });
    panel.querySelector('[data-draw-size]')?.addEventListener('input',ev=>{
      st.size=Number(ev.target.value)||3;
    });
    const img=panel.querySelector('.chem-draw-surface img');
    if(img)img.addEventListener('load',()=>repaint(panel));
    const details=panel.closest('details');
    if(details)details.addEventListener('toggle',()=>requestAnimationFrame(()=>repaint(panel)));
    if(observer)observer.observe(panel.querySelector('.chem-draw-surface'));
    repaint(panel);updateTools(panel,st);noteStatus(panel,st.notice);
  }
  // Screenshot-specific annotation buttons were intentionally removed.
  // Whole-page Smart Annotation is provided by page-annotation.js instead.
  const questionVisual=document.getElementById('question-context');
  const feedbackVisual=document.getElementById('feedback');
  function mountAll(){
    document.querySelectorAll('.chem-draw-panel').forEach(mount);
  }
  new MutationObserver(()=>{
    if(expandedPanel && !expandedPanel.isConnected){
      expandedPanel=null;document.body.classList.remove('chem-draw-view-open');
    }
    mountAll();
  }).observe(ROOT,{childList:true,subtree:true});
  document.addEventListener('keydown',ev=>{
    if(ev.key==='Escape' && expandedPanel){ev.preventDefault();setExpanded(expandedPanel,false);}
  });
  window.addEventListener('resize',()=>ROOT.querySelectorAll('.chem-draw-panel').forEach(repaint));
  window.addEventListener('pagehide',flushAll);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)flushAll();});
  mountAll();
  window.ChemistryAnnotations={mountAll};
})();
