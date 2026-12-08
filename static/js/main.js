(function(){
"use strict";
var $=function(id){return document.getElementById(id)};
var PREDICT_URL="predict", MAX_BYTES=10*1024*1024, MAX_SIDE=1024;
var root=document.documentElement;
var reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
var sleep=function(ms){return new Promise(function(r){setTimeout(r,ms)})};
var esc=function(s){return String(s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})};

/* ---------- headline word reveal (one orchestrated moment) ---------- */
(function(){
  var h=$("title"), words=h.textContent.split(" ");
  h.setAttribute("aria-label",h.textContent);
  h.innerHTML=words.map(function(w,i){return '<span class="w" aria-hidden="true"><span style="--i:'+i+'">'+esc(w)+'</span></span>'}).join(" ");
  h.classList.add("ready");
})();

/* ---------- theme ---------- */
var saved=null; try{saved=localStorage.getItem("rs-theme")}catch(e){}
root.setAttribute("data-theme",saved||(matchMedia("(prefers-color-scheme: light)").matches?"light":"dark"));
var contour="139,151,255";
function readContour(){contour=getComputedStyle(root).getPropertyValue("--contour").trim()||contour}
readContour();
$("theme").addEventListener("click",function(){
  var t=root.getAttribute("data-theme")==="dark"?"light":"dark";
  root.setAttribute("data-theme",t); try{localStorage.setItem("rs-theme",t)}catch(e){}
  readContour(); if(reduce) drawBg(0);
});

/* ---------- living contour background + cursor colour ---------- */
var cv=$("bg"), cx=cv.getContext("2d"), W=0, H=0;
var mouse={x:.72,y:.3,tx:.72,ty:.3}, ptr={x:-999,y:-999,has:false};
var hue=230, targetHue=230, particles=[], rafPaint=0;
function lit(){return root.getAttribute("data-theme")==="dark"?68:50}
function size(){var d=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=W*d;cv.height=H*d;cx.setTransform(d,0,0,d,0,0)}
function setHue(h){root.style.setProperty("--hue",Math.round(((h%360)+360)%360))}

function drawBg(t){
  t=t/1000;
  mouse.x+=(mouse.tx-mouse.x)*.05; mouse.y+=(mouse.ty-mouse.y)*.05;
  hue+=(targetHue-hue)*.08; setHue(hue);
  var L=lit(), m=Math.min(W,H);
  cx.clearRect(0,0,W,H);

  // soft colour glow that follows the cursor
  if(ptr.has){
    var gx=mouse.x*W, gy=mouse.y*H, g=cx.createRadialGradient(gx,gy,0,gx,gy,320);
    g.addColorStop(0,"hsla("+hue+",95%,"+L+"%,"+(L>60?.2:.15)+")");
    g.addColorStop(1,"hsla("+hue+",95%,"+L+"%,0)");
    cx.fillStyle=g; cx.fillRect(0,0,W,H);
  }

  // contour lines: two fixed fields in the theme colour, one that follows the cursor in its colour
  cx.lineWidth=1;
  var cs=[{x:.12,y:.22,r:.42,p:0},{x:.9,y:.85,r:.5,p:2},{x:mouse.x,y:mouse.y,r:.3,p:4,live:true}];
  cs.forEach(function(c){
    for(var k=1;k<=13;k++){
      var base=k*(c.r*m/13), a=.2-k*.014; if(a<=0) break;
      cx.strokeStyle=c.live?"hsla("+hue+",95%,"+L+"%,"+Math.min(.7,a*2.6)+")":"rgba("+contour+","+a+")";
      cx.beginPath();
      for(var i=0;i<=90;i++){
        var th=i/90*Math.PI*2, rr=base*(1+.1*Math.sin(th*3+t*.5+k*.35+c.p)+.06*Math.sin(th*5-t*.7+c.p));
        var x=c.x*W+Math.cos(th)*rr, y=c.y*H+Math.sin(th)*rr;
        i?cx.lineTo(x,y):cx.moveTo(x,y);
      }
      cx.closePath(); cx.stroke();
    }
  });

  // colour particle trail
  for(var j=particles.length-1;j>=0;j--){
    var p=particles[j]; p.life--;
    if(p.life<=0){particles.splice(j,1);continue}
    p.x+=p.vx; p.y+=p.vy; p.vx*=.96; p.vy=p.vy*.96-.012;
    var f=p.life/p.max;
    cx.fillStyle="hsla("+p.h+",95%,"+L+"%,"+(f*.85)+")";
    cx.beginPath(); cx.arc(p.x,p.y,p.s*f+.6,0,6.283); cx.fill();
  }
}
function loop(t){drawBg(t);requestAnimationFrame(loop)}
size(); addEventListener("resize",function(){size();if(reduce)drawBg(0)});

/* spotlight positions for panels, buttons, the image stage and the headline words */
function paintSpots(){
  rafPaint=0;
  var els=document.querySelectorAll(".panel,.stage,.btn,.chip");
  for(var i=0;i<els.length;i++){
    var r=els[i].getBoundingClientRect();
    if(ptr.x<r.left-80||ptr.x>r.right+80||ptr.y<r.top-80||ptr.y>r.bottom+80) continue;
    els[i].style.setProperty("--px",(ptr.x-r.left)+"px");
    els[i].style.setProperty("--py",(ptr.y-r.top)+"px");
  }
  var ws=document.querySelectorAll("#title .w>span");
  for(var k=0;k<ws.length;k++){
    var q=ws[k].getBoundingClientRect();
    ws[k].style.setProperty("--hx",(ptr.x-q.left)+"px");
    ws[k].style.setProperty("--hy",(ptr.y-q.top)+"px");
  }
}
function schedulePaint(){if(!rafPaint) rafPaint=requestAnimationFrame(paintSpots)}

addEventListener("pointermove",function(e){
  var dist=ptr.has?Math.hypot(e.clientX-ptr.x,e.clientY-ptr.y):0;
  ptr.x=e.clientX; ptr.y=e.clientY; ptr.has=true;
  mouse.tx=ptr.x/W; mouse.ty=ptr.y/H;
  targetHue=200+mouse.tx*150+mouse.ty*70;
  schedulePaint();
  if(reduce){hue=targetHue;setHue(hue);return}
  var n=Math.min(4,1+Math.floor(dist/14));
  for(var i=0;i<n;i++){
    var life=38+Math.random()*34;
    particles.push({x:ptr.x+(Math.random()-.5)*10,y:ptr.y+(Math.random()-.5)*10,
      vx:(Math.random()-.5)*1.7,vy:(Math.random()-.5)*1.7,life:life,max:life,s:2+Math.random()*4.5,h:hue+(Math.random()*60-30)});
  }
  if(particles.length>240) particles.splice(0,particles.length-240);
});
document.documentElement.addEventListener("pointerleave",function(){ptr.has=false});
addEventListener("scroll",schedulePaint,{passive:true});
reduce?drawBg(0):requestAnimationFrame(loop);

/* ---------- server status ---------- */
fetch("./").then(function(r){setStatus(r.ok)}).catch(function(){setStatus(false)});
function setStatus(ok){$("status").innerHTML='<span class="dot '+(ok?"on":"off")+'"></span><span>'+(ok?"Server online":"Server unavailable")+"</span>"}

/* ---------- elements & state ---------- */
var stage=$("stage"), frame=$("frame"), img=$("preview"), lens=$("lens"), fileIn=$("file");
var bPredict=$("predict"), bClear=$("clear"), errEl=$("error"), resEl=$("result"), histEl=$("hist");
var S={b64:null,name:"",thumb:"",w:0,h:0,busy:false,last:null}, history=[];

function showErr(m){errEl.textContent=m;errEl.classList.remove("show");void errEl.offsetWidth;errEl.classList.add("show")}
function hideErr(){errEl.classList.remove("show")}
function setBusy(b){
  S.busy=b; stage.classList.toggle("busy",b); bPredict.classList.toggle("busy",b);
  $("ptext").textContent=b?"Analyzing":"Analyze image";
  bPredict.disabled=b||!S.b64; bClear.disabled=b||!S.b64;
}

/* ---------- tilt on empty stage (invites interaction) ---------- */
stage.addEventListener("pointermove",function(e){
  if(S.b64||reduce||e.pointerType==="touch") return;
  var r=stage.getBoundingClientRect(), x=(e.clientX-r.left)/r.width-.5, y=(e.clientY-r.top)/r.height-.5;
  stage.style.transform="rotateY("+(x*7)+"deg) rotateX("+(-y*7)+"deg)";
});
stage.addEventListener("pointerleave",function(){stage.style.transform="";lens.style.display="none"});

/* ---------- ripple ---------- */
function ripple(e){
  var r=stage.getBoundingClientRect(), s=document.createElement("span"), d=Math.max(r.width,r.height)*1.4;
  s.className="ripple"; s.style.cssText="width:"+d+"px;height:"+d+"px;left:"+((e.clientX||r.left+r.width/2)-r.left-d/2)+"px;top:"+((e.clientY||r.top+r.height/2)-r.top-d/2)+"px";
  stage.appendChild(s); setTimeout(function(){s.remove()},700);
}

/* ---------- loading files ---------- */
function fit(){
  if(!S.w) return; var s=stage.clientWidth, k=Math.min(s/S.w,s/S.h)*.92;
  frame.style.width=S.w*k+"px"; frame.style.height=S.h*k+"px";
}
addEventListener("resize",fit);

function loadFile(f){
  hideErr(); resetResult(); resetSteps();
  if(!f) return;
  if(!/^image\/(jpeg|png)$/.test(f.type)) return showErr("Unsupported file type. Choose a JPG or PNG image.");
  if(f.size>MAX_BYTES) return showErr("This file is larger than 10 MB. Choose a smaller image.");
  var fr=new FileReader();
  fr.onerror=function(){showErr("The file could not be read. Try another image.")};
  fr.onload=function(e){
    var im=new Image();
    im.onerror=function(){showErr("This file is not a valid image.")};
    im.onload=function(){
      var sc=Math.min(1,MAX_SIDE/Math.max(im.width,im.height)), w=Math.round(im.width*sc), h=Math.round(im.height*sc);
      var c=document.createElement("canvas"); c.width=w; c.height=h; c.getContext("2d").drawImage(im,0,0,w,h);
      S.b64=c.toDataURL("image/jpeg",.95).replace(/^data:image\/jpeg;base64,/,"");
      var t=document.createElement("canvas"); t.width=t.height=88; var tc=t.getContext("2d"), k=Math.max(88/im.width,88/im.height);
      tc.drawImage(im,(88-im.width*k)/2,(88-im.height*k)/2,im.width*k,im.height*k); S.thumb=t.toDataURL("image/jpeg",.7);
      S.name=f.name||"pasted-image"; S.w=im.width; S.h=im.height; S.src=e.target.result;
      img.src=S.src; stage.style.transform=""; stage.classList.add("has"); fit();
      $("fname").textContent=S.name; $("fdim").textContent=im.width+" × "+im.height+" px"; setBusy(false);
    };
    im.src=e.target.result;
  };
  fr.readAsDataURL(f);
}
function clearAll(){
  S.b64=null;S.w=0;fileIn.value="";img.removeAttribute("src");stage.classList.remove("has");lens.style.display="none";
  $("fname").textContent="";$("fdim").textContent="";hideErr();resetResult();resetSteps();setBusy(false);
}
stage.addEventListener("click",function(e){if(S.busy)return;ripple(e);fileIn.click()});
stage.addEventListener("keydown",function(e){if((e.key==="Enter"||e.key===" ")&&!S.busy){e.preventDefault();fileIn.click()}});
$("choose").addEventListener("click",function(){fileIn.click()});
fileIn.addEventListener("change",function(){loadFile(fileIn.files[0])});
bClear.addEventListener("click",clearAll);
["dragenter","dragover"].forEach(function(n){stage.addEventListener(n,function(e){e.preventDefault();stage.classList.add("drag")})});
["dragleave","drop"].forEach(function(n){stage.addEventListener(n,function(e){e.preventDefault();stage.classList.remove("drag")})});
stage.addEventListener("drop",function(e){ripple(e);loadFile(e.dataTransfer.files[0])});
addEventListener("paste",function(e){
  var items=(e.clipboardData||{}).items||[];
  for(var i=0;i<items.length;i++){ if(items[i].type.indexOf("image")===0){loadFile(items[i].getAsFile());break} }
});
addEventListener("keydown",function(e){ if((e.ctrlKey||e.metaKey)&&e.key==="Enter") analyze() });

/* ---------- magnifier ---------- */
var Z=2.6, L=128;
stage.addEventListener("pointermove",function(e){
  if(!S.b64||S.busy){lens.style.display="none";return}
  var f=frame.getBoundingClientRect(), s=stage.getBoundingClientRect();
  var x=e.clientX-f.left, y=e.clientY-f.top;
  if(x<0||y<0||x>f.width||y>f.height){lens.style.display="none";return}
  lens.style.display="block";
  lens.style.left=(e.clientX-s.left-L/2)+"px"; lens.style.top=(e.clientY-s.top-L/2-(e.pointerType==="touch"?70:0))+"px";
  lens.style.backgroundImage="url("+S.src+")";
  lens.style.backgroundSize=(f.width*Z)+"px "+(f.height*Z)+"px";
  lens.style.backgroundPosition=(-(x*Z-L/2))+"px "+(-(y*Z-L/2))+"px";
});

/* ---------- pipeline steps ---------- */
var STEPS=["Preparing the image","Resizing to 224 × 224","Running the model","Reading the result"];
var CHECK='<svg viewBox="0 0 12 12" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 6.5l2.2 2.2 4.8-5"/></svg>';
function resetSteps(){$("steps").innerHTML=STEPS.map(function(s){return '<li><span class="ic">'+CHECK+"</span>"+s+"</li>"}).join("")}
function mark(i,st){var li=$("steps").children[i]; if(li) li.className=st}
resetSteps();

/* ---------- result ---------- */
function resetResult(){resEl.className="result idle";resEl.innerHTML="<div>Your result will appear here.</div>";S.last=null}
var C=2*Math.PI*52;
function countUp(el,to,ms){
  if(reduce){el.textContent=to.toFixed(1);return}
  var t0=performance.now();
  (function f(n){var p=Math.min(1,(n-t0)/ms), e=1-Math.pow(1-p,3); el.textContent=(to*e).toFixed(1); if(p<1)requestAnimationFrame(f)})(t0);
}
function showResult(label,conf){
  var tumor=/tumou?r/i.test(label), has=typeof conf==="number";
  var pct=has?Math.max(0,Math.min(100,conf<=1?conf*100:conf)):100;
  S.last={label:label,pct:has?pct:null,tumor:tumor};
  var mid=has?'<span><span id="num">0.0</span>%<small>confidence</small></span>'
    :(tumor?'<svg viewBox="0 0 24 24" stroke="var(--bad)"><path d="M12 7v6M12 17h.01"/></svg>':'<svg viewBox="0 0 24 24" stroke="var(--ok)"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>');
  resEl.className="result "+(tumor?"tumor":"normal");
  resEl.innerHTML='<div class="gauge"><svg viewBox="0 0 120 120"><circle class="tr" cx="60" cy="60" r="52"/><circle class="pg" id="pg" cx="60" cy="60" r="52" style="stroke-dasharray:'+C+';stroke-dashoffset:'+C+'"/></svg><div class="mid">'+mid+'</div></div>'+
    '<div><div class="verdict-lbl">Model prediction</div><div class="verdict">'+esc(label)+'</div>'+
    '<p class="note">'+(tumor?"Features consistent with a tumor were found. Have this image reviewed by a clinician.":"No features consistent with a tumor were found in this image.")+'</p>'+
    '<div class="res-actions"><button class="btn sm" id="dl">Download report</button><button class="btn sm" id="again">Analyze another</button></div></div>';
  requestAnimationFrame(function(){requestAnimationFrame(function(){$("pg").style.strokeDashoffset=C*(1-pct/100)})});
  if(has) countUp($("num"),pct,1200);
  $("dl").addEventListener("click",report); $("again").addEventListener("click",function(){clearAll();stage.focus()});
  return tumor;
}

/* ---------- history ---------- */
function drawHist(){
  $("clearHist").hidden=!history.length;
  histEl.innerHTML=history.length?history.map(function(h){
    return '<div class="chip"><img alt="" src="'+h.thumb+'"><div><b>'+esc(h.name)+'</b><span class="'+(h.tumor?"t":"n")+'">'+esc(h.label)+(h.pct!=null?" · "+h.pct.toFixed(1)+"%":"")+"</span></div></div>";
  }).join(""):'<span class="none">No images analyzed yet.</span>';
}
$("clearHist").addEventListener("click",function(){history=[];drawHist()});

/* ---------- analyze ---------- */
var cur=0;
async function analyze(){
  if(!S.b64||S.busy) return;
  hideErr(); setBusy(true); resetSteps(); resEl.className="result idle"; resEl.innerHTML="<div>Analyzing…</div>";
  var ctrl=new AbortController(), timer=setTimeout(function(){ctrl.abort()},90000);
  try{
    cur=0; mark(0,"active"); await sleep(reduce?0:380); mark(0,"done");
    cur=1; mark(1,"active"); await sleep(reduce?0:480); mark(1,"done");
    cur=2; mark(2,"active");
    var r=await fetch(PREDICT_URL,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({image:S.b64}),signal:ctrl.signal});
    if(!r.ok) throw new Error("Server returned "+r.status);
    var res=await r.json(), item=Array.isArray(res)?res[0]:res;
    if(!item||!item.image) throw new Error("Unexpected response from server");
    mark(2,"done"); cur=3; mark(3,"active"); await sleep(reduce?0:420); mark(3,"done");
    var tumor=showResult(item.image,item.confidence);
    history.unshift({name:S.name,thumb:S.thumb,label:item.image,pct:S.last.pct,tumor:tumor}); history=history.slice(0,12); drawHist();
  }catch(err){
    mark(cur,"fail"); resetResult();
    showErr(err.name==="AbortError"?"The server took too long to respond. Try again in a moment.":"Analysis failed. "+err.message+". Check that the server is running and try again.");
  }finally{clearTimeout(timer);setBusy(false)}
}
bPredict.addEventListener("click",analyze);

