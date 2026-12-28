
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
 root.innerHTML=`<style>
 :host{display:block;height:100%;color:var(--ink);background:var(--paper);font:16px system-ui}
 section{height:100%;display:flex;flex-direction:column}
 header{display:flex;align-items:center;gap:8px;padding:7px 10px;border-bottom:1px solid #8884}
 strong{font-size:15px;flex:1}button{font:inherit;border:0;border-radius:12px;background:#8882;color:inherit;min-width:42px;height:40px;padding:0 10px}
 textarea{font:16px/1.75 system-ui;color:inherit;background:transparent;box-sizing:border-box;width:100%;flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;resize:none;padding:14px;border:0;outline:none}
 nav,aside{display:flex;align-items:center;gap:4px;padding:3px 10px;border-bottom:1px solid #8883}
 nav button,aside button{font-size:14px;padding:0 7px;min-width:36px;background:transparent}
 button{cursor:pointer;touch-action:manipulation}button:disabled{opacity:.35}
 button:hover:not(:disabled),button:focus-visible{background:#8883}
 aside[hidden]{display:none}input{min-width:0;flex:1;border:1px solid #8885;border-radius:9px;padding:6px;background:transparent;color:inherit;font:16px system-ui}
 output,small{font-size:12px;margin-left:auto}section{overflow:auto}
 textarea{min-height:52px}textarea::selection{background:#ebbd66;color:#302311}
 @media(max-height:450px){button{height:32px}header{padding:3px 8px}}
 </style><section><header><strong>发送消息</strong><button aria-label="收起编辑">↙ 收起</button><button aria-label="发送消息">发送 ➤</button></header>
 <nav><button disabled>撤销</button><button disabled>重做</button><button>查找</button><button>复制</button><small role="status"></small></nav>
 <aside hidden><input placeholder="查找草稿" aria-label="查找草稿"><output></output><button aria-label="上一个">↑</button><button aria-label="下一个">↓</button><button aria-label="结束查找">×</button></aside>
 <textarea aria-label="长文编辑区"></textarea></section>`;
 const x=root.querySelector("textarea"),[back,send]=root.querySelectorAll("button"),v=window.visualViewport;
 x.value=t.value;
 const fit=()=>{
 const w=Math.min(720,(v?.width||innerWidth)-28),h=Math.min(680,(v?.height||innerHeight)*.72);
 dlg.style.cssText="all:initial!important;display:block!important;position:fixed!important;box-sizing:border-box!important;overflow:hidden!important;border-radius:18px!important;box-shadow:0 8px 42px #0003!important;width:"+w+"px!important;height:"+h+"px!important;top:"+((v?.offsetTop||0)+((v?.height||innerHeight)-h)/2)+"px!important;left:"+((v?.offsetLeft||0)+((v?.width||innerWidth)-w)/2)+"px!important";
 };
 let last=t.value;
 const commit=()=>{if(t.value!==last||!t.isConnected){send.disabled=true;return false}
 if(t.value!==x.value){last=t.value=x.value;t.dispatchEvent(new Event("input",{bubbles:true}))}return true};
 const [,,undo,redo,find,copy,prev,next,hide]=root.querySelectorAll('button');
 const bar=root.querySelector('aside'),query=root.querySelector('input'),count=root.querySelector('output'),status=root.querySelector('small');
 const snapshot=()=>[x.value,x.selectionStart,x.selectionEnd];
 let history=[snapshot()],index=0,hits=[],current=-1,composing=false;
 function refresh(){
   undo.disabled=index===0;redo.disabled=index===history.length-1;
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
