
(()=>{
const el=id=>document.getElementById(id),t=el("send_textarea"),f=el("send_form"),r=el("nonQRFormItems");
if(!t||!f||!r||el("pdZoom"))return;
const b=document.createElement("button");
b.id="pdZoom";b.type="button";b.style.display="none";b.title="放大编辑";b.setAttribute("aria-label",b.title);b.textContent="⛶";
r.append(b);
function sync(){
 const on=getComputedStyle(f).getPropertyValue("--pd-editor").trim()==="1";
 b.style.display=!on&&(t.value.length>40||t.value.includes("\n"))?"inline-flex":"none";
 f.classList.toggle("pd-long",on&&(t.value.length>40||t.value.includes("\n")));
}
t.addEventListener("input",sync);t.addEventListener("focus",sync);
new MutationObserver(sync).observe(f,{attributes:true,attributeFilter:["data-composer-draft-wrap"]});
sync();
b.onpointerdown=e=>e.preventDefault();
b.onclick=()=>{
 if(t.disabled||t.readOnly||el("pdLongEditor"))return;
 const dlg=document.createElement("dialog");dlg.id="pdLongEditor";dlg.setAttribute("aria-label","长文编辑");
 const host=document.createElement("div"),root=host.attachShadow({mode:"open"});
 dlg.append(host);document.body.append(dlg);
 const styles=getComputedStyle(f);
 const val=(k,v)=>styles.getPropertyValue(k).trim()||v;
 host.style.setProperty("--paper",val("--tc-card",val("--sn-cream","#f5faff")));
 host.style.setProperty("--ink",val("--tc-ink",val("--sn-cocoa","#38485d")));
 const bodyText=document.querySelector('#chat .mes[is_user="false"]:not(.smallSysMes) .mes_text p')||t;
 host.style.setProperty('--draft-font',getComputedStyle(bodyText).fontFamily);
 root.innerHTML=`<style>
 :host{display:block;height:100%;color:var(--ink);background:var(--paper);font:16px system-ui;--wash:color-mix(in srgb,var(--ink) 7%,transparent);--line:color-mix(in srgb,var(--ink) 13%,transparent);container-type:inline-size}
 section{height:100%;display:flex;flex-direction:column;overflow:auto}
 header,nav,aside{display:flex;align-items:center}
 header{gap:5px;padding:10px 14px;border-bottom:1px solid var(--line);background:linear-gradient(115deg,var(--wash),transparent)}
 strong{font-size:14px;letter-spacing:.08em;margin-right:6px}
 nav{order:-1;margin-right:auto}
 small,output{font:12px system-ui;font-variant-numeric:tabular-nums;opacity:.75;white-space:nowrap}
 small{margin-inline:8px}
 button{display:grid;place-items:center;flex:none;width:38px;height:38px;padding:0;cursor:pointer;touch-action:manipulation;background:transparent;border:0;border-radius:12px;color:inherit;font:16px system-ui}
 svg{width:18px;height:18px;stroke:currentColor;fill:none;stroke-width:1.7;stroke-linejoin:round;stroke-linecap:round}
 button:disabled{opacity:.26;cursor:default}
 button:hover:not(:disabled),button:focus-visible,header:has(+aside:not([hidden])) nav button:nth-child(3),header>button{background:var(--wash)}
 header>button:last-of-type{background:var(--ink);color:var(--paper);box-shadow:0 3px 8px var(--line)}
 button:active{opacity:.65}
 aside[hidden]{display:none}aside{padding:6px 10px;gap:3px;border-bottom:1px solid var(--line)}
 input{min-width:0;flex:1;border:1px solid var(--line);border-radius:10px;padding:7px 10px;background:var(--wash);color:inherit;font:16px system-ui}
 textarea{font:16px/1.9 var(--draft-font,system-ui);color:inherit;background:transparent;box-sizing:border-box;width:100%;flex:1;min-height:52px;overflow:auto;overscroll-behavior:contain;resize:none;padding:clamp(14px,4cqw,26px);border:0;outline:none;scrollbar-width:thin;scrollbar-color:var(--line) transparent}
 @container(max-width:460px){strong{display:none}header{padding:8px;gap:3px}button{width:36px}small{margin-inline:3px}}
 @container(max-width:395px){small{position:absolute;right:10px;bottom:4px;font-size:11px}section{padding-bottom:20px;box-sizing:border-box}button{width:34px}}
 </style><section><header><button aria-label="收起编辑" title="收起编辑"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10h6V4M20 14h-6v6M10 10 3 3m11 11 7 7"/></svg></button><button aria-label="发送消息" title="发送消息"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 3 3 10l8 3 3 8zM11 13 21 3"/></svg></button><nav><strong>草稿</strong><button aria-label="撤销" title="撤销"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5 4 10l5 5M4 10h10a6 6 0 0 1 6 6v2"/></svg></button><button aria-label="重做" title="重做"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l5 5-5 5M20 10H10a6 6 0 0 0-6 6v2"/></svg></button><button aria-label="查找" title="查找"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 20l-5-5M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0"/></svg></button><button aria-label="复制" title="复制"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 9h11v12H9zM15 6V3H4v12h2"/></svg></button><button aria-label="重写" title="清空重写，可撤销"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 5H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7M17 4l3 3M9 15l1-4 9-9 3 3-9 9z"/></svg></button><small role="status"></small></nav></header>
 <aside hidden><input placeholder="查找草稿" aria-label="查找草稿"><output></output><button aria-label="上一个">↑</button><button aria-label="下一个">↓</button><button aria-label="结束查找">×</button></aside>
 <textarea aria-label="长文编辑区"></textarea></section>`;
 const x=root.querySelector("textarea"),[back,send]=root.querySelectorAll("button"),v=window.visualViewport;
 x.value=t.value;
 const fit=()=>{
 const w=Math.min(720,(v?.width||innerWidth)-28),h=Math.min(680,(v?.height||innerHeight)*.72);
 dlg.style.cssText="all:initial!important;display:block!important;position:fixed!important;box-sizing:border-box!important;overflow:hidden!important;border-radius:21px!important;box-shadow:0 18px 60px #13243429,0 0 0 1px #8883!important;width:"+w+"px!important;height:"+h+"px!important;top:"+((v?.offsetTop||0)+((v?.height||innerHeight)-h)/2)+"px!important;left:"+((v?.offsetLeft||0)+((v?.width||innerWidth)-w)/2)+"px!important";
 };
 let last=t.value;
 const commit=()=>{if(t.value!==last||!t.isConnected){send.disabled=true;return false}
 if(t.value!==x.value){last=t.value=x.value;t.dispatchEvent(new Event("input",{bubbles:true}))}return true};
 const [,,undo,redo,find,copy,rewrite,prev,next,hide]=root.querySelectorAll('button');
 const bar=root.querySelector('aside'),query=root.querySelector('input'),count=root.querySelector('output'),status=root.querySelector('small');
 const snapshot=()=>[x.value,x.selectionStart,x.selectionEnd];
 let history=[snapshot()],index=0,hits=[],current=-1,composing=false;
 function refresh(){
   rewrite.disabled=!x.value;undo.disabled=index===0;redo.disabled=index===history.length-1;
   status.textContent=x.value.length+' 字';
   if(!bar.hidden)scan();
 }
 function scan(){
   hits=[];current=-1;
   const word=query.value;
   if(word)for(let i=x.value.indexOf(word);i!==-1;i=x.value.indexOf(word,i+word.length))hits.push(i);
   count.textContent=word?hits.length+' 处':'';
   prev.disabled=next.disabled=!hits.length;
 }
 function jump(step){
   if(!hits.length)return;
   current=current<0?(step>0?0:hits.length-1):(current+step+hits.length)%hits.length;
   const start=hits[current];
   x.focus({preventScroll:true});
   x.setSelectionRange(start,start+query.value.length);
   const mirror=x.cloneNode();
   mirror.style.cssText='position:absolute;visibility:hidden;min-height:0;height:0;width:'+x.clientWidth+'px';
   root.append(mirror);mirror.value=x.value.slice(0,start)+'|';
   x.scrollTop=mirror.scrollHeight-x.clientHeight/2;mirror.remove();
   count.textContent=(current+1)+'/'+hits.length;
 }
 function record(){
   if(composing||x.value===history[index][0])return;
   history.length=index+1;history.push(snapshot());
   while(history.length>Math.max(2,Math.min(101,Math.floor(4000000/(x.value.length||1)))))history.shift();
   index=history.length-1;commit();refresh();
 }
 function move(step){
   if(composing||!history[index+step])return;
   const [value,a,b]=history[index+=step];x.value=value;
   x.focus({preventScroll:true});x.setSelectionRange(a,b);commit();refresh();
 }
 x.onbeforeinput=e=>{
   if(composing)return;
   if(e.inputType==='historyUndo'||e.inputType==='historyRedo'){e.preventDefault();move(e.inputType==='historyUndo'?-1:1);return}
   if(x.value===history[index][0])history[index]=snapshot();
 };
 x.addEventListener('compositionstart',()=>{composing=true});
 x.addEventListener('compositionend',()=>{composing=false;record()});
 x.oninput=e=>{if(!e.isComposing)record()};
 undo.onclick=()=>move(-1);redo.onclick=()=>move(1);
 find.onclick=()=>{bar.hidden=false;query.focus();query.select();scan()};
 hide.onclick=()=>{bar.hidden=true;x.focus({preventScroll:true})};
 query.oninput=scan;prev.onclick=()=>jump(-1);next.onclick=()=>jump(1);
 rewrite.onclick=()=>{
   if(composing||!x.value||!commit())return;
   history[index]=snapshot();
   bar.hidden=true;query.value='';
   x.value='';x.focus({preventScroll:true});record();
   status.textContent='可撤销';
 };
 copy.onclick=async()=>{
   const selected=x.value.slice(x.selectionStart,x.selectionEnd);
   try{await navigator.clipboard.writeText(selected||x.value);status.textContent=selected?'已复制选区':'已复制全文'}
   catch{x.focus();if(!selected)x.select();status.textContent='请手动复制'}
 };
 root.addEventListener('keydown',e=>{
   if(e.isComposing)return;
   const key=e.key.toLowerCase(),mod=e.ctrlKey||e.metaKey;
   if(mod&&key==='f'){e.preventDefault();find.click()}
   else if(key==='escape'&&!bar.hidden){e.preventDefault();hide.click()}
   else if(!bar.hidden&&key==='enter'&&(e.target===query||mod)){e.preventDefault();jump(e.shiftKey?-1:1)}
   else if(e.target===x&&mod&&['z','y'].includes(key)){e.preventDefault();move(key==='y'||e.shiftKey?1:-1)}
 });
 refresh();
 dlg.addEventListener("keydown",e=>e.stopPropagation());
 const end=()=>{if(!commit()&&!confirm("原草稿已变化，请先复制本窗口内容。仍要关闭并放弃本窗口修改吗？"))return;dlg.close();t.setSelectionRange(x.selectionStart,x.selectionEnd)};
 back.onclick=end;dlg.oncancel=e=>{e.preventDefault();end()};
 send.onclick=()=>{const s=el("send_but");if(!x.value.trim()||!s?.getClientRects().length||s.matches(".disabled,[aria-disabled=true]")){send.textContent="暂不可发";return}if(commit()){end();s.click()}};
 const events=["resize","scroll"];
 dlg.onclose=()=>{events.forEach(n=>v?.removeEventListener(n,fit));window.removeEventListener("resize",fit);dlg.remove();sync()};
 events.forEach(n=>v?.addEventListener(n,fit));window.addEventListener("resize",fit);
 fit();dlg.showModal();x.focus({preventScroll:true});x.setSelectionRange(t.selectionStart,t.selectionEnd);fit();
};
})()