/* ---------- downloadable report ---------- */
function report(){
  if(!S.last) return;
  var c=document.createElement("canvas"); c.width=1000; c.height=560; var g=c.getContext("2d");
  var dark=root.getAttribute("data-theme")==="dark", bg=dark?"#0a0f1d":"#ffffff", ink=dark?"#e9edfa":"#141a2e", mut=dark?"#98a3c4":"#5d6785";
  var col=S.last.tumor?(dark?"#ff7b72":"#c62828"):(dark?"#4ade9a":"#14804a");
  g.fillStyle=bg; g.fillRect(0,0,1000,560);
  var im=new Image(); im.onload=function(){
    var k=Math.min(440/im.width,440/im.height), w=im.width*k, h=im.height*k;
    g.fillStyle="#04060c"; g.fillRect(40,60,440,440); g.drawImage(im,40+(440-w)/2,60+(440-h)/2,w,h);
    g.fillStyle=mut; g.font="600 15px Manrope,sans-serif"; g.fillText("RenalScan · Kidney CT classification report",520,80);
    g.fillStyle=mut; g.font="500 15px Manrope,sans-serif"; g.fillText("Model prediction",520,150);
    g.fillStyle=col; g.font="600 64px Fraunces,Georgia,serif"; g.fillText(S.last.label,520,215);
    if(S.last.pct!=null){g.fillStyle=ink;g.font="600 22px Manrope,sans-serif";g.fillText("Confidence "+S.last.pct.toFixed(1)+"%",520,262);}
    g.fillStyle=mut; g.font="500 14px Manrope,sans-serif";
    g.fillText("File: "+S.name,520,320); g.fillText("Date: "+new Date().toLocaleString(),520,345);
    var d="Research output only. Not a medical diagnosis. Please consult a qualified clinician.";
    g.fillText(d.slice(0,56),520,440); g.fillText(d.slice(56),520,462);
    c.toBlob(function(b){var a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="renalscan-report.png";a.click();setTimeout(function(){URL.revokeObjectURL(a.href)},1000)});
  }; im.src=S.src;
}
})();
