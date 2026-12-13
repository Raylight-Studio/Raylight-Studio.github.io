/* SECTION: 横屏模式 —— 手机上切到电脑版界面（不调用全屏 / 转屏接口，避免卡死） */
(function(){
  "use strict";
  var html=document.documentElement;
  var nav=document.getElementById("topnav")||document.body;
  var btn=document.createElement("button");
  btn.id="landBtn";btn.type="button";btn.title="切换横屏 / 电脑版界面";btn.setAttribute("aria-label","切换横屏 / 电脑版界面");
  btn.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="6" width="18" height="12" rx="2"/><path d="M8 3v3M16 3v3"/></svg>';

  var toast=document.createElement("div");toast.id="landToast";
  var hint=document.createElement("div");hint.id="landHint";
  hint.innerHTML='<div class="lh-card">'+
    '<div class="lh-ic"><svg viewBox="0 0 64 64" aria-hidden="true"><rect x="22" y="8" width="20" height="48" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><rect x="28" y="14" width="8" height="3" rx="1.5" fill="currentColor"/></svg></div>'+
    '<b>已切到横屏排版</b>'+
    '<p>请把手机横过来。手机浏览器不允许网页强制转屏，只能靠你转动设备 —— 转过去之后就是完整的电脑版宽屏界面。</p>'+
    '<div class="lh-row"><button type="button" class="lh-ok">知道了</button></div>'+
  '</div>';

  nav.appendChild(btn);document.body.appendChild(toast);document.body.appendChild(hint);

  var tt=0;
  function tip(t){toast.textContent=t;toast.classList.add("on");clearTimeout(tt);tt=setTimeout(function(){toast.classList.remove("on");},1700);}
  function isLandscape(){return window.innerWidth>window.innerHeight;}
  function setLand(on){
    html.classList.toggle("land",!!on);
    if(on){html.classList.remove("mb");}
    else if(window.RL_MB){html.classList.add("mb");}
    btn.classList.toggle("on",!!on);
    btn.title=on?"切回竖屏布局":"切成横屏 / 电脑版界面";
    if(!on)hint.classList.remove("on");
    try{window.dispatchEvent(new Event("resize"));}catch(e){}
  }
  btn.addEventListener("click",function(){
    var on=html.classList.contains("land");
    if(on){setLand(false);tip("已切回竖屏模式");return;}
    setLand(true);
    if(isLandscape()){tip("横屏模式 · 电脑版界面");}
    else{hint.classList.add("on");tip("排版已换成电脑版 · 请把手机横过来");}
  });
  hint.addEventListener("click",function(e){
    if(e.target&&e.target.classList&&e.target.classList.contains("lh-ok"))hint.classList.remove("on");
  });
  window.addEventListener("resize",function(){
    if(isLandscape())hint.classList.remove("on");
  });
  /* 设备本来就在横屏（用户自己转过来了），排版也跟着切电脑版 */
  window.addEventListener("orientationchange",function(){
    setTimeout(function(){if(isLandscape()&&html.classList.contains("land"))hint.classList.remove("on");},260);
  });
  if(window.innerWidth>760&&html.classList.contains("land"))html.classList.remove("mb");

  var nav2=document.getElementById("topnav");
  if(nav2&&nav2.classList&&!nav2.dataset.landInit){
    nav2.dataset.landInit="1";
  }
})();

/* SECTION: quality-governor —— 低端设备自动降档 */
(function(){
"use strict";
var q={tier:'high',n:1,dprCap:2,grain:true};
function readForced(){
  try{var m=(location.search.match(/[?&]q=(low|mid|high)/)||[])[1];if(m)return m;}catch(e){}
  try{var v=localStorage.getItem('rl_q');if(v==='low'||v==='mid'||v==='high')return v;}catch(e){}
  return null;
}
var forced=readForced();
var cores=navigator.hardwareConcurrency||4;
var mem=navigator.deviceMemory||4;
var coarse=false;try{coarse=window.matchMedia('(pointer:coarse)').matches;}catch(e){}
var small=Math.min(screen.width||9999,screen.height||9999)<430;
var auto=(cores<=4||mem<=4||(coarse&&small))?'low':((cores<=6||mem<=8||coarse))?'mid':'high';
if(window.RL_MB)auto='high';   /* 手机端恢复高画质：清晰优先 */
q.tier=forced||auto;
q.autoDown=false;
function apply(){
  q.n=q.tier==='low'?0.32:(q.tier==='mid'?0.62:1);
  q.dprCap=q.tier==='low'?1:(q.tier==='mid'?1.35:2);
  q.grain=q.tier!=='low';
  var el=document.documentElement;
  el.classList.remove('q-low','q-mid');
  if(q.tier==='low')el.classList.add('q-low');
  else if(q.tier==='mid')el.classList.add('q-mid');
}
var sm=[],last=0,guard=0,chk=0;
q.tick=function(t){
  if(window.RL_MB)return;              /* 手机端不自动降档，始终高画质 */
  if(last){var d=t-last;if(d>0&&d<250){sm.push(d);if(sm.length>50)sm.shift();}}
  last=t;
  if(sm.length>=42&&t-chk>2600){
    chk=t;var sum=0;for(var i=0;i<sm.length;i++)sum+=sm[i];
    var avg=sum/sm.length;q.avgMs=Math.round(avg*10)/10;
    if(avg>21&&q.tier==='high'&&guard<2){q.tier='mid';guard++;q.autoDown=true;apply();sm=[];}
    else if(avg>32&&q.tier!=='low'&&guard<2){q.tier='low';guard++;q.autoDown=true;apply();sm=[];}
  }
};
q.force=function(t){try{localStorage.setItem('rl_q',t);}catch(e){}q.tier=t;apply();};
window.QN=function(k){return Math.max(2,Math.round(k*q.n));};
window.GRN=function(k){return q.grain?k:0;};
window.SB=function(v){return q.tier==='low'?0:v;};
window.RLQ=q;apply();
})();
;
/* ---- MC 分区：横幅分屏切换 ---- */
(function(){
  var page=document.getElementById("page-mc");if(!page)return;
  var slides=page.querySelectorAll(".mc-slide"),ths=page.querySelectorAll(".mc-th"),cur=0;
  function go(n){
    if(!slides.length)return;
    cur=(n%slides.length+slides.length)%slides.length;
    for(var i=0;i<slides.length;i++){slides[i].classList.toggle("on",i===cur);}
    for(var j=0;j<ths.length;j++){ths[j].classList.toggle("on",j===cur);}
  }
  var pv=page.querySelector(".mc-prev"),nx=page.querySelector(".mc-next");
  if(pv)pv.addEventListener("click",function(){go(cur-1);});
  if(nx)nx.addEventListener("click",function(){go(cur+1);});
  for(var k=0;k<ths.length;k++){(function(k){ths[k].addEventListener("click",function(){go(k);});})(k);}
  page.addEventListener("click",function(e){
    var g=e.target.closest?e.target.closest("[data-mc-go]"):null;
    if(g){go(parseInt(g.getAttribute("data-mc-go"),10)||1);}
  });
  go(0);
})();
/* SECTION: router */
(function(){
"use strict";
var routes=["home","ba","mgwt","cod","mc","crs","rtl","tech","manage","join","events","projects","changelog","download","faq","legal"];
var ANIM_INTRO={ba:1,mgwt:1,cod:1,mc:1,crs:1,rtl:1,tech:1};
var current="home";
var pendingIntro=null;
var introSeen={};
["ba","mgwt","cod","mc","crs","rtl","tech"].forEach(function(m){try{introSeen[m]=sessionStorage.getItem("rl_intro_"+m)==="1";}catch(e){}});
function markIntroSeen(m){introSeen[m]=true;try{sessionStorage.setItem("rl_intro_"+m,"1");}catch(e){}}
var pages={};
routes.forEach(function(r){pages[r]=document.getElementById("page-"+r);});
var navLinks=document.querySelectorAll("#topnav .links a,#topbar a[data-route]");

function parseHash(){
  var h=location.hash.replace(/^#\/?/,"");
  return routes.indexOf(h)>=0?h:"home";
}
function show(route){
  routes.forEach(function(r){pages[r].classList.toggle("active",r===route);});
  document.body.dataset.page=route;
  navLinks.forEach(function(a){a.classList.toggle("on",a.dataset.route===route);});
  current=route;
  window.scrollTo(0,0);
  sizeAll();
  setActiveEngine(route);
  if(window.RLIMG)window.RLIMG.only(route);
  if(window.RLMX)window.RLMX.route(route);
}
document.addEventListener("click",function(e){
  var a=e.target.closest("a[data-route]");
  if(!a)return;
  e.preventDefault();
  var target=a.dataset.route;
  if(target===current)return;
  if(ANIM_INTRO[target]&&!introSeen[target]){pendingIntro=target;markIntroSeen(target);}
  location.hash="#/"+target;
});
window.addEventListener("hashchange",function(){
  var r=parseHash();
  show(r);
  if(pendingIntro===r){var t=pendingIntro;pendingIntro=null;playIntro(t);}
});

/* SECTION: canvas-common */
var dpr=Math.min(window.devicePixelRatio||1,(window.RLQ?RLQ.dprCap:2));
function fit(cv){
  var w,h,cs=(window.getComputedStyle?getComputedStyle(cv):null),pos=cs?cs.position:'static';
  if(pos==='fixed'||pos==='absolute'){
    var sw=cv.style.width,sh=cv.style.height,r0;
    cv.style.width='';cv.style.height='';
    r0=cv.getBoundingClientRect();
    cv.style.width=sw;cv.style.height=sh;
    if(r0&&r0.width>=8&&r0.height>=8){w=Math.round(r0.width);h=Math.round(r0.height);}
    else{w=window.innerWidth;h=window.innerHeight;}
  }else{
    var r=(cv.getBoundingClientRect?cv.getBoundingClientRect():null);
    if(r&&r.width>=8&&r.height>=8){w=Math.round(r.width);h=Math.round(r.height);}
    else{w=window.innerWidth;h=window.innerHeight;}
  }
  cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);
  cv.style.width=w+"px";cv.style.height=h+"px";
  cv._cw=w;cv._ch=h;
  var ctx=cv.getContext("2d");
  ctx.setTransform(dpr,0,0,dpr,0,0);
  return ctx;
}
var engines={};
var activeEngine=null;
function setActiveEngine(route){activeEngine=engines[route]||null;}
function sizeAll(){
  Object.keys(engines).forEach(function(k){engines[k].resize();});
}
window.addEventListener("resize",function(){sizeAll();});

/* SECTION: home-particles */
(function(){
  var cv=document.getElementById("homeCanvas"),ctx=null;
  var colors=["#7cc4f0","#e6c15a","#ff8c3a","#c9d2da","#5aa7e8"];
  var dots=[];
  function resize(){
    ctx=fit(cv);
    if(!dots.length){
      for(var i=0;i<64;i++){
        dots.push({x:Math.random(),y:Math.random(),vx:(Math.random()-.5)*.00012,vy:(Math.random()-.5)*.0001,c:colors[i%5],r:.8+Math.random()*1.8,a:.14+Math.random()*.26,ph:Math.random()*6.28});
      }
    }
  }
  engines.home={resize:resize,draw:function(t){
    if(!ctx)return;
    var w=(cv._cw||window.innerWidth),h=(cv._ch||window.innerHeight);
    ctx.clearRect(0,0,w,h);
    for(var i=0;i<dots.length;i++){
      var d=dots[i];
      d.x+=d.vx;d.y+=d.vy;
      if(d.x<0)d.x=1;if(d.x>1)d.x=0;if(d.y<0)d.y=1;if(d.y>1)d.y=0;
      var tw=d.a*(0.7+0.3*Math.sin(t*0.0006+d.ph));
      ctx.globalAlpha=tw;
      ctx.fillStyle=d.c;
      ctx.beginPath();
      ctx.arc(d.x*w,d.y*h,d.r,0,6.283);
      ctx.fill();
    }
    ctx.globalAlpha=1;
  }};
  resize();
})();

/* SECTION: cod-thermal */
(function(){
  var cv=document.getElementById("codCanvas"),ctx=null;
  var off=document.createElement("canvas");off.width=176;off.height=104;
  var octx=off.getContext("2d");
  var blobs=[];
  for(var i=0;i<7;i++){
    blobs.push({bx:.12+Math.random()*.76,by:.15+Math.random()*.7,r:.10+Math.random()*.14,sp:.00006+Math.random()*.00012,ph:Math.random()*6.28,amp:.05+Math.random()*.09});
  }
  function resize(){ctx=fit(cv);}
  engines.cod={resize:resize,draw:function(t){
    if(!ctx)return;
    var W=off.width,H=off.height;
    octx.globalCompositeOperation="source-over";
    octx.fillStyle="#050a18";
    octx.fillRect(0,0,W,H);
    octx.globalCompositeOperation="lighter";
    for(var i=0;i<blobs.length;i++){
      var b=blobs[i];
      var x=(b.bx+Math.sin(t*b.sp+b.ph)*b.amp)*W;
      var y=(b.by+Math.cos(t*b.sp*1.3+b.ph)*b.amp*.7)*H;
      var r=b.r*W*(1+0.12*Math.sin(t*.0004+b.ph));
      var g=octx.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,"rgba(255,255,245,.95)");
      g.addColorStop(.22,"rgba(255,220,120,.85)");
      g.addColorStop(.48,"rgba(255,140,50,.6)");
      g.addColorStop(.72,"rgba(140,170,50,.32)");
      g.addColorStop(1,"rgba(10,18,38,0)");
      octx.fillStyle=g;
      octx.beginPath();octx.arc(x,y,r,0,6.283);octx.fill();
    }
    var w=(cv._cw||window.innerWidth),h=(cv._ch||window.innerHeight);
    ctx.imageSmoothingEnabled=false;
    ctx.clearRect(0,0,w,h);
    ctx.globalAlpha=.85;
    ctx.drawImage(off,0,0,w,h);
    ctx.globalAlpha=1;
  }};
  resize();
})();

/* SECTION: crs-radar */
(function(){
  var cv=document.getElementById("crsCanvas"),ctx=null;
  var blips=[];
  for(var i=0;i<9;i++){blips.push({ang:Math.random()*6.28,rad:.2+Math.random()*.75,until:0});}
  function resize(){ctx=fit(cv);}
  engines.crs={resize:resize,draw:function(t){
    if(!ctx)return;
    var w=(cv._cw||window.innerWidth),h=(cv._ch||window.innerHeight);
    ctx.clearRect(0,0,w,h);
    var cx=w*.74,cy=h*.45;
    var R=Math.min(w*.42,h*.42);
    var sweep=(t*.0007)%6.283;
    ctx.save();
    ctx.translate(cx,cy);
    ctx.strokeStyle="rgba(255,140,58,.28)";
    ctx.lineWidth=1;
    for(var k=1;k<=4;k++){
      ctx.beginPath();ctx.arc(0,0,R*k/4,0,6.283);ctx.stroke();
    }
    ctx.strokeStyle="rgba(255,140,58,.35)";
    for(var a=0;a<60;a++){
      var an=a*6.283/60,l=(a%5===0)?10:5;
      ctx.beginPath();
      ctx.moveTo(Math.cos(an)*(R-l),Math.sin(an)*(R-l));
      ctx.lineTo(Math.cos(an)*R,Math.sin(an)*R);
      ctx.stroke();
    }
    ctx.beginPath();ctx.moveTo(-R,0);ctx.lineTo(R,0);ctx.moveTo(0,-R);ctx.lineTo(0,R);
    ctx.strokeStyle="rgba(255,140,58,.15)";ctx.stroke();
    for(var s=0;s<46;s++){
      var aa=sweep-s*.016;
      ctx.strokeStyle="rgba(255,150,70,"+(0.34*(1-s/46)).toFixed(3)+")";
      ctx.lineWidth=2.4;
      ctx.beginPath();
      ctx.moveTo(0,0);
      ctx.lineTo(Math.cos(aa)*R,Math.sin(aa)*R);
      ctx.stroke();
    }
    ctx.lineWidth=1;
    for(var b=0;b<blips.length;b++){
      var bl=blips[b];
      var diff=(sweep-bl.ang+6.283)%6.283;
      var glow=Math.max(0,1-diff/2.2);
      if(glow<=0.02){
        if(t>bl.until){bl.ang=Math.random()*6.283;bl.rad=.2+Math.random()*.75;bl.until=t+2000+Math.random()*5000;}
        continue;
      }
      var bx=Math.cos(bl.ang)*R*bl.rad,by=Math.sin(bl.ang)*R*bl.rad;
      ctx.fillStyle="rgba(255,190,110,"+(glow*.9).toFixed(3)+")";
      ctx.beginPath();ctx.arc(bx,by,2.4+glow*2,0,6.283);ctx.fill();
      ctx.strokeStyle="rgba(255,150,70,"+(glow*.4).toFixed(3)+")";
      ctx.beginPath();ctx.arc(bx,by,6+glow*8,0,6.283);ctx.stroke();
    }
    ctx.restore();
  }};
  resize();
})();

/* SECTION: rtl-sparks */
(function(){
  var cv=document.getElementById("rtlCanvas"),ctx=null;
  var parts=[],lastBurst=0;
  function resize(){ctx=fit(cv);}
  function spawn(n,burst){
    var w=(cv._cw||window.innerWidth);
    var ox=w-30-Math.random()*60,oy=34+Math.random()*26;
    for(var i=0;i<n;i++){
      var ang=Math.PI*(0.55+Math.random()*0.75);
      var sp=(burst?2.2:1.1)+Math.random()*(burst?4.2:2.2);
      parts.push({x:ox,y:oy,px:ox,py:oy,vx:Math.cos(ang)*sp,vy:Math.sin(ang)*sp-1.4-Math.random()*1.6,life:1,decay:.008+Math.random()*.02,r:.7+Math.random()*1.5});
    }
  }
  engines.rtl={resize:resize,draw:function(t){
    if(!ctx)return;
    var w=(cv._cw||window.innerWidth),h=(cv._ch||window.innerHeight);
    ctx.clearRect(0,0,w,h);
    if(t-lastBurst>900+Math.random()*500){lastBurst=t;spawn(26,true);}
    if(Math.random()<.3)spawn(1,false);
    var g=ctx.createRadialGradient(w-46,44,0,w-46,44,90);
    g.addColorStop(0,"rgba(255,180,80,.28)");g.addColorStop(1,"rgba(255,120,40,0)");
    ctx.fillStyle=g;ctx.fillRect(w-150,0,150,150);
    for(var i=parts.length-1;i>=0;i--){
      var p=parts[i];
      p.px=p.x;p.py=p.y;
      p.vy+=.09;p.vx*=.985;
      p.x+=p.vx;p.y+=p.vy;
      p.life-=p.decay;
      if(p.life<=0||p.y>h+20){parts.splice(i,1);continue;}
      var heat=p.life;
      var col=heat>.72?"255,244,214":heat>.45?"255,196,90":heat>.22?"255,130,40":"150,60,25";
      ctx.strokeStyle="rgba("+col+","+(heat*.95).toFixed(3)+")";
      ctx.lineWidth=p.r;
      ctx.beginPath();ctx.moveTo(p.px,p.py);ctx.lineTo(p.x,p.y);ctx.stroke();
    }
    if(parts.length>420)parts.splice(0,parts.length-420);
  }};
  resize();
})();

/* SECTION: intro-animations */
var overlay=document.getElementById("introOverlay");
var introCv=document.getElementById("introCanvas");
var introLogo=document.getElementById("introLogo");
var introMode=null,introStart=0,introDone=false;
var shards=[],codParts=[],techParts=[],homeStars=[],homeLogo=null;
var introCrsBlips=[],introRtlParts=[],rtlBurstIdx=0;
function easeOut(x){return 1-Math.pow(1-x,3);}
function clamp01(x){return x<0?0:x>1?1:x;}
function seg(el,a,b){return clamp01((el-a)/(b-a));}

function baDropStage(){
  if(baStageEl&&baStageEl.parentNode){baStageEl.parentNode.removeChild(baStageEl);baStageEl=null;}
}
function playIntro(mode){
  introMode=mode;introStart=performance.now();introDone=false;
  if(mode!=="ba")baDropStage();
  overlay.classList.add("show");overlay.classList.remove("fade");
  var bg={ba:"#000",mgwt:"#0a0208",cod:"#070502",mc:"#060b08",home:"#04060d",tech:"#000",crs:"#000",rtl:"#060607"};
  overlay.style.background=bg[mode]||"#04060d";
  introCv.style.display="block";fit(introCv);
  var w=(introCv._cw||window.innerWidth),h=(introCv._ch||window.innerHeight);
  if(mode==="home"){
    var S=Math.min(w,h)*0.52;
    introLogo.style.display="block";introLogo.style.opacity="0";
    introLogo.style.width=S+"px";introLogo.style.height=S+"px";
    introLogo.src=introLogo.dataset.image;
    homeLogo={img:new Image(),ok:false};
    homeLogo.img.onload=function(){homeLogo.ok=true;};
    homeLogo.img.src=introLogo.dataset.image;
    homeStars=[];for(var i=0;i<QN(26);i++){homeStars.push({a:Math.random()*6.283,r:1.05+Math.random()*0.35,ph:Math.random()*6.283,s:0.6+Math.random()*1.4});}
  }else{introLogo.style.display="none";}
  overlay.classList.toggle("dark",mode==="ba");
  if(mode==="ba"){baSetupFx(w,h);}
  if(mode==="cod"){codParts=[];for(var k=0;k<40;k++){codParts.push({x:Math.random(),y:0.3+Math.random()*0.4,v:0.4+Math.random()*0.9,red:Math.random()<0.5,s:0.6+Math.random()*1.6});}codSetupFx(w,h);}
  if(mode==="tech"){techParts=[];for(var m=0;m<30;m++){techParts.push({a:Math.random()*6.283,r:0.85+Math.random()*0.3,sp:0.2+Math.random()*0.5,ph:Math.random()*6.283});}tSetupFx(w,h);}
  if(mode==="crs"){crsEchoSetup(w,h);}
  if(mode==="rtl"){rtlSetupFx(w,h);}
  if(mode==="mgwt"){mgwtSetup(w,h);}
  if(mode==="mc"){mcSetupFx(w,h);}
}
function endIntro(){
  if(introDone)return;introDone=true;
  overlay.classList.add("fade");
  setTimeout(function(){overlay.classList.remove("show","fade","dark");introMode=null;introLogo.style.display="none";baDropStage();},480);
}
document.getElementById("introSkip").addEventListener("click",endIntro);

/* ---- BA：黑棚实拍 · 金属浮雕 · 背光剪影 · 湿地面倒影 ---- */
var baStageEl=null,baDust=[],baPrevEl=0;
function baBuildStage(){
  if(baStageEl)return baStageEl;
  var MK=window.RL_MARK||"";
  var s=document.createElement("div");s.id="baStage";
  s.style.setProperty("--mk",'url("'+MK+'")');
  s.innerHTML='<div class="ba-halo"></div>'+
   '<div class="ba-floor"><div class="ba-shadow"></div></div>'+
   '<div class="ba-obj">'+
     '<img class="ba-bloom" alt="" src="'+MK+'">'+
     '<div class="ba-rim"></div>'+
     '<img class="ba-mark" alt="Blue Archive" src="'+MK+'">'+
     '<div class="ba-lit"></div>'+
     '<img class="ba-sheen" alt="" src="'+MK+'"><img class="ba-sheen b" alt="" src="'+MK+'">'+
     '<div class="ba-glare"></div><div class="ba-shade"></div>'+
     '<div class="ba-refl"><img alt="" src="'+MK+'"></div>'+
   '</div>'+
   '<div class="ba-mist"></div>'+
   '<div class="ba-cap"><b>BA 分区 · 蔚蓝档案二创</b><i>BLUE ARCHIVE &nbsp;·&nbsp; FAN WORKS</i></div>';
  overlay.appendChild(s);baStageEl=s;return s;
}
var baCone=null,baGrain=null;
function baNoiseTile(){
  var n=96,c=document.createElement("canvas");c.width=c.height=n;
  var x=c.getContext("2d"),im=x.createImageData(n,n),d=im.data;
  for(var i=0;i<d.length;i+=4){var v=140+Math.random()*115;d[i]=d[i+1]=d[i+2]=v;d[i+3]=255;}
  x.putImageData(im,0,0);baGrain=c;
}
function baMakeCone(){
  var cw=380,ch=460;
  var c=document.createElement("canvas");c.width=cw;c.height=ch;
  var x=c.getContext("2d");
  var g=x.createLinearGradient(0,0,0,ch);
  g.addColorStop(0,"rgba(116,182,250,.46)");
  g.addColorStop(.3,"rgba(58,124,196,.18)");
  g.addColorStop(.66,"rgba(22,56,104,.06)");
  g.addColorStop(1,"rgba(0,0,0,0)");
  x.fillStyle=g;
  x.beginPath();x.moveTo(cw*0.455,0);x.lineTo(cw*0.545,0);
  x.lineTo(cw*0.92,ch);x.lineTo(cw*0.08,ch);x.closePath();x.fill();
  x.filter="blur(22px)";x.drawImage(c,0,0);x.filter="none";
  baCone=c;
}
function baSetupFx(w,h){
  baPrevEl=0;baDust=[];if(!baCone)baMakeCone();if(!baGrain)baNoiseTile();
  var n=window.RL_MB?26:QN(64);
  for(var i=0;i<n;i++)baDust.push({x:Math.random(),y:Math.random(),v:0.010+Math.random()*0.042,
    s:0.5+Math.random()*1.7,ph:Math.random()*6.283,dr:(Math.random()-0.5)*0.016,a:0.15+Math.random()*0.45});
  var st=baBuildStage();
  st.classList.remove("on");void st.offsetWidth;st.classList.add("on");
}
function drawBA(ctx,w,h,el){
  var dt=Math.min(0.05,Math.max(0.001,el-baPrevEl));baPrevEl=el;
  ctx.clearRect(0,0,w,h);
  ctx.fillStyle="#000";ctx.fillRect(0,0,w,h);
  var cx=w/2;
  /* 顶部体积光：主光柱 + 侧向弱光柱 */
  var v=seg(el,0.10,1.75);
  if(v>0&&baCone){
    ctx.save();
    ctx.globalAlpha=v*1.0;
    ctx.drawImage(baCone,0,-h*0.06,w,h*1.12);
    ctx.globalAlpha=v*0.5;
    ctx.drawImage(baCone,-w*0.24,-h*0.10,w*0.8,h*1.16);
    ctx.restore();
  }
  /* 空气中的浮动雾带（横向缓慢平移） */
  var hz=seg(el,0.2,2.2);
  if(hz>0){
    var ox=Math.sin(el*0.35)*w*0.05;
    var rg=ctx.createRadialGradient(cx+ox,h*0.42,0,cx+ox,h*0.42,Math.min(w,h)*0.72);
    rg.addColorStop(0,"rgba(120,180,240,"+(0.055*hz).toFixed(3)+")");
    rg.addColorStop(0.55,"rgba(60,116,190,"+(0.022*hz).toFixed(3)+")");
    rg.addColorStop(1,"rgba(0,0,0,0)");
    ctx.fillStyle=rg;ctx.fillRect(0,0,w,h);
  }
  /* 尘埃 */
  var da=seg(el,0.3,1.5);
  if(da>0&&baDust.length){
    for(var i=0;i<baDust.length;i++){
      var d=baDust[i];
      var y=((d.y-el*d.v)%1.1+1.1)%1.1*h;
      var px=d.x*w+Math.sin(el*0.6+d.ph)*w*0.016+el*d.dr*w;
      var near=1-Math.min(1,Math.abs(px-cx)/(w*0.40));
      var tw=0.55+0.45*Math.sin(el*2.0+d.ph*3);
      ctx.fillStyle="rgba(196,228,255,"+(da*d.a*tw*(0.22+0.78*near)).toFixed(3)+")";
      ctx.beginPath();ctx.arc(px,y,d.s,0,6.283);ctx.fill();
    }
  }
  /* 边缘压暗，让画面回到黑里 */
  var vg=ctx.createRadialGradient(cx,h*0.5,Math.min(w,h)*0.18,cx,h*0.5,Math.max(w,h)*0.72);
  vg.addColorStop(0,"rgba(0,0,0,0)");
  vg.addColorStop(0.62,"rgba(0,0,0,.22)");
  vg.addColorStop(1,"rgba(0,0,0,.72)");
  ctx.fillStyle=vg;ctx.fillRect(0,0,w,h);
  /* 胶片颗粒（微弱，逐帧变化） */
  if(baGrain&&!window.RL_MB){
    var ox2=Math.random()*96|0,oy2=Math.random()*96|0;
    var pat=ctx.createPattern(baGrain,"repeat");
    ctx.save();ctx.globalAlpha=0.035;
    ctx.translate(-ox2,-oy2);
    ctx.fillStyle=pat;ctx.fillRect(0,0,w+96,h+96);
    ctx.restore();
  }
  /* 揭示闪光 */
  var fl=seg(el,1.42,1.7)*(1-seg(el,1.78,2.4));
  if(fl>0){
    var fg2=ctx.createRadialGradient(cx,h*0.5,0,cx,h*0.5,Math.min(w,h)*0.66);
    fg2.addColorStop(0,"rgba(214,242,255,"+(0.24*fl).toFixed(3)+")");
    fg2.addColorStop(0.45,"rgba(120,196,255,"+(0.10*fl).toFixed(3)+")");
    fg2.addColorStop(1,"rgba(0,0,0,0)");
    ctx.fillStyle=fg2;ctx.fillRect(0,0,w,h);
  }
  /* 变形宽银幕横向光斑 */
  var sp=seg(el,1.62,2.5);
  if(sp>0&&sp<1){
    var a2=Math.sin(sp*Math.PI),yy=h*0.497;
    var lg=ctx.createLinearGradient(0,yy,w,yy);
    lg.addColorStop(0,"rgba(120,190,255,0)");
    lg.addColorStop(0.30,"rgba(150,215,255,"+(0.045*a2).toFixed(3)+")");
    lg.addColorStop(0.5,"rgba(232,249,255,"+(0.15*a2).toFixed(3)+")");
    lg.addColorStop(0.70,"rgba(150,215,255,"+(0.045*a2).toFixed(3)+")");
    lg.addColorStop(1,"rgba(120,190,255,0)");
    ctx.fillStyle=lg;
    ctx.fillRect(0,yy-Math.max(1,h*0.0024),w,Math.max(2,h*0.0048));
  }
  if(el>4.30)endIntro();
}
/* ---- COD：战术HUD + 曳光弹 + 冲击火花 + 故障色差 + 余烬热浪 ---- */
var codEmbers=[],codSparks=[],codTracers=[],codSmoke=[],codSlices=[],codWordDone=-1,codPrevEl=0;
function codSetupFx(w,h){
  codEmbers=[];for(var i=0;i<QN(84);i++){codEmbers.push({x:Math.random(),y:1.02+Math.random()*0.55,v:0.05+Math.random()*0.2,s:0.6+Math.random()*2.4,ph:Math.random()*6.283,dx:(Math.random()-0.5)*0.05});}
  codTracers=[];for(var j=0;j<QN(9);j++){codTracers.push({y:0.08+Math.random()*0.86,t0:0.12+Math.random()*1.5,sp:0.5+Math.random()*0.9,sl:(Math.random()-0.5)*0.26,th:1+Math.random()*2.4,red:Math.random()<0.35,len:0.1+Math.random()*0.18});}
  codSmoke=[];for(var k=0;k<QN(10);k++){codSmoke.push({x:0.06+Math.random()*0.88,y:0.25+Math.random()*0.8,r:0.15+Math.random()*0.3,v:0.03+Math.random()*0.08,ph:Math.random()*6.283,a:0.045+Math.random()*0.07});}
  codSlices=[];for(var g=0;g<QN(14);g++){codSlices.push({t:1.72+Math.random()*0.66,y:Math.random(),h:0.012+Math.random()*0.05,off:(Math.random()-0.5)*56});}
  codSparks=[];codWordDone=-1;codPrevEl=0;
}
function codBurst(x,y,n,pow){
  n=QN(n);for(var i=0;i<n;i++){var a=Math.random()*6.283,v=(0.25+Math.random())*pow;
    codSparks.push({x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-pow*0.42,life:0,ttl:0.38+Math.random()*0.64,s:0.7+Math.random()*2.6,g:pow*2.5,red:Math.random()<0.5});}
  if(codSparks.length>1500)codSparks.splice(0,codSparks.length-1500);
}
function codShake(el,hits,amp){
  var d=0;for(var i=0;i<hits.length;i++){var t=el-hits[i];if(t>=0&&t<0.36){var v=1-t/0.36;d=Math.max(d,v*v);}}
  return d*amp;
}
function drawCOD(ctx,w,h,el){
  var dt=Math.min(0.05,Math.max(0.001,el-codPrevEl));codPrevEl=el;
  ctx.clearRect(0,0,w,h);
  var cx=w/2,cy=h/2,FF="'Arial Black',Impact,Arial,sans-serif",M=Math.min(w,h);
  /* --- 背景：黑金渐层 + 底部热浪 + 体积烟雾 --- */
  var bg=ctx.createLinearGradient(0,0,0,h);bg.addColorStop(0,"#090703");bg.addColorStop(0.55,"#130d05");bg.addColorStop(1,"#1f1507");
  ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
  var hzp=0.22+0.14*Math.sin(el*1.7)+0.05*Math.sin(el*4.3);
  var hg=ctx.createLinearGradient(0,h*0.55,0,h);hg.addColorStop(0,"rgba(120,70,20,0)");hg.addColorStop(1,"rgba(200,110,28,"+hzp.toFixed(3)+")");
  ctx.fillStyle=hg;ctx.fillRect(0,h*0.55,w,h*0.45);
  for(var si=0;si<codSmoke.length;si++){var sm=codSmoke[si];
    var sy=((sm.y-el*sm.v)%1.5+1.5)%1.5-0.25,sx=(sm.x+0.03*Math.sin(el*0.5+sm.ph))*w,rr=sm.r*M;
    var sg=ctx.createRadialGradient(sx,sy*h,0,sx,sy*h,rr);
    sg.addColorStop(0,"rgba(205,165,105,"+sm.a.toFixed(3)+")");sg.addColorStop(1,"rgba(205,165,105,0)");
    ctx.fillStyle=sg;ctx.fillRect(sx-rr,sy*h-rr,rr*2,rr*2);}
  /* --- 透视地面网格 --- */
  var gp=seg(el,0.1,1.1);
  if(gp>0){ctx.save();ctx.strokeStyle="rgba(230,193,90,"+(gp*0.12).toFixed(3)+")";ctx.lineWidth=1;
    var hz=h*0.78;
    for(var vi=0;vi<=12;vi++){var vx=-w*0.4+vi*(w*1.8/12);ctx.beginPath();ctx.moveTo(w*0.5+(vx-w*0.5)*0.22,hz);ctx.lineTo(vx,h);ctx.stroke();}

    for(var hi=1;hi<=7;hi++){var t=hi/7,yy=hz+(h-hz)*t*t;ctx.beginPath();ctx.moveTo(0,yy);ctx.lineTo(w,yy);ctx.stroke();}
    ctx.restore();}
  /* --- 曳光弹 --- */
  for(var ti=0;ti<codTracers.length;ti++){var tr=codTracers[ti];var tp=seg(el,tr.t0,tr.t0+tr.sp);
    if(tp>0&&tp<1){var ang=tr.sl,dx=Math.cos(ang),dy=Math.sin(ang),L=tr.len*w;
      var hx=(-0.14+1.3*tp)*w,hy=tr.y*h+dy*tp*L*2;
      var ta=Math.min(1,Math.min(tp,1-tp)*4.5);
      var tx=hx-dx*L,ty=hy-dy*L;
      var tg=ctx.createLinearGradient(hx,hy,tx,ty);
      tg.addColorStop(0,tr.red?"rgba(255,120,60,"+ta+")":"rgba(255,240,200,"+ta+")");
      tg.addColorStop(0.35,tr.red?"rgba(255,90,40,"+(ta*0.5).toFixed(3)+")":"rgba(255,205,110,"+(ta*0.55).toFixed(3)+")");
      tg.addColorStop(1,"rgba(255,180,80,0)");
      ctx.save();ctx.strokeStyle=tg;ctx.lineWidth=tr.th;ctx.lineCap="round";
      ctx.shadowColor=tr.red?"rgba(255,90,40,.8)":"rgba(255,210,120,.8)";ctx.shadowBlur=SB(10);
      ctx.beginPath();ctx.moveTo(hx,hy);ctx.lineTo(tx,ty);ctx.stroke();
      ctx.fillStyle="rgba(255,255,235,"+ta.toFixed(3)+")";ctx.beginPath();ctx.arc(hx,hy,tr.th*0.9,0,6.283);ctx.fill();
      ctx.restore();}}
  /* --- 排版计算 --- */
  var fs0=Math.min(w*0.16,h*0.30);
  ctx.font="900 "+fs0+"px "+FF;
  var wC=ctx.measureText("CALL").width,wD=ctx.measureText("DUTY").width;
  ctx.font="900 "+(fs0*0.42)+"px "+FF;var wO=ctx.measureText("OF").width;
  var gap=fs0*0.14,total=wC+wO+wD+gap*2;
  var kk=Math.min(1,(w*0.88)/total);
  var fs=fs0*kk;wC*=kk;wD*=kk;wO*=kk;gap*=kk;total*=kk;
  var left=cx-total/2;
  var segs=[{t:"CALL",x:left,y:cy,s:fs},{t:"OF",x:left+wC+gap,y:cy-fs*0.26,s:fs*0.42},{t:"DUTY",x:left+wC+gap+wO+gap,y:cy,s:fs}];
  function eachSeg(fn){for(var i=0;i<segs.length;i++){var s=segs[i];ctx.font="900 "+s.s+"px "+FF;fn(s,i);}}
  function fillTextAll(){ctx.textAlign="left";ctx.textBaseline="middle";eachSeg(function(s){ctx.fillText(s.t,s.x,s.y);});}
  function strokeTextAll(){ctx.textAlign="left";ctx.textBaseline="middle";eachSeg(function(s){ctx.strokeText(s.t,s.x,s.y);});}
  /* --- 镜头震动 --- */
  var starts=[0.95,1.16,1.37],hits=[1.13,1.34,1.55],asb=[0.18,0.2,0.22];
  var sh=codShake(el,hits,1);
  ctx.save();
  if(sh>0){ctx.translate((Math.random()-0.5)*sh*20,(Math.random()-0.5)*sh*15);}
  /* --- 战术HUD：角括号 + 刻度环 + 收缩准星 + 读数 --- */
  var hudIn=seg(el,0.12,0.6),hudOut=1-seg(el,2.55,3.2);var hudA=hudIn*hudOut;
  if(hudA>0.01){ctx.save();ctx.globalAlpha=hudA;
    ctx.strokeStyle="rgba(230,193,90,.55)";ctx.lineWidth=2;ctx.shadowColor="rgba(230,193,90,.5)";ctx.shadowBlur=SB(8);
    var m=M*0.075,Lb=M*0.085,sc=1+(1-hudIn)*0.06;
    ctx.translate(cx,cy);ctx.scale(sc,sc);ctx.translate(-cx,-cy);
    for(var q=0;q<4;q++){var qx=(q%2)?w-m:m,qy=(q<2)?(cy-M*0.34):(cy+M*0.34);
      var sx2=(q%2)?-1:1,sy2=(q<2)?-1:1;
      ctx.beginPath();ctx.moveTo(qx+sx2*Lb,qy);ctx.lineTo(qx,qy);ctx.lineTo(qx,qy+sy2*Lb);ctx.stroke();}
    /* 刻度环 + 双弧 */
    var Rr=M*0.3;
    ctx.lineWidth=1;ctx.strokeStyle="rgba(230,193,90,.35)";
    for(var tk=0;tk<72;tk++){var an=tk/72*6.283,len=(tk%6===0)?M*0.016:M*0.007;
      ctx.beginPath();ctx.moveTo(cx+Math.cos(an)*(Rr-len),cy+Math.sin(an)*(Rr-len));ctx.lineTo(cx+Math.cos(an)*Rr,cy+Math.sin(an)*Rr);ctx.stroke();}
    ctx.lineWidth=2.4;
    var r1=el*1.5;ctx.strokeStyle="rgba(255,215,120,.7)";
    ctx.beginPath();ctx.arc(cx,cy,Rr*1.08,r1,r1+0.7);ctx.stroke();
    ctx.beginPath();ctx.arc(cx,cy,Rr*1.08,r1+3.14,r1+3.84);ctx.stroke();
    ctx.strokeStyle="rgba(230,193,90,.45)";ctx.lineWidth=1.6;
    ctx.beginPath();ctx.arc(cx,cy,Rr*1.16,-r1*0.7,-r1*0.7+1.1);ctx.stroke();
    /* 四片收缩准星 */
    var lck=easeOut(seg(el,0.35,0.95)),lr=Rr*(1.55-0.95*lck);
    ctx.strokeStyle="rgba(255,240,200,"+(0.35+0.5*lck).toFixed(2)+")";ctx.lineWidth=2.6;
    for(var c4=0;c4<4;c4++){var ca=c4*1.5708+0.7854;
      var bx=cx+Math.cos(ca)*lr,by=cy+Math.sin(ca)*lr;
      ctx.save();ctx.translate(bx,by);ctx.rotate(ca);
      ctx.beginPath();ctx.moveTo(-M*0.026,-M*0.026);ctx.lineTo(M*0.026,-M*0.026);ctx.lineTo(M*0.026,M*0.026);ctx.stroke();
      ctx.restore();}
    /* LOCK-ON */
    var lo=seg(el,0.82,1.0)*(1-seg(el,1.35,1.7));
    if(lo>0.01){ctx.globalAlpha=hudA*lo*(0.6+0.4*Math.sin(el*30));
      ctx.fillStyle="rgba(255,90,60,.9)";ctx.textAlign="center";ctx.textBaseline="middle";
      ctx.font="700 "+Math.max(9,M*0.021)+"px 'Trebuchet MS',Arial,sans-serif";
      ctx.fillText("● LOCK-ON",cx,cy-Rr*1.3);}
    /* 左上读数 */
    ctx.globalAlpha=hudA*0.8;ctx.textAlign="left";ctx.textBaseline="top";
    ctx.font="600 "+Math.max(8,M*0.016)+"px Consolas,monospace";ctx.shadowBlur=SB(0);
    ctx.fillStyle="rgba(230,193,90,.75)";
    ctx.fillText("RAYLIGHT // TACTICAL NET",m*0.72,M*0.055);
    ctx.fillStyle="rgba(200,225,240,.55)";
    ctx.fillText("DIVISION: COD  ·  LINK: STABLE",m*0.72,M*0.055+M*0.026);
    ctx.fillText("TC 00:00:0"+Math.floor(el*10%10)+" : "+(Math.floor(el*4)%2?"REC ●":"REC ○"),m*0.72,M*0.055+M*0.052);
    ctx.restore();}
  /* --- 中央扫描线 + 能量带 --- */
  var sl=seg(el,0,0.35);
  if(sl>0){ctx.strokeStyle="rgba(230,193,90,"+(sl*0.4)+")";ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(w*0.08,cy);ctx.lineTo(w*0.92,cy);ctx.stroke();}
  var band=seg(el,0.12,0.6);
  if(band>0){var byy=h*0.74,bww=w*band;var g2=ctx.createLinearGradient(0,0,bww,0);
    g2.addColorStop(0,"rgba(120,90,20,0)");g2.addColorStop(0.7,"rgba(200,160,60,"+(0.5*band)+")");g2.addColorStop(1,"rgba(255,215,100,"+(0.7*band)+")");
    ctx.fillStyle=g2;ctx.fillRect(0,byy-3,bww,6);}
  /* --- 白色描边从左切入（带色差分离） --- */
  var outline=seg(el,0.45,0.98);
  if(outline>0){ctx.save();ctx.beginPath();ctx.rect(left-14,cy-fs,(total+28)*outline,fs*2);ctx.clip();
    ctx.lineWidth=2;ctx.strokeStyle="#f2f5f8";ctx.shadowColor="rgba(255,255,255,.7)";ctx.shadowBlur=SB(10);strokeTextAll();
    ctx.globalAlpha=0.55;ctx.shadowBlur=SB(0);ctx.strokeStyle="rgba(255,40,70,.9)";ctx.save();ctx.translate(3.5,0);strokeTextAll();ctx.restore();
    ctx.strokeStyle="rgba(40,210,255,.9)";ctx.save();ctx.translate(-3.5,0);strokeTextAll();ctx.restore();
    /* 切入位置亮头 */

    var hx2=left-14+(total+28)*outline;
    var hgd=ctx.createLinearGradient(hx2-26,0,hx2,0);hgd.addColorStop(0,"rgba(255,255,255,0)");hgd.addColorStop(1,"rgba(255,255,255,.85)");
    ctx.fillStyle=hgd;ctx.fillRect(hx2-26,cy-fs,26,fs*2);
    ctx.restore();}
  /* --- 金色填充逐词组装 + 每次成词冲击 --- */
  var rg=ctx.createRadialGradient(cx,cy,0,cx,cy,fs*2);
  rg.addColorStop(0,"#ffe08a");rg.addColorStop(0.6,"#e6c15a");rg.addColorStop(1,"#7a5a14");
  var wWid=[wC,wO,wD];
  ctx.textAlign="left";ctx.textBaseline="middle";
  for(var wi=0;wi<3;wi++){var wa=seg(el,starts[wi],starts[wi]+asb[wi]);
    if(wa>0){ctx.save();ctx.globalAlpha=wa;ctx.fillStyle=rg;
      ctx.shadowColor="rgba(230,193,90,.65)";ctx.shadowBlur=SB(14*wa);
      var s2=segs[wi];ctx.font="900 "+s2.s+"px "+FF;ctx.fillText(s2.t,s2.x,s2.y+(1-wa)*8);ctx.restore();}
    /* 每个单词砸下的一瞬间：火花迸溅 + 镜头震动峰值 */
    if(codWordDone<wi&&el>=hits[wi]){codWordDone=wi;
      var bs=segs[wi];codBurst(bs.x+wWid[wi]/2,bs.y,95+wi*25,fs*(1.6+wi*0.3));}}
  /* --- 金属高光扫光 --- */
  var metal=seg(el,1.5,1.86);
  if(metal>0){ctx.save();ctx.globalAlpha=metal;
    var shp=(el-1.5)/0.4,sx3=left-total*0.3+shp*(total*1.6);
    var mg=ctx.createLinearGradient(sx3-fs*0.55,cy-fs,sx3+fs*0.55,cy+fs);
    mg.addColorStop(0,"rgba(255,255,255,0)");mg.addColorStop(0.45,"rgba(255,255,255,.95)");mg.addColorStop(0.55,"rgba(255,240,200,.9)");mg.addColorStop(1,"rgba(255,255,255,0)");
    ctx.strokeStyle=mg;ctx.lineWidth=2.4;ctx.shadowColor="rgba(255,235,170,.7)";ctx.shadowBlur=SB(12);strokeTextAll();ctx.restore();}
  /* --- 副标题：电文解码（乱码逐字锁定） --- */
  var sub=seg(el,1.4,2.15);
  if(sub>0){
    var CJK="使命召唤战区现代战争特遣队战术行动联合影像";
    var LAT="RAYLIGHTCODDIVISIONOPS";
    var want="使命召唤";
    ctx.save();ctx.textAlign="center";ctx.textBaseline="middle";
    var fsS=Math.round(Math.max(fs*0.34,M*0.035));
    ctx.font="700 "+fsS+"px 'PingFang SC','Microsoft YaHei',sans-serif";
    var out="";
    for(var ci=0;ci<4;ci++){
      var lock=easeOut(seg(el,1.44+ci*0.13,1.44+ci*0.13+0.3));
      if(lock>=1){out+=want.charAt(ci);}
      else{out+=CJK.charAt(Math.floor(Math.abs(Math.sin(el*15+ci*4.7))*(CJK.length-1))+1);}
    }
    ctx.fillStyle="#e6c15a";ctx.shadowColor="rgba(230,193,90,.65)";ctx.shadowBlur=SB(12);
    ctx.fillText(out,cx,cy+fs*0.92);
    /* 解码进度条 */
    var done=clamp01((el-1.44)/0.62);
    ctx.shadowBlur=SB(0);ctx.globalAlpha=0.7;
    ctx.fillStyle="rgba(230,193,90,.35)";ctx.fillRect(cx-fs*0.62,cy+fs*1.12,fs*1.24,2);
    ctx.fillStyle="rgba(255,225,140,.95)";ctx.fillRect(cx-fs*0.62,cy+fs*1.12,fs*1.24*done,2);
    /* 英文行同样做解码 */
    var wl="RAYLIGHT · COD DIVISION",lo2="";
    ctx.globalAlpha=0.8;
    ctx.font="600 "+Math.round(M*0.019)+"px Consolas,'Trebuchet MS',monospace";
    for(var lj=0;lj<wl.length;lj++){
      var ch0=wl.charAt(lj);
      if(ch0===' '||ch0==='·'){lo2+=ch0;continue;}
      var lk2=easeOut(seg(el,1.62+lj*0.028,1.62+lj*0.028+0.26));
      lo2+= lk2>=1?ch0:LAT.charAt(Math.floor(Math.abs(Math.sin(el*19+lj*2.3))*(LAT.length-1))+1);
    }
    ctx.fillText(lo2,cx,cy+fs*1.18+M*0.02);
    /* 扫描解码线 */
    var dec=seg(el,1.4,2.0);
    if(dec>0&&dec<1){var dx=cx-fs*0.8+dec*fs*1.6;
      ctx.globalAlpha=0.55*(1-Math.abs(dec-0.5)*1.4);
      ctx.fillStyle="rgba(255,235,170,.9)";ctx.fillRect(dx,cy+fs*0.72,2,fs*0.6);}
    ctx.restore();}

  /* --- 定格外发光 + 色差呼吸 --- */
  if(el>1.9){var br=0.32+0.12*Math.sin(el*6);
    ctx.save();ctx.globalAlpha=br;ctx.lineWidth=1.5;ctx.strokeStyle="rgba(230,193,90,.7)";
    ctx.shadowColor="rgba(230,193,90,.85)";ctx.shadowBlur=SB(22);strokeTextAll();ctx.restore();
    ctx.save();ctx.globalAlpha=0.16+0.08*Math.sin(el*7);ctx.lineWidth=1.2;
    ctx.strokeStyle="rgba(255,60,80,.9)";ctx.save();ctx.translate(2.4,0);strokeTextAll();ctx.restore();
    ctx.strokeStyle="rgba(40,200,255,.9)";ctx.save();ctx.translate(-2.4,0);strokeTextAll();ctx.restore();ctx.restore();}
  /* --- 故障：横向切片位移 + RGB 分离 --- */
  for(var gi=0;gi<codSlices.length;gi++){var gs2=codSlices[gi];var gt=el-gs2.t;
    if(gt>0&&gt<0.09){var oy=gs2.y*h,oh=gs2.h*h,kd=(1-gt/0.09);
      ctx.save();ctx.beginPath();ctx.rect(0,oy,w,oh);ctx.clip();
      ctx.translate(gs2.off*kd,(Math.random()-0.5)*3);
      ctx.globalAlpha=0.85*kd;ctx.textAlign="left";ctx.textBaseline="middle";

      ctx.fillStyle="rgba(255,60,80,.5)";ctx.save();ctx.translate(-4,0);fillTextAll();ctx.restore();
      ctx.fillStyle="rgba(40,210,255,.5)";ctx.save();ctx.translate(4,0);fillTextAll();ctx.restore();
      ctx.fillStyle="rgba(255,235,190,.35)";fillTextAll();
      ctx.restore();
      ctx.fillStyle="rgba(255,240,200,"+(0.18*kd).toFixed(3)+")";ctx.fillRect(0,oy,w,1.2);}}
  /* --- 冲击波环 + 白闪 + 镜头光斑 --- */
  for(var ri=0;ri<hits.length;ri++){var rp=seg(el,hits[ri],hits[ri]+0.55);
    if(rp>0&&rp<1){var rr2=easeOut(rp)*M*(0.62+ri*0.16);
      ctx.save();ctx.strokeStyle="rgba(255,215,120,"+(0.55*(1-rp)).toFixed(3)+")";ctx.lineWidth=1+4*(1-rp);
      ctx.shadowColor="rgba(255,190,80,.8)";ctx.shadowBlur=SB(14*(1-rp));
      ctx.beginPath();ctx.arc(cx,cy,rr2,0,6.283);ctx.stroke();
      ctx.strokeStyle="rgba(255,255,255,"+(0.3*(1-rp)).toFixed(3)+")";ctx.lineWidth=1;
      ctx.beginPath();ctx.arc(cx,cy,rr2*0.82,0,6.283);ctx.stroke();ctx.restore();}}
  var fl=seg(el,1.55,1.95);
  if(fl>0&&fl<1){var fa2=Math.sin(fl*Math.PI);
    var fg2=ctx.createLinearGradient(cx-w*0.55,cy,cx+w*0.55,cy);
    fg2.addColorStop(0,"rgba(255,200,90,0)");fg2.addColorStop(0.5,"rgba(255,240,200,"+(0.4*fa2).toFixed(3)+")");fg2.addColorStop(1,"rgba(255,200,90,0)");
    ctx.fillStyle=fg2;ctx.fillRect(cx-w*0.55,cy-fs*0.06,w*1.1,fs*0.12);
    ctx.fillStyle="rgba(255,255,255,"+(0.1*fa2).toFixed(3)+")";ctx.fillRect(0,0,w,h);}
  ctx.restore();/* end shake */
  /* --- 火花粒子 --- */
  for(var pi=0;pi<codSparks.length;pi++){var p2=codSparks[pi];p2.life+=dt;if(p2.life>p2.ttl)continue;
    p2.vy+=p2.g*dt;p2.x+=p2.vx*dt;p2.y+=p2.vy*dt;
    var la=1-p2.life/p2.ttl;
    ctx.strokeStyle=p2.red?"rgba(255,120,50,"+(la*0.9).toFixed(3)+")":"rgba(255,225,150,"+(la).toFixed(3)+")";
    ctx.lineWidth=p2.s*la;ctx.beginPath();ctx.moveTo(p2.x,p2.y);ctx.lineTo(p2.x-p2.vx*dt*2.6,p2.y-p2.vy*dt*2.6);ctx.stroke();}
  /* --- 余烬上升 --- */
  for(var ei=0;ei<codEmbers.length;ei++){var em=codEmbers[ei];
    var ey=((em.y-el*em.v)%1.3+1.3)%1.3,ex=(em.x+em.dx*Math.sin(el*0.8+em.ph))*w;
    var ea=(0.15+0.35*(0.5+0.5*Math.sin(el*3+em.ph)))*seg(el,0.6,1.6);
    ctx.fillStyle="rgba(255,"+(140+Math.floor(70*Math.abs(Math.sin(em.ph)))).toString()+",60,"+ea.toFixed(3)+")";
    ctx.fillRect(ex,ey*h,em.s,em.s);}
  /* --- CRT 扫描线 + 滚动亮带 + 噪点 --- */
  ctx.save();ctx.globalAlpha=0.07;ctx.fillStyle="#000";
  for(var ly=0;ly<h;ly+=3){ctx.fillRect(0,ly,w,1);}
  ctx.globalAlpha=0.05;var rb=((el*0.32)%1)*h;
  var rbg=ctx.createLinearGradient(0,rb-h*0.12,0,rb+h*0.12);
  rbg.addColorStop(0,"rgba(255,220,150,0)");rbg.addColorStop(0.5,"rgba(255,230,170,.9)");rbg.addColorStop(1,"rgba(255,220,150,0)");
  ctx.fillStyle=rbg;ctx.fillRect(0,rb-h*0.12,w,h*0.24);ctx.restore();
  for(var gn=0;gn<GRN(130);gn++){ctx.fillStyle="rgba(255,235,200,"+(Math.random()*0.06).toFixed(3)+")";
    ctx.fillRect(Math.random()*w,Math.random()*h,1,1);}
  /* --- 暗角 --- */
  var vg=ctx.createRadialGradient(cx,cy,M*0.2,cx,cy,Math.max(w,h)*0.72);
  vg.addColorStop(0,"rgba(0,0,0,0)");vg.addColorStop(1,"rgba(0,0,0,.62)");
  ctx.fillStyle=vg;ctx.fillRect(0,0,w,h);
  if(el>3.6)endIntro();
}
/* ---- 主界面：真实徽标扇形渐显 ---- */
function drawHome(ctx,w,h,el){
  ctx.clearRect(0,0,w,h);
  var cx=w/2,cy=h/2,S=Math.min(w,h)*0.52,R=S/2;
  var cf=seg(el,2.6,3.0),fade=1-cf;
  var p=seg(el,0.15,1.9);
  ctx.save();ctx.globalAlpha=fade;
  // 用真实徽标本体做扇形揭示，保证定格即图标
  if(homeLogo&&homeLogo.ok){
    ctx.save();
    if(p<1){ctx.beginPath();ctx.moveTo(cx,cy);ctx.arc(cx,cy,S*0.85,-Math.PI/2,-Math.PI/2+6.283*p);ctx.closePath();ctx.clip();}
    ctx.globalAlpha=fade*(0.3+0.7*seg(el,0.15,1.4));
    ctx.drawImage(homeLogo.img,cx-S/2,cy-S/2,S,S);
    ctx.restore();
  }
  // 银环扫线，与徽标外圈重合
  if(p>0){ctx.save();ctx.strokeStyle="rgba(220,230,240,"+(p<1?0.9:0.5)+")";ctx.lineWidth=2.5;
    ctx.shadowColor="rgba(180,210,240,.9)";ctx.shadowBlur=SB(12);
    ctx.beginPath();ctx.arc(cx,cy,R,-Math.PI/2,-Math.PI/2+6.283*Math.min(p,1));ctx.stroke();
    if(p<1){var ea=-Math.PI/2+6.283*p;ctx.fillStyle="rgba(255,255,255,.95)";
      ctx.beginPath();ctx.arc(cx+Math.cos(ea)*R,cy+Math.sin(ea)*R,3,0,6.283);ctx.fill();}
    ctx.restore();}
  // 金蓝流光环绕
  if(el>1.9){var fa=(el-1.9)*2.4;ctx.save();ctx.globalAlpha=fade*0.85;
    var fg=ctx.createLinearGradient(cx+Math.cos(fa)*R,cy+Math.sin(fa)*R,cx+Math.cos(fa+1)*R,cy+Math.sin(fa+1)*R);
    fg.addColorStop(0,"rgba(255,215,130,.9)");fg.addColorStop(1,"rgba(120,200,250,.9)");
    ctx.strokeStyle=fg;ctx.lineWidth=3;ctx.beginPath();ctx.arc(cx,cy,R*0.98,fa,fa+0.9);ctx.stroke();ctx.restore();}
  // 徽标外围星光
  for(var st=0;st<homeStars.length;st++){var hs=homeStars[st];var tw2=0.4+0.4*Math.sin(el*2+hs.ph);
    ctx.fillStyle="rgba(200,225,255,"+(tw2*fade)+")";var hx=cx+Math.cos(hs.a)*R*hs.r,hy=cy+Math.sin(hs.a)*R*hs.r;
    ctx.fillRect(hx,hy,hs.s,hs.s);}
  ctx.restore();
  introLogo.style.opacity=cf.toFixed(3);
  if(el>3.2)endIntro();
}

/* ---- 技术部门：全息核心启动（代码雨 + 电路走线 + 线框多面体 + 星座网络 + 冲击聚合 + 全息定格） ---- */
function tGear(ctx,x,y,r,teeth,rot,alpha){
  ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.globalAlpha=alpha;
  ctx.beginPath();var ri=r*0.78;
  for(var i=0;i<teeth;i++){var a0=i/teeth*6.283,a1=(i+.3)/teeth*6.283,a2=(i+.5)/teeth*6.283,a3=(i+.8)/teeth*6.283;
    ctx.lineTo(Math.cos(a0)*ri,Math.sin(a0)*ri);ctx.lineTo(Math.cos(a1)*r,Math.sin(a1)*r);
    ctx.lineTo(Math.cos(a2)*r,Math.sin(a2)*r);ctx.lineTo(Math.cos(a3)*ri,Math.sin(a3)*ri);}
  ctx.closePath();
  var g=ctx.createLinearGradient(-r,-r,r,r);g.addColorStop(0,"#c7d0d8");g.addColorStop(.5,"#7d8893");g.addColorStop(1,"#4a545e");
  ctx.fillStyle=g;ctx.fill();ctx.lineWidth=1.5;ctx.strokeStyle="rgba(120,190,240,.7)";ctx.stroke();
  ctx.beginPath();ctx.arc(0,0,r*0.32,0,6.283);ctx.fillStyle="#0a1018";ctx.fill();ctx.strokeStyle="rgba(120,190,240,.5)";ctx.stroke();
  /* 轮辐 */
  ctx.strokeStyle="rgba(150,205,245,"+(0.45*alpha).toFixed(3)+")";ctx.lineWidth=r*0.05;
  for(var sp=0;sp<5;sp++){var sa=sp/5*6.283;ctx.beginPath();ctx.moveTo(Math.cos(sa)*r*0.34,Math.sin(sa)*r*0.34);ctx.lineTo(Math.cos(sa)*ri*0.94,Math.sin(sa)*r*0.34*0.98);ctx.stroke();}
  /* 轮缘高光 + 暗面 + 轮毂螺栓 + 内圈 */
  ctx.strokeStyle="rgba(240,250,255,"+(0.5*alpha).toFixed(3)+")";ctx.lineWidth=Math.max(1,r*0.03);
  ctx.beginPath();ctx.arc(0,0,ri*0.99,-2.2,-0.5);ctx.stroke();
  ctx.strokeStyle="rgba(18,26,34,"+(0.6*alpha).toFixed(3)+")";ctx.lineWidth=Math.max(1,r*0.04);
  ctx.beginPath();ctx.arc(0,0,ri*0.9,0.7,2.2);ctx.stroke();
  ctx.fillStyle="rgba(205,218,230,"+(0.85*alpha).toFixed(3)+")";
  for(var bo=0;bo<6;bo++){var ba=bo/6*6.283+0.26;
    ctx.beginPath();ctx.arc(Math.cos(ba)*r*0.5,Math.sin(ba)*r*0.5,Math.max(1.2,r*0.045),0,6.283);ctx.fill();}
  ctx.strokeStyle="rgba(150,205,245,"+(0.4*alpha).toFixed(3)+")";ctx.lineWidth=1;
  ctx.beginPath();ctx.arc(0,0,r*0.44,0,6.283);ctx.stroke();
  ctx.restore();
}
function tWrench(ctx,x,y,rot,len,alpha){
  ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.globalAlpha=alpha;
  var g=ctx.createLinearGradient(0,-6,0,6);g.addColorStop(0,"#d4dde4");g.addColorStop(1,"#6a747e");ctx.fillStyle=g;
  ctx.fillRect(-len/2,-4,len,8);
  ctx.beginPath();ctx.arc(len/2,0,12,0.6,5.7);ctx.lineTo(len/2,0);ctx.closePath();ctx.fill();
  ctx.strokeStyle="rgba(120,190,240,.6)";ctx.lineWidth=1.2;ctx.stroke();ctx.restore();
}
function tCursor(ctx,x,y,alpha){
  ctx.save();ctx.translate(x,y);ctx.globalAlpha=alpha;ctx.fillStyle="#f2f5f8";
  ctx.strokeStyle="rgba(120,190,240,.8)";ctx.lineWidth=1;
  ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,18);ctx.lineTo(5,13);ctx.lineTo(9,20);ctx.lineTo(12,18);ctx.lineTo(8,11);ctx.lineTo(14,11);ctx.closePath();
  ctx.fill();ctx.stroke();ctx.restore();
}
/* --- 技术片头特效状态 --- */
var tRain=[],tPaths=[],tNet=[],tFxSpark=[],tPrevEl=0,tHitIdx=0;
var T_HITS=[4.45,4.92,5.38];
var T_GLYPH="01<>{}[]()/\\=+*#%$;:ABCDEF_|-~^&";
var T_TERM=["> raylight init core.sys","> mount /tech  .... ok","> build #1284  0 error","> deploy  MGWT-bridge","> status: ONLINE"];
function tPick(){return T_GLYPH.charAt(Math.floor(Math.random()*T_GLYPH.length));}
function tSetupFx(w,h){
  var cx=w/2,cy=h/2,U=Math.min(w,h)*0.30;
  tRain=[];var cols=Math.max(14,Math.min(52,Math.round(w/32)));
  for(var i=0;i<cols;i++){var n=6+Math.floor(Math.random()*10),chars=[];
    for(var c=0;c<n;c++)chars.push(tPick());
    tRain.push({x:(i+0.5)*(w/cols),y:Math.random()*h*1.4,sp:(0.16+Math.random()*0.4)*h,chars:chars,lh:Math.max(11,Math.min(w,h)*0.026),ph:Math.random()*6.283});}
  tPaths=[];
  for(var p=0;p<QN(14);p++){
    var ang=p*(6.283/14)+(Math.random()-0.5)*0.25;
    var px2=cx+Math.cos(ang)*U*1.22,py2=cy+Math.sin(ang)*U*1.22,cur=ang,tot=0;
    var pts=[[px2,py2]],segs2=[];
    for(var s2=0;s2<3;s2++){cur+=(s2===0?0:(Math.random()<0.5?1:-1))*Math.PI/4;
      var ln=(0.07+Math.random()*0.15)*Math.min(w,h);
      var nx=px2+Math.cos(cur)*ln,ny=py2+Math.sin(cur)*ln;
      pts.push([nx,ny]);segs2.push(ln);tot+=ln;px2=nx;py2=ny;}
    tPaths.push({pts:pts,segs:segs2,len:tot,ph:Math.random()*6.283,sp:0.22+Math.random()*0.42});}
  tNet=[];var nn=Math.max(22,Math.min(46,Math.round(w*h/32000)));
  for(var q=0;q<nn;q++){tNet.push({x:Math.random()*w,y:Math.random()*h,vx:(Math.random()-0.5)*14,vy:(Math.random()-0.5)*14,ph:Math.random()*6.283});}
  tFxSpark=[];tPrevEl=0;tHitIdx=0;
}
function tSpark(x,y,n,pow){
  n=QN(n);for(var i=0;i<n;i++){var a=Math.random()*6.283,v=(0.3+Math.random())*pow;
    tFxSpark.push({x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-pow*0.3,life:0,ttl:0.35+Math.random()*0.7,s:0.7+Math.random()*2.2,g:pow*2.2,warm:Math.random()<0.35});}
  if(tFxSpark.length>1400)tFxSpark.splice(0,tFxSpark.length-1400);
}
function tShake(el,hits,amp){
  var d=0;for(var i=0;i<hits.length;i++){var t=el-hits[i];if(t>=0&&t<0.4){var v=1-t/0.4;d=Math.max(d,v*v);}}
  return d*amp;
}
/* 线框多面体（八面体 + 立方体，透视投影） */
function tWire(ctx,cx,cy,R,el,alpha){
  var octa=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
  var oEdge=[[0,2],[0,3],[0,4],[0,5],[1,2],[1,3],[1,4],[1,5],[2,4],[4,3],[3,5],[5,2]];
  var cube=[],cEdge=[];
  for(var i=0;i<8;i++)cube.push([(i&1)?1:-1,(i&2)?1:-1,(i&4)?1:-1]);
  cEdge=[[0,1],[1,3],[3,2],[2,0],[4,5],[5,7],[7,6],[6,4],[0,4],[1,5],[2,6],[3,7]];
  var ax=el*0.85,ay=el*1.15,f=3.1;
  function proj(v,sc){
    var x=v[0]*sc,y=v[1]*sc,z=v[2]*sc;
    var y2=y*Math.cos(ax)-z*Math.sin(ax),z2=y*Math.sin(ax)+z*Math.cos(ax);
    var x3=x*Math.cos(ay)+z2*Math.sin(ay),z3=-x*Math.sin(ay)+z2*Math.cos(ay);
    var k=f/(f+z3);return [cx+x3*R*k,cy+y2*R*k,k];}
  ctx.save();ctx.globalAlpha=alpha;ctx.lineWidth=1.4;
  ctx.shadowColor="rgba(90,200,255,.9)";ctx.shadowBlur=SB(10);
  ctx.strokeStyle="rgba(120,205,255,.85)";
  ctx.beginPath();
  for(var a=0;a<oEdge.length;a++){var A=proj(octa[oEdge[a][0]],1),B=proj(octa[oEdge[a][1]],1);ctx.moveTo(A[0],A[1]);ctx.lineTo(B[0],B[1]);}
  ctx.stroke();
  ctx.strokeStyle="rgba(255,180,90,.55)";ctx.shadowColor="rgba(255,160,60,.7)";ctx.lineWidth=1.1;
  ctx.beginPath();
  for(var b=0;b<cEdge.length;b++){var C=proj(cube[cEdge[b][0]],0.62),D=proj(cube[cEdge[b][1]],0.62);ctx.moveTo(C[0],C[1]);ctx.lineTo(D[0],D[1]);}
  ctx.stroke();
  ctx.shadowBlur=SB(0);ctx.fillStyle="rgba(235,250,255,.95)";
  for(var v8=0;v8<6;v8++){var V=proj(octa[v8],1);ctx.beginPath();ctx.arc(V[0],V[1],1.6+V[2],0,6.283);ctx.fill();}
  ctx.restore();
}
/* 六边形晶格（从中心向外揭示） */
function tHex(ctx,cx,cy,R,reveal,alpha){
  if(reveal<=0)return;
  var s=R*0.17,hgt=Math.sqrt(3)*s;
  ctx.save();ctx.beginPath();ctx.arc(cx,cy,R*reveal,0,6.283);ctx.clip();
  ctx.strokeStyle="rgba(110,195,245,"+(alpha*0.62).toFixed(3)+")";ctx.lineWidth=1.2;
  var n=Math.ceil(R/s)+2;
  for(var row=-n;row<=n;row++){for(var col=-n;col<=n;col++){
    var hx=cx+col*s*1.5,hy=cy+row*hgt+(col%2?hgt/2:0);
    var dd=Math.sqrt((hx-cx)*(hx-cx)+(hy-cy)*(hy-cy));
    if(dd>R*1.05)continue;
    ctx.globalAlpha=alpha*(1-dd/(R*1.1));
    ctx.beginPath();
    for(var k=0;k<6;k++){var an=k*1.0472;var px3=hx+Math.cos(an)*s,py3=hy+Math.sin(an)*s;

      if(k===0)ctx.moveTo(px3,py3);else ctx.lineTo(px3,py3);}
    ctx.closePath();ctx.stroke();}}
  ctx.restore();
}
/* 能量弧（闪电） */
function tArc(ctx,cx,cy,r0,r1,ang,alpha,seed){
  ctx.save();ctx.globalAlpha=alpha;ctx.strokeStyle="rgba(190,230,255,.95)";
  ctx.shadowColor="rgba(120,200,255,.9)";ctx.shadowBlur=SB(12);ctx.lineWidth=1.4;
  ctx.beginPath();ctx.moveTo(cx+Math.cos(ang)*r0,cy+Math.sin(ang)*r0);
  var st=5;
  for(var i=1;i<=st;i++){var t=i/st,rr=r0+(r1-r0)*t;
    var ja=ang+(Math.sin(seed*7.3+i*3.1+el_noise)*0.12+(Math.random()-0.5)*0.06)*(1-t*0.4);
    ctx.lineTo(cx+Math.cos(ja)*rr,cy+Math.sin(ja)*rr);}
  ctx.stroke();ctx.restore();
}
var el_noise=0;
/* 圆角矩形路径 */
function tRR(ctx,x,y,w,h,r){
  r=Math.max(0,Math.min(r,Math.min(w,h)*0.5));
  ctx.beginPath();
  ctx.moveTo(x+r,y);
  ctx.lineTo(x+w-r,y);ctx.arcTo(x+w,y,x+w,y+r,r);
  ctx.lineTo(x+w,y+h-r);ctx.arcTo(x+w,y+h,x+w-r,y+h,r);
  ctx.lineTo(x+r,y+h);ctx.arcTo(x,y+h,x,y+h-r,r);
  ctx.lineTo(x,y+r);ctx.arcTo(x,y,x+r,y,r);
  ctx.closePath();
}
/* 收尾：SYNC 进度条 HUD（取代末端大齿轮旋转） */
function tProgHUD(ctx,el,w,h,M,cx,cy){
  var pA=seg(el,5.96,6.42);
  if(pA<=0.002)return;
  var open=easeOut(seg(el,5.96,6.50));
  var pw=Math.min(w*0.72,M*1.36),ph=Math.min(M*0.235,h*0.26);
  var px=cx-pw*0.5,py=cy-ph*0.5,rr=M*0.016,pad=Math.max(10,M*0.036);
  var mono="'JetBrains Mono',Consolas,'SF Mono',Menlo,monospace";

  var prog=easeOut(seg(el,6.02,7.06));
  prog=prog-0.028*Math.sin(prog*Math.PI)*Math.sin(el*6.2);
  prog=Math.min(1,Math.max(0,prog));
  var doneP=seg(el,7.02,7.18);
  var pct=Math.round(prog*100);

  /* 展开：由一条横线向两侧张开 */
  var sx=pw*(0.26+0.74*open),sy=ph*(0.30+0.70*open);
  var x=cx-sx*0.5,y=cy-sy*0.5,r2=Math.min(rr,sy*0.5);

  ctx.save();
  ctx.globalAlpha=pA;

  /* 底部冷光 */
  var halo=ctx.createRadialGradient(cx,cy,0,cx,cy,pw*0.52);
  halo.addColorStop(0,"rgba(70,160,235,.20)");halo.addColorStop(0.55,"rgba(70,160,235,.07)");halo.addColorStop(1,"rgba(70,160,235,0)");
  ctx.save();ctx.translate(cx,cy);ctx.scale(1,0.34);ctx.translate(-cx,-cy);
  ctx.fillStyle=halo;ctx.fillRect(cx-pw*0.62,cy-pw*0.62,pw*1.24,pw*1.24);ctx.restore();

  /* 面板底板 */
  var lg=ctx.createLinearGradient(0,y,0,y+sy);
  lg.addColorStop(0,"rgba(12,23,38,.88)");lg.addColorStop(.55,"rgba(7,15,26,.80)");lg.addColorStop(1,"rgba(4,9,16,.93)");
  ctx.save();ctx.shadowColor="rgba(90,190,255,.42)";ctx.shadowBlur=SB(22);
  tRR(ctx,x,y,sx,sy,r2);ctx.fillStyle=lg;ctx.fill();ctx.restore();
  /* 呼吸内描边 */
  ctx.strokeStyle="rgba(120,195,240,"+(0.28+0.14*Math.sin(el*2.1)).toFixed(3)+")";
  ctx.lineWidth=1;tRR(ctx,x+0.5,y+0.5,sx-1,sy-1,r2);ctx.stroke();
  /* 四角括号 */
  var bl=Math.min(sx,sy)*0.32,bo=Math.max(2,M*0.011);
  ctx.strokeStyle="rgba(168,228,255,.55)";ctx.lineWidth=Math.max(1.4,M*0.0022);
  var crs2=[[x+bo,y+bo,1,1],[x+sx-bo,y+bo,-1,1],[x+bo,y+sy-bo,1,-1],[x+sx-bo,y+sy-bo,-1,-1]];
  for(var ci2=0;ci2<4;ci2++){var c4=crs2[ci2];
    ctx.beginPath();ctx.moveTo(c4[0]+c4[2]*bl,c4[1]);ctx.lineTo(c4[0],c4[1]);ctx.lineTo(c4[0],c4[1]+c4[3]*bl);ctx.stroke();}

  /* 内容 */
  var cA=clamp01((open-0.42)/0.42);
  if(cA>0.005){
    ctx.save();
    tRR(ctx,px,py,pw,ph,rr);ctx.clip();
    ctx.globalAlpha=pA*cA;
    ctx.textBaseline="middle";

    var f1=Math.max(9,M*0.019);
    ctx.font="600 "+f1.toFixed(1)+"px "+mono;
    ctx.textAlign="left";ctx.fillStyle="rgba(140,200,240,.66)";
    ctx.fillText("SYNC PROTOCOL  ·  TECH DIVISION",px+pad,py+ph*0.185);
    ctx.textAlign="right";ctx.fillStyle="rgba(255,170,80,.85)";
    ctx.fillText("BUILD 1284",px+pw-pad,py+ph*0.185);
    ctx.strokeStyle="rgba(120,195,240,.15)";ctx.lineWidth=1;
    ctx.beginPath();ctx.moveTo(px+pad,py+ph*0.305);ctx.lineTo(px+pw-pad,py+ph*0.305);ctx.stroke();

    /* 状态词 */
    var f2=Math.max(9,M*0.026);
    ctx.font="700 "+f2.toFixed(1)+"px "+mono;
    ctx.textAlign="left";
    if(pct<100){
      var dts="·".repeat(1+(Math.floor(el*4)%3));
      ctx.fillStyle="rgba(255,170,80,"+(0.70+0.30*Math.sin(el*6)).toFixed(3)+")";
      ctx.fillText("COMPILING"+dts,px+pad,py+ph*0.50);
    }else{
      ctx.fillStyle="rgba(120,240,190,.95)";
      ctx.fillText("BUILD COMPLETE",px+pad,py+ph*0.50);
    }

    /* 大号百分比 */
    var f3=Math.max(14,M*0.062);
    ctx.font="700 "+f3.toFixed(1)+"px "+mono;
    ctx.textAlign="right";
    var ng=ctx.createLinearGradient(0,py+ph*0.50-f3*0.55,0,py+ph*0.50+f3*0.55);
    ng.addColorStop(0,"rgba(240,252,255,1)");ng.addColorStop(1,"rgba(118,203,245,1)");
    ctx.fillStyle=ng;
    ctx.shadowColor="rgba(120,200,255,.85)";ctx.shadowBlur=SB(doneP>0?20:10);
    ctx.fillText(("00"+pct).slice(-3)+"%",px+pw-pad,py+ph*0.50);
    ctx.shadowBlur=SB(0);

    /* 轨道 */
    var ty=py+ph*0.72,th=Math.max(7,M*0.024),tx=px+pad,tw=pw-pad*2;
    ctx.fillStyle="rgba(255,255,255,.045)";
    tRR(ctx,tx,ty,tw,th,th*0.5);ctx.fill();
    ctx.strokeStyle="rgba(120,195,240,.22)";ctx.lineWidth=1;
    tRR(ctx,tx+0.5,ty+0.5,tw-1,th-1,th*0.5);ctx.stroke();
    var fw=tw*prog;
    if(fw>0.6){
      ctx.save();
      var fg=ctx.createLinearGradient(tx,0,tx+Math.max(fw,th*0.6),0);
      fg.addColorStop(0,"rgba(52,146,224,.50)");fg.addColorStop(0.55,"rgba(112,206,248,.95)");fg.addColorStop(1,"rgba(226,250,255,1)");
      ctx.fillStyle=fg;ctx.shadowColor="rgba(120,205,255,.9)";ctx.shadowBlur=SB(16);
      tRR(ctx,tx,ty,Math.max(fw,th*0.6),th,th*0.5);ctx.fill();ctx.restore();
      ctx.save();ctx.fillStyle="rgba(255,255,255,.95)";
      ctx.shadowColor="rgba(170,235,255,1)";ctx.shadowBlur=SB(20);
      tRR(ctx,tx+Math.max(0,fw-th*0.6),ty+th*0.08,M*0.006,th*0.84,th*0.4);ctx.fill();ctx.restore();
    }
    /* 分段刻度 */
    var segN=64;
    for(var si=1;si<segN;si++){
      var sxp=tx+tw*(si/segN);
      ctx.fillStyle=(sxp<tx+fw)?"rgba(4,10,17,.45)":"rgba(255,255,255,.085)";
      ctx.fillRect(sxp-0.5,ty+1.5,1,th-3);
    }

    /* 底栏 */
    var f4=Math.max(8,M*0.0165);
    ctx.font="600 "+f4.toFixed(1)+"px "+mono;
    ctx.textAlign="left";ctx.fillStyle="rgba(122,152,178,.55)";
    ctx.fillText("engine = Godot4  ·  bridge = MGWT  ·  CH 01/04",px+pad,py+ph*0.90);
    ctx.textAlign="right";ctx.fillStyle="rgba(255,170,80,.58)";
    ctx.fillText("SYNC 0.0ms  ·  STABLE",px+pw-pad,py+ph*0.90);

    /* 完成扫光 */
    if(doneP>0&&doneP<1){
      var swp2=easeOut(doneP),gxx=px-pw*0.3+swp2*pw*1.6;
      var g2=ctx.createLinearGradient(gxx-pw*0.22,0,gxx+pw*0.22,0);
      g2.addColorStop(0,"rgba(150,235,255,0)");
      g2.addColorStop(0.5,"rgba(232,255,255,"+(0.24*(1-doneP*0.55)).toFixed(3)+")");
      g2.addColorStop(1,"rgba(150,235,255,0)");
      ctx.fillStyle=g2;ctx.fillRect(px,py,pw,ph);
    }
    ctx.restore();
  }
  ctx.restore();
}
/* ---- TECH：纯黑终端 · 逐行编译日志（2026 重做） ---- */
var tkPrevEl=0,tkT=[];
var TK_CODE=[
  [["import",1],[" { ",0],["Scene",2],[" } ",0],["from",1],[" ",0],["\"raylight:core\"",3]],
  [["import",1],[" { ",0],["Pipeline",2],[" } ",0],["from",1],[" ",0],["\"./build\"",3]],
  [],
  [["const",1],[" ",0],["studio",5],[" = ",0],["new",1],[" ",0],["Scene",2],["(",0],["\"raylight.tech\"",3],[")",0]],
  [["studio",5],[".use(",0],["CSharp",2],[", ",0],["PHP",2],[", ",0],["Net",2],[")",0]],
  [["studio",5],[".compile({ ",0],["target",5],[": ",0],["\"fan-game\"",3],[" })",0]],
  [["await",1],[" ",0],["studio",5],[".link()",0]],
  [["// ",4],["1284 modules · 0 error",4]],
  [["studio",5],[".boot()",0]]
];
var TK_DONE=[
  "[ ok ]  resolve modules ....... 24",
  "[ ok ]  link scenes .......... 08",
  "[ ok ]  pack assets ... 1284 · 3.2MB",
  "[ ok ]  engineering .......... ready"
];
function tkLineLen(l){var n=0;for(var i=0;i<l.length;i++)n+=l[i][0].length;return n;}
function tkCols(t){
  if(t===1)return "#69a9ff";if(t===2)return "#8fd6a6";if(t===3)return "#dcc58e";
  if(t===4)return "#46536b";if(t===5)return "#e2e9f2";return "#c2cddd";
}
function drawTech(ctx,w,h,el){
  tkPrevEl=el;
  ctx.clearRect(0,0,w,h);
  ctx.fillStyle="#000";ctx.fillRect(0,0,w,h);

  var M=Math.min(w,h),cx=w*0.5,cy=h*0.5;
  var maxC=1;
  for(var q0=0;q0<TK_CODE.length;q0++)maxC=Math.max(maxC,tkLineLen(TK_CODE[q0]));
  for(var q1=0;q1<TK_DONE.length;q1++)maxC=Math.max(maxC,TK_DONE[q1].length);
  var pw=Math.min(w*0.84,900),padL=Math.min(42,pw*0.068);
  var fsW=(pw-padL-30)/(maxC*0.585);
  var fsH=(h*0.74-84)/(15.4*1.64);
  var fs=Math.max(7.6,Math.min(16,fsW,fsH));
  var lh=fs*1.64;
  var bh=Math.max(20,Math.min(30,fs*1.95));
  var ph=Math.min(h*0.78,bh+lh*15.4+Math.max(18,fs*1.2));
  var px=cx-pw/2,py=cy-ph/2;

  /* 开机细线 */
  if(el<0.62){
    var bp=easeOut(seg(el,0.05,0.38)),o1=1-seg(el,0.40,0.62);
    var lw=Math.min(w*0.5,pw*0.6)*bp;
    ctx.save();ctx.globalAlpha=o1*0.5;
    ctx.strokeStyle="rgba(150,205,240,.8)";ctx.lineWidth=1;
    ctx.beginPath();ctx.moveTo(cx-lw,cy);ctx.lineTo(cx+lw,cy);ctx.stroke();ctx.restore();
  }

  var win=easeOut(seg(el,0.22,0.62));
  if(win<0.01){if(el>6.5)endIntro();return;}

  ctx.save();
  ctx.globalAlpha=win;

  /* 面板 */
  var pbg=ctx.createLinearGradient(0,py,0,py+ph);
  pbg.addColorStop(0,"#080b10");pbg.addColorStop(1,"#04060a");
  ctx.fillStyle=pbg;ctx.fillRect(px,py,pw,ph);
  ctx.strokeStyle="rgba(108,156,196,.26)";ctx.lineWidth=1;
  ctx.strokeRect(px+0.5,py+0.5,pw-1,ph-1);

  /* 顶栏 */
  ctx.fillStyle="rgba(255,255,255,.02)";ctx.fillRect(px+1,py+1,pw-2,bh);
  ctx.strokeStyle="rgba(108,156,196,.18)";
  ctx.beginPath();ctx.moveTo(px+1,py+bh);ctx.lineTo(px+pw-1,py+bh);ctx.stroke();
  var fh=Math.max(8,Math.min(M*0.020,Math.max(9,fs*0.78)));
  ctx.font="500 "+fh.toFixed(1)+"px Consolas,'Courier New',monospace";
  ctx.textBaseline="middle";ctx.textAlign="left";
  ctx.fillStyle="rgba(150,190,215,.75)";
  ctx.fillText("raylight.tech  —  build",px+16,py+bh/2+0.5);
  ctx.textAlign="right";ctx.fillStyle="rgba(120,160,190,.55)";
  ctx.fillText("zsh · 80×24",px+pw-14,py+bh/2+0.5);
  var led=0.35+0.45*Math.abs(Math.sin(el*3.1));
  ctx.fillStyle="rgba(122,212,162,"+led.toFixed(3)+")";
  ctx.beginPath();ctx.arc(px+9,py+bh/2,2.6,0,6.283);ctx.fill();

  /* 代码区 */
  var padT=py+bh+Math.min(20,fs*1.5);
  ctx.font="500 "+fs.toFixed(1)+"px Consolas,'Courier New',monospace";
  ctx.textBaseline="alphabetic";ctx.textAlign="left";

  ctx.save();ctx.beginPath();ctx.rect(px+1,py+bh,pw-2,ph-bh-1);ctx.clip();
  var caretLine=-1,caretX=0;
  for(var i=0;i<TK_CODE.length;i++){
    var L=TK_CODE[i];
    if(!L.length)continue;
    var len=tkLineLen(L);
    var st=0.30+i*0.40,dur=Math.max(0.24,len*0.018);
    var p=clamp01((el-st)/dur);
    var y=padT+i*lh;
    /* 行号 */
    ctx.textAlign="right";ctx.fillStyle="rgba(70,86,108,.75)";
    ctx.fillText(String(i+1),px+padL-10,y);
    ctx.textAlign="left";
    var show=Math.floor(len*easeOut(p));
    if(show<=0)continue;
    var xx=px+padL,acc=0;
    for(var s2=0;s2<L.length&&acc<show;s2++){
      var t2=L[s2][0],take2=Math.min(t2.length,show-acc);
      if(take2<=0)continue;
      ctx.fillStyle=tkCols(L[s2][1]);
      var part=t2.substr(0,take2);
      ctx.fillText(part,xx,y);
      xx+=ctx.measureText(part).width;acc+=take2;
    }
    if(p<1&&acc>=show){caretLine=i;caretX=xx;}
  }
  if(caretLine>=0){
    var bl=(Math.sin(el*10)>0)?1:0;
    ctx.fillStyle="rgba(180,220,255,"+(0.72*bl).toFixed(3)+")";
    ctx.fillRect(caretX+1,padT+caretLine*lh-fs*0.86,fs*0.52,fs*1.06);
  }

  /* 编译输出 */
  if(el>4.5){
    var oy=padT+9*lh+lh*0.55;
    for(var d=0;d<TK_DONE.length;d++){
      var ap=seg(el,4.52+d*0.19,4.70+d*0.19);
      if(ap<=0)continue;
      ctx.save();ctx.globalAlpha=win*ap;
      ctx.fillStyle=(d===3)?"rgba(152,226,182,.94)":"rgba(118,176,212,.80)";
      ctx.fillText(TK_DONE[d],px+padL,oy+d*(lh*0.94));
      ctx.restore();
    }
  }

  /* 收尾标题 */
  var tt2=seg(el,5.42,6.12);
  if(tt2>0.01){
    var ty=py+ph-Math.min(26,ph*0.065);
    var fsT=Math.max(11,Math.min(M*0.028,19));
    ctx.font="600 "+fsT.toFixed(1)+"px Consolas,'Courier New',monospace";
    var sT="RAYLIGHT // ENGINEERING";
    var tw=ctx.measureText(sT).width;
    var bx=px+padL;
    ctx.save();
    ctx.beginPath();ctx.rect(bx-12,ty-fsT*1.2,tw*easeOut(tt2)+24,fsT*1.7);ctx.clip();
    ctx.fillStyle="rgba(226,238,250,.92)";ctx.fillText(sT,bx,ty);
    ctx.restore();
    ctx.save();ctx.globalAlpha=win;
    ctx.strokeStyle="rgba(110,170,210,.40)";ctx.lineWidth=1;
    ctx.beginPath();ctx.moveTo(bx,ty+7);ctx.lineTo(bx+tw*easeOut(tt2),ty+7);ctx.stroke();
    ctx.restore();
  }

  ctx.restore();

  /* 极淡扫描 + 暗角 */
  ctx.globalAlpha=win*0.035;ctx.fillStyle="#000";
  for(var sl=0;sl<h;sl+=3)ctx.fillRect(0,sl,w,1);
  ctx.globalAlpha=win;
  var vg=ctx.createRadialGradient(cx,cy,M*0.34,cx,cy,Math.max(w,h)*0.76);
  vg.addColorStop(0,"rgba(0,0,0,0)");vg.addColorStop(1,"rgba(0,0,0,.55)");
  ctx.fillStyle=vg;ctx.fillRect(0,0,w,h);

  ctx.restore();
  if(el>6.6)endIntro();
}
/* ---- CRS & UCL：全息指挥台 · 双战线推演（黑底 · 2026 重做） ---- */
var crsH=null,crsPrevEl=0;
function crsRndInit(seed){var s=seed||1;return function(){s=(s*16807)%2147483647;return (s%100000)/100000;};}
function crsSetupFx(w,h){
  var rnd=crsRndInit(20260803),N=GRN(64);
  crsH={pts:[],tick:[],noise:[]};
  for(var i=0;i<N;i++)crsH.pts.push({a:rnd()*6.283,r:0.18+rnd()*0.82,s:0.5+rnd()*1.1,ph:rnd()*6.283});
  for(var j=0;j<48;j++)crsH.tick.push({a:j/48*6.283,l:0.008+rnd()*0.016});
  for(var k=0;k<GRN(70);k++)crsH.noise.push({x:rnd(),y:rnd(),p:rnd()*6.283});
}
/* ---- CRS：时序回响（去合作方，仅保留“时序回响”元素） ---- */
var crsEcho={rings:[],tick:[],dust:[]};
function crsEchoSetup(w,h){
  crsEcho.rings=[];crsEcho.tick=[];crsEcho.dust=[];
  for(var i=0;i<9;i++)crsEcho.rings.push({ph:i*0.42,sp:0.30+i*0.035,al:0.30-i*0.021});
  for(var j=0;j<44;j++)crsEcho.tick.push({y:Math.random(),l:0.4+Math.random()*1.6,s:Math.random()<0.35});
  for(var k=0;k<Math.max(18,Math.round(w*h/26000));k++)crsEcho.dust.push({x:Math.random(),y:Math.random(),v:0.006+Math.random()*0.018,s:0.5+Math.random()*1.5,ph:Math.random()*6.283});
}
/* ---- CRS & UCL：时序回响 · 时间轴上的波形与残响 ---- */
var crsFx={tick:[],dust:[],peak:[]};
function crsFxSetup(w,h){
  crsFx.tick=[];crsFx.dust=[];crsFx.peak=[];
  var i;
  for(i=0;i<(window.RL_MB?18:42);i++){
    crsFx.tick.push({p:i/(window.RL_MB?18:42),len:Math.random()});
  }
  for(i=0;i<(window.RL_MB?10:26);i++){
    crsFx.dust.push({x:Math.random(),y:Math.random(),v:0.01+Math.random()*0.03,
      s:1+Math.floor(Math.random()*2),ph:Math.random()*6.283});
  }
  for(i=0;i<7;i++){
    crsFx.peak.push({x:0.08+Math.random()*0.84,hh:0.35+Math.random()*0.65,wd:0.03+Math.random()*0.05});
  }
}
function crsWave(u,el){
  /* u: -1..1 相对中心的横向位置 */
  var env=Math.exp(-Math.abs(u)*3.0);
  return env*(Math.sin(u*11.0-el*3.2)*0.72+Math.sin(u*23.0+el*1.7)*0.28);
}
function drawCRSIntro(ctx,w,h,el){
  if(!crsFx.tick.length)crsFxSetup(w,h);
  var M=Math.min(w,h),cx=w*0.5,cy=h*0.46;
  ctx.clearRect(0,0,w,h);
  ctx.fillStyle="#03070c";ctx.fillRect(0,0,w,h);

  /* 冷光基底 */
  var ambT=easeOut(seg(el,0.10,1.30));
  var amb=ctx.createRadialGradient(cx,cy,0,cx,cy,M*1.05);
  amb.addColorStop(0,"rgba(16,52,66,"+(0.55*ambT).toFixed(3)+")");
  amb.addColorStop(0.5,"rgba(8,26,34,"+(0.36*ambT).toFixed(3)+")");
  amb.addColorStop(1,"rgba(0,0,0,0)");
  ctx.fillStyle=amb;ctx.fillRect(0,0,w,h);

  /* 极淡网格 */
  var gT=easeOut(seg(el,0.05,1.1));
  if(gT>0.01){
    ctx.save();ctx.globalAlpha=0.10*gT;
    ctx.strokeStyle="#5fd8f0";ctx.lineWidth=1;
    var gs=M*0.085;
    for(var gx=-w;gx<w*2;gx+=gs){
      ctx.beginPath();ctx.moveTo(gx,0);ctx.lineTo(gx+cy,h);ctx.stroke();
    }
    for(var gy=0;gy<h;gy+=gs){
      ctx.beginPath();ctx.moveTo(0,gy);ctx.lineTo(w,gy);ctx.stroke();
    }
    ctx.restore();
  }

  /* 主时间轴：横贯画面的基线 + 刻度 */
  var ax=easeOut(seg(el,0.25,1.15));
  if(ax>0.01){
    var half=w*0.44*ax;
    var lg=ctx.createLinearGradient(cx-half,0,cx+half,0);
    lg.addColorStop(0,"rgba(140,230,245,0)");
    lg.addColorStop(0.5,"rgba(180,244,255,"+(0.62*ax).toFixed(3)+")");
    lg.addColorStop(1,"rgba(140,230,245,0)");
    ctx.strokeStyle=lg;ctx.lineWidth=1.2;
    ctx.beginPath();ctx.moveTo(cx-half,cy);ctx.lineTo(cx+half,cy);ctx.stroke();
    /* 刻度 */
    for(var t1=0;t1<crsFx.tick.length;t1++){
      var tk=crsFx.tick[t1];
      var tx=cx-half+half*2*tk.p;
      if((tx-cx)/half>ax)continue;
      var th=(tk.len>0.6?M*0.022:M*0.012);
      ctx.strokeStyle="rgba(150,232,248,"+(0.10+0.20*tk.len*ax).toFixed(3)+")";
      ctx.lineWidth=1;
      ctx.beginPath();ctx.moveTo(tx,cy-th);ctx.lineTo(tx,cy+th);ctx.stroke();
    }
  }

  /* 波形：主波 + 三层回声 */
  var wv=seg(el,0.85,2.45);
  if(wv>0.01){
    var span=w*0.44;
    for(var ech=3;ech>=0;ech--){
      var delay=ech*0.30;
      var eProg=clamp01((wv-delay)/(1-delay*0.6));
      if(eProg<=0.004)continue;
      var amp=M*(0.115-ech*0.022);
      var alpha=(0.86*Math.pow(0.52,ech));
      ctx.save();
      ctx.strokeStyle="rgba("+(ech===0?"210,250,255":"120,214,238")+","+alpha.toFixed(3)+")";
      ctx.lineWidth=ech===0?2.2:1.1;
      if(ech===0){ctx.shadowColor="rgba(120,230,255,.65)";ctx.shadowBlur=14;}
      ctx.beginPath();
      var steps=Math.floor(220*eProg);
      for(var si=0;si<=steps;si++){
        var u=(si/steps)*2-1;
        var px2=cx+u*span;
        var py=cy+crsWave(u,el+ech*0.18)*amp*(1+ech*0.10);
        if(si===0)ctx.moveTo(px2,py);else ctx.lineTo(px2,py);
      }
      ctx.stroke();
      ctx.restore();
    }
  }

  /* 时间切片：从波峰升起的半透明竖片 */
  var slT=seg(el,1.75,3.05);
  if(slT>0.01){
    for(var p=0;p<crsFx.peak.length;p++){
      var pk=crsFx.peak[p];
      var st2=easeOut(clamp01((slT-p*0.09)/0.5));
      if(st2<=0.01)continue;
      var pxx=cx+(pk.x*2-1)*w*0.42;
      var hh2=h*0.30*pk.hh*st2;
      var wd=M*pk.wd*0.85;
      var gg=ctx.createLinearGradient(0,cy,0,cy-hh2);
      gg.addColorStop(0,"rgba(120,226,246,"+(0.22*st2).toFixed(3)+")");
      gg.addColorStop(1,"rgba(120,226,246,0)");
      ctx.fillStyle=gg;
      ctx.fillRect(pxx-wd/2,cy-hh2,wd,hh2);
      ctx.strokeStyle="rgba(190,246,255,"+(0.28*st2).toFixed(3)+")";
      ctx.lineWidth=1;
      ctx.beginPath();ctx.moveTo(pxx,cy);ctx.lineTo(pxx,cy-hh2);ctx.stroke();
    }
  }

  /* 扫描游标：沿轴来回扫 */
  var scanT=seg(el,1.05,2.5);
  if(scanT>0.01){
    var sp2=(Math.sin(el*1.5)*0.5+0.5);
    var sxp=cx+(sp2*2-1)*w*0.42*Math.min(1,scanT*1.6);
    var sg2=ctx.createLinearGradient(sxp,cy-M*0.22,sxp,cy+M*0.22);
    sg2.addColorStop(0,"rgba(150,240,255,0)");
    sg2.addColorStop(0.5,"rgba(190,250,255,"+(0.20*scanT).toFixed(3)+")");
    sg2.addColorStop(1,"rgba(150,240,255,0)");
    ctx.strokeStyle=sg2;ctx.lineWidth=1.4;
    ctx.beginPath();ctx.moveTo(sxp,cy-M*0.22);ctx.lineTo(sxp,cy+M*0.22);ctx.stroke();
  }

  /* 标题：逐字浮现 + 左右回声残像 */
  var tp=seg(el,3.15,4.45);
  if(tp>0.01){
    var chars="时序回响";
    var fs=Math.min(w*0.105,h*0.155);
    var yT=Math.min(h*0.755,cy+M*0.335);
    ctx.save();
    ctx.font="400 "+fs.toFixed(1)+"px Zpix,'PingFang SC','Microsoft YaHei',sans-serif";
    ctx.textBaseline="middle";ctx.textAlign="center";
    var wid=[];
    var total=0;
    for(var ci2=0;ci2<chars.length;ci2++){
      var ww2=ctx.measureText(chars[ci2]).width;
      wid.push(ww2);total+=ww2;
    }
    var startX=cx-total/2;
    var cursor=startX;
    for(var k=0;k<chars.length;k++){
      var ct=seg(el,3.15+k*0.13,3.85+k*0.13);
      var cxx=cursor+wid[k]/2;
      cursor+=wid[k]*0.95;
      if(ct<=0.004)continue;
      /* 回声残像：左右各两层 */
      for(var ry=1;ry<=2;ry++){
        var off=ry*fs*0.052*(1+0.12*Math.sin(el*2+k));
        var ra=0.26*Math.pow(0.42,ry-1)*ct;
        ctx.fillStyle="rgba(198,246,255,"+(ra*(ry===1?1:0.7)).toFixed(3)+")";
        ctx.fillText(chars[k],cxx-off,yT);
        ctx.fillStyle="rgba(150,232,250,"+(ra*0.7).toFixed(3)+")";
        ctx.fillText(chars[k],cxx+off,yT);
      }
      /* 主体 */
      var sc=0.94+0.06*easeOut(ct);
      ctx.save();
      ctx.translate(cxx,yT);ctx.scale(sc,sc);
      ctx.shadowColor="rgba(120,235,255,.55)";ctx.shadowBlur=22;
      ctx.fillStyle="rgba(240,253,255,"+(0.98*ct).toFixed(3)+")";
      ctx.fillText(chars[k],0,0);
      ctx.restore();
    }
    ctx.restore();

    /* 标题下的收束线 */
    if(tp>0.55){
      var lw=Math.min(w*0.30,total*0.9)*((tp-0.55)/0.45);
      var lgd=ctx.createLinearGradient(cx-lw,0,cx+lw,0);
      lgd.addColorStop(0,"rgba(180,244,255,0)");
      lgd.addColorStop(0.5,"rgba(210,250,255,.55)");
      lgd.addColorStop(1,"rgba(180,244,255,0)");
      ctx.strokeStyle=lgd;ctx.lineWidth=1;
      ctx.beginPath();ctx.moveTo(cx-lw,yT+fs*0.72);ctx.lineTo(cx+lw,yT+fs*0.72);ctx.stroke();
    }
  }

  /* 底部英文 + 时间码 */
  var sp4=seg(el,3.85,4.85);
  if(sp4>0.01){
    var fs3=Math.max(9.5,Math.min(w*0.0145,M*0.020));
    ctx.save();ctx.globalAlpha=sp4;
    ctx.font="400 "+fs3.toFixed(1)+"px Consolas,'Courier New',monospace";
    ctx.fillStyle="rgba(158,222,238,.88)";ctx.textAlign="center";ctx.textBaseline="middle";
    ctx.fillText("C H R O N O   ·   E C H O",cx,Math.min(h*0.915,cy+M*0.44));
    ctx.textAlign="left";
    ctx.fillStyle="rgba(140,206,224,"+(0.55*sp4).toFixed(3)+")";
    ctx.fillText("T+"+el.toFixed(2)+"s",w*0.5-w*0.44*0.98,h*0.92);
    ctx.textAlign="right";
    ctx.fillText("ECHO ×3",w*0.5+w*0.44*0.98,h*0.92);
    ctx.restore();
  }

  /* 浮尘 */
  for(var d=0;d<crsFx.dust.length;d++){
    var dp=crsFx.dust[d];
    var dy=((dp.y-el*dp.v)%1+1)%1;
    var da=(0.08+0.14*Math.sin(el*2+dp.ph))*easeOut(seg(el,0.7,1.8));
    if(da<=0.01)continue;
    ctx.fillStyle="rgba(186,244,255,"+da.toFixed(3)+")";
    ctx.fillRect(dp.x*w,dy*h,dp.s,dp.s);
  }

  /* 扫描线 + 暗角 */
  ctx.save();ctx.globalAlpha=0.03;ctx.fillStyle="#000";
  for(var sl=0;sl<h;sl+=3)ctx.fillRect(0,sl,w,1);
  ctx.restore();
  var vg=ctx.createRadialGradient(cx,cy,M*0.32,cx,cy,Math.max(w,h)*0.74);
  vg.addColorStop(0,"rgba(0,0,0,0)");
  vg.addColorStop(1,"rgba(0,0,0,.80)");
  ctx.fillStyle=vg;ctx.fillRect(0,0,w,h);

  if(el>5.9)endIntro();
}

/* ---- MC：传送门 → 等距方块世界 → 立体标准字 ---- */
var mcF={blocks:[],cubes:[],bits:[],face:[],logo:null};
function mcLogoSrc(){
  if(mcLogoSrc.c)return mcLogoSrc.c;
  var v=getComputedStyle(document.documentElement).getPropertyValue("--mc-logo")||"";
  var m=v.match(/url\(["']?(.*?)["']?\)/);
  mcLogoSrc.c=m?m[1]:"";
  return mcLogoSrc.c;
}
function mcSetupFx(w,h){
  mcF.cubes=[];mcF.bits=[];
  var i;
  for(i=0;i<(window.RL_MB?10:26);i++){
    mcF.bits.push({x:Math.random(),y:Math.random(),v:0.02+Math.random()*0.05,
      s:1+Math.floor(Math.random()*3),ph:Math.random()*6.283,a:0.10+Math.random()*0.35});
  }
  for(i=0;i<(window.RL_MB?4:8);i++){
    mcF.cubes.push({x:(Math.random()-0.5)*0.9,y:(Math.random()-0.5)*0.42,
      sz:0.030+Math.random()*0.032,ph:Math.random()*6.283,sp:0.4+Math.random()*0.6});
  }
  /* 5×5 小岛高度图：中心高、边缘低 */
  var g=5,hh=[];
  for(var r=0;r<g;r++){
    hh.push([]);
    for(var c=0;c<g;c++){
      var dx=c-2,dy=r-2,dd=Math.max(Math.abs(dx),Math.abs(dy));
      var v=dd===0?3:(dd===1?2:(dd===2?1:0));
      if(dd===2&&((dx===0&&dy===0)))v=1;
      hh[r].push(v);
    }
  }
  mcF.grid=hh;mcF.gsize=g;
  if(!mcF.logo){
    var src=mcLogoSrc();
    if(src){mcF.logo=new Image();mcF.logo.src=src;}
  }
}
function mcCube(ctx,x,y,s,depth,top,left,right){
  var hx=s*0.5,hy=s*0.26,dz=depth;
  ctx.fillStyle=top;
  ctx.beginPath();ctx.moveTo(x,y-hy);ctx.lineTo(x+hx,y);ctx.lineTo(x,y+hy);ctx.lineTo(x-hx,y);ctx.closePath();ctx.fill();
  ctx.fillStyle=left;
  ctx.beginPath();ctx.moveTo(x-hx,y);ctx.lineTo(x,y+hy);ctx.lineTo(x,y+hy+dz);ctx.lineTo(x-hx,y+dz);ctx.closePath();ctx.fill();
  ctx.fillStyle=right;
  ctx.beginPath();ctx.moveTo(x+hx,y);ctx.lineTo(x,y+hy);ctx.lineTo(x,y+hy+dz);ctx.lineTo(x+hx,y+dz);ctx.closePath();ctx.fill();
}
function mcGrain(ctx,x,y,s,depth,grass){
  var hx=s*0.5,hy=s*0.26;
  ctx.save();ctx.globalAlpha*=0.5;
  ctx.fillStyle="rgba(255,255,255,.22)";
  ctx.fillRect(x-hx*0.55,y-hy*0.55,s*0.10,s*0.05);
  ctx.fillRect(x+hx*0.10,y-hy*0.20,s*0.08,s*0.05);
  ctx.fillStyle="rgba(0,0,0,.24)";
  ctx.fillRect(x-hx*0.20,y+hy*0.45,s*0.09,s*0.05);
  ctx.fillRect(x+hx*0.42,y+hy*0.05,s*0.07,s*0.05);
  if(grass){
    ctx.fillStyle="rgba(180,240,120,.30)";
    ctx.fillRect(x-hx*0.45,y-hy*0.30,s*0.14,s*0.04);
  }
  ctx.restore();
}

function drawMC(ctx,w,h,el){
  if(!mcF.grid)mcSetupFx(w,h);
  var M=Math.min(w,h),cx=w*0.5,cy=h*0.5;
  ctx.clearRect(0,0,w,h);

  var brk=seg(el,1.72,2.06);        /* 传送门突破 */
  if(brk<1){
    /* ---------- 阶段一：虚空裂缝 → 传送门 ---------- */
    ctx.fillStyle="#05070a";ctx.fillRect(0,0,w,h);

    var open=easeOut(seg(el,0.20,1.20));
    var wide=easeOut(seg(el,0.85,1.62));
    var flick=0.86+0.14*Math.sin(el*26.0);

    var rx=(M*0.010+M*0.150*wide)*(1+brk*3.2);
    var ry=(M*0.14+M*0.235*open)*(1+brk*3.2);
    var ryBase=ry;

    /* 外辉光 */
    var og=ctx.createRadialGradient(cx,cy,0,cx,cy,Math.max(rx*3.2,ry*1.9));
    og.addColorStop(0,"rgba(150,110,255,"+(0.34*flick*open).toFixed(3)+")");
    og.addColorStop(0.35,"rgba(96,60,190,"+(0.20*flick*open).toFixed(3)+")");
    og.addColorStop(1,"rgba(20,0,40,0)");
    ctx.fillStyle=og;ctx.fillRect(0,0,w,h);

    /* 门体：黑紫漩涡 */
    ctx.save();
    ctx.beginPath();ctx.ellipse(cx,cy,rx,ryBase,0,0,6.283);ctx.clip();
    var pg=ctx.createRadialGradient(cx,cy,0,cx,cy,Math.max(rx,ryBase));
    pg.addColorStop(0,"rgba(10,2,20,1)");
    pg.addColorStop(0.55,"rgba(48,14,96,"+(0.95*open).toFixed(3)+")");
    pg.addColorStop(1,"rgba(12,0,26,"+(0.98*open).toFixed(3)+")");
    ctx.fillStyle=pg;ctx.fillRect(cx-rx,cy-ryBase,rx*2,ryBase*2);
    /* 漩涡条带 */
    for(var sw=0;sw<7;sw++){
      var ang=el*(0.7+sw*0.11)+sw*0.9;
      ctx.strokeStyle="rgba("+(150+sw*8)+",110,255,"+(0.10+0.05*Math.sin(el*3+sw)).toFixed(3)+")";
      ctx.lineWidth=1+ (sw%3);
      ctx.beginPath();
      for(var a=0;a<2.6;a+=0.22){
        var rr=(0.25+0.75*(a/2.6))*Math.max(rx,ryBase);
        var px=cx+Math.cos(ang+a)*rr*(rx/Math.max(rx,ryBase));
        var py=cy+Math.sin(ang+a)*rr*(ryBase/Math.max(rx,ryBase));
        if(a===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);
      }
      ctx.stroke();
    }
    ctx.restore();

    /* 门框冷光 */
    ctx.save();
    ctx.strokeStyle="rgba(196,166,255,"+(0.42*flick*open).toFixed(3)+")";
    ctx.lineWidth=1.4;
    ctx.beginPath();ctx.ellipse(cx,cy,rx,ryBase,0,0,6.283);ctx.stroke();
    ctx.restore();

    /* 溢出的紫色像素火花 */
    for(var b=0;b<mcF.bits.length;b++){
      var bt=mcF.bits[b];
      var by=((bt.y-el*bt.v*1.6)%1+1)%1;
      var bx2=cx+(bt.x-0.5)*rx*2.6;
      var al=bt.a*open*(1-brk)*flick;
      if(al<=0.01)continue;
      ctx.fillStyle="rgba(188,152,255,"+al.toFixed(3)+")";
      ctx.fillRect(bx2,cy-ryBase+by*ryBase*2,bt.s,bt.s);
    }

    /* 白闪 */
    if(brk>0){
      ctx.fillStyle="rgba(228,236,255,"+(brk*brk*0.92).toFixed(3)+")";
      ctx.fillRect(0,0,w,h);
    }
    if(el>6.6)endIntro();
    return;
  }

  /* ---------- 阶段二：等距方块世界 ---------- */
  var wt=easeOut(seg(el,2.02,3.10));
  var skyT=clamp01((el-2.00)/2.6);

  var top=ctx.createLinearGradient(0,0,0,h*0.78);
  top.addColorStop(0,"rgba("+Math.round(8+18*skyT)+","+Math.round(26+40*skyT)+","+Math.round(38+46*skyT)+",1)");
  top.addColorStop(0.55,"rgba("+Math.round(14+26*skyT)+","+Math.round(40+56*skyT)+","+Math.round(46+44*skyT)+",1)");
  top.addColorStop(1,"rgba("+Math.round(22+34*skyT)+","+Math.round(52+56*skyT)+","+Math.round(44+34*skyT)+",1)");
  ctx.fillStyle=top;ctx.fillRect(0,0,w,h);

  /* 方形太阳：从地平线升起 */
  var sunT=easeOut(seg(el,2.25,3.55));
  var sunX=cx+(h>w*1.3?M*0.30:M*0.36),sunY=h*0.74-M*0.42*sunT,sunS=M*0.058;
  if(sunT>0.01){
    var sg=ctx.createRadialGradient(sunX,sunY,0,sunX,sunY,M*0.34);
    sg.addColorStop(0,"rgba(255,226,150,"+(0.55*sunT).toFixed(3)+")");
    sg.addColorStop(0.45,"rgba(255,180,90,"+(0.16*sunT).toFixed(3)+")");
    sg.addColorStop(1,"rgba(255,150,60,0)");
    ctx.fillStyle=sg;ctx.fillRect(0,0,w,h);
    ctx.fillStyle="rgba(255,244,206,"+(0.95*sunT).toFixed(3)+")";
    ctx.fillRect(sunX-sunS/2,sunY-sunS/2,sunS,sunS);
    ctx.fillStyle="rgba(255,214,140,"+(0.5*sunT).toFixed(3)+")";
    ctx.fillRect(sunX-sunS*0.7,sunY-sunS*0.7,sunS*1.4,sunS*1.4);
    ctx.fillStyle="rgba(255,244,206,"+(0.95*sunT).toFixed(3)+")";
    ctx.fillRect(sunX-sunS/2,sunY-sunS/2,sunS,sunS);
  }

  /* 像素云 */
  var cl=easeOut(seg(el,2.5,3.6));
  if(cl>0.01){
    ctx.save();ctx.globalAlpha=0.26*cl;
    ctx.fillStyle="#dfeaff";
    for(var ci=0;ci<4;ci++){
      var cw=M*(0.10+0.06*(ci%2)),chh=M*0.020;
      var cxp=((ci*0.31+el*0.012)%1.3-0.15)*w;
      var cyp=h*(0.16+0.06*ci);
      ctx.fillRect(cxp,cyp,cw,chh);
      ctx.fillRect(cxp+cw*0.18,cyp-chh,cw*0.52,chh);
      ctx.fillRect(cxp+cw*0.62,cyp+chh,cw*0.26,chh);
    }
    ctx.restore();
  }

  /* 岛：等距网格逐块长出 */
  var unit=M*(h>w*1.3?0.094:0.070);
  var baseY=cy+M*(h>w*1.3?0.130:0.060);
  var g=mcF.gsize||5,blocks=[];
  for(var r2=0;r2<g;r2++){
    for(var c2=0;c2<g;c2++){
      var hv=mcF.grid[r2][c2];
      if(!hv)continue;
      blocks.push({c:c2,r:r2,h:hv,ord:(c2-2)+(r2-2)});
    }
  }
  blocks.sort(function(a,b){return a.ord-b.ord;});
  for(var k2=0;k2<blocks.length;k2++){
    var bk=blocks[k2];
    var st=easeOut(clamp01((wt-(k2/blocks.length)*0.55)/0.45));
    if(st<=0.001)continue;
    var stepH=unit*0.82;
    var bx3=cx+(bk.c-bk.r)*unit*0.5;
    var by4=baseY+((bk.c+bk.r)-4)*unit*0.25-(bk.h-1)*stepH;
    var riseY=(1-st)*M*0.18;
    var H=(bk.h-1)*stepH+unit*0.34;
    var hx4=unit*0.5,hy4=unit*0.26;
    ctx.save();
    if(st<1)ctx.globalAlpha=st;
    by4=by4-riseY;
    /* 左面 */
    ctx.fillStyle="#3d5a24";
    ctx.beginPath();ctx.moveTo(bx3-hx4,by4);ctx.lineTo(bx3,by4+hy4);ctx.lineTo(bx3,by4+hy4+H);ctx.lineTo(bx3-hx4,by4+H);ctx.closePath();ctx.fill();
    /* 右面 */
    ctx.fillStyle="#4a6b2b";
    ctx.beginPath();ctx.moveTo(bx3+hx4,by4);ctx.lineTo(bx3,by4+hy4);ctx.lineTo(bx3,by4+hy4+H);ctx.lineTo(bx3+hx4,by4+H);ctx.closePath();ctx.fill();
    /* 侧面颗粒 */
    ctx.globalAlpha*=0.5;
    ctx.fillStyle="rgba(0,0,0,.20)";
    for(var gq=0;gq<3;gq++){
      var gy5=by4+unit*0.30+gq*unit*0.42;
      if(gy5>by4+H-8)break;
      ctx.fillRect(bx3-hx4*0.62,gy5,unit*0.10,unit*0.06);
      ctx.fillRect(bx3+hx4*0.28,gy5+unit*0.12,unit*0.09,unit*0.05);
    }
    ctx.globalAlpha=ctx.globalAlpha*2;
    /* 草边 */
    var gb=unit*0.13;
    ctx.fillStyle="#5d9c2e";
    ctx.beginPath();ctx.moveTo(bx3-hx4,by4);ctx.lineTo(bx3,by4+hy4);ctx.lineTo(bx3,by4+hy4+gb);ctx.lineTo(bx3-hx4,by4+gb);ctx.closePath();ctx.fill();
    ctx.fillStyle="#6cb037";
    ctx.beginPath();ctx.moveTo(bx3+hx4,by4);ctx.lineTo(bx3,by4+hy4);ctx.lineTo(bx3,by4+hy4+gb);ctx.lineTo(bx3+hx4,by4+gb);ctx.closePath();ctx.fill();
    /* 顶面 */
    ctx.fillStyle="#7ec94a";
    ctx.beginPath();ctx.moveTo(bx3,by4-hy4);ctx.lineTo(bx3+hx4,by4);ctx.lineTo(bx3,by4+hy4);ctx.lineTo(bx3-hx4,by4);ctx.closePath();ctx.fill();
    ctx.fillStyle="rgba(160,226,110,.55)";
    ctx.fillRect(bx3-unit*0.30,by4-unit*0.10,unit*0.11,unit*0.05);
    ctx.fillRect(bx3+unit*0.04,by4+unit*0.06,unit*0.09,unit*0.045);
    ctx.restore();
  }

  /* 浮空碎块 */
  for(var f=0;f<mcF.cubes.length;f++){
    var cu=mcF.cubes[f];
    var fx=cx+cu.x*M*0.62+Math.sin(el*0.8+cu.ph)*M*0.014;
    var fy=cy+cu.y*M*0.46+Math.cos(el*0.7+cu.ph*1.3)*M*0.016;
    var fs=cu.sz*M;
    ctx.save();ctx.globalAlpha=0.85*clamp01(wt*1.4);
    mcCube(ctx,fx,fy,fs,fs*0.34,"#6fbf3f","#35601d","#4b8a2b");
    ctx.restore();
  }

  /* 地面雾 */
  var fg=ctx.createLinearGradient(0,h*0.62,0,h);
  fg.addColorStop(0,"rgba(6,14,9,0)");
  fg.addColorStop(0.55,"rgba(6,14,9,"+(0.55*skyT).toFixed(3)+")");
  fg.addColorStop(1,"rgba(4,9,6,"+(0.88*skyT).toFixed(3)+")");
  ctx.fillStyle=fg;ctx.fillRect(0,h*0.62,w,h*0.38);

  /* 标题：立体 logo 图 */
  var tp=seg(el,4.15,5.25);
  var im=mcF.logo;
  if(tp>0.01&&im&&im.complete&&im.naturalWidth){
    var ww=Math.min(w*(h>w*1.3?0.76:0.52),M*(h>w*1.3?0.70:0.62))*(0.90+0.10*easeOut(tp));
    var hh=ww*im.naturalHeight/im.naturalWidth;
    var ty=Math.min(h*0.87,cy+M*(h>w*1.3?0.400:0.295));
    ctx.save();
    ctx.globalAlpha=Math.min(1,tp*1.5);
    ctx.translate(cx,ty);
    ctx.shadowColor="rgba(0,0,0,.65)";ctx.shadowBlur=26;ctx.shadowOffsetY=12;
    ctx.drawImage(im,-ww/2,-hh/2,ww,hh);
    ctx.restore();
    /* 底部辉光条 */
    if(tp>0.4){
      var bl=(tp-0.4)/0.6;
      var lg=ctx.createLinearGradient(cx-ww*0.5,0,cx+ww*0.5,0);
      lg.addColorStop(0,"rgba(126,201,74,0)");
      lg.addColorStop(0.5,"rgba(126,201,74,"+(0.55*bl).toFixed(3)+")");
      lg.addColorStop(1,"rgba(126,201,74,0)");
      ctx.fillStyle=lg;
      ctx.fillRect(cx-ww*0.5,ty+hh*0.52,ww,2);
    }
  }

  /* 副标题 */
  var sp=seg(el,4.75,5.55);
  if(sp>0.01){
    var fs2=Math.max(10,Math.min(w*0.018,M*0.024));
    ctx.save();
    ctx.globalAlpha=sp;
    ctx.font="400 "+fs2.toFixed(1)+"px Zpix,Consolas,'Courier New',monospace";
    ctx.fillStyle="rgba(190,224,180,.92)";
    ctx.textAlign="center";ctx.textBaseline="middle";
    ctx.fillText("MC 分区 · 服务器 & MOD 开发交流",cx,Math.min(h*0.945,cy+M*(h>w*1.3?0.505:0.385)));
    ctx.restore();
  }

  /* 飘落像素尘埃 */
  for(var b2=0;b2<mcF.bits.length;b2++){
    var bt2=mcF.bits[b2];
    var byy=((bt2.y+el*bt2.v)%1+1)%1;
    var aa=bt2.a*0.55*clamp01(wt*1.2);
    if(aa<=0.01)continue;
    ctx.fillStyle="rgba(180,230,160,"+aa.toFixed(3)+")";
    ctx.fillRect(bt2.x*w,byy*h,bt2.s,bt2.s);
  }

  /* 扫描线 + 暗角 */
  ctx.save();ctx.globalAlpha=0.026;ctx.fillStyle="#000";
  for(var sl=0;sl<h;sl+=3)ctx.fillRect(0,sl,w,1);
  ctx.restore();
  var vg=ctx.createRadialGradient(cx,cy,M*0.34,cx,cy,Math.max(w,h)*0.76);
  vg.addColorStop(0,"rgba(0,0,0,0)");
  vg.addColorStop(1,"rgba(0,0,0,.72)");
  ctx.fillStyle=vg;ctx.fillRect(0,0,w,h);

  if(el>6.6)endIntro();
}

/* ---- RTL：锻打火花 + 金属字 ---- */


/* ---- MGWT：血红色蝴蝶 + 天平 + 审判标题 ---- */
var mgwtFlies=[];
function mgwtSetup(w,h){
  mgwtFlies=[];
  for(var i=0;i<QN(9);i++){
    mgwtFlies.push({ox:Math.random()*6.283,sp:0.55+Math.random()*0.75,s:0.5+Math.random()*0.8,
      flap:Math.random()*6.283,hx:(0.14+Math.random()*0.72)*w,hy:(0.16+Math.random()*0.6)*h,
      x:Math.random()*w,y:Math.random()*h});
  }
}
function drawButterfly(ctx,x,y,s,flap,al){
  var f=0.3+0.7*Math.abs(Math.cos(flap));
  ctx.save();ctx.translate(x,y);ctx.globalAlpha=al;ctx.scale(s,s);
  ctx.shadowColor="rgba(200,20,44,.7)";ctx.shadowBlur=SB(12);
  for(var side=-1;side<=1;side+=2){
    ctx.save();ctx.scale(side*f,1);
    var g=ctx.createLinearGradient(0,-16,28,12);
    g.addColorStop(0,"rgba(255,96,110,.95)");g.addColorStop(.5,"rgba(198,16,44,.92)");g.addColorStop(1,"rgba(66,2,14,.9)");
    ctx.fillStyle=g;
    ctx.beginPath();ctx.moveTo(0,-2);
    ctx.bezierCurveTo(8,-26,34,-24,28,-6);
    ctx.bezierCurveTo(25,3,12,5,0,1);ctx.closePath();ctx.fill();
    ctx.beginPath();ctx.moveTo(0,1);
    ctx.bezierCurveTo(10,5,24,13,17,26);
    ctx.bezierCurveTo(11,32,3,16,0,5);ctx.closePath();ctx.fill();
    ctx.shadowBlur=SB(0);
    ctx.strokeStyle="rgba(26,0,6,.8)";ctx.lineWidth=1.2;
    ctx.beginPath();ctx.moveTo(0,-2);ctx.bezierCurveTo(8,-26,34,-24,28,-6);ctx.stroke();
    ctx.strokeStyle="rgba(255,170,180,.3)";ctx.lineWidth=.7;
    ctx.beginPath();ctx.moveTo(3,-3);ctx.lineTo(22,-13);ctx.moveTo(4,2);ctx.lineTo(19,6);ctx.stroke();
    ctx.restore();
  }
  ctx.shadowBlur=SB(0);
  ctx.fillStyle="rgba(22,1,7,.95)";
  ctx.beginPath();ctx.ellipse(0,4,2.2,8.5,0,0,6.283);ctx.fill();
  ctx.beginPath();ctx.arc(0,-6,2.5,0,6.283);ctx.fill();
  ctx.strokeStyle="rgba(22,1,7,.8)";ctx.lineWidth=1;
  ctx.beginPath();ctx.moveTo(-1,-8);ctx.lineTo(-6,-15);ctx.moveTo(1,-8);ctx.lineTo(6,-15);ctx.stroke();
  ctx.restore();
}
function drawScales(ctx,cx,cy,S,tilt,al,glow){
  if(S<=0||al<=0)return;
  ctx.save();ctx.translate(cx,cy);ctx.globalAlpha=al;

  ctx.strokeStyle="rgba(255,228,186,.95)";ctx.lineWidth=Math.max(1.4,S*0.02);
  ctx.shadowColor="rgba(255,180,90,"+Math.max(0,glow).toFixed(2)+")";ctx.shadowBlur=SB(S*0.16);
  ctx.beginPath();ctx.moveTo(0,-S*0.46);ctx.lineTo(0,S*0.4);ctx.stroke();
  ctx.beginPath();ctx.moveTo(-S*0.24,S*0.42);ctx.lineTo(S*0.24,S*0.42);ctx.stroke();
  ctx.beginPath();ctx.moveTo(-S*0.13,S*0.3);ctx.lineTo(S*0.13,S*0.3);ctx.stroke();
  ctx.beginPath();ctx.arc(0,-S*0.53,S*0.055,0,6.283);ctx.stroke();
  ctx.save();ctx.translate(0,-S*0.45);ctx.rotate(tilt);
  ctx.beginPath();ctx.moveTo(-S*0.44,0);ctx.lineTo(S*0.44,0);ctx.stroke();
  for(var i=-1;i<=1;i+=2){
    var px=i*S*0.42;
    ctx.beginPath();ctx.moveTo(px,0);ctx.lineTo(px-S*0.085,S*0.19);ctx.moveTo(px,0);ctx.lineTo(px+S*0.085,S*0.19);ctx.stroke();
    ctx.beginPath();ctx.arc(px,S*0.19,S*0.1,0,Math.PI);ctx.stroke();
    ctx.beginPath();ctx.moveTo(px-S*0.1,S*0.19);ctx.lineTo(px+S*0.1,S*0.19);ctx.stroke();
  }
  ctx.restore();ctx.restore();
}
/* ---- MGWT：血红蝶群 → 审判书页（书本翻开 / 天平垂摆 / 血迹显现） ---- */
var mgP=[],mgTrail=[],mgPrev=0,mgBurstDone=false,mgSplatDone=false;
var MGIMG={},mgAssetsReady=false;
var mgOrnL={a:0,v:0,on:false,hit:false},mgOrnR={a:0,v:0,on:false,hit:false};
var mgStains=null,mgStainOn=false;
var MGTX=88,MGTY=56,MGTW=860,MGTH=434;
var MG_T={plate:[3.95,4.5],book1:[4.25,4.9],book2:[4.4,5.05],ink:[4.7,5.2],
          split:[5.15,5.8],orn:[5.35,6.1],lock:[5.95,6.5],blood:[6.45,7.4],end:7.95};

function mgAsset(src){var im=new Image();im.src=src;return im;}
function mgLoadAssets(){
  if(mgAssetsReady)return;
  var node=document.getElementById("mgAssets");
  if(!node||!node.textContent)return;
  var d=null;try{d=JSON.parse(node.textContent);}catch(e){return;}
  if(!d||!d.ink)return;
  MGIMG.ink=mgAsset(d.ink);MGIMG.inkL=mgAsset(d.inkL);MGIMG.inkR=mgAsset(d.inkR);
  MGIMG.blood=mgAsset(d.blood);MGIMG.b1=mgAsset(d.b1);MGIMG.b2=mgAsset(d.b2);
  if(d.baLogo){MGIMG.baLogo=mgAsset(d.baLogo);MGIMG.baSheen=mgAsset(d.baSheen);}
  mgAssetsReady=true;
}
function mgSoft(p,amp){
  if(p<=0)return 0;if(p>=1)return 1;
  var e=1-Math.pow(1-p,3);
  return e+amp*Math.sin(p*Math.PI*2.1)*Math.pow(1-p,1.6);
}
function mgSpring(s,dt,k,d,cap){
  if(!s.on)return;
  var acc=-k*s.a-d*s.v;
  s.v+=acc*dt;s.a+=s.v*dt;
  if(s.a>cap)s.a=cap;if(s.a<-cap)s.a=-cap;
}
function mgPlateRect(w,h){
  var M=Math.min(w,h),PH=Math.min(h*0.60,M*0.70),PW=PH*(1000/571);
  var maxW=Math.min(w*0.88,1180);
  if(PW>maxW){PW=maxW;PH=PW*0.571;}
  return {x:(w-PW)/2,y:h*0.52-PH/2,w:PW,h:PH,k:PW/1000,cx:w/2,cy:h*0.52};
}
function mgPaper(ctx,P,al,openP){
  if(al<=0)return;
  var hh=Math.max(1,P.h*openP),yy=P.y+(P.h-hh)/2;
  ctx.save();ctx.globalAlpha=al;
  ctx.shadowColor="rgba(0,0,0,.62)";ctx.shadowBlur=SB(P.w*0.05);ctx.shadowOffsetY=SB(P.h*0.03);
  var g=ctx.createLinearGradient(0,yy,0,yy+hh);
  g.addColorStop(0,"#26181b");g.addColorStop(.42,"#1c1114");g.addColorStop(1,"#140c0e");
  ctx.fillStyle=g;ctx.fillRect(P.x,yy,P.w,hh);
  ctx.shadowBlur=SB(0);ctx.shadowOffsetY=SB(0);
  ctx.strokeStyle="rgba(236,206,178,.30)";ctx.lineWidth=Math.max(1,P.k*2.2);
  ctx.strokeRect(P.x+1,yy+1,P.w-2,hh-2);
  ctx.strokeStyle="rgba(236,206,178,.10)";ctx.lineWidth=Math.max(1,P.k*1.1);
  if(hh>P.k*30)ctx.strokeRect(P.x+P.k*13,yy+P.k*13,P.w-P.k*26,hh-P.k*26);
  ctx.globalAlpha=al*0.55;
  for(var i=0;i<GRN(54);i++){
    ctx.fillStyle="rgba(226,190,150,"+(0.02+Math.random()*0.045).toFixed(3)+")";
    ctx.fillRect(P.x+Math.random()*P.w,yy+Math.random()*hh,1+P.k*1.6,1);
  }
  ctx.globalAlpha=al;
  var sg=ctx.createLinearGradient(0,yy,0,yy+P.k*30);
  sg.addColorStop(0,"rgba(190,150,120,.12)");sg.addColorStop(1,"rgba(190,150,120,0)");
  ctx.fillStyle=sg;ctx.fillRect(P.x,yy,P.w,Math.min(hh,P.k*30));
  var sg2=ctx.createLinearGradient(0,yy+hh-P.k*24,0,yy+hh);
  sg2.addColorStop(0,"rgba(90,58,38,0)");sg2.addColorStop(1,"rgba(90,58,38,.14)");
  ctx.fillStyle=sg2;ctx.fillRect(P.x,yy+hh-Math.min(hh,P.k*24),P.w,Math.min(hh,P.k*24));
  ctx.restore();
}
function mgBook(ctx,P,img,dx0,dy0,bw,bh,anchorY,e,drop,alpha){
  if(!img||!img.complete||!img.naturalWidth||alpha<=0)return;
  ctx.save();ctx.globalAlpha=alpha;
  ctx.translate(P.x,P.y);ctx.scale(P.k,P.k);
  ctx.globalCompositeOperation="source-over";
  ctx.translate(0,anchorY);
  ctx.scale(1,Math.max(0.02,e));
  ctx.translate(0,-anchorY);
  ctx.drawImage(img,0,0,bw,bh,dx0,dy0+drop,bw,bh);
  ctx.restore();
}
function mgInkLayer(ctx,P,al,reveal,splitSrc){
  if(al<=0||!MGIMG.ink||!MGIMG.ink.complete)return;
  if(MGIMG.inkL&&!MGIMG.inkL.complete)splitSrc=0;
  ctx.save();ctx.globalAlpha=al;
  ctx.beginPath();
  if(reveal<1){
    var rw=P.w*reveal;
    ctx.rect(P.x+(P.w-rw)/2,P.y,rw,P.h);
  }else{
    ctx.rect(P.x,P.y,P.w,P.h);
  }
  ctx.clip();
  ctx.translate(P.x,P.y);ctx.scale(P.k,P.k);
  ctx.globalCompositeOperation="source-over";
  if(splitSrc<0.7){
    ctx.drawImage(MGIMG.ink,0,0,MGTW,MGTH,MGTX,MGTY,MGTW,MGTH);
  }else{
    ctx.drawImage(MGIMG.inkL,0,0,MGTW,MGTH,MGTX-splitSrc,MGTY,MGTW,MGTH);
    ctx.drawImage(MGIMG.inkR,0,0,MGTW,MGTH,MGTX+splitSrc,MGTY,MGTW,MGTH);
  }
  ctx.restore();
}
function mgBloodLayer(ctx,P,al){
  if(al<=0||!MGIMG.blood||!MGIMG.blood.complete)return;
  ctx.save();ctx.globalAlpha=al;
  ctx.translate(P.x,P.y);ctx.scale(P.k,P.k);
  ctx.globalCompositeOperation="source-over";
  ctx.drawImage(MGIMG.blood,0,0,MGTW,MGTH,MGTX,MGTY,MGTW,MGTH);
  ctx.restore();
}
/* 天平：菱形枢轴 + 三道横线 + 吊线 + 三角秤盘（墨线） */
function mgOrn(ctx,P,px,py,flip,al,ang){
  if(al<=0)return;
  ctx.save();
  ctx.translate(P.x,P.y);ctx.scale(P.k,P.k);
  ctx.translate(px,py);ctx.scale(flip,1);ctx.rotate(ang);
  ctx.globalAlpha=al;
  var ink="rgba(240,228,206,.95)";
  ctx.strokeStyle=ink;ctx.fillStyle=ink;ctx.lineJoin="miter";
  ctx.lineWidth=1.7;
  for(var i=-1;i<=1;i++){ctx.beginPath();ctx.moveTo(15,i*7);ctx.lineTo(104,i*7);ctx.stroke();}
  ctx.beginPath();ctx.moveTo(0,-10);ctx.lineTo(10,0);ctx.lineTo(0,10);ctx.lineTo(-10,0);ctx.closePath();ctx.stroke();
  ctx.beginPath();ctx.moveTo(0,-5);ctx.lineTo(5,0);ctx.lineTo(0,5);ctx.lineTo(-5,0);ctx.closePath();ctx.fill();
  ctx.beginPath();ctx.moveTo(0,11);ctx.lineTo(0,47);ctx.stroke();
  ctx.lineWidth=1.9;
  ctx.beginPath();ctx.moveTo(0,45);ctx.lineTo(-19,84);ctx.lineTo(19,84);ctx.closePath();ctx.stroke();
  ctx.lineWidth=1.2;
  ctx.beginPath();ctx.moveTo(0,51);ctx.lineTo(0,82);ctx.stroke();
  ctx.beginPath();ctx.moveTo(-24,84);ctx.lineTo(24,84);ctx.lineTo(16,96);ctx.lineTo(-16,96);ctx.closePath();ctx.fill();
  ctx.restore();
}
function mgStainMake(){
  mgStains=[];
  var pts=[[.52,.30,.045],[.29,.55,.035],[.61,.58,.05],[.74,.24,.03],[.21,.38,.026],[.45,.74,.033],[.66,.40,.028]];
  for(var i=0;i<pts.length;i++)mgStains.push({x:pts[i][0],y:pts[i][1],r:pts[i][2],d:0.2+Math.random()*0.5,n:2+Math.floor(Math.random()*3)});
}
function drawMGWT(ctx,w,h,el){
  var dt=Math.min(0.05,Math.max(0.001,el-mgPrev));mgPrev=el;
  mgLoadAssets();
  ctx.clearRect(0,0,w,h);
  var M=Math.min(w,h),cx=w/2,cy=h*0.52;

  /* --- 紫黑场 + 烛火呼吸 --- */
  var fl=1+0.05*Math.sin(el*5.2)+0.03*Math.sin(el*11.7);
  var bg=ctx.createRadialGradient(cx,cy,0,cx,cy,Math.max(w,h)*0.78);
  bg.addColorStop(0,"#1a0410");bg.addColorStop(0.55,"#0d0209");bg.addColorStop(1,"#050103");
  ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
  ctx.save();ctx.globalAlpha=0.5*fl;
  var cg=ctx.createRadialGradient(cx,cy-M*0.18,0,cx,cy-M*0.18,M*0.55);
  cg.addColorStop(0,"rgba(150,40,90,.34)");cg.addColorStop(1,"rgba(150,40,90,0)");
  ctx.fillStyle=cg;ctx.fillRect(0,0,w,h);ctx.restore();

  /* --- 蝴蝶群（带血红拖尾） --- */
  var nFly=QN(52);
  if(mgTrail.length!==nFly*7){mgTrail=[];for(var q=0;q<nFly;q++)mgTrail.push([]);}
  var flyA=seg(el,0.9,1.8);
  var swarm=easeOut(seg(el,2.3,3.4));
  var dive=seg(el,6.35,7.3);
  if(flyA>0){
    for(var i=0;i<nFly;i++){
      var seed=i*2.1399;
      var r0=M*(0.66-0.44*swarm)*(0.55+0.5*Math.abs(Math.sin(seed)))*(1-0.32*dive);
      var ang=seed+el*(0.5+0.55*((i%5)/5))*(i%2?1:-1)+swarm*1.7+dive*1.4;
      var bx=cx+Math.cos(ang)*r0;
      var by=cy+M*0.04+Math.sin(ang*1.3)*r0*0.62-swarm*M*0.02;
      var sc=M*0.00052*(0.65+0.6*Math.abs(Math.sin(seed*1.7)))*(1+0.5*swarm)*(1+0.25*dive);
      var tr=mgTrail[i];tr.unshift([bx,by]);if(tr.length>7)tr.pop();
      ctx.save();ctx.globalAlpha=flyA*0.5;
      for(var tj=1;tj<tr.length;tj++){
        ctx.fillStyle="rgba(206,20,46,"+(0.3*(1-tj/tr.length)).toFixed(3)+")";
        ctx.beginPath();ctx.arc(tr[tj][0],tr[tj][1],M*0.004*(1-tj/tr.length),0,6.283);ctx.fill();}
      ctx.restore();
      drawButterfly(ctx,bx,by,sc,el*10+seed,flyA*(0.75+0.25*Math.abs(Math.sin(el*3+seed))));
    }
  }

  /* --- MGWT 字体被蝴蝶从下方拖出 --- */
  var TITLE="MGWT",FS=M*0.26;
  ctx.font="700 "+FS.toFixed(1)+"px Georgia,'Songti SC',serif";
  ctx.textBaseline="middle";ctx.textAlign="left";
  var lws=[],lsum=0;
  for(var ci=0;ci<TITLE.length;ci++){var wd=ctx.measureText(TITLE.charAt(ci)).width;lws.push(wd);lsum+=wd;}
  var lxp=cx-lsum/2;
  /* 落定后收为页头 */
  var hdr=mgSoft(seg(el,3.55,4.15),0.1);
  var hTop=Math.max(M*0.105,h*0.10);
  ctx.save();
  if(hdr>0){
    var hs=1-0.74*hdr;
    ctx.translate(cx,cy+(hTop-cy)*hdr);
    ctx.scale(hs,hs);
    ctx.translate(-cx,-cy);
  }
  for(var ci2=0;ci2<TITLE.length;ci2++){
    var t0=2.45+ci2*0.16,p=easeOut(seg(el,t0,t0+0.62));
    if(p>0){
      var dy=(1-p)*M*0.42;
      if(p<0.96){ctx.save();
        for(var gh=4;gh>=1;gh--){
          ctx.globalAlpha=0.1*gh*(1-p)*(1-seg(el,3.5,3.9));
          ctx.fillStyle="rgba(206,20,46,.9)";
          ctx.fillText(TITLE.charAt(ci2),lxp,cy+dy+gh*M*0.055);}
        ctx.restore();}
      ctx.save();ctx.globalAlpha=Math.min(1,p*1.6)*(1-seg(el,6.0,6.8));
      var grd=ctx.createLinearGradient(0,cy+dy-FS*0.4,0,cy+dy+FS*0.4);
      grd.addColorStop(0,"#ffffff");grd.addColorStop(0.55,"#ffe9ef");grd.addColorStop(1,"#f0c3cf");
      ctx.font="700 "+FS.toFixed(1)+"px Georgia,'Songti SC',serif";
      ctx.fillStyle=grd;ctx.shadowColor="rgba(200,20,50,.75)";ctx.shadowBlur=SB(26*p);
      ctx.fillText(TITLE.charAt(ci2),lxp,cy+dy);
      ctx.shadowBlur=SB(0);
      ctx.lineWidth=Math.max(1.4,FS*0.02);ctx.strokeStyle="rgba(20,4,10,.9)";ctx.strokeText(TITLE.charAt(ci2),lxp,cy+dy);
      ctx.restore();}
    lxp+=lws[ci2];
  }
  ctx.restore();
  /* 页头细线 */
  if(hdr>0.1){
    ctx.save();ctx.globalAlpha=hdr*0.5;
    var rg=ctx.createLinearGradient(cx-M*0.34,0,cx+M*0.34,0);
    rg.addColorStop(0,"rgba(255,120,150,0)");rg.addColorStop(.5,"rgba(255,120,150,.55)");rg.addColorStop(1,"rgba(255,120,150,0)");
    ctx.fillStyle=rg;ctx.fillRect(cx-M*0.34,hTop+M*0.062,M*0.68,1.4);ctx.restore();
  }

  /* --- 副标题（书页出现前退场） --- */
  var SUB="魔法少女的魔女审判",sfs=M*0.062;
  ctx.font="600 "+sfs.toFixed(1)+"px 'STXingkai','华文行楷','Xingkai SC','STKaiti','KaiTi','楷体',cursive";
  var ssum=ctx.measureText(SUB).width,sx0=cx-ssum/2;
  var subA=1-seg(el,3.5,3.9);
  if(subA>0)for(var sj=0;sj<SUB.length;sj++){
    var chx=SUB.charAt(sj),chw=ctx.measureText(chx).width;
    var sp3=easeOut(seg(el,3.0+sj*0.055,3.0+sj*0.055+0.5));
    if(sp3>0){ctx.save();ctx.globalAlpha=Math.min(1,sp3*1.5)*subA;
      ctx.fillStyle="rgba(240,205,215,.95)";ctx.shadowColor="rgba(180,20,60,.6)";ctx.shadowBlur=SB(14*sp3);
      ctx.fillText(chx,sx0,cy+FS*0.72+(1-sp3)*M*0.2);ctx.restore();}
    sx0+=chw;}

  /* ================= 审判书页 ================= */
  var P=mgPlateRect(w,h);
  var plateP=mgSoft(seg(el,MG_T.plate[0],MG_T.plate[1]),0.06);
  if(plateP>0){
    mgPaper(ctx,P,Math.min(1,plateP*1.3),plateP);
    /* 书页上的光池 */
    ctx.save();ctx.globalAlpha=0.34*plateP;
    var lg=ctx.createRadialGradient(P.cx,P.y+P.h*0.4,0,P.cx,P.y+P.h*0.4,P.w*0.62);
    lg.addColorStop(0,"rgba(255,226,196,.42)");lg.addColorStop(1,"rgba(255,226,196,0)");
    ctx.globalCompositeOperation="lighter";
    ctx.fillStyle=lg;ctx.fillRect(P.x,P.y,P.w,P.h);ctx.restore();
  }
  /* 上下两本书翻开 */
  var e1=mgSoft(seg(el,MG_T.book1[0],MG_T.book1[1]),0.26);
  var e2=mgSoft(seg(el,MG_T.book2[0],MG_T.book2[1]),0.26);
  if(plateP>0.35&&MGIMG.b1){
    mgBook(ctx,P,MGIMG.b1,326,38,372,52,90,e1,0,Math.min(1,(plateP-0.35)*2));
    mgBook(ctx,P,MGIMG.b2,325,484,371,52,484,e2,0,Math.min(1,(plateP-0.35)*2));
  }
  /* 墨字：中心横向擦入 → 左右两半分开 → 合拢定稿 */
  var inkP=seg(el,MG_T.ink[0],MG_T.ink[1]);
  var splitP=mgSoft(seg(el,MG_T.split[0],MG_T.split[1]),0.12);
  var lockP=seg(el,MG_T.lock[0],MG_T.lock[1]);
  var splitSrc=splitP*(1-easeOut(lockP))*34;
  if(inkP>0){
    mgInkLayer(ctx,P,Math.min(1,inkP*1.25),easeOut(inkP),splitSrc);
  }
  /* 缝隙阴影（分开时） */
  if(splitSrc>6){
    ctx.save();ctx.globalAlpha=Math.min(0.5,splitSrc/60);
    var sg=ctx.createLinearGradient(P.x+P.w*0.5-40,0,P.x+P.w*0.5+40,0);
    sg.addColorStop(0,"rgba(30,10,14,.55)");sg.addColorStop(.5,"rgba(30,10,14,.12)");sg.addColorStop(1,"rgba(30,10,14,.55)");
    ctx.fillStyle=sg;ctx.fillRect(P.x+P.w*0.5-40,P.y,80,P.h);ctx.restore();
  }
  /* 左右天平出门 + 垂摆物理 */
  var ornP=seg(el,MG_T.orn[0],MG_T.orn[1]);
  var ornE=mgSoft(ornP,0.1);
  if(ornE>0){
    var slideL=(1-ornE)*118, slideR=(1-ornE)*118;
    if(!mgOrnL.on){mgOrnL.on=true;mgOrnL.a=0;mgOrnL.v=0;}
    if(!mgOrnR.on){mgOrnR.on=true;mgOrnR.a=0;mgOrnR.v=0;}
    if(!mgOrnL.hit&&ornE>0.9){mgOrnL.hit=true;mgOrnL.v=1.15;}
    if(!mgOrnR.hit&&ornE>0.9){mgOrnR.hit=true;mgOrnR.v=-1.15;}
    mgSpring(mgOrnL,dt,26,6.4,0.42);
    mgSpring(mgOrnR,dt,26,6.4,0.42);
    mgOrn(ctx,P,70+slideL,286,1,Math.min(1,ornE*1.5),mgOrnL.a);
    mgOrn(ctx,P,930-slideR,286,-1,Math.min(1,ornE*1.5),mgOrnR.a);
  }
  /* 血迹：蝶群俯冲 + 血溅 + 固有血痕由淡到浓 */
  var bloodP=seg(el,MG_T.blood[0],MG_T.blood[1]);
  if(!mgStains)mgStainMake();
  if(bloodP>0){
    mgBloodLayer(ctx,P,mgSoft(bloodP,0.05));
    /* 纸面血痕（叠在血迹之上，增强边缘的渗染） */
    ctx.save();ctx.globalAlpha=Math.min(0.62,bloodP*0.62);
    for(var st=0;st<mgStains.length;st++){
      var sn=mgStains[st],sx=P.x+sn.x*P.w,sy=P.y+sn.y*P.h;
      var sr=P.w*sn.r*(0.24+0.36*bloodP);
      var sgd=ctx.createRadialGradient(sx,sy,0,sx,sy,sr);
      sgd.addColorStop(0,"rgba(198,20,48,.42)");sgd.addColorStop(.6,"rgba(186,18,44,.16)");sgd.addColorStop(1,"rgba(170,14,40,0)");
      ctx.fillStyle=sgd;ctx.beginPath();ctx.arc(sx,sy,sr,0,6.283);ctx.fill();
    }
    ctx.restore();
  }
  if(!mgSplatDone&&bloodP>0.05){
    mgSplatDone=true;
    for(var bl=0;bl<QN(28);bl++){
      var ba=Math.random()*6.283,bv=M*(0.10+Math.random()*0.30);
      mgP.push({x:P.x+P.w*(0.18+Math.random()*0.64),y:P.y+P.h*(0.20+Math.random()*0.60),
        vx:Math.cos(ba)*bv*0.5,vy:Math.sin(ba)*bv*0.5-bv*0.2,life:0,ttl:0.45+Math.random()*0.55,
        s:M*(0.0012+Math.random()*0.0040),kind:2,g:M*1.2});
    }
  }
  if(!mgBurstDone&&el>=6.85){
    mgBurstDone=true;
    for(var bi=0;bi<QN(nFly*3);bi++){
      var ba2=Math.random()*6.283,bv2=M*(0.10+Math.random()*0.42);
      mgP.push({x:cx+(Math.random()-0.5)*M*0.62,y:cy+(Math.random()-0.5)*M*0.36,
        vx:Math.cos(ba2)*bv2,vy:Math.sin(ba2)*bv2-bv2*0.2,life:0,ttl:0.45+Math.random()*0.8,
        s:M*(0.002+Math.random()*0.006),kind:Math.random()<0.4?1:0,g:M*0.9});
    }
  }
  for(var pj=mgP.length-1;pj>=0;pj--){
    var pp=mgP[pj];pp.life+=dt;
    if(pp.life>pp.ttl){mgP.splice(pj,1);continue;}
    pp.vy+=pp.g*dt;pp.x+=pp.vx*dt;pp.y+=pp.vy*dt;
    var la=1-pp.life/pp.ttl;
    if(pp.kind===1||pp.kind===0){
      drawButterfly(ctx,pp.x,pp.y,Math.max(0.0012,0.00034+pp.s*0.10),pp.life*11+pp.x*0.02,la*0.92);
    }else{
      ctx.fillStyle="rgba(172,8,32,"+la.toFixed(3)+")";
      ctx.beginPath();ctx.arc(pp.x,pp.y,Math.max(0.4,pp.s*(1+la*0.5)),0,6.283);ctx.fill();
    }
    if(pp.kind===2){ctx.strokeStyle="rgba(150,8,28,"+(la*0.5).toFixed(3)+")";
      ctx.lineWidth=Math.max(0.6,Math.abs(pp.s)*0.6);ctx.beginPath();ctx.moveTo(pp.x,pp.y);ctx.lineTo(pp.x-pp.vx*dt*3,pp.y-pp.vy*dt*3);ctx.stroke();}
  }
  /* 血雾 */
  var mist=seg(el,6.5,7.1)*(1-seg(el,7.4,7.9));
  if(mist>0){ctx.save();ctx.globalAlpha=mist*0.12;
    for(var mz=0;mz<5;mz++){var mx=cx+Math.sin(el*0.9+mz*2.1)*M*0.3,my=cy+Math.cos(el*0.7+mz)*M*0.18;
      var mgd=ctx.createRadialGradient(mx,my,0,mx,my,M*0.28);
      mgd.addColorStop(0,"rgba(150,10,30,.4)");mgd.addColorStop(1,"rgba(150,10,30,0)");
      ctx.fillStyle=mgd;ctx.beginPath();ctx.arc(mx,my,M*0.28,0,6.283);ctx.fill();}
    ctx.restore();}

  /* --- 收尾：暗角 + 血色底光 --- */
  for(var gn=0;gn<GRN(70);gn++){ctx.fillStyle="rgba(255,180,200,"+(Math.random()*0.05).toFixed(3)+")";
    ctx.fillRect(Math.random()*w,Math.random()*h,1,1);}
  var vg=ctx.createRadialGradient(cx,cy,M*0.22,cx,cy,Math.max(w,h)*0.74);
  vg.addColorStop(0,"rgba(0,0,0,0)");vg.addColorStop(1,"rgba(0,0,0,.72)");
  ctx.fillStyle=vg;ctx.fillRect(0,0,w,h);
  if(el>MG_T.end)endIntro();
}

/* ---- RTL：锻造 → 火花淹没半屏 → 岩浆浇铸 RTL ---- */
var rtlSparks=[],rtlHitDone=0,rtlMaskCv=null,rtlLavaCv=null;
function rtlSpawn(cx,cy,n,pow){
  for(var i=0;i<n;i++){
    var a=(-Math.PI*0.5)+(Math.random()-0.5)*2.6;
    var v=(1.4+Math.random()*6.2)*pow;
    rtlSparks.push({x:cx+(Math.random()-0.5)*Math.max(24,n*0.12),y:cy,vx:Math.cos(a)*v+(Math.random()-0.5)*1.8,
      vy:Math.sin(a)*v,px:cx,py:cy,life:1,dec:0.007+Math.random()*0.018,r:0.7+Math.random()*1.8});
  }
  if(rtlSparks.length>2400)rtlSparks.splice(0,rtlSparks.length-2400);
}
function rtlStepSparks(ctx){
  for(var i=rtlSparks.length-1;i>=0;i--){
    var p=rtlSparks[i];
    p.px=p.x;p.py=p.y;
    p.vy+=0.16;p.vx*=0.985;p.vy*=0.992;
    p.x+=p.vx;p.y+=p.vy;p.life-=p.dec;
    if(p.life<=0||p.y>1e4){rtlSparks.splice(i,1);continue;}
    var heat=p.life;
    var col=heat>0.75?"255,248,214":heat>0.5?"255,206,96":heat>0.28?"255,132,28":"168,52,10";
    ctx.strokeStyle="rgba("+col+","+(heat*0.95).toFixed(3)+")";
    ctx.lineWidth=p.r;
    ctx.beginPath();ctx.moveTo(p.px,p.py);ctx.lineTo(p.x,p.y);ctx.stroke();
    if(heat>0.62){
      ctx.fillStyle="rgba(255,232,150,"+((heat-0.62)*0.6).toFixed(3)+")";
      ctx.beginPath();ctx.arc(p.x,p.y,p.r*1.8,0,6.283);ctx.fill();
    }
  }
}
function drawAnvil(ctx,cx,cy,S){
  ctx.save();ctx.translate(cx,cy);
  var g=ctx.createLinearGradient(0,-S*0.5,0,S*0.5);
  g.addColorStop(0,"#3d424b");g.addColorStop(.35,"#20242a");g.addColorStop(1,"#0c0e12");
  ctx.fillStyle=g;ctx.strokeStyle="rgba(126,138,152,.5)";ctx.lineWidth=Math.max(1,S*0.012);
  ctx.beginPath();
  ctx.moveTo(-S*0.62,-S*0.3);ctx.lineTo(S*0.5,-S*0.3);ctx.lineTo(S*0.64,-S*0.15);ctx.lineTo(S*0.4,-S*0.11);
  ctx.lineTo(S*0.2,S*0.14);ctx.lineTo(S*0.36,S*0.36);ctx.lineTo(-S*0.36,S*0.36);ctx.lineTo(-S*0.2,S*0.14);
  ctx.lineTo(-S*0.3,-S*0.11);ctx.lineTo(-S*0.62,-S*0.15);ctx.closePath();
  ctx.fill();ctx.stroke();
  ctx.fillStyle="rgba(255,150,60,.18)";ctx.fillRect(-S*0.6,-S*0.31,S*1.16,S*0.06);
  ctx.restore();
}
function drawHammer(ctx,cx,cy,S,p){
  var ang=-1.2+2.1*easeOut(clamp01(p));
  ctx.save();ctx.translate(cx+S*0.95,cy-S*0.06);ctx.rotate(ang);
  ctx.strokeStyle="#4b525c";ctx.lineWidth=Math.max(3,S*0.06);ctx.lineCap="round";
  ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-S*1.15,0);ctx.stroke();
  var hg=ctx.createLinearGradient(-S*1.5,-S*0.18,-S*1.0,S*0.18);
  hg.addColorStop(0,"#727a86");hg.addColorStop(.5,"#3a4048");hg.addColorStop(1,"#171a20");
  ctx.fillStyle=hg;ctx.fillRect(-S*1.5,-S*0.18,S*0.46,S*0.36);
  ctx.strokeStyle="rgba(158,170,184,.6)";ctx.lineWidth=1.4;ctx.strokeRect(-S*1.5,-S*0.18,S*0.46,S*0.36);
  ctx.restore();
}
function rtlGlyphs(mc,ctx,w,h,cx,cy){
  var FS=Math.min(w*0.26,h*0.3);
  var FF="'Arial Black',Impact,Arial,sans-serif";
  var target=mc||ctx;
  target.save();
  target.font="900 "+FS+"px "+FF;
  target.textAlign="center";target.textBaseline="middle";
  var chars=["R","T","L"],gap=FS*0.16,ws=[],tot=0;
  for(var i=0;i<chars.length;i++){ws[i]=target.measureText(chars[i]).width;tot+=ws[i];}
  tot+=gap*(chars.length-1);
  var x0=cx-tot/2;
  target.restore();
  return {FS:FS,FF:FF,chars:chars,gap:gap,ws:ws,tot:tot,x0:x0,cy:cy};
}
function drawLavaRTL(ctx,w,h,el,pour){
  var dpr=Math.min(window.devicePixelRatio||1,(window.RLQ?RLQ.dprCap:2));
  if(!rtlMaskCv){rtlMaskCv=document.createElement("canvas");rtlLavaCv=document.createElement("canvas");}
  var pw=Math.max(1,Math.round(w*dpr)),ph=Math.max(1,Math.round(h*dpr));
  if(rtlMaskCv.width!==pw||rtlMaskCv.height!==ph){rtlMaskCv.width=pw;rtlMaskCv.height=ph;rtlLavaCv.width=pw;rtlLavaCv.height=ph;}
  var cy=h*0.42;
  var g=rtlGlyphs(null,ctx,w,h,w/2,cy);
  var mc=rtlMaskCv.getContext("2d");
  mc.setTransform(dpr,0,0,dpr,0,0);mc.clearRect(0,0,w,h);
  mc.save();mc.font="900 "+g.FS+"px "+g.FF;mc.textAlign="center";mc.textBaseline="middle";mc.fillStyle="#fff";
  var xp=g.x0;
  for(var i=0;i<g.chars.length;i++){mc.fillText(g.chars[i],xp+g.ws[i]/2,cy);xp+=g.ws[i]+g.gap;}
  mc.restore();
  var lc=rtlLavaCv.getContext("2d");
  lc.setTransform(dpr,0,0,dpr,0,0);
  lc.clearRect(0,0,w,h);
  var lg=lc.createLinearGradient(0,cy-g.FS*0.6,0,cy+g.FS*0.6);
  lg.addColorStop(0,"#fff3c0");lg.addColorStop(.22,"#ffcf5c");lg.addColorStop(.5,"#ff7a18");
  lg.addColorStop(.78,"#e02a06");lg.addColorStop(1,"#7a1002");
  lc.fillStyle=lg;lc.fillRect(0,0,w,h);
  for(var b=0;b<9;b++){
    var span=g.FS*1.3;
    var yy=cy-span/2+(((el*130+b*47)%span));
    lc.globalAlpha=0.18+0.12*Math.abs(Math.sin(el*3+b));
    lc.fillStyle="#fff0a8";
    lc.fillRect(0,yy,w,2+3*Math.abs(Math.sin(el*2+b)));
  }
  for(var q=0;q<24;q++){
    var r1=Math.abs(Math.sin(q*12.9898)*43758.5453)%1;
    var r2=Math.abs(Math.sin(q*78.233)*12345.6789)%1;
    var prog=((el*(0.22+r2*0.45)+r1)%1);
    var bx=r1*w,by=cy+g.FS*0.6-prog*g.FS*1.2;
    lc.globalAlpha=0.4*(1-Math.abs(prog-0.5)*2);
    lc.fillStyle="#ffe9a0";
    lc.beginPath();lc.arc(bx,by,2+r1*4,0,6.283);lc.fill();
  }
  lc.globalAlpha=1;
  lc.strokeStyle="rgba(48,10,2,.5)";lc.lineWidth=1.6;
  for(var c2=0;c2<18;c2++){
    var r3=Math.abs(Math.sin(c2*45.123)*23456.789)%1;
    var r4=Math.abs(Math.sin(c2*91.7)*13579.2468)%1;
    var sx=g.x0+r3*g.tot,sy=cy-g.FS*0.5+r4*g.FS;
    lc.beginPath();lc.moveTo(sx,sy);lc.lineTo(sx+(r3-0.5)*g.FS*0.34,sy+g.FS*0.18);lc.stroke();
  }
  lc.globalCompositeOperation="destination-in";
  var yTop=cy-g.FS*0.64,yFill=yTop+(g.FS*1.34)*easeOut(pour);
  lc.fillStyle="#fff";
  lc.beginPath();lc.moveTo(0,0);lc.lineTo(w,0);lc.lineTo(w,yFill);
  for(var wx=w;wx>=0;wx-=12){lc.lineTo(wx,yFill+Math.sin(wx*0.03+el*7)*5);}
  lc.lineTo(0,yFill);lc.closePath();lc.fill();
  lc.drawImage(rtlMaskCv,0,0,w,h);
  lc.globalCompositeOperation="source-over";
  ctx.save();
  ctx.shadowColor="rgba(255,90,20,.85)";ctx.shadowBlur=SB(Math.min(w,h)*0.06);
  ctx.drawImage(rtlLavaCv,0,0,w,h);
  ctx.restore();
  ctx.save();
  ctx.font="900 "+g.FS+"px "+g.FF;ctx.textAlign="center";ctx.textBaseline="middle";
  ctx.lineJoin="round";ctx.lineWidth=Math.max(2,g.FS*0.035);
  ctx.strokeStyle="rgba(38,7,2,.92)";
  var x1=g.x0;
  for(var j=0;j<g.chars.length;j++){ctx.strokeText(g.chars[j],x1+g.ws[j]/2,cy);x1+=g.ws[j]+g.gap;}
  ctx.restore();
  if(pour>0.55){
    for(var dd=0;dd<8;dd++){
      var r5=Math.abs(Math.sin(dd*33.7)*9876.5432)%1;
      var dxp=g.x0+r5*g.tot;
      var dl=((el*0.85+r5)%1);
      var dyy=cy+g.FS*0.55+dl*h*0.17;
      ctx.save();ctx.globalAlpha=(1-dl)*0.9*Math.min(1,(pour-0.55)/0.3);
      var dg=ctx.createLinearGradient(dxp,dyy,dxp,dyy+20);
      dg.addColorStop(0,"#ffdf8a");dg.addColorStop(1,"rgba(220,60,10,0)");
      ctx.fillStyle=dg;
      ctx.beginPath();ctx.ellipse(dxp,dyy,2.4+2*(1-dl),9+15*dl,0,0,6.283);ctx.fill();
      ctx.restore();
    }
  }
}
/* ---- RTL：逆时序 · 倒放锻造（火花倒吸 + 冲击内收 + 火海退去 + 熔滴回流成字） ---- */
var rtlSparks=[],rtlHitDone=0,rtlMotes=[],rtlParts=[],rtlPrevEl=0;
var rtlFF="'Oswald','Impact','Arial Narrow','Haettenschweiler','PingFang SC','Microsoft YaHei',sans-serif";
function rtlTCstr(f){
  var mm=Math.floor(f/1440),ss=Math.floor(f/24)%60,ff=Math.floor(f)%24;
  function p2(n){return n<10?"0"+n:""+n;}
  return p2(mm)+":"+p2(ss)+":"+p2(ff);
}
function rtlSetupFx(w,h){
  var M=Math.min(w,h),cx=w/2,cy=h*0.5,i,x,y;
  rtlParts=[];
  var oc=document.createElement("canvas"),SW=Math.round(Math.max(340,M*1.6)),SH=Math.round(SW*0.34);
  oc.width=SW;oc.height=SH;
  var o=oc.getContext("2d");
  o.fillStyle="#ffffff";o.textAlign="center";o.textBaseline="middle";
  o.font="900 "+Math.round(SH*0.86)+"px "+rtlFF;
  o.fillText("RTL",SW/2,SH*0.54);
  var d=oc.getContext("2d").getImageData(0,0,SW,SH).data,step=Math.max(3,Math.round(SW/120));
  var s=Math.min((w*0.74)/SW,(h*0.3)/SH),ox=cx-(SW*s)/2,oy=cy-(SH*s)/2;
  for(y=0;y<SH;y+=step){for(x=0;x<SW;x+=step){
    if(d[((y*SW)+x)*4+3]>110){
      var a=Math.random()*6.283,r=M*(0.18+Math.random()*0.95);
      rtlParts.push({tx:ox+x*s+(Math.random()-0.5)*2,ty:oy+y*s+(Math.random()-0.5)*2,
        sx:cx+Math.cos(a)*r,sy:h*0.9+Math.random()*h*0.45,
        dl:0.1+Math.random()*0.95,hue:14+Math.random()*30,ph:Math.random()*6.283,
        size:Math.max(1.7,step*s*0.8)});
    }
  }}
  rtlMotes=[];for(i=0;i<QN(92);i++){rtlMotes.push({x:Math.random(),y:Math.random(),v:0.05+Math.random()*0.18,
    dx:(Math.random()-0.5)*0.05,s:0.7+Math.random()*2.6,ph:Math.random()*6.283});}
  rtlSparks=[];
  for(i=0;i<QN(330);i++){rtlSparks.push(rtlSeedSpark(w,h,cx,h*0.6,M,true));}
  rtlPrevEl=0;rtlHitDone=0;
}
function rtlSeedSpark(w,h,sx,sy,M,init){
  var a=Math.random()*6.283,r=M*(0.3+Math.random()*1.0);
  var px=sx+Math.cos(a)*r,py=sy+Math.sin(a)*r*0.55;
  var d=Math.max(1,Math.sqrt(Math.pow(sx-px,2)+Math.pow(sy-py,2)));
  var v0=(init?12:4)+Math.random()*22;
  return {x:px,y:py,vx:(sx-px)/d*v0,vy:(sy-py)/d*v0,ttl:0.5+Math.random()*1.0,
    life:init?Math.random()*0.5:0,s:0.8+Math.random()*2.6,red:Math.random()<0.45};
}
var rfSp=[],rfSteam=[],rfHit=-1,rfPrev=0,rfMolt=null;
function rfBurst(ctx,x,y,n,pow){
  n=QN(n);
  for(var i=0;i<n;i++){
    var a=-Math.PI*0.5+(Math.random()-0.5)*2.5,v=pow*(0.35+Math.random()*1.1);
    rfSp.push({x:x,y:y,vx:Math.cos(a)*v*(Math.random()<0.5?-1.4:1.4),vy:Math.sin(a)*v,
      life:0,ttl:0.4+Math.random()*0.75,s:0.7+Math.random()*2.4,red:Math.random()<0.4});}
  if(rfSp.length>1400)rfSp.splice(0,rfSp.length-1400);
}
function drawRTLIntro(ctx,w,h,el){
  var dt=Math.min(0.05,Math.max(0.001,el-rfPrev));rfPrev=el;
  ctx.clearRect(0,0,w,h);
  var M=Math.min(w,h),cx=w/2,cy=h*0.46,anX=cx,anY=h*0.62;
  /* --- 炉膛 --- */
  var bg=ctx.createRadialGradient(cx,h*0.62,0,cx,h*0.62,Math.max(w,h)*0.8);
  bg.addColorStop(0,"#1c0e06");bg.addColorStop(0.5,"#0d0705");bg.addColorStop(1,"#040305");
  ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
  var flick=0.12+0.05*Math.sin(el*6.3)+0.03*Math.sin(el*13.1);
  var fg=ctx.createRadialGradient(anX,anY,0,anX,anY,M*0.55);
  fg.addColorStop(0,"rgba(255,140,50,"+flick.toFixed(3)+")");fg.addColorStop(1,"rgba(255,90,30,0)");
  ctx.fillStyle=fg;ctx.fillRect(0,0,w,h);
  /* --- 铁砧 --- */
  ctx.save();ctx.fillStyle="#0a0d11";ctx.strokeStyle="rgba(255,150,70,.45)";ctx.lineWidth=2;
  ctx.beginPath();
  ctx.moveTo(anX-M*0.17,anY);ctx.lineTo(anX+M*0.17,anY);
  ctx.lineTo(anX+M*0.1,anY+M*0.06);ctx.lineTo(anX+M*0.13,anY+M*0.14);
  ctx.lineTo(anX-M*0.13,anY+M*0.14);ctx.lineTo(anX-M*0.1,anY+M*0.06);ctx.closePath();
  ctx.fill();ctx.stroke();ctx.restore();
  /* --- 加热中的工件 --- */
  var heat=clamp01(seg(el,0.15,0.95));
  if(heat>0){
    var hg=ctx.createLinearGradient(anX,anY-M*0.03,anX,anY);
    var hot=["#3a2a22","#7a3c14","#d8791f","#ffd27a"];
    var hi=Math.min(3,Math.floor(heat*3.99));
    hg.addColorStop(0,hot[Math.max(0,hi-1)]);hg.addColorStop(1,hot[hi]);
    ctx.save();ctx.fillStyle=hg;ctx.shadowColor="rgba(255,140,40,.9)";ctx.shadowBlur=SB(M*0.05*heat);
    ctx.beginPath();ctx.rect(anX-M*0.12,anY-M*0.028,M*0.24,M*0.028);ctx.fill();ctx.restore();}
  /* --- 四次锤击：火花四溅 + 字形逐段锤出 --- */
  var HITS=[1.0,1.72,2.44,3.16];
  var sh=0;
  for(var hi2=0;hi2<HITS.length;hi2++){
    var t0=HITS[hi2],ph=seg(el,t0,t0+0.34);
    if(ph<=0||ph>=1)continue;
    var swing=ph<0.5?easeOut(ph/0.5):1-easeOut((ph-0.5)/0.5);
    ctx.save();ctx.translate(anX+M*0.02,anY-M*0.02);ctx.rotate(-1.95+swing*1.9);
    var gg=ctx.createLinearGradient(0,-M*0.02,0,M*0.02);
    gg.addColorStop(0,"#454d56");gg.addColorStop(1,"#171b20");
    ctx.fillStyle=gg;ctx.strokeStyle="rgba(255,170,90,.4)";ctx.lineWidth=1.6;
    ctx.fillRect(-M*0.012,-M*0.32,M*0.024,M*0.32);ctx.strokeRect(-M*0.012,-M*0.32,M*0.024,M*0.32);
    ctx.fillRect(-M*0.062,-M*0.41,M*0.124,M*0.09);ctx.strokeRect(-M*0.062,-M*0.41,M*0.124,M*0.09);
    ctx.restore();
    if(ph>0.5&&rfHit<hi2){
      rfHit=hi2;rfBurst(ctx,anX,anY-M*0.02,150,M*1.5);
      ctx.fillStyle="rgba(255,230,180,.2)";ctx.fillRect(0,0,w,h);}
    if(ph>0.45)sh=Math.max(sh,1-(ph-0.45)/0.55);
    var wp=clamp01((ph-0.5)*2);
    if(wp>0){var rr=M*(0.06+wp*0.34);
      ctx.save();ctx.strokeStyle="rgba(255,180,90,"+(0.55*(1-wp)).toFixed(3)+")";
      ctx.lineWidth=1+4*(1-wp);ctx.shadowColor="rgba(255,140,40,.8)";ctx.shadowBlur=SB(14*(1-wp));
      ctx.beginPath();ctx.ellipse(anX,anY-M*0.02,rr,rr*0.36,0,0,6.283);ctx.stroke();ctx.restore();}
  }
  /* --- 锤击火花 --- */
  for(var si=rfSp.length-1;si>=0;si--){
    var sp=rfSp[si];sp.life+=dt;
    if(sp.life>sp.ttl){rfSp.splice(si,1);continue;}
    sp.vy+=M*2.1*dt;sp.x+=sp.vx*dt;sp.y+=sp.vy*dt;
    var la=1-sp.life/sp.ttl;
    ctx.strokeStyle=sp.red?"rgba(255,110,45,"+(la*0.95).toFixed(3)+")":"rgba(255,225,150,"+la.toFixed(3)+")";
    ctx.lineWidth=sp.s*la;
    ctx.beginPath();ctx.moveTo(sp.x,sp.y);ctx.lineTo(sp.x-sp.vx*dt*2.6,sp.y-sp.vy*dt*2.6);ctx.stroke();}
  /* --- 镜头震动 --- */
  var shk=sh*0.9;
  ctx.save();
  if(shk>0)ctx.translate((Math.random()-0.5)*shk*18,(Math.random()-0.5)*shk*13);
  /* --- 字形从金属中被锤出（按锤击次数逐段揭示 + 熔液内部） --- */
  var prog=clamp01((el-HITS[0])/(HITS[3]+0.34-HITS[0]));
  if(prog>0){
    var FS=Math.min(w*0.3,h*0.3);
    ctx.save();ctx.textAlign="center";ctx.textBaseline="middle";
    ctx.font="900 "+FS.toFixed(1)+"px "+rtlFF;
    var bb=ctx.measureText("RTL");
    var left=cx-FS*1.5,right=cx+FS*1.5;
    ctx.save();
    ctx.beginPath();ctx.rect(left-8,cy-FS*0.8,(right-left+16)*prog,FS*1.6);ctx.clip();
    var lgd=ctx.createLinearGradient(0,cy-FS*0.6,0,cy+FS*0.6);
    var cool=clamp01((el-4.5)/0.7);
    function mix(a,b,t){return "rgb("+Math.round(a[0]+(b[0]-a[0])*t)+","+Math.round(a[1]+(b[1]-a[1])*t)+","+Math.round(a[2]+(b[2]-a[2])*t)+")";}
    var hotTop=[255,242,200],hotMid=[255,168,64],hotBot=[214,72,20];
    var coldTop=[226,236,246],coldMid=[150,178,205],coldBot=[74,96,120];
    lgd.addColorStop(0,mix(hotTop,coldTop,cool));
    lgd.addColorStop(0.42,mix(hotMid,coldMid,cool));
    lgd.addColorStop(1,mix(hotBot,coldBot,cool));
    ctx.fillStyle=lgd;ctx.fillText("RTL",cx,cy);
    if(cool<0.95){
      /* 熔液流带只在字形内部流动（离屏按字形 alpha 遮罩，避免出现矩形硬边） */
      var OW=Math.ceil(FS*3.4),OH=Math.ceil(FS*1.4);
      if(!rfMolt||rfMolt.width!==OW||rfMolt.height!==OH){
        rfMolt=document.createElement("canvas");rfMolt.width=OW;rfMolt.height=OH;}
      var mo2=rfMolt.getContext("2d");
      mo2.setTransform(1,0,0,1,0,0);mo2.clearRect(0,0,OW,OH);
      mo2.font=ctx.font;mo2.textAlign="center";mo2.textBaseline="middle";
      /* 用纯黑填字形：以 alpha 作遮罩，叠加时黑色不贡献亮度，只有流带发光 */
      mo2.fillStyle="#000";mo2.fillText("RTL",OW/2,OH/2);
      mo2.globalCompositeOperation="source-atop";
      for(var bd=0;bd<3;bd++){
        var bpo=((el*0.5+bd*0.33)%1)*FS*1.3;
        var bgd=mo2.createLinearGradient(0,bpo-OH/2-FS*0.14,0,bpo-OH/2+FS*0.14);
        bgd.addColorStop(0,"rgba(255,170,80,0)");bgd.addColorStop(0.5,"rgba(255,225,150,"+(0.55*(1-cool)).toFixed(3)+")");
        bgd.addColorStop(1,"rgba(255,170,80,0)");
        mo2.fillStyle=bgd;mo2.fillRect(0,bpo-OH/2-FS*0.14,OW,FS*0.28);}
      mo2.globalCompositeOperation="source-over";
      ctx.globalCompositeOperation="lighter";
      ctx.drawImage(rfMolt,cx-OW/2,cy-OH/2);
      ctx.globalCompositeOperation="source-over";}
    ctx.restore();
    ctx.lineWidth=Math.max(1.6,FS*0.018);
    ctx.strokeStyle=cool>0.5?"rgba(226,240,255,.9)":"rgba(255,232,168,.95)";
    ctx.shadowColor=cool>0.5?"rgba(140,190,255,.8)":"rgba(255,150,50,.9)";
    ctx.shadowBlur=SB(FS*0.22*(1-cool*0.5));
    ctx.strokeText("RTL",cx,cy);
    ctx.shadowBlur=SB(0);
    /* 锤印凹痕 */
    if(rfHit>=0){ctx.save();ctx.globalAlpha=0.32;ctx.strokeStyle="rgba(30,20,14,.8)";ctx.lineWidth=1.4;
      for(var ck=0;ck<=rfHit;ck++){var cxx=cx-FS*1.0+ck*FS*0.66;
        ctx.beginPath();ctx.ellipse(cxx,cy-FS*0.1,FS*0.06,FS*0.028,0.3,0,6.283);ctx.stroke();}
      ctx.restore();}
    /* 边缘热浪色差 */
    if(cool<0.8){ctx.globalAlpha=0.28*(1-cool);ctx.lineWidth=1.2;
      ctx.strokeStyle="rgba(255,80,60,.8)";ctx.save();ctx.translate(3,0);ctx.strokeText("RTL",cx,cy);ctx.restore();
      ctx.strokeStyle="rgba(80,200,255,.8)";ctx.save();ctx.translate(-3,0);ctx.strokeText("RTL",cx,cy);ctx.restore();}
    ctx.restore();}
  /* --- 淬火蒸汽 --- */
  var st2=seg(el,4.45,5.2);
  if(st2>0){
    if(rfSteam.length<QN(90)&&st2<0.9){
      for(var ns=0;ns<QN(14);ns++){
        rfSteam.push({x:cx+(Math.random()-0.5)*M*0.9,y:cy+M*0.24+Math.random()*M*0.1,
          vx:(Math.random()-0.5)*M*0.08,vy:-M*(0.12+Math.random()*0.22),
          life:0,ttl:0.9+Math.random()*1.1,r:M*(0.03+Math.random()*0.07)});}
    }
    for(var qi=rfSteam.length-1;qi>=0;qi--){
      var sm=rfSteam[qi];sm.life+=dt;
      if(sm.life>sm.ttl){rfSteam.splice(qi,1);continue;}
      var la2=1-sm.life/sm.ttl;
      sm.x+=(sm.vx+Math.sin(el*2+sm.r*40)*M*0.03)*dt;sm.y+=sm.vy*dt;
      var sg2=ctx.createRadialGradient(sm.x,sm.y,0,sm.x,sm.y,sm.r*(1+sm.life));
      sg2.addColorStop(0,"rgba(240,245,255,"+(0.3*la2).toFixed(3)+")");
      sg2.addColorStop(1,"rgba(240,245,255,0)");
      ctx.fillStyle=sg2;ctx.beginPath();ctx.arc(sm.x,sm.y,sm.r*(1+sm.life),0,6.283);ctx.fill();}
    /* 淬火瞬间的白雾带 */
    if(st2<0.5){ctx.save();ctx.globalAlpha=(1-st2*2)*0.35;
      var wb=ctx.createLinearGradient(0,cy+M*0.1,0,cy+M*0.34);
      wb.addColorStop(0,"rgba(255,255,255,.7)");wb.addColorStop(1,"rgba(220,235,255,0)");
      ctx.fillStyle=wb;ctx.fillRect(0,cy+M*0.1,w,M*0.24);ctx.restore();}
  }
  /* --- 副标题（升回位＝逆时序） --- */
  var SUB="逆 时 序 · 从 结 局 开 始 的 世 界";
  var sf=Math.max(11,Math.min(w*0.026,M*0.03));
  ctx.textAlign="center";ctx.textBaseline="middle";
  ctx.font="600 "+sf.toFixed(1)+"px "+rtlFF;
  var sw2=ctx.measureText(SUB).width;
  var sub2=seg(el,5.3,6.2);
  if(sub2>0){ctx.save();ctx.globalAlpha=sub2;
    ctx.fillStyle="rgba(255,206,150,.95)";ctx.shadowColor="rgba(255,120,40,.6)";ctx.shadowBlur=SB(12);
    ctx.fillText(SUB,cx,cy+Math.min(w*0.3,h*0.3)*0.62+(1-sub2)*M*0.06);
    ctx.shadowBlur=SB(0);
    ctx.strokeStyle="rgba(255,150,70,.45)";ctx.lineWidth=1.2;
    var lwq=Math.min(w*0.24,sw2/2)*sub2;
    ctx.beginPath();ctx.moveTo(cx-lwq,cy+Math.min(w*0.3,h*0.3)*0.62+M*0.05);
    ctx.lineTo(cx+lwq,cy+Math.min(w*0.3,h*0.3)*0.62+M*0.05);ctx.stroke();ctx.restore();}
  ctx.restore();
  /* --- HUD：锻造工位 + 逆时序标记 --- */

  var hudA=seg(el,0,0.6)*(1-seg(el,6.0,6.5));
  if(hudA>0.001){ctx.save();ctx.globalAlpha=hudA;
    ctx.font="700 "+Math.max(9,M*0.019).toFixed(1)+"px Consolas,'Courier New',monospace";
    ctx.textBaseline="top";ctx.textAlign="left";
    ctx.fillStyle="rgba(255,170,90,.9)";ctx.fillText("FORGE SEQUENCE  ·  4 HAMMER",M*0.05,M*0.06);
    ctx.fillStyle="rgba(200,160,120,.6)";ctx.fillText("WORKPIECE 1180°C  ·  QUENCH "+(st2>0.3?"OK":"…"),M*0.05,M*0.06+M*0.028);
    ctx.textAlign="right";ctx.fillStyle="rgba(255,210,150,.95)";

    ctx.fillText("TC "+rtlTCstr(el*24),w-M*0.05,M*0.06);
    ctx.fillStyle="rgba(200,160,120,.55)";ctx.fillText("RTL · REVERSE-CHRONOLOGY",w-M*0.05,M*0.06+M*0.028);
    /* 锻造进度槽 */
    var slots=4,doneN=0;
    for(var s2=0;s2<slots;s2++){if(el>HITS[s2]+0.3)doneN++;}
    for(var s3=0;s3<slots;s3++){
      ctx.fillStyle=s3<doneN?"rgba(255,160,70,.92)":"rgba(120,90,70,.28)";
      ctx.fillRect(M*0.05+s3*M*0.026,M*0.06+M*0.052,M*0.02,M*0.008);}
    ctx.restore();}
  /* --- 余烬 + 颗粒 + 暗角 --- */
  for(var mi=0;mi<rtlMotes.length;mi++){
    var mo=rtlMotes[mi];mo.y-=mo.v*dt*0.3;
    if(mo.y<-0.05){mo.y=1.05;mo.x=Math.random();}
    var mxa=(mo.x+mo.dx*Math.sin(el*0.9+mo.ph))*w;
    var mda=(0.1+0.28*(0.5+0.5*Math.sin(el*3+mo.ph)))*seg(el,0.4,1.4);
    ctx.fillStyle="rgba(255,"+(150+Math.floor(60*Math.abs(Math.sin(mo.ph)))).toString()+",70,"+mda.toFixed(3)+")";
    ctx.fillRect(mxa,mo.y*h,mo.s,mo.s);}
  for(var gn3=0;gn3<GRN(110);gn3++){ctx.fillStyle="rgba(255,200,150,"+(Math.random()*0.06).toFixed(3)+")";
    ctx.fillRect(Math.random()*w,Math.random()*h,1,1);}
  var vg3=ctx.createRadialGradient(cx,cy,M*0.2,cx,cy,Math.max(w,h)*0.74);
  vg3.addColorStop(0,"rgba(0,0,0,0)");vg3.addColorStop(1,"rgba(0,0,0,.66)");
  ctx.fillStyle=vg3;ctx.fillRect(0,0,w,h);
  if(el>6.7)endIntro();
}
function drawIntro(t){
  if(!introMode||introDone)return;
  var el=(t-introStart)/1000;
  var ctx=introCv.getContext("2d"),w=(introCv._cw||window.innerWidth),h=(introCv._ch||window.innerHeight);
  if(introMode==="ba")drawBA(ctx,w,h,el);
  else if(introMode==="cod")drawCOD(ctx,w,h,el);
  else if(introMode==="crs")drawCRSIntro(ctx,w,h,el);
  else if(introMode==="rtl")drawRTLIntro(ctx,w,h,el);
  else if(introMode==="mgwt")drawMGWT(ctx,w,h,el);
  else if(introMode==="mc")drawMC(ctx,w,h,el);
  else if(introMode==="home")drawHome(ctx,w,h,el);
  else if(introMode==="tech")drawTech(ctx,w,h,el);
}

/* SECTION: carousel */
(function(){
  var slides=document.querySelectorAll("#carFrame .slide");
  var dotsBox=document.getElementById("carDots");
  var idx=0,timer=null;
  slides.forEach(function(_,i){
    var b=document.createElement("button");
    b.type="button";
    b.setAttribute("aria-label","第"+(i+1)+"张");
    if(i===0)b.classList.add("on");
    b.addEventListener("click",function(){go(i);restart();});
    dotsBox.appendChild(b);
  });
  var dots=dotsBox.querySelectorAll("button");
  function go(i){
    idx=(i+slides.length)%slides.length;
    slides.forEach(function(s,k){s.classList.toggle("on",k===idx);});
    dots.forEach(function(d,k){d.classList.toggle("on",k===idx);});
  }
  function tick(){
    if(document.hidden)return;                                   /* 切到后台不空转 */
    var pg=document.getElementById("page-home");

    if(pg&&!pg.classList.contains("active"))return;               /* 离开首页不跑定时器 */
    go(idx+1);
  }
  function restart(){clearInterval(timer);timer=setInterval(tick,6000);}
  document.addEventListener("visibilitychange",function(){if(!document.hidden&&document.getElementById("page-home").classList.contains("active")){go(idx);}});
  document.getElementById("carPrev").addEventListener("click",function(){go(idx-1);restart();});
  document.getElementById("carNext").addEventListener("click",function(){go(idx+1);restart();});
  restart();
})();

/* SECTION: copy-qq */
document.addEventListener("click",function(e){
  var btn=e.target.closest(".copybtn");
  if(!btn)return;
  var num=btn.dataset.copy;
  function ok(){btn.textContent="已复制";setTimeout(function(){btn.textContent=btn.dataset.orig;},1400);}
  if(!btn.dataset.orig)btn.dataset.orig=btn.textContent;
  if(navigator.clipboard&&navigator.clipboard.writeText){
    navigator.clipboard.writeText(num).then(ok,function(){fallback();});
  }else{fallback();}
  function fallback(){
    var ta=document.createElement("textarea");
    ta.value=num;ta.style.position="fixed";ta.style.opacity="0";
    document.body.appendChild(ta);ta.select();
    try{document.execCommand("copy");ok();}catch(err){btn.textContent=num;}
    document.body.removeChild(ta);
  }
});

/* SECTION: image-loader —— 按分区装载（手机上只加载当前分区，进入分区时再加载） */
(function(){
  var all=[].slice.call(document.querySelectorAll("img[data-image]"));
  all.forEach(function(img){
    img.addEventListener("error",function(){img.style.display="none";});
    img.loading="lazy";img.decoding="async";
    if(!img.dataset.routeOf){
      var pg=img.closest(".page");
      img.dataset.routeOf=pg?(pg.id.replace(/^page-/,"")):"*";
    }
  });
  function on(route){
    for(var i=0;i<all.length;i++){
      var im=all[i];
      if(im.dataset.routeOf==="*"||im.dataset.routeOf===route){
        if(!im.getAttribute("src")&&im.dataset.image)im.src=im.dataset.image;
      }else if(window.RL_MB&&!document.documentElement.classList.contains("land")){
        if(im.getAttribute("src")){im.removeAttribute("src");}   /* 卸载其它分区 */
      }
    }
  }
  window.RLIMG={only:on};
  if(!window.RL_MB){all.forEach(function(im){if(!im.getAttribute("src")&&im.dataset.image)im.src=im.dataset.image;});}
  var init=document.querySelector(".page.active");
  on(init?(init.id.replace(/^page-/,"")):"home");
})();

/* SECTION: main-loop */
function loop(t){
  if(window.RLQ)RLQ.tick(t);
  if(!document.hidden){if(activeEngine&&!window.RL_MB)activeEngine.draw(t);drawIntro(t);}
  requestAnimationFrame(loop);
}
show(parseHash());
requestAnimationFrame(loop);
})();
;
/* SECTION: desktop-split */
(function(){
"use strict";
function splitSec(sec){
  if(sec.dataset.split==="1")return;
  var kids=[].slice.call(sec.children);
  var h2=null,hi=-1;
  for(var i=0;i<kids.length;i++){if(kids[i].tagName==="H2"){h2=kids[i];hi=i;break;}}
  if(!h2)return;
  var sub=(hi+1<kids.length&&kids[hi+1].classList&&kids[hi+1].classList.contains("sub"))?kids[hi+1]:null;
  var head=document.createElement("div");head.className="sec-head";
  var body=document.createElement("div");body.className="sec-body";
  head.appendChild(h2);
  if(sub)head.appendChild(sub);
  for(var j=0;j<kids.length;j++){if(kids[j]!==h2&&kids[j]!==sub)body.appendChild(kids[j]);}
  sec.appendChild(head);
  sec.appendChild(body);
  sec.dataset.split="1";
}
function init(){
  var secs=document.querySelectorAll("section.sec");
  for(var i=0;i<secs.length;i++)splitSec(secs[i]);
  document.documentElement.classList.add("desk-ready");
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);
else init();
})();

/* SECTION: board-fill —— 公告板最后一排自动铺满 */
(function(){
"use strict";
function fill(){
  var boards=document.querySelectorAll(".sec-wide .board");
  for(var i=0;i<boards.length;i++){
    var b=boards[i],items=[].slice.call(b.children).filter(function(n){return n.nodeType===1&&!n.classList.contains("gone");});
    for(var k=0;k<items.length;k++)items[k].style.gridColumn="";
    if(!items.length)continue;
    var cols=(getComputedStyle(b).gridTemplateColumns||"").split(" ").filter(function(s){return s&&s!=="none";}).length;
    if(cols<2)continue;
    var rest=items.length%cols;
    if(!rest||rest===cols)continue;
    if(cols%rest!==0)continue;
    var span=cols/rest;
    var last=items.slice(items.length-rest);
    for(var j=0;j<last.length;j++)last[j].style.gridColumn="span "+span;
  }
}
var t=null;
function later(){clearTimeout(t);t=setTimeout(fill,120);}
document.addEventListener("DOMContentLoaded",later);
window.addEventListener("load",later);
window.addEventListener("resize",later);
setTimeout(fill,900);setTimeout(fill,2000);
})();
;
/* SECTION: nav-hex —— 分区导航六边形编号（COD 皮肤用） */
(function(){
"use strict";
var CODE={home:"HQ",ba:"BA",mgwt:"MG",cod:"CD",crs:"CR",rtl:"RT",tech:"TC",manage:"TM"};
function build(){
  var as=document.querySelectorAll("#topnav .links a[data-route]");
  for(var i=0;i<as.length;i++){
    var a=as[i];if(a.querySelector(".nxh"))continue;
    var code=CODE[a.getAttribute("data-route")];
    if(!code)continue;
    var b=document.createElement("b");
    b.className="nxh";b.textContent=code;b.setAttribute("aria-hidden","true");
    a.appendChild(b);
  }
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",build);
else build();
})();
;
/* SECTION: world-map */
(function(){
"use strict";

var MAP = {"viewBox":[1200,900],"countries":[{"id":"liangse","name":"利昂塞尔共和国","glow":"#35a7ff","area":8684,"d":"M512.0,444.0 498.0,426.0 496.0,428.0 499.0,430.0 499.0,434.0 494.0,437.0 481.0,426.0 481.0,418.0 489.0,409.0 486.0,407.0 487.0,394.0 478.0,395.0 466.0,389.0 461.0,392.0 457.0,390.0 456.0,385.0 458.0,383.0 453.0,379.0 453.0,368.0 443.0,359.0 437.0,359.0 422.0,368.0 411.0,371.0 401.0,381.0 401.0,392.0 395.0,397.0 395.0,404.0 391.0,411.0 390.0,427.0 380.0,437.0 375.0,446.0 364.0,455.0 370.0,463.0 378.0,459.0 385.0,458.0 388.0,460.0 394.0,456.0 400.0,457.0 407.0,452.0 414.0,453.0 419.0,456.0 419.0,460.0 411.0,464.0 424.0,470.0 429.0,476.0 435.0,469.0 447.0,462.0 451.0,463.0 462.0,460.0 468.0,456.0 477.0,457.0 486.0,451.0 499.0,456.0Z","bbox":[364,359,149,118],"c":[439,426],"lab":[436,421]},{"id":"suiprem","name":"绥尔人民联邦","glow":"#ff6f7d","area":2585,"d":"M465.0,490.0 461.0,496.0 469.0,505.0 474.0,516.0 472.0,533.0 476.0,535.0 483.0,530.0 487.0,532.0 495.0,542.0 495.0,550.0 498.0,553.0 505.0,554.0 511.0,547.0 512.0,525.0 519.0,521.0 520.0,512.0 535.0,497.0 532.0,495.0 532.0,492.0 527.0,490.0 515.0,497.0 507.0,492.0 506.0,487.0 503.0,489.0 493.0,486.0 487.0,490.0Z","bbox":[461,486,75,69],"c":[499,513],"lab":[496,513]},{"id":"zheen","name":"哲恩共和国","glow":"#ff8a2b","area":4105,"d":"M636.0,279.0 636.0,286.0 649.0,296.0 648.0,305.0 653.0,312.0 653.0,316.0 655.0,318.0 660.0,315.0 667.0,319.0 686.0,343.0 697.0,348.0 699.0,351.0 705.0,347.0 712.0,348.0 717.0,351.0 719.0,356.0 727.0,350.0 725.0,322.0 729.0,306.0 733.0,301.0 732.0,299.0 722.0,304.0 710.0,301.0 708.0,297.0 710.0,285.0 705.0,278.0 693.0,274.0 688.0,275.0 695.0,279.0 695.0,284.0 690.0,287.0 679.0,281.0 674.0,281.0 668.0,286.0 661.0,286.0 651.0,280.0 648.0,275.0Z","bbox":[636,274,98,83],"c":[687,305],"lab":[689,311]},{"id":"yinuo","name":"伊诺克第五共和国","glow":"#a7b6c6","area":5692,"d":"M617.0,360.0 614.0,374.0 622.0,381.0 622.0,394.0 619.0,398.0 629.0,417.0 633.0,417.0 639.0,412.0 646.0,415.0 658.0,413.0 667.0,417.0 671.0,411.0 679.0,409.0 681.0,403.0 693.0,400.0 698.0,403.0 697.0,411.0 705.0,407.0 710.0,410.0 710.0,413.0 717.0,421.0 721.0,422.0 725.0,420.0 721.0,408.0 730.0,403.0 736.0,404.0 735.0,393.0 730.0,396.0 725.0,393.0 717.0,394.0 717.0,400.0 712.0,403.0 705.0,403.0 698.0,399.0 699.0,392.0 703.0,390.0 708.0,391.0 712.0,385.0 716.0,383.0 721.0,384.0 724.0,381.0 724.0,378.0 719.0,375.0 719.0,371.0 724.0,368.0 730.0,370.0 729.0,361.0 733.0,358.0 732.0,355.0 719.0,361.0 711.0,353.0 707.0,354.0 704.0,352.0 698.0,356.0 680.0,346.0 679.0,342.0 671.0,336.0 668.0,339.0 668.0,344.0 658.0,354.0 661.0,358.0 661.0,364.0 656.0,367.0 643.0,360.0 633.0,366.0 625.0,360.0Z","bbox":[614,336,123,87],"c":[689,384],"lab":[672,382]},{"id":"nanlu","name":"南陆社会主义联邦","glow":"#ff2f2f","area":13265,"d":"M615.0,493.0 616.0,499.0 612.0,502.0 613.0,509.0 608.0,512.0 609.0,517.0 617.0,521.0 617.0,527.0 614.0,532.0 617.0,534.0 622.0,529.0 628.0,527.0 634.0,531.0 640.0,529.0 649.0,533.0 650.0,540.0 646.0,544.0 644.0,558.0 650.0,566.0 671.0,578.0 674.0,588.0 686.0,597.0 692.0,593.0 709.0,602.0 720.0,602.0 725.0,605.0 726.0,609.0 738.0,617.0 748.0,617.0 755.0,623.0 763.0,621.0 760.0,604.0 768.0,599.0 773.0,600.0 779.0,597.0 782.0,589.0 779.0,586.0 779.0,582.0 797.0,574.0 810.0,577.0 811.0,572.0 815.0,569.0 809.0,564.0 810.0,558.0 802.0,552.0 798.0,542.0 793.0,543.0 785.0,536.0 776.0,543.0 770.0,541.0 767.0,534.0 762.0,536.0 761.0,542.0 755.0,546.0 748.0,542.0 748.0,538.0 757.0,532.0 758.0,518.0 773.0,509.0 772.0,504.0 768.0,504.0 756.0,496.0 757.0,483.0 763.0,478.0 755.0,471.0 751.0,472.0 745.0,468.0 739.0,471.0 742.0,482.0 749.0,489.0 749.0,493.0 741.0,499.0 739.0,505.0 734.0,509.0 732.0,517.0 719.0,527.0 713.0,524.0 705.0,529.0 695.0,523.0 689.0,540.0 684.0,543.0 679.0,542.0 672.0,547.0 662.0,542.0 662.0,537.0 658.0,532.0 660.0,525.0 658.0,519.0 663.0,516.0 668.0,519.0 677.0,512.0 676.0,506.0 681.0,503.0 681.0,495.0 678.0,491.0 668.0,493.0 662.0,490.0 659.0,492.0 642.0,477.0 636.0,484.0 632.0,486.0 626.0,484.0Z","bbox":[608,468,208,156],"c":[710,535],"lab":[714,549]},{"id":"naxi","name":"纳悉共和国","glow":"#3ddc5a","area":14878,"d":"M981.0,389.0 976.0,390.0 972.0,388.0 971.0,381.0 965.0,377.0 962.0,382.0 956.0,385.0 948.0,384.0 939.0,376.0 938.0,370.0 933.0,364.0 924.0,360.0 924.0,356.0 927.0,354.0 921.0,349.0 919.0,350.0 921.0,352.0 920.0,357.0 916.0,359.0 911.0,356.0 911.0,352.0 914.0,350.0 906.0,342.0 906.0,335.0 910.0,332.0 909.0,323.0 920.0,312.0 912.0,303.0 906.0,306.0 902.0,305.0 906.0,309.0 906.0,316.0 903.0,321.0 883.0,324.0 865.0,338.0 857.0,341.0 854.0,340.0 843.0,351.0 821.0,346.0 808.0,354.0 803.0,351.0 800.0,342.0 792.0,336.0 776.0,330.0 773.0,326.0 753.0,327.0 751.0,332.0 753.0,340.0 748.0,343.0 743.0,342.0 747.0,350.0 759.0,347.0 764.0,349.0 771.0,359.0 778.0,362.0 778.0,369.0 788.0,372.0 789.0,383.0 792.0,386.0 789.0,397.0 793.0,396.0 801.0,403.0 799.0,410.0 805.0,415.0 806.0,420.0 820.0,423.0 828.0,436.0 836.0,441.0 850.0,438.0 856.0,444.0 863.0,439.0 879.0,439.0 887.0,435.0 889.0,429.0 894.0,426.0 900.0,429.0 900.0,436.0 902.0,437.0 917.0,425.0 916.0,413.0 928.0,411.0 939.0,404.0 944.0,407.0 945.0,412.0 949.0,416.0 954.0,418.0 958.0,415.0 958.0,408.0 966.0,404.0 971.0,405.0 978.0,399.0 978.0,393.0Z","bbox":[743,303,239,142],"c":[876,374],"lab":[863,381]},{"id":"zomu","name":"佐姆格勒联邦","glow":"#ffd23f","area":7339,"d":"M962.0,271.0 950.0,284.0 953.0,288.0 950.0,304.0 944.0,308.0 940.0,307.0 930.0,317.0 933.0,322.0 933.0,331.0 930.0,333.0 934.0,336.0 933.0,348.0 941.0,363.0 949.0,360.0 955.0,363.0 966.0,363.0 974.0,370.0 996.0,375.0 1002.0,379.0 1001.0,364.0 1007.0,358.0 1007.0,352.0 1019.0,338.0 1025.0,336.0 1035.0,327.0 1035.0,322.0 1039.0,318.0 1040.0,312.0 1036.0,308.0 1028.0,307.0 1019.0,295.0 1004.0,290.0 997.0,280.0 988.0,280.0 983.0,283.0 978.0,280.0 970.0,280.0 965.0,277.0 965.0,273.0Z M995.0,414.0 999.0,417.0 999.0,421.0 994.0,425.0 996.0,430.0 1002.0,425.0 1017.0,433.0 1019.0,432.0 1015.0,429.0 1015.0,425.0 1021.0,422.0 1025.0,416.0 1023.0,414.0 1015.0,416.0 1006.0,411.0 1004.0,407.0 1002.0,412.0Z","bbox":[930,271,111,163],"c":[988,350],"lab":[980,324]}],"markers":[{"id":"sila","name":"斯拉沃尼亚","x":815,"y":300,"glow":"#d7dde4"},{"id":"suidem","name":"绥尔民主共和国","x":512,"y":610,"glow":"#ff9fb0"},{"id":"yana","name":"亚纳帝国（废稿）","x":1100,"y":215,"glow":"#ffe27a"},{"id":"ipc","name":"国际和平理事会","x":958,"y":646,"glow":"#7fe3ff"}]};

/* 国家档案（内容按作者提供的设定原文录入） */
var INFO = {
  naxi:{fields:[["意识形态","传统精英保守主义"],["政体","寡头威权政体"],["经济体制","寡头垄断制"],["执政党","纳悉希望政联"],["领袖","康德赫"],["大选","5年一次，最多连任两次（伪大选）"]]},
  nanlu:{fields:[["意识形态","南陆式国家社会主义"],["政体","联邦共和制"],["经济体制","指令经济"],["执政党","联邦先锋党-左派"],["领袖","尼科季姆·阿尔乔莫维奇·克鲁普诺夫"],["大选","6年一次，无限连任"]]},
  liangse:{fields:[["意识形态","中间主义"],["政体","议会共和制"],["经济体制","社会市场经济"],["执政党","中间联盟党"],["领袖","总统——加布里埃尔·杜瓦尔 ／ 总理——阿诺·勒克莱尔"],["大选","4年一次"]]},
  suiprem:{fields:[["意识形态","自由意志社会主义"],["政体","地方自治联邦制"],["经济体制","有限工人自治经济"],["执政党","最高人民委员会"],["领袖","中央领导委员会（集体领导制）"],["大选","三年一次，不可连续连任"]]},
  zheen:{fields:[["意识形态","保守自由主义"],["政体","议会共和制"],["经济体制","集体资本主义经济"],["执政党","哲恩社会人民党"],["领袖","克里瑞思·卡尔文"],["大选","四年一次，最多连任三次"]]},
  yinuo:{fields:[["意识形态","准法西斯主义"],["政体","右翼总统式威权政体"],["经济体制","国家法团经济"],["执政党","伊诺克国家安全党"],["领袖","（一个领袖的名字）"],["大选","5年一次，无限连任（伪大选）"]]},
  zomu:{fields:[["意识形态","市政社会主义"],["政体","代议民主制"],["经济体制","混合市场经济"],["执政党","工党"],["领袖","布尔津（目前工党领导人）"],["大选","5年一次，两党（工党和社会民族党）轮换执政"]]},
  sila:{tag:"保护国 · 尚未填色",note:"南斯拉沃尼亚联邦是纳悉共和国的保护国，政区图上尚未填色，此处为雷达定位点。",fields:[["意识形态","[无政府状态]"],["政体","[无政府状态]"],["经济体制","无序经济"],["执政党","——"],["领袖","——"],["大选","——"]]},
  suidem:{tag:"尚未填色",note:"政区图上尚未填色，位于绥尔人民联邦以南，等待作者填充板块。",fields:[["意识形态","右翼自由主义"],["政体","监护式民主"],["经济体制","监护市场经济"],["执政党","国家复兴党-复国派"],["领袖","阿尔德里奇·贝恩"],["大选","4年一次"]]},
  yana:{tag:"废稿 · 未标注",note:"废稿设定，未在政区图上标注，仅作档案保留。",fields:[["意识形态","霍普主义"],["政体","绝对君主制"],["经济体制","绝对私人资本主义经济"],["执政党","普利亚纳王朝"],["领袖","普纳三世"],["大选","无大选"]]},
  ipc:{tag:"机构 · 设定补充中",note:"国际和平理事会的条目仍在补充中，坐标待定。",fields:[["状态","设定补充中"]]}
};
var FILECODE = {naxi:"FILE 04 · NAXI",nanlu:"FILE 05 · NANLU",liangse:"FILE 06 · LIANGSEL",suiprem:"FILE 07 · SUIR-PRFM",zheen:"FILE 08 · ZEEN",yinuo:"FILE 09 · ENOK-V",zomu:"FILE 10 · ZOMGREL",sila:"FILE 11 · SLAVONIA",suidem:"FILE 12 · SUIR-DEM",yana:"FILE 13 · YANA",ipc:"FILE 14 · I.P.C."};

function $(id){return document.getElementById(id);}
var root=$("worldmap"); if(!root) return;
var svg=$("wmSvg"), stage=$("wmStage"), panel=$("wmPanel"), body=$("wpBody"),
    scanBox=$("wpScan"), scanLog=$("wpScanLog"), switchBox=$("wmSwitch"), indexBox=$("wmIndex");
var shapes={}, chips={}, actId=null, stopScan=null;

function el(tag,cls,txt){var n=document.createElement(tag);if(cls)n.className=cls;if(txt!=null)n.textContent=txt;return n;}
function svgEl(t){return document.createElementNS("http://www.w3.org/2000/svg",t);}
function angDiff(a,b){var d=(a-b+Math.PI*3)%(Math.PI*2)-Math.PI;return d;}

/* ---- 叠加可交互国家板块 ---- */
MAP.countries.forEach(function(c){
  var g=svgEl("path");

  g.setAttribute("d",c.d);
  g.setAttribute("class","wm-shape");
  g.setAttribute("tabindex","0");
  g.setAttribute("role","button");
  g.setAttribute("aria-label",c.name+" 国家档案");
  g.style.setProperty("--g",c.glow);
  g.addEventListener("click",function(){open(c.id);});
  g.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();open(c.id);}});
  svg.appendChild(g);
  shapes[c.id]=g;
});
MAP.countries.forEach(function(c){
  var t=svgEl("text");
  t.setAttribute("x",c.lab[0]);t.setAttribute("y",c.lab[1]);
  t.setAttribute("class","wm-name");
  t.style.setProperty("--g",c.glow);
  t.textContent=c.name;
  svg.appendChild(t);
});
MAP.markers.forEach(function(m){
  var hit=svgEl("circle");
  hit.setAttribute("cx",m.x);hit.setAttribute("cy",m.y);hit.setAttribute("r",15);
  hit.setAttribute("class","wm-dot-hit");
  hit.setAttribute("tabindex","0");hit.setAttribute("role","button");
  hit.setAttribute("aria-label",m.name+" 国家档案");
  hit.style.setProperty("--g",m.glow);
  hit.addEventListener("click",function(){open(m.id);});
  hit.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();open(m.id);}});

  var d1=svgEl("circle");d1.setAttribute("cx",m.x);d1.setAttribute("cy",m.y);d1.setAttribute("r",5);
  d1.setAttribute("class","wm-dot");d1.style.setProperty("--g",m.glow);
  var d2=svgEl("circle");d2.setAttribute("cx",m.x);d2.setAttribute("cy",m.y);d2.setAttribute("r",3.4);
  d2.style.setProperty("fill",m.glow);
  svg.appendChild(hit);svg.appendChild(d1);svg.appendChild(d2);
});

/* ---- 档案索引（含尚未填色的国家） ---- */
function chip(id,name,tone,tbd){
  var b=el("button","wm-chip"+(tbd?" tbd":""),name);
  b.type="button";
  b.style.setProperty("--g",tone);
  b.addEventListener("click",function(){open(id);});
  indexBox.appendChild(b);chips[id]=b;
}
MAP.countries.forEach(function(c){chip(c.id,c.name,c.glow,false);});
MAP.markers.forEach(function(m){chip(m.id,m.name,m.glow,true);});

/* ---- 常态 / 地形 切换 ---- */
function setMap(kind){
  if(switchBox.dataset.on===kind)return;
  switchBox.dataset.on=kind;
  var bs=switchBox.querySelectorAll("button");
  for(var i=0;i<bs.length;i++){
    var on=bs[i].dataset.map===kind;
    bs[i].classList.toggle("on",on);
    bs[i].setAttribute("aria-selected",on?"true":"false");
  }
  var ls=root.querySelectorAll(".wm-layer");
  for(var j=0;j<ls.length;j++)ls[j].classList.toggle("on",ls[j].dataset.layer===kind);
}
if(switchBox)switchBox.addEventListener("click",function(e){
  var b=e.target.closest("button[data-map]");if(b)setMap(b.dataset.map);
});

/* ---- 右侧档案面板 + 雷达定位动画 ---- */
function render(id){
  var item=findItem(id), info=INFO[id];
  if(!item||!info)return;
  while(body.firstChild)body.removeChild(body.firstChild);
  body.appendChild(el("p","wp-file",FILECODE[id]||"FILE ·——"));
  body.appendChild(el("h3","wp-title",item.name));
  body.appendChild(el("span","wp-tag",info.tag||"政区图已填色 · 可交互板块"));
  if(info.note)body.appendChild(el("p","wp-note",info.note));
  var dl=el("dl","wp-list");
  info.fields.forEach(function(f){
    var row=el("div","wp-row");
    row.appendChild(el("dt",null,f[0]));
    row.appendChild(el("dd",null,f[1]));
    dl.appendChild(row);
  });
  body.appendChild(dl);
  body.classList.add("on");
}
function findItem(id){
  var i;
  for(i=0;i<MAP.countries.length;i++)if(MAP.countries[i].id===id)return MAP.countries[i];
  for(i=0;i<MAP.markers.length;i++)if(MAP.markers[i].id===id)return MAP.markers[i];
  return null;
}
function radar(cv,onLog,onDone){
  var ctx=cv.getContext("2d"),dpr=Math.min(window.devicePixelRatio||1,2),S=168;
  cv.width=Math.round(S*dpr);cv.height=Math.round(S*dpr);
  ctx.setTransform(dpr,0,0,dpr,0,0);
  var tg=[],i;
  for(i=0;i<7;i++){tg.push({a:(i*2.3999)%(Math.PI*2),r:0.3+((i*0.173)%0.62),got:false,at:0});}
  var cx=S/2,cy=S/2,R=S/2-8,t0=performance.now(),raf=null,ended=false;
  function frame(now){
    var t=(now-t0)/1000;
    ctx.clearRect(0,0,S,S);
    var g=ctx.createRadialGradient(cx,cy,0,cx,cy,R);
    g.addColorStop(0,"rgba(255,140,58,.2)");g.addColorStop(1,"rgba(255,140,58,0)");
    ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,R,0,6.2832);ctx.fill();
    ctx.lineWidth=1;ctx.strokeStyle="rgba(255,140,58,.32)";
    for(i=1;i<=3;i++){ctx.beginPath();ctx.arc(cx,cy,R*i/3,0,6.2832);ctx.stroke();}
    ctx.strokeStyle="rgba(255,140,58,.16)";
    ctx.beginPath();ctx.moveTo(cx-R,cy);ctx.lineTo(cx+R,cy);ctx.moveTo(cx,cy-R);ctx.lineTo(cx,cy+R);ctx.stroke();
    var sweep=(t*2.15)%(Math.PI*2),found=0,lastGot=0;
    for(i=0;i<tg.length;i++){
      var p=tg[i];
      if(!p.got&&Math.abs(angDiff(sweep,p.a))<0.07){p.got=true;p.at=t;lastGot=1;}
      if(p.got){
        found++;
        var x=cx+Math.cos(p.a)*R*p.r,y=cy+Math.sin(p.a)*R*p.r,age=Math.min(1,(t-p.at)/0.9);
        ctx.globalAlpha=0.45+0.55*(1-age*0.35);
        ctx.fillStyle="#ffce8a";ctx.beginPath();ctx.arc(x,y,2.3,0,6.2832);ctx.fill();
        if(age<1){ctx.globalAlpha=(1-age)*0.85;ctx.strokeStyle="#ff8c3a";ctx.beginPath();ctx.arc(x,y,3+age*11,0,6.2832);ctx.stroke();}
        ctx.globalAlpha=1;
      }
    }
    for(i=0;i<40;i++){
      var a=sweep-i*0.021;
      ctx.strokeStyle="rgba(255,150,70,"+(0.4*(1-i/40)).toFixed(3)+")";
      ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx+Math.cos(a)*R,cy+Math.sin(a)*R);ctx.stroke();
    }
    onLog(found,tg.length);
    if(found>=tg.length&&!ended){ended=true;scanBox.classList.add("done");render(actId);setTimeout(function(){},0);}
    if(ended&&t>(tg[0].at||t)+4){return;}
    raf=requestAnimationFrame(frame);
  }
  raf=requestAnimationFrame(frame);
  return function(){if(raf)cancelAnimationFrame(raf);raf=null;};
}
function open(id){
  var item=findItem(id);if(!item)return;
  actId=id;
  for(var k in shapes)if(shapes.hasOwnProperty(k))shapes[k].classList.toggle("act",k===id);
  for(var c in chips)if(chips.hasOwnProperty(c))chips[c].style.background=(c===id)?"rgba(255,140,58,.22)":"";
  setMap("normal");
  panel.classList.add("open");panel.setAttribute("aria-hidden","false");
  body.classList.remove("on");scanBox.classList.remove("done");
  while(body.firstChild)body.removeChild(body.firstChild);
  scanLog.textContent="初始化雷达…";
  if(stopScan)stopScan();
  stopScan=radar($("wpCanvas"),function(f,n){
    scanLog.textContent=f>=n?"全部信号已锁定 · 展开档案":"搜索中… 已定位 "+f+" / "+n+" 个信号";
  });
}
function closePanel(){
  panel.classList.remove("open");panel.setAttribute("aria-hidden","true");
  if(stopScan)stopScan();stopScan=null;actId=null;
  for(var k in shapes)if(shapes.hasOwnProperty(k))shapes[k].classList.remove("act");
  for(var c in chips)if(chips.hasOwnProperty(c))chips[c].style.background="";
}
$("wpClose").addEventListener("click",closePanel);
document.addEventListener("keydown",function(e){if(e.key==="Escape"&&panel.classList.contains("open"))closePanel();});
})();
;
/* SECTION: site-pages */
(function(){
"use strict";
function $(id){return document.getElementById(id);}
function el(t,c,x){var n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n;}

/* ---- 单一数据源：分区 / 群号 / 招募方向 ---- */
var SECTORS=[
 {id:"ba",name:"BA 分区",qq:"959345026",c:"#7cc4f0",dirs:["剪辑","二创","策划"],desc:"蔚蓝档案二创，支持插画、漫画、视频、同人写作、cos 等全类型二创。"},
 {id:"cod",name:"COD 系列分区",qq:"1104476845",c:"#e6c15a",dirs:["无条件招募"],desc:"联机影像与战术记录，任何 COD 作品均可加入。"},
 {id:"crs",name:"CRS & UCL 联合分区",qq:"1060564751",c:"#ff8c3a",dirs:["写作","绘画","叙事逻辑"],desc:"双世界观架空叙事，聚焦战争与战役小说。"},
 {id:"rtl",name:"RTL 分区",qq:"854519632",c:"#c9d2da",dirs:["写作","绘画","叙事逻辑"],desc:"第三架空世界观，工业与火种基调，当前处于重启构建阶段。"},
 {id:"tech",name:"技术部门",qq:"1091889166",c:"#5aa7e8",dirs:["Godot","PHP","脚本","网络","AI","软件开发","C#"],desc:"独立游戏、工具与软件开发，现阶段以同人游戏与自创免费游戏为主。"}
];

/* ---- 加入我们 ---- */
var jl=$("joinList");
if(jl){
  SECTORS.forEach(function(s){
    var row=el("div","join-row");
    row.style.setProperty("--c",s.c);
    row.appendChild(el("span","jn",s.name));
    row.appendChild(el("span","jq",s.qq));
    var btn=el("button","copybtn","复制");btn.type="button";btn.setAttribute("data-copy",s.qq);
    row.appendChild(btn);
    row.appendChild(el("span","jd",s.dirs.join("、")));
    jl.appendChild(row);
  });
  var jd=$("joinDirs");
  SECTORS.forEach(function(s){
    var card=el("div","card dir-card");
    var b=el("b","tt",s.name);b.style.color=s.c;
    card.appendChild(b);
    card.appendChild(el("p",null,s.desc));
    var tw=el("div","tags");
    s.dirs.forEach(function(d){tw.appendChild(el("span","tag",d));});
    card.appendChild(tw);
    jd.appendChild(card);
  });
}

/* ---- 活动日历 ---- */
/* 春节=农历正月初一；日期依据紫金山天文台编算的农历对照 */
var LUNAR_NEW_YEAR=["2027-02-06","2028-01-26","2029-02-13","2030-02-03","2031-01-23"];
function nextNewYear(){var now=new Date();
  for(var i=0;i<LUNAR_NEW_YEAR.length;i++){var d=new Date(LUNAR_NEW_YEAR[i]+"T00:00:00");if(d>now)return d;}
  return null;}
function nextAnniversary(){var now=new Date(),y=now.getFullYear();
  var d=new Date(y,4,24,0,0,0);
  var today=new Date(now.getFullYear(),now.getMonth(),now.getDate());
  if(d<today)d=new Date(y+1,4,24,0,0,0);
  return d;}
function nextSaturday(){var now=new Date();var d=new Date(now.getFullYear(),now.getMonth(),now.getDate());
  var add=(6-now.getDay()+7)%7;
  if(add===0&&now.getHours()>=12)add=7;
  d.setDate(d.getDate()+add);return d;}
function monthSpan(from,to){var mo=0,c=new Date(from.getTime());
  while(true){var nx=new Date(c.getTime());nx.setMonth(nx.getMonth()+1);
    if(nx<=to){mo++;c=nx;}else break;}
  return {mo:mo,rest:to-c};}
function parts(ms){
  if(ms<0)ms=0;
  var total=Math.floor(ms/1000);
  var mm=monthSpan(new Date(),new Date(Date.now()+ms)),r=mm.rest;
  var s=Math.floor(r/1000);
  return {mo:mm.mo,td:Math.floor(total/86400),d:Math.floor(s/86400),h:Math.floor(total/3600)%24,
    m:Math.floor(total/60)%60,s:total%60};}
function cdBox(p,unitSet){
  var box=el("div","cd");
  var order=unitSet||[["mo","个月"],["d","天"],["h","小时"],["m","分"],["s","秒"]];
  order.forEach(function(u){
    var one=el("div","u");
    one.appendChild(el("b",null,String(p[u[0]])));
    one.appendChild(el("span",null,u[1]));
    box.appendChild(one);
  });
  return box;}
var EVENTS=[
 {name:"春节拜年祭",get:nextNewYear,tag:"活动",
  desc:"每年春节期间举办拜年祭，拜年祭视频约 2 小时；同期 CRS & UCL 联合分区各推出一个作品。倒计时取农历正月初一当天 00:00。"},
 {name:"工作室周年庆",get:nextAnniversary,tag:"纪念日",

  desc:"每年 5 月 24 日为工作室周年庆，欢迎准备贺图与贺文。"},
 {name:"MGWT 分区开放",get:function(){return new Date("2027-01-15T08:00:00");},tag:"新分区",
  desc:"寒假第一天（大连 2026—2027 学年小学初中校历：2027 年 1 月 15 日起放寒假）正式开放，页面与插画同步上线。"},
 {name:"技术部门进度公开",get:nextSaturday,tag:"例行",
  desc:"技术部门每周六公开一次开发进度，条目同步到「开发进度 / 更新日志」。"}
];
var PAST=[
 {name:"春节拜年祭",date:"2026-02-17",desc:"2026 年春节（农历正月初一）举办。"},
 {name:"工作室周年庆",date:"2026-05-24",desc:"2026 年周年庆。"},
 {name:"工作室成立",date:"2026-02-13",desc:"Raylight 联合工作室 · 日光工作室成立。"}
];
function fmtDate(d){return d.getFullYear()+"年"+(d.getMonth()+1)+"月"+d.getDate()+"日";}
function renderEvents(){
  var host=$("evNext"),list=$("evList");
  if(!host||!list)return;
  while(host.firstChild)host.removeChild(host.firstChild);
  while(list.firstChild)list.removeChild(list.firstChild);
  var nowT=new Date();
  var cards=EVENTS.map(function(e){return {e:e,d:e.get()};}).filter(function(o){return o.d&&o.d>nowT;});
  cards.sort(function(a,b){return a.d-b.d;});
  var first=cards[0];
  if(first){
    host.appendChild(el("p","evn-tag","NEXT EVENT · 最近活动"));
    host.appendChild(el("h3",null,first.e.name));
    host.appendChild(el("p","evn-date",fmtDate(first.d)+" 00:00 · 以本机时间计算"));
    host.appendChild(el("p","evn-desc",first.e.desc));
    host.appendChild(cdBox(parts(first.d-new Date())));
  }
  cards.forEach(function(o){
    var c=el("div","ev-card");
    c.appendChild(el("span","evt",o.e.tag));
    c.appendChild(el("h4",null,o.e.name));
    c.appendChild(el("p","evd",fmtDate(o.d)));
    c.appendChild(el("p",null,o.e.desc));
    var pp=parts(o.d-new Date());pp.d=pp.td;
    c.appendChild(cdBox(pp,[["d","天"],["h","时"],["m","分"],["s","秒"]]));
    c._target=o.d;
    list.appendChild(c);
  });
  var past=$("evPast");
  if(past&&!past._done){
    PAST.slice().sort(function(a,b){return b.date<a.date?-1:1;}).forEach(function(p){
      var one=el("div","pv");
      one.appendChild(el("b",null,p.name));
      one.appendChild(el("span",null,p.date));
      one.appendChild(el("span",null,p.desc));
      past.appendChild(one);
    });
    past._done=true;
  }
}
renderEvents();
setInterval(function(){
  var host=$("evNext");if(!host)return;
  var box=host.querySelector(".cd");
  var cards=$("evList").children;
  var next=EVENTS.map(function(e){return e.get();}).filter(Boolean).sort(function(a,b){return a-b;})[0];
  if(box&&next){while(box.firstChild)box.removeChild(box.firstChild);
    var p=parts(next-new Date());
    [["mo","个月"],["d","天"],["h","小时"],["m","分"],["s","秒"]].forEach(function(u){
      var one=el("div","u");one.appendChild(el("b",null,String(p[u[0]])));one.appendChild(el("span",null,u[1]));box.appendChild(one);});}
  for(var i=0;i<cards.length;i++){
    var cd=cards[i].querySelector(".cd"),tg=cards[i]._target;if(!cd||!tg)continue;
    var q=parts(tg-new Date());
    var bs=cd.querySelectorAll("b");
    if(bs.length===4){bs[0].textContent=q.td;bs[1].textContent=q.h;bs[2].textContent=q.m;bs[3].textContent=q.s;}
  }
},1000);
var evb=$("evPastBtn");
if(evb)evb.addEventListener("click",function(){
  var p=$("evPast");var open=p.classList.toggle("hide")===false;
  evb.textContent=open?"收起往期活动":"展开往期活动";
});

/* ---- 项目总览 ---- */
var PROJECTS=[
 {sec:"BA 分区",c:"#7cc4f0",name:"二创作品墙",desc:"汇总分区内插画、漫画、视频等二创成果的展示位。",st:"prep",stText:"首批展示筹备中"},
 {sec:"COD 系列分区",c:"#e6c15a",name:"联机影像与梗情景编排",desc:"以联机录制、战术复盘与梗向编排为主的影像企划。",st:"prep",stText:"筹备中"},
 {sec:"CRS & UCL 联合分区",c:"#ff8c3a",name:"联合写作与战役叙事",desc:"CRS《时序回响》与 UCL 双世界观的战争与战役写作协作。",st:"going",stText:"进行中"},
 {sec:"RTL 分区",c:"#c9d2da",name:"世界观概念征集",desc:"工业 / 锻造 / 机械 / 文明重启方向的设定关键词征集。",st:"call",stText:"概念征集期"},

 {sec:"技术部门",c:"#5aa7e8",name:"剧情编辑器",desc:"面向多类型游戏素材与风格的剧情编辑工具，实时更新。",st:"going",stText:"进行中"},
 {sec:"技术部门",c:"#5aa7e8",name:"《魔法少女的魔女轮回》",desc:"《魔法少女的魔女审判》同人游戏，免费、为爱发电。",st:"prep",stText:"筹备中"}
];
var pj=$("pjGrid");
if(pj)PROJECTS.forEach(function(p){
  var c=el("div","pj-card");
  c.style.setProperty("--c",p.c);
  c.appendChild(el("span","sec-tag",p.sec));
  c.appendChild(el("h4",null,p.name));
  c.appendChild(el("p",null,p.desc));
  c.appendChild(el("span","st "+p.st,p.stText));
  pj.appendChild(c);
});

/* ---- 更新日志（数据源数组，按周填写后自动渲染） ---- */
var CHANGELOG=[];   /* 形如 {date:"2026-11-28",module:"剧情编辑器",text:"一句话中性描述"} */
var cl=$("clList"),cln=$("clNote");
if(cl&&cln){
  cln.textContent="更新日志按技术部门每周六公开的节奏组织，条目为「日期 · 模块 · 一句话描述」。当前尚无正式条目，页面已预留数据源：填写后自动按时间倒序渲染，无需改动页面结构。";
  if(!CHANGELOG.length){
    cl.appendChild(el("div","tl-empty","暂无正式更新条目。模块口径：剧情编辑器 / 蔚蓝战场 / 魔裁运行时 / AI。下一次公开时间为最近的周六，届时条目会出现在这条时间线顶部。"));
  }else{
    CHANGELOG.slice().sort(function(a,b){return a.date<b.date?1:-1;}).forEach(function(it){
      var one=el("div","tl-item");
      one.appendChild(el("span","tld",it.date));
      one.appendChild(el("span","tlm",it.module));
      one.appendChild(el("p",null,it.text));
      cl.appendChild(one);
    });
  }
}

/* ---- FAQ ---- */
var FAQ=[
 {cat:"加入与参与",items:[
  {q:"怎么加入工作室？",a:"先加入对应分区的QQ群，在群里参与讨论与协作，再进入具体项目。不需要先递简历或审核作品。",more:"各分区群号见「加入我们」页面，均可一键复制。"},
  {q:"没有作品经验可以来吗？",a:"可以。COD 系列分区是无条件招募，其他分区也欢迎先从讨论和协作开始，边做边学。"},
  {q:"加入后必须长期参与吗？",a:"不强制。所有项目均为为爱发电，按自己的时间认领任务即可。"}
 ]},
 {cat:"编辑器使用",items:[
  {q:"剧情编辑器是否免费？",a:"是的，编辑器免费，后续开源代码仓库筹备中。"},
  {q:"现在可以下载吗？",a:"还没有正式下载包。编辑器整理完成后通过 GitHub 仓库公开，配套播放器随编辑器一并提供，运行环境可能需要自备 Godot。",more:"详见「获取与下载」页面。"},
  {q:"开发进度在哪里看？",a:"技术部门每周六公开一次进度，条目按周整理在「开发进度 / 更新日志」页面。"}
 ]},
 {cat:"素材与授权",items:[
  {q:"素材能不能商用？",a:"完全不可以。涉及第三方游戏 IP 的立绘、背景、音频等素材版权归原作权利方所有，创作内容仅限非商业同人用途。"},
  {q:"你们和官方是什么关系？",a:"没有隶属或授权关系，工作室与工具都是玩家/创作者自发的非官方项目。",more:"完整表述见「版权与免责」页面。"}
 ]},
 {cat:"AI 功能",items:[
  {q:"编辑器里的 AI 用来做什么？",a:"目前用于辅助文本编排与素材整理等提效环节，不替代创作者的判断与写作。"},
  {q:"AI 生成的内容可以发布吗？",a:"按分区协作规则处理，涉及第三方 IP 时同样仅限非商业同人用途。"}
 ]},
 {cat:"BA 战场 / 魔裁运行时差异",items:[
  {q:"BA 战场和魔裁审判是不是同一套节点？",a:"不完全是同一套节点。两者面向的运行时和表现需求不同，公共部分会尽量复用，差异部分各自维护。",more:"具体节点差异以技术部门在群内与每周六更新日志中的说明为准。"},
  {q:"为什么要有两套运行时？",a:"因为两类内容的编排结构和素材形式不一样，强行统一会让两边都不好用；先分开做稳，再逐步收敛公共层。"}
 ]}
];
var fw=$("faqWrap");
if(fw)FAQ.forEach(function(g){
  var box=el("div","faq-cat");
  box.appendChild(el("h3",null,g.cat));
  g.items.forEach(function(it){
    var d=document.createElement("details");d.className="faq-item";
    var s=document.createElement("summary");s.textContent=it.q;
    d.appendChild(s);
    var a=el("div","faq-a");
    a.appendChild(el("p",null,it.a));
    if(it.more)a.appendChild(el("span","more",it.more));
    d.appendChild(a);
    d.addEventListener("toggle",function(){
      if(d.open){var all=fw.querySelectorAll("details[open]");
        for(var i=0;i<all.length;i++)if(all[i]!==d)all[i].open=false;}
    });
    box.appendChild(d);
  });
  fw.appendChild(box);
});

/* ---- 公告板：分类筛选 + 卡片内展开 ---- */
var BOARD=[
 {cls:"b-ba",cat:"recruit",tag:"招募",title:"BA分区招募",text:"招募剪辑、二创作者、策划。欢迎加入群聊，参与二创协作。",extra:"群号 959345026 · 招募方向：剪辑、二创、策划"},
 {cls:"b-mgwt",cat:"notice",tag:"新分区",title:"MGWT 分区筹备中",text:"以《魔法少女的魔女审判》为主题的分区正在筹备，开放后承载该主题的插画、剧情编排与同人协作内容。",extra:"开放时间 2027 年 1 月 15 日 8:00（寒假第一天）· 入口在侧栏 BA 与 COD 之间"},
 {cls:"b-cod",cat:"recruit",tag:"招募",title:"COD系列分区无条件招募",text:"任何COD作品均可加入，欢迎经典爆破、热点战、DMZ:禁区、使命战场、异变攻势、WarZone战区、COD16、COD17、COD23等方向。",extra:"群号 1104476845 · 无条件招募，录制 / 剪辑 / 战术复盘都欢迎"},
 {cls:"b-crs",cat:"recruit",tag:"招募",title:"CRS & UCL联合分区招募",text:"招募写作、绘画、叙事逻辑方向的成员，共同推进双世界观写作。",extra:"群号 1060564751 · 招募方向：写作、绘画、叙事逻辑"},
 {cls:"b-tech",cat:"recruit",tag:"招募",title:"技术部门招募",text:"招募 Godot、PHP、简单脚本、复杂网络、AI、软件开发、C# 方向的成员。",extra:"群号 1091889166 · 每周六公开一次开发进度"},
 {cls:"b-all",cat:"event",tag:"活动",title:"春节拜年祭",text:"每年春节期间举办拜年祭，拜年祭视频约2小时；同期CRS & UCL联合分区各推出一个作品。",extra:"下一次正月初一为 2027 年 2 月 6 日（农历丁未年正月初一），倒计时见「活动日历」"},
 {cls:"b-all",cat:"update",tag:"更新",title:"技术部门每周六进度公开",text:"剧情编辑器、蔚蓝战场、魔裁运行时与 AI 方向的进度，每周六公开一次。",extra:"条目整理在「开发进度 / 更新日志」页面"},
 {cls:"b-all",cat:"notice",tag:"纪念日",title:"工作室周年庆",text:"每年5月24日为工作室周年庆。",extra:"欢迎准备贺图与贺文"},
 {cls:"b-all",cat:"notice",tag:"参与方式",title:"如何加入",text:"先加入对应分区QQ群，参与讨论与协作，再进入具体项目。",extra:"三步：加群 → 参与讨论 → 进入项目，详见「加入我们」"}
];
var CATS=[["all","全部"],["recruit","招募"],["event","活动"],["update","更新"],["notice","公告"]];
var board=document.querySelector("#page-home .board");
if(board){
  while(board.firstChild)board.removeChild(board.firstChild);
  var bar=el("div","bfilter");
  CATS.forEach(function(c,i){
    var b=el("button",i===0?"on":"",c[1]);
    b.type="button";b.setAttribute("data-filter",c[0]);
    bar.appendChild(b);
  });
  board.parentNode.insertBefore(bar,board);
  BOARD.forEach(function(it){
    var one=el("div","bitem "+it.cls);
    one.setAttribute("data-cat",it.cat);
    var head=el("div","bhead");
    head.appendChild(el("span","btag",it.tag));
    head.appendChild(el("b",null,it.title));
    one.appendChild(head);
    one.appendChild(el("p",null,it.text));
    var more=el("button","bmore","展开详情");
    more.type="button";
    one.appendChild(more);
    one.appendChild(el("div","bextra",it.extra));
    board.appendChild(one);
  });
  document.addEventListener("click",function(e){
    var f=e.target.closest(".bfilter button");
    if(f){
      var v=f.getAttribute("data-filter");
      var bs=f.parentNode.querySelectorAll("button");
      for(var i=0;i<bs.length;i++)bs[i].classList.toggle("on",bs[i]===f);
      var items=document.querySelectorAll("#page-home .board .bitem");
      for(var j=0;j<items.length;j++){
        var it=items[j];
        it.classList.toggle("gone",!(v==="all"||it.getAttribute("data-cat")===v));
      }
      return;
    }
    var m=e.target.closest(".bmore");
    if(m){
      var item=m.closest(".bitem");
      var op=item.classList.toggle("open");
      m.textContent=op?"收起详情":"展开详情";
    }
  });
}

/* ---- 顶部功能按钮：与侧栏同步高亮 ---- */
var tb=document.querySelectorAll("#topbar a[data-route]");
function syncTopbar(route){
  for(var i=0;i<tb.length;i++)tb[i].classList.toggle("on",tb[i].getAttribute("data-route")===route);
}
var mo=new MutationObserver(function(){syncTopbar(document.body.dataset.page);});
mo.observe(document.body,{attributes:true,attributeFilter:["data-page"]});
syncTopbar(document.body.dataset.page);
})();
;
/* SECTION: mgwt-page */
(function(){
"use strict";
var ILS=[
 {u:"https://agent.qianwen.com/uploads/a087b39de40200e97ed97ec9530e5383.jpg",t:"魔裁插画素材 01 · 由作者提供，仅作同人参考"},
 {u:"https://agent.qianwen.com/uploads/5e57364992dccef82bc93322e0af5eff.jpg",t:"魔裁插画素材 02 · 由作者提供，仅作同人参考"},
 {u:"https://agent.qianwen.com/uploads/ca6bbcdf6b0ff7c2ba9463cade77c64a.jpg",t:"魔裁插画素材 03 · 由作者提供，仅作同人参考"},
 {u:"https://agent.qianwen.com/uploads/27e5b7b1c613856010ad9b9fdbf3c179.jpg",t:"魔裁插画素材 04 · 由作者提供，仅作同人参考"},
 {u:"https://agent.qianwen.com/uploads/1cd7263d027034feeb8f657fad449988.jpg",t:"魔裁插画素材 05 · 由作者提供，仅作同人参考"},
 {u:"https://agent.qianwen.com/uploads/2b57a82d9aa18f92acbf795991cd86ea.jpg",t:"魔裁插画素材 06 · 由作者提供，仅作同人参考"}
];
var DEFS='<svg width="0" height="0" aria-hidden="true" style="position:absolute"><defs>'+
 '<linearGradient id="mgButterGrad" x1="0" y1="0" x2="1" y2="1">'+
 '<stop offset="0" stop-color="#ff6076"/><stop offset="0.55" stop-color="#c2123a"/><stop offset="1" stop-color="#4a0210"/>'+
 '</linearGradient></defs></svg>';
var BUTTER='<svg viewBox="0 0 40 34" aria-hidden="true">'+
 '<g class="wg"><path d="M20 16C14 4 3 2 2.5 10C2 17 11 18 20 16Z" fill="url(#mgButterGrad)"/>'+
 '<path d="M20 18C13 20 7 26 11 30C15 34 20 26 20 18Z" fill="url(#mgButterGrad)"/></g>'+
 '<g class="wr"><path d="M20 16C26 4 37 2 37.5 10C38 17 29 18 20 16Z" fill="url(#mgButterGrad)"/>'+
 '<path d="M20 18C27 20 33 26 29 30C25 34 20 26 20 18Z" fill="url(#mgButterGrad)"/></g>'+
 '<rect x="18.9" y="9" width="2.2" height="17" rx="1.1" fill="#1a0106"/>'+
 '<path d="M19 9L15 3M21 9L25 3" stroke="#1a0106" stroke-width="1.2" stroke-linecap="round"/></svg>';

var host=document.getElementById("mgwtFlies");
if(host){
  var box=document.createElement("div");
  box.innerHTML=DEFS;
  host.appendChild(box);
  for(var i=0;i<5;i++){
    var b=document.createElement("div");
    b.className="mg-fly f"+i;
    b.innerHTML=BUTTER;
    b.style.animationDelay=(-i*3.4)+"s";
    host.appendChild(b);
  }
}

var gal=document.getElementById("mgwtGallery");
if(gal){
  ILS.forEach(function(it){
    var fig=document.createElement("figure");
    var box2=document.createElement("div");box2.className="imgbox";
    var img=document.createElement("img");
    img.alt=it.t;
    img.loading="lazy";
  img.decoding="async";
    img.addEventListener("error",function(){img.style.display="none";});
    img.src=it.u;
    box2.appendChild(img);
    var cap=document.createElement("figcaption");
    cap.textContent=it.t;
    fig.appendChild(box2);
    fig.appendChild(cap);
    gal.appendChild(fig);
  });
}

var OPEN=new Date("2027-01-15T08:00:00").getTime();
function pad(n){return n<10?"0"+n:""+n;}
function tickCd(){
  var el=document.getElementById("mgwtCd");
  if(!el)return;
  var ms=OPEN-Date.now();
  if(ms<=0){el.textContent="分区已开放";el.classList.add("past");return;}
  var s=Math.floor(ms/1000);
  var d=Math.floor(s/86400),hh=Math.floor(s/3600)%24,mm=Math.floor(s/60)%60,ss=s%60;
  el.textContent="距开放还有 "+d+" 天 "+pad(hh)+" 时 "+pad(mm)+" 分 "+pad(ss)+" 秒";
}
tickCd();
setInterval(tickCd,1000);
})();
;
/* SECTION: scroll-reveal-engine v3 —— 一律逐字/逐词下坠，各区叠自己的落位特效；技术部门逐词语义着色 */
(function(){
"use strict";
if(!document.querySelectorAll)return;
var TXT='.sec h2,.sec-head h2,.sec-head .sub,.sec .sub,.hero-text h1,.tech-hero h1,.tech-hero p,.hero-kicker,.kicker,.est,.col-label,.oneline,'
+'.card p,.card .lead,.card .tt,.card b.tt,.step b,.step p,.bitem b,.bitem p,.slide .cap,.hv-cap,figcaption,'
+'.faq-q,.faq-a,.note,.sitefoot,.mgwt-soon,.mgwt-open,.tech-notice .n,.tech-tail,.proj .card p,.tk-legend .lgy';
var CUP='.hv-frame,.card,.step,.entry,.bitem,.sec-head,.proj .card';
var IMGSEL='img[data-image]';
var BLOCK='#introOverlay,#topnav,#topbar,.car-frame,.fogdigits,.mgwt-flies,canvas,.rules-wrap,.rb-card,#dlg,#ldr,.home-hero h1,.rtl-hero h1,#page-rtl h1,#page-rtl .sec-head h2,#page-rtl .card .tt,#page-rtl .kw .k b,#page-rtl .step b';
var BUDGET=1500;                 /* 每个分区各自的节点预算，超了退回整段，保证不炸 DOM */
var LOW=(window.RLQ&&RLQ.tier==='low');
function blocked(el){return el.closest&&el.closest(BLOCK);}
function variant(el){
  var pg=el.closest?el.closest('.page'):null;
  if(!pg)return 'home';
  return (pg.id||'').replace('page-','')||'home';
}
/* 中英混排：CJK 逐字，拉丁按词，空白保留 */
function tokens(str){
  var out=[],re=/[A-Za-z0-9@#%&*+\-=.\/:;'’"“”()\[\]{}<>_|$^~]+/g,last=0,m;
  function chars(seg){for(var i=0;i<seg.length;i++){var c=seg.charAt(i);
    if(/\s/.test(c))out.push({raw:c});else out.push({t:c});}}
  while((m=re.exec(str))){
    if(m.index>last)chars(str.slice(last,m.index));
    out.push({t:m[0]});last=m.index+m[0].length;}
  if(last<str.length)chars(str.slice(last));
  return out;
}
/* 技术部门：词法切分 + 语义配色（蓝=平台/语言/引擎 绿=已达成 灰=注释口径 橙=进行中/招募 紫=项目分区实体 黄=数字时间 红波浪=重点与风险 其余=默认石板色） */
var RULES=[
 [/^(Godot\w*|PHP|C#|C\+\+|Python|TypeScript|JavaScript|Java|Swift|SQL|MySQL|Redis|Docker|Nginx|Git|AI|LLM|API|SDK|HTTP|TCP|WebSocket|JSON|HTML|CSS|Unity|Unreal|Godot)/i,'tk-b'],
 [/^(引擎|运行时|编辑器|前端|后端|脚本|网络|接口|协议|数据库|构建|编译|调试|客户端|服务端|插件|模组|部署|性能|工具|代码|开发)/,'tk-b'],
 [/^(已完成|已验证|已上线|已修复|完成|通过|可用|稳定|正常|支持|OK|DONE|ONLINE|PASS)/i,'tk-g'],
 [/^(注释|备注|说明|口径|参考|示例|文档|约定|草案|占位)/,'tk-gy'],
 [/^(进行中|开发中|迭代中|更新中|招募|排期|待接入|计划|下周|每周六|征集中)/,'tk-o'],
 [/^(风险|必须|未修复|阻塞|崩溃|丢失|泄露|违规|注意|重要|关键|待修复|TODO|P0|P1)/i,'tk-r'],
 [/^(RayLight|MGWT|CRS|UCL|RTL|BA|COD|Blue\s?Archive|日光|魔裁|蔚蓝档案|使命召唤|世界观|同人游戏|自创游戏|分区|工作室|项目|部门|工具)/,'tk-p'],
 [/^(v?\d+(\.\d+)*[年月日周天号次条%台个]?|20\d{2}|第\d+)/,'tk-y']
];
function lexTech(str){
  var out=[],buf='',i=0;
  function flush(){                                   /* 中性长句按标点再切细，让每句话里多个词都有颜色 */
    if(!buf)return;
    var cur='';
    for(var q=0;q<buf.length;q++){
      var c=buf.charAt(q);cur+=c;
      if(/[，。、；：！？!?;:]/.test(c)){out.push({t:cur,c:'tk-d'});cur='';}
    }
    if(cur)out.push({t:cur,c:'tk-d'});
    buf='';
  }
  while(i<str.length){
    var ch=str.charAt(i);
    if(/\s/.test(ch)){flush();var wstr=str.slice(i).match(/^\s+/)[0];out.push({raw:wstr});i+=wstr.length;continue;}
    var rest=str.slice(i),hit=null;
    for(var k=0;k<RULES.length;k++){
      var m=rest.match(RULES[k][0]);
      if(m&&m[0]&&m[0].length){hit={t:m[0],c:RULES[k][1]};break;}
    }
    if(hit){flush();out.push(hit);i+=hit.t.length;}
    else{buf+=ch;i++;}
  }
  flush();return out;
}
var used={};
function mkWord(tok,v,i,pk){
  var sp=document.createElement('span');
  sp.className='rv-word'+(v==='tech'&&tok.c?(' '+tok.c):'');
  sp.style.setProperty('--d',Math.min(900,i*24)+'ms');
  sp.textContent=tok.t;
  used[pk]++;
  return sp;
}
function prep(el){
  if(el.dataset.rv==='1'||blocked(el))return;
  el.dataset.rv='1';
  var v=variant(el),pk=v;
  if(used[pk]===undefined)used[pk]=0;
  var full=(el.textContent||'');
  var kids=[].slice.call(el.childNodes),idx=0,made=0;
  /* 超长文本兜底：整段一档，避免节点失控 */
  if(full.replace(/\s/g,'').length>1600||used[pk]>=BUDGET){
    var one=document.createElement('span');
    one.className='rv-seg';one.style.setProperty('--d','0ms');
    one.textContent=full;el.textContent='';el.appendChild(one);
    watch(el);return;
  }
  for(var i=0;i<kids.length;i++){
    var n=kids[i];
    if(n.nodeType===3){
      var str=n.nodeValue;
      if(!str||!str.replace(/\s/g,''))continue;
      var frag=document.createDocumentFragment();
      var tkts=(v==='tech')?lexTech(str):tokens(str);
      for(var j=0;j<tkts.length;j++){
        if(tkts[j].raw){frag.appendChild(document.createTextNode(tkts[j].raw));continue;}
        if(used[pk]>=BUDGET){frag.appendChild(document.createTextNode(tkts[j].t));continue;}
        frag.appendChild(mkWord(tkts[j],v,idx,pk));idx++;made++;
      }
      el.replaceChild(frag,n);
    }else if(n.nodeType===1){
      if(!blocked(n)&&!n.classList.contains('rv-fade')&&!n.classList.contains('rv-word')&&!n.classList.contains('rv-seg')){
        n.classList.add('rv-fade');n.style.setProperty('--d',Math.min(860,idx*24)+'ms');idx++;
      }
    }
  }
  if(made){watch(el);if(v==='cod'&&/^(H1|H2)$/.test(el.tagName))scramble(el);}
}
/* COD：标题做一次电文解码（逐字锁定），低端档跳过 */
function scramble(el){
  if(LOW)return;
  var nodes=el.querySelectorAll('.rv-word');
  if(!nodes.length||nodes.length>26)return;
  var src=[],i;
  for(i=0;i<nodes.length;i++)src.push(nodes[i].textContent);
  var pool="使命召唤战区特遣战术行动影像联机联合工作室",
      poolA="ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#*/\\<>",
      t0=0,raf=0;
  function step(ts){
    if(!t0)t0=ts;

    if(document.hidden){for(i=0;i<nodes.length;i++)nodes[i].textContent=src[i];return;}
    var e=ts-t0,done=true;
    for(i=0;i<nodes.length;i++){
      var lock=140+i*58,s0=src[i];
      if(e<lock){
        done=false;
        if(!s0)continue;
        if(/[A-Za-z0-9]/.test(s0)){
          var out='';
          for(var q=0;q<s0.length;q++)out+= (s0.charAt(q)===' ')?' ':poolA.charAt(Math.floor(Math.random()*poolA.length));
          nodes[i].textContent=out;
        }else{
          nodes[i].textContent=pool.charAt(Math.floor(Math.random()*pool.length));
        }

      }else if(nodes[i].textContent!==s0){nodes[i].textContent=s0;}
    }
    if(!done){raf=requestAnimationFrame(step);}
  }
  raf=requestAnimationFrame(step);
}
var IO=null,IO2=null;
if('IntersectionObserver' in window){
  IO=new IntersectionObserver(function(es){for(var i=0;i<es.length;i++){
    if(es[i].isIntersecting){es[i].target.classList.add('rv-go');settleSoon(es[i].target);IO.unobserve(es[i].target);}}},
    {threshold:0.12,rootMargin:'0px 0px -6% 0px'});
  IO2=new IntersectionObserver(function(es){for(var i=0;i<es.length;i++){
    if(es[i].isIntersecting){es[i].target.classList.add('rv-in','rv-settle');IO2.unobserve(es[i].target);}}},
    {threshold:0.06,rootMargin:'0px 0px -4% 0px'});
}
function watch(el){if(!IO){el.classList.add('rv-go','rv-settle');return;}IO.observe(el);}
function settleSoon(el){setTimeout(function(){try{el.classList.add('rv-settle');}catch(e){}},2200);}
function inView(el){var r=el.getBoundingClientRect();
  return r.top<(window.innerHeight||800)*0.96&&r.bottom>-60&&(r.width>0||r.height>0);}
function scan(){
  var pg=document.querySelector(".page.active")||document;
  var nodes=pg.querySelectorAll(TXT);
  for(var i=0;i<nodes.length;i++){var el=nodes[i];
    if(el.dataset.rv==='1'||blocked(el))continue;
    if(el.querySelector(TXT))continue;
    prep(el);}
  var cups=pg.querySelectorAll(CUP);
  for(var c=0;c<cups.length;c++){var ce=cups[c];
    if(ce.dataset.rvc==='1'||blocked(ce))continue;ce.dataset.rvc='1';
    if(!ce.classList.contains('rv-fade')){ce.classList.add('rv-fade');
      ce.style.setProperty('--d',Math.min(420,(c%4)*70)+'ms');}
    if(IO2)IO2.observe(ce);else ce.classList.add('rv-in','rv-settle');}
  var imgs=pg.querySelectorAll(IMGSEL);
  for(var g=0;g<imgs.length;g++){var im=imgs[g];
    if(im.dataset.rvi==='1'||blocked(im))continue;im.dataset.rvi='1';
    if(!im.classList.contains('rv-img')){im.classList.add('rv-img');
      im.style.setProperty('--r',((g%2?-1:1)*(0.7+(g%3)*0.4)).toFixed(2)+'deg');}
    if(IO2)IO2.observe(im);else im.classList.add('rv-in','rv-settle');}
}
function sync(){
  var p=document.querySelectorAll('[data-rv]:not(.rv-go)');
  for(var i=0;i<p.length;i++){if(inView(p[i])){p[i].classList.add('rv-go');settleSoon(p[i]);}}
  var f=document.querySelectorAll('.rv-fade:not(.rv-in)');
  for(i=0;i<f.length;i++){if(inView(f[i]))f[i].classList.add('rv-in','rv-settle');}
  var g=document.querySelectorAll('.rv-img:not(.rv-in)');
  for(i=0;i<g.length;i++){if(inView(g[i]))g[i].classList.add('rv-in','rv-settle');}
}
var raf=0;
function syncSoon(){if(raf)return;raf=requestAnimationFrame(function(){raf=0;try{sync();}catch(e){}});}
function run(){try{scan();}catch(e){}try{sync();}catch(e){}syncSoon();}

var deb=function(fn,ms){var t=null;return function(){clearTimeout(t);t=setTimeout(fn,ms);};}(run,240);
function settleVisible(){
  /* 只补“已经在视口里却还没播”的区块；视口外的一律留给滚动触发，绝不提前显形 */
  var a=document.querySelectorAll('[data-rv]:not(.rv-go)');
  for(var i=0;i<a.length;i++){if(inView(a[i])){a[i].classList.add('rv-go','rv-settle');}}
  var b=document.querySelectorAll('.rv-fade:not(.rv-in),.rv-img:not(.rv-in)');
  for(i=0;i<b.length;i++){if(inView(b[i]))b[i].classList.add('rv-in','rv-settle');}
}
function boot(){

  run();
  document.addEventListener('hashchange',function(){setTimeout(run,150);setTimeout(run,780);});
  window.addEventListener('scroll',syncSoon,{passive:true});
  window.addEventListener('resize',syncSoon);
  if('MutationObserver' in window){try{new MutationObserver(function(){deb();}).observe(document.body,{childList:true,subtree:true});}catch(e){}}
  var t=0,iv=setInterval(function(){t++;run();if(t>5)clearInterval(iv);},1100);
  setTimeout(settleVisible,6500);
  setInterval(settleVisible,5000);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();

/* SECTION: tech-function-bg —— 技术部门背景：函数曲线坐标系（按画质档降频） */
(function(){
"use strict";
var cv=document.getElementById("techFunc");
if(!cv||!cv.getContext)return;
var ctx=null,w=0,h=0,t=0,last=0,raf=0;
function tier(){return window.RLQ?window.RLQ.tier:'high';}
function size(){
  var dpr=Math.min(window.devicePixelRatio||1,(window.RLQ?window.RLQ.dprCap:2));
  w=window.innerWidth;h=window.innerHeight;
  cv.width=Math.max(1,Math.round(w*dpr));cv.height=Math.max(1,Math.round(h*dpr));
  ctx=cv.getContext("2d");ctx.setTransform(dpr,0,0,dpr,0,0);
}
function list(){
  return [
   {f:function(x){return Math.sin(x*1.05+t);},c:"#5aa7e8",lb:"f(x) = sin x"},
   {f:function(x){return (x*x)/6-2.2+Math.sin(t*0.7)*0.15;},c:"#b98cff",lb:"g(x) = x²/6 − 2.2"},
   {f:function(x){return Math.exp(-Math.abs(x)/2.6)*Math.cos(x*2.6+t*1.3);},c:"#4ec98a",lb:"h(x) = e^(−|x|/2.6)·cos 2.6x"},
   {f:function(x){return Math.atan(Math.sin(x*0.8+t*0.6))*0.9;},c:"#ff9b42",lb:"p(x) = atan(sin x)"}
  ];
}
function draw(){
  if(!ctx||w<8)return;
  ctx.clearRect(0,0,w,h);
  var m=Math.min(w,h),ox=w*0.5,oy=h*0.56,sc=Math.max(26,m*0.05),i,x,y;
  ctx.strokeStyle="rgba(90,167,232,.10)";ctx.lineWidth=1;
  ctx.beginPath();
  for(x=ox%sc;x<w;x+=sc){ctx.moveTo(x,0);ctx.lineTo(x,h);}
  for(y=oy%sc;y<h;y+=sc){ctx.moveTo(0,y);ctx.lineTo(w,y);}
  ctx.stroke();
  ctx.strokeStyle="rgba(120,190,240,.3)";ctx.lineWidth=1.4;
  ctx.beginPath();ctx.moveTo(0,oy);ctx.lineTo(w,oy);ctx.moveTo(ox,0);ctx.lineTo(ox,h);ctx.stroke();
  ctx.strokeStyle="rgba(120,190,240,.5)";ctx.lineWidth=1;
  ctx.beginPath();
  for(i=-Math.ceil(w/sc);i<=Math.ceil(w/sc);i++){if(!i)continue;var px=ox+i*sc;
    if(px<0||px>w)continue;ctx.moveTo(px,oy-4);ctx.lineTo(px,oy+4);}
  ctx.stroke();
  var L=list(),glow=tier()!=='low';
  for(i=0;i<L.length;i++){
    ctx.save();
    ctx.strokeStyle=L[i].c;ctx.globalAlpha=0.6;ctx.lineWidth=2;
    if(glow){ctx.shadowColor=L[i].c;ctx.shadowBlur=10;}
    ctx.beginPath();
    for(x=0;x<=w;x+=6){
      var xv=(x-ox)/sc,yv=L[i].f(xv);y=oy-yv*sc;
      if(y<-200||y>h+200){ctx.stroke();ctx.beginPath();ctx.moveTo(x,y);continue;}
      if(x===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);}
    ctx.stroke();
    ctx.shadowBlur=0;ctx.globalAlpha=0.8;
    ctx.font="600 12px Consolas,'Courier New',monospace";ctx.fillStyle=L[i].c;
    ctx.fillText(L[i].lb,16,oy-(i+1)*20);
    ctx.restore();
  }
}
function active(){var pg=document.getElementById("page-tech");return !!(pg&&pg.classList.contains("active"));}
function loop(ts){
  raf=requestAnimationFrame(loop);
  if(document.hidden||!active())return;
  var want=tier()==='mid'?(1000/24):(1000/40);
  if(ts-last<want)return;
  last=ts;t+=0.02;draw();
}
function boot(){size();draw();if(tier()==='low')return;raf=requestAnimationFrame(loop);}
window.addEventListener('resize',function(){size();draw();});
document.addEventListener('visibilitychange',function(){if(!document.hidden){last=0;}});
boot();
})();
;
/* SECTION: slide-countdown —— 轮播里的“距开放还剩 N 天”实时变量 */
(function(){
"use strict";
var OPEN=new Date("2027-01-15T08:00:00");
function pad(n){return n<10?"0"+n:""+n;}
function upd(){
  var el=document.getElementById("mgwtSlideDays");
  if(!el)return;
  var ms=OPEN.getTime()-Date.now();
  if(ms<=0){el.textContent="今日";return;}
  var d=Math.ceil(ms/86400000);
  el.textContent=String(d);
  var cap=el.parentNode;
  if(cap){var hh=Math.floor(ms/3600000)%24,mm=Math.floor(ms/60000)%60;
    cap.setAttribute("title","距 2027 年 1 月 15 日 8:00 还有 "+d+" 天 "+pad(hh)+" 时 "+pad(mm)+" 分");}
}
upd();
setInterval(function(){if(!document.hidden)upd();},60000);
document.addEventListener("visibilitychange",function(){if(!document.hidden)upd();});
})();
;
/* SECTION: v21 —— 加载层 / 本机时钟 / 规则册 / 公告弹窗 */
(function(){
"use strict";
var $=function(id){return document.getElementById(id);};

/* ---------------- 本机时钟基准 ---------------- */
var OPEN=new Date(2027,0,15,8,0,0);
var EST =new Date(2026,1,13,0,0,0);
var LNY =["2027-02-06","2028-01-26","2029-02-13","2030-02-03","2031-01-23"];
function pad(n){return (n<10?"0":"")+n;}
function cnWeek(d){return "周"+"日一二三四五六".charAt(d.getDay());}
function cnDate(d){return d.getFullYear()+" 年 "+(d.getMonth()+1)+" 月 "+d.getDate()+" 日（"+cnWeek(d)+"）";}
function nextNY(){var now=new Date();
  for(var i=0;i<LNY.length;i++){var d=new Date(LNY[i]+"T00:00:00");if(d>now)return d;}return null;}
function nextAnn(){var now=new Date(),y=now.getFullYear();
  var d=new Date(y,4,24,0,0,0),t=new Date(now.getFullYear(),now.getMonth(),now.getDate());
  if(d<t)d=new Date(y+1,4,24,0,0,0);return d;}
function leftDays(d){var ms=d-new Date();return ms<=0?0:Math.ceil(ms/86400000);}
function fmtOpen(){return OPEN.getFullYear()+" 年 "+(OPEN.getMonth()+1)+" 月 "+OPEN.getDate()+" 日（"+cnWeek(OPEN)+"）"+pad(OPEN.getHours())+":"+pad(OPEN.getMinutes());}

var clockHosts=[].slice.call(document.querySelectorAll(".sitefoot"));
clockHosts.forEach(function(f){
  var sp=document.createElement("span");sp.className="foot-clock";sp.textContent="—";f.appendChild(sp);
});

function paintClock(){
  var now=new Date();
  var line=now.getFullYear()+"-"+pad(now.getMonth()+1)+"-"+pad(now.getDate())+" "+pad(now.getHours())+":"+pad(now.getMinutes())+":"+pad(now.getSeconds());
  var ny=nextNY(),ann=nextAnn();
  var tail="（本机时间） · 距 MGWT 开放 "+leftDays(OPEN)+" 天 · 距周年庆 "+leftDays(ann)+" 天"+(ny?" · 距拜年祭 "+leftDays(ny)+" 天":"");
  [].forEach.call(document.querySelectorAll(".foot-clock"),function(sp){
    sp.textContent="页面时间基准："+line+tail;
  });

  var od=$("mgwtOpenDate");if(od)od.textContent=fmtOpen();
  var os=document.querySelectorAll(".open-stamp");
  for(var i=0;i<os.length;i++)os[i].textContent=OPEN.getFullYear()+" / "+pad(OPEN.getMonth()+1)+" / "+pad(OPEN.getDate())+" "+pad(OPEN.getHours())+":00 · "+cnWeek(OPEN);

  var ests=[].slice.call(document.querySelectorAll(".est, .nf-line")).filter(function(el){
    return el.className.indexOf("est")>=0 || el.textContent.indexOf("EST")>=0;});

  for(var j=0;j<ests.length;j++){
    var d=Math.floor((new Date()-EST)/86400000);
    var estTxt="EST. "+EST.getFullYear()+" / "+pad(EST.getMonth()+1)+" / "+pad(EST.getDate())+" · 已成立 "+d+" 天";
    ests[j].textContent=(ests[j].className.indexOf("nf-line")>=0)?estTxt:("日光工作室 · "+estTxt);
  }
}
paintClock();
setInterval(paintClock,1000);

/* ---------------- 规则册 ---------------- */
[].forEach.call(document.querySelectorAll(".rules-wrap"),function(w){
  var btn=w.querySelector(".rb-toggle");
  if(btn){
    btn.setAttribute("data-open","0");
    btn.addEventListener("click",function(){
      var opened=btn.getAttribute("data-open")==="1";
      [].forEach.call(w.querySelectorAll(".rb-i"),function(d){d.open=!opened;});
      btn.setAttribute("data-open",opened?"0":"1");
      btn.textContent=opened?"展开全部":"收起全部";
    });
  }
  [].forEach.call(w.querySelectorAll(".rb-nav a"),function(a){
    a.addEventListener("click",function(e){
      e.preventDefault();
      var d=document.getElementById(a.getAttribute("data-rb"));
      if(d){d.open=true;d.scrollIntoView({behavior:"smooth",block:"start"});}
    });
  });
});

/* ---------------- 公告弹窗 ---------------- */
var DATA=null;
try{DATA=JSON.parse($("docData").textContent);}catch(e){DATA=null;}
var ANN={};
if(DATA&&DATA.ann)for(var k=0;k<DATA.ann.length;k++)ANN[DATA.ann[k].key]=DATA.ann[k];
var ORDER=["mgwt","ba","crs","tech","rtl","cod"];
var dlg=$("dlg"),dTitle=$("dlgTitle"),dBody=$("dlgBody");
function esc(t){return String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");}
var dlgTimer=0,dlgClosing=false;
function openDoc(key,src,prect){
  var a=ANN[key];if(!a||!dlg)return;
  clearTimeout(dlgTimer);dlgClosing=false;
  dTitle.textContent=a.title;
  var h="";
  if(a.lead&&a.lead.length)h+='<p class="dlg-lead">'+a.lead.map(esc).join("<br>")+'</p>';
  a.points.forEach(function(p){
    h+="<h3>"+esc(p.t)+"</h3>"+p.ps.map(function(x){return "<p>"+esc(x)+"</p>";}).join("");
  });
  dBody.innerHTML=h;dBody.scrollTop=0;
  /* 重播入场动画：先清空状态，再强制一次回流 */
  dlg.classList.remove("in","out");
  dlg.classList.add("on");
  /* 从被点击的那张轮播图位置“长出”成文档，桌面端更连贯 */
  var box=dlg.querySelector(".dlg-box"),fx=0,fy=34,fs=.93;
  if(box&&src&&!window.RL_MB){
    box.style.transform="none";
    var r=box.getBoundingClientRect(),sr=(prect&&prect.height>0)?prect:src.getBoundingClientRect();
    if(r.height>0&&sr.height>0){
      fs=Math.max(.52,Math.min(1,sr.height/r.height));
      fx=(sr.left+sr.width/2)-(r.left+r.width/2);
      fy=(sr.top+sr.height/2)-(r.top+r.height/2);
    }
    box.style.transform="";
    box.style.setProperty("--fx",fx.toFixed(1)+"px");
    box.style.setProperty("--fy",fy.toFixed(1)+"px");
    box.style.setProperty("--fs",fs.toFixed(3));
  }
  void box.offsetWidth;
  /* 先让起始态真正落地一帧，否则 display:none 切回 flex 时过渡不会触发 */
  requestAnimationFrame(function(){requestAnimationFrame(function(){
    dlg.classList.add("in");
  });});
  dlg.setAttribute("aria-hidden","false");
  document.body.style.overflow="hidden";
}
function closeDoc(){
  if(!dlg||!dlg.classList.contains("on")||dlgClosing)return;
  dlgClosing=true;
  dlg.classList.remove("in");
  dlg.classList.add("out");
  dlg.setAttribute("aria-hidden","true");
  document.body.style.overflow="";
  dlgTimer=setTimeout(function(){
    dlg.classList.remove("on","out");
    dlgClosing=false;
  },300);
}
if(dlg){
  $("dlgX").addEventListener("click",closeDoc);
  $("dlgOk").addEventListener("click",closeDoc);
  dlg.addEventListener("click",function(e){if(e.target===dlg)closeDoc();});
  document.addEventListener("keydown",function(e){if(e.key==="Escape"&&dlg.classList.contains("on"))closeDoc();});
  [].forEach.call(document.querySelectorAll("#carFrame .slide"),function(sl,i){
    var key=ORDER[i];if(!key)return;
    sl.style.cursor="pointer";
    sl.setAttribute("title","点击查看公告全文");
    if(!sl.querySelector(".slide-doc")){
      var b=document.createElement("span");b.className="slide-doc";b.textContent="点击查看全文";sl.appendChild(b);
    }
    /* 点击前置反馈：先按下回弹、提亮，再长出公告文档 */
    var pressR=null,openT=null,relT=null;
    function down(){if(!sl.classList.contains("on"))return;pressR=sl.getBoundingClientRect();sl.classList.add("press");}
    function up(){sl.classList.remove("press");clearTimeout(relT);relT=setTimeout(function(){pressR=null;},420);}
    sl.addEventListener("pointerdown",function(e){
      if(e.target.closest&&e.target.closest("a,button"))return;
      clearTimeout(openT);down();
    },{passive:true});
    ["pointerup","pointercancel","pointerleave","pointerout"].forEach(function(ev){
      sl.addEventListener(ev,function(){up();},{passive:true});
    });
    sl.addEventListener("click",function(e){
      if(e.target.closest&&e.target.closest("a,button")){up();return;}   /* CTA 链接保持跳转 */
      var sr=pressR||sl.getBoundingClientRect();
      sl.classList.remove("press");
      clearTimeout(openT);
      openT=setTimeout(function(){openDoc(key,sl,sr);pressR=null;},145);
    });
  });
}

/* ---------------- 加载层 ---------------- */
var ldr=$("ldr"),fill=$("ldFill"),pct=$("ldPct"),stepEl=$("ldStep");
if(ldr){
  document.body.style.overflow="hidden";
  var imgs=[].slice.call(document.querySelectorAll("img[data-image]"));
  var total=imgs.length||1,loaded=0,t0=Date.now(),finished=false;
  imgs.forEach(function(im){
    var hit=false;
    function done(){if(hit)return;hit=true;loaded++;}
    if(im.complete&&im.naturalWidth>0){done();return;}
    im.addEventListener("load",done,{once:true});
    im.addEventListener("error",done,{once:true});
  });
  function label(p){
    if(p<22)return "载入界面结构…";
    if(p<48)return "读取分区与规则…";
    if(p<76)return "载入插画与素材…";
    if(p<99)return "校验本机时间基准…";
    return "就绪";
  }
  function finish(){
    if(finished)return;finished=true;
    fill.style.width="100%";pct.textContent="100%";stepEl.textContent="就绪";
    setTimeout(function(){
      ldr.classList.add("off");
      document.body.style.overflow="";
      setTimeout(function(){ldr.style.display="none";},700);
    },420);
  }
  var ticker=setInterval(function(){
    var elapsed=Date.now()-t0;
    var ramp=Math.min(92,elapsed/16);
    var real=loaded/total*100;
    var p=Math.min(real,ramp);
    if(loaded>=total&&ramp>=92)p=100;
    if(elapsed>6500)p=100;
    fill.style.width=p.toFixed(1)+"%";
    pct.textContent=Math.floor(p)+"%";
    stepEl.textContent=label(p);
    if(p>=100){clearInterval(ticker);finish();}
  },80);
  window.addEventListener("load",function(){
    setTimeout(function(){
      if(!finished){loaded=total;}
    },300);
  });
}

/* 轮播图片点击热区：保证图片层也能触发（部分浏览器 pointer-events） */
})();
;
/* SECTION: rl-music —— 分区配乐 · 歌词同步 · 声浪可视化 */
(function(){
"use strict";
if(window.RLMX)return;
var LYR={la:[[7.98,"shi-des 死亡之审"],[9.77,"haug gement 就此开庭"],[11.38,"prIz'u' jeen 罪名之矛头"],[13.13,"ievil JIO 皆指向魔女"],[14.55,"WAirTell Iz'u i・zana-vited 关押魔女的牢狱 没于黑暗中"],[18.04,"DaRk rai LowhEll oF sent-ky 而我则被 受邀至此"],[21.41,"mayCtION N'o horMELT S~ond' MEif oF blasTOac 造物的赞声 生命的奏乐"],[26.41,"Coa Tain Sar-gedy 法庭上的悲剧 就此拉开序幕"],[41.40,"pray・lee 祈祷吧"],[42.24,"pray・lee 祈祷吧"],[43.13,"litt JIO N'o Guil-me 为那少女的罪孽"],[48.16,"pray・lee 祈祷吧"],[49.01,"pray・lee 祈祷吧"],[49.87,"zanCrue N'o sinRuit 为那残酷的真相"],[56.56,"GE-mon Iz'u Oqun 大门已为你敞开"],[59.94,"Ada mu・Yon Jiell 面向无尽的地狱"],[61.97,"kee’on 别止步"],[62.73,"kee’on 别止步"],[64.18,"ieyWOO 「有耶无耶」"],[65.12,"LaVI 法之恶魔"],[65.95,"LaVI 法之恶魔"],[66.75,"To-ya-ya 桀骜今宵"],[68.32,"MEif N'o showroof 就连生命的证明也"],[69.94,"CraeyTA’ 陷入疯狂"],[70.63,"Vani・tA 溺于浮华"],[71.37,"LEA 来吧"],[71.83,"DArime 罪中堕落"],[72.73,"DArime 罪中堕落"],[73.51,"To-ya-ya 迷途今夜"],[75.11,"zanfession N'o Toim 忏悔之时"],[76.47,"itsWA 即是"],[77.29,"FineNd 终焉"],[78.58,"LaVI 法之恶魔"],[79.44,"LaVI 法之恶魔"],[80.28,"To-ya-ya 桀骜今宵"],[81.87,"shi-des N'o Jus-tom 就连死亡的此瞬也"],[83.50,"CraeyTA’ 陷入疯狂"],[84.19,"Vani・tA 溺于浮华"],[84.98,"LEA 来吧"],[85.36,"DArime 罪中堕落"],[86.21,"DArime 罪中堕落"],[87.03,"To-ya-ya 迷途今夜"],[88.59,"PyusenS'e N'o yu-Range Iz'u RacDA-m 将无辜的亡灵 深锁狱中"],[91.99,"rAwTell Iz'u to-Bi LaVI 而你将会 化身恶魔"],[94.16,"Syu Tain! 休庭！"],[109.50,"prIz' jeen Iz'u KeI・tion KeI・tion 罪人之狱 警钟 长鸣"],[112.82,"litt JIO Iz'u SaiＶＩ SaiＶＩ 少女乃是 恶魔 之身"],[116.23,"merc・lee Iz'u Vani・tA Vani・tA 表面慈悲 实则 虚荣"],[119.63,"sent-ky Iz'u dEs・lee dEs・lee 现将魔女 判处 死刑"],[136.37,"madRazy senty-hungment 深陷疯狂的 魔女之审唷"],[156.72,"kee’on 别止步"],[157.59,"shi-des Toim 死亡的时针"],[160.54,"ieyWOO 「有耶无耶」"],[161.37,"LaVI 法之恶魔"],[162.24,"LaVI 法之恶魔"],[163.09,"To-ya-ya 桀骜今宵"],[164.65,"MEif N'o showroof 就连生命的证明也"],[166.24,"CraeyTA’ 陷入疯狂"],[166.90,"Vani・tA 溺于浮华"],[167.71,"LEA 来吧"],[168.16,"DArime 罪中堕落"],[169.02,"DArime 罪中堕落"],[169.80,"To-ya-ya 迷途今夜"],[171.37,"zanfession N'o Toim 忏悔之时"],[172.70,"itsWA 即是"],[173.69,"FineNd 终焉"],[174.89,"LaVI 法之恶魔"],[175.80,"LaVI 法之恶魔"],[176.60,"To-ya-ya 桀骜今宵"],[178.14,"shi-des N'o Jus-tom 就连死亡的此瞬也"],[179.79,"CraeyTA’ 陷入疯狂"],[180.43,"Vani・tA 溺于浮华"],[181.19,"LEA 来吧"],[181.66,"DArime 罪中堕落"],[182.43,"DArime 罪中堕落"],[183.30,"To-ya-ya 迷途今夜"],[184.93,"PyusenS'e N'o yu-Range Iz'u RacDA-m 将无辜的亡灵 深锁狱中"],[188.41,"Za-**rk 处刑"],[190.04,"(Ha　lalala…)"],[194.74,"LEA 来吧"],[195.19,"DArime 罪中堕落"],[196.08,"DArime 罪中堕落"],[196.90,"To-ya-ya 迷途今夜"],[198.47,"PyusenS'e N'o yu-Range Iz'u RacDA-m 无辜的亡灵 在牢狱中哀嚎"],[201.95,"rAwTell Iz'u to-Bi LaVI 而你将会 化身为恶魔"],[204.09,"Syu Tain! 休庭！"],[205.36,"LaVI Iz'u to-Bi Za-**rk 恶魔将会 被推上断头台"],[207.39,"FineNd 终焉"],[231.00,"shi-des 死亡之审"],[232.78,"haug gement 就此开庭"],[234.53,"prIz'u' jeen 罪名之矛头"],[236.24,"ievil JIO 皆指向魔女"]],cod1:[[25.67,"要穿过多少长夜的黑"],[29.8,"冲锋或迂回"],[31.17,"何为后退"],[32.46,"我们学不会"],[36.57,"哪怕还要破多少重围"],[40.7,"也会挺直背"],[42.04,"拍落满身灰"],[43.42,"重回那对垒"],[45.92,"热浪 吞噬冰霜"],[50.92,"汹涌而上 将斗志点亮"],[56.59,"如光 凌空而降"],[61.07,"是勇气的模样 挺起无畏胸膛"],[68.06,"就让我们去战向生命的每一场风浪"],[73.28,"再痛又怎样"],[74.73,"我不怕败场"],[76.09,"只怕自弃而离场"],[78.53,"就让我们去写下生命的每一刻疯狂"],[84.15,"让我迎着伤"],[85.59,"跃向那战场"],[86.9,"绽放成一道荣光"],[89.59,"挥热泪一行"],[91.09,"刻热血一章"],[92.42,"致此生不枉"],[114.4,"热浪 吞噬冰霜"],[119.06,"汹涌而上 将斗志点亮"],[124.98,"如光 凌空而降"],[129.37,"是勇气的模样 挺起无畏胸膛"],[135.96,"就让我们去战向生命的每一场风浪"],[141.41,"再痛又怎样"],[142.84,"我不怕败场"],[144.24,"只怕自弃而离场"],[146.62,"就让我们去写下生命的每一刻疯狂"],[152.31,"让我迎着伤"],[153.72,"跃向那战场"],[155.12,"绽放成一道荣光"],[157.81,"挥热泪一行"],[159.12,"刻热血一章"],[160.4,"致此生不枉"],[193.56,"就让我们去战向生命的每一场风浪"],[198.65,"荆棘和风霜"],[200.06,"硝烟和火光"],[201.47,"打不倒我的倔强"],[203.81,"就让我们去写下生命的每一刻疯狂"],[209.56,"赴使命而上"],[210.95,"迎召唤去闯"],[212.43,"奔向那一道荣光"],[215.09,"挥热泪一行"],[216.45,"刻热血一章"],[217.7,"我此生不枉"]],cod2:[[10.08,"深红的帷幕展开"],[12.34,"渲染天空之外"],[14.73,"刀锋上从容姿态"],[17.17,"一触即发的子弹"],[19.14,"(Yeah)"],[21.87,"烈焰灼烧在我指尖"],[23.96,"(Yeah）"],[26.69,"姓名从硝烟中浮现"],[29.14,"下一步万丈深渊"],[31.67,"共进退携手向前"],[33.92,"坠落与重生更迭"],[36.97,"故事永不终结"],[39.15,"Ace"],[39.67,"使命刻上胸膛"],[42.02,"信念排山覆浪"],[45.32,"黎明在黑夜的下一秒"],[48.92,"号角声响彻云霄"],[51.39,"生命在此刻闪耀"],[55.25,"成 败 之 上"],[67.54,"渴望极限的味道"],[69.95,"纵使山巅陡峭"],[72.35,"命运握紧在手掌"],[74.72,"强者永不枯萎"],[79.54,"阴霾终会被击碎"],[81.62,"(Yeah)"],[84.34,"光荣由我捍卫"],[86.76,"下一步万丈深渊"],[89.12,"共进退携手向前"],[91.52,"坠落与重生更迭"],[94.61,"故事永不终结"],[96.7,"Ace"],[97.34,"使命刻上胸膛"],[99.64,"信念排山覆浪"],[102.93,"黎明在黑夜的下一秒"],[106.53,"号角声响彻云霄"],[108.86,"生命在此刻闪耀"],[112.79,"成 败 之 上"],[125.76,"世界的重量"],[128.18,"倾倒在肩膀"],[130.61,"遍体鳞伤后"],[132.93,"依然面向曙光"],[135.4,"荣辱同在路上"],[137.75,"要逆风生长"],[142.62,"我势不可挡"],[152.21,"(我势不可挡)"],[153.96,"Ace"],[154.84,"使命刻上胸膛"],[157.21,"信念排山覆浪"],[160.54,"黎明在黑夜的下一秒"],[164.13,"号角声响彻云霄"],[166.52,"生命在此刻闪耀"],[170.46,"成 败 之 上"]],cod3:[[14.0,"黑夜在蔓延"],[16.19,"烟霾阻碍视线"],[18.87,"火焰 穿过硝烟揭开试炼"],[25.87,"希望不断沦陷"],[28.85,"绝望侵略每瞬间"],[31.96,"未来是否还可见"],[37.63,"畏惧填满脑海不肯退让"],[40.71,"束手无策的反抗刻画着迷茫"],[46.17,"在跌宕中寻方向"],[49.17,"不退让"],[51.75,"纵然躯壳遍体鳞伤"],[55.13,"仍要将黑夜点亮"],[58.21,"由我重塑新篇章"],[64.2,"对抗 不被命运阻挡"],[70.64,"让枷锁被时间埋葬"],[76.42,"未来 在废墟之中会迎来盛开"],[84.79,"不会让命运安排"],[94.84,"守护那信仰"],[97.2,"挡命运的锋芒"],[99.81,"穿过 宿命围困下的迷茫"],[106.93,"曙光终会浮现"],[109.89,"希望深藏在心间"],[112.85,"相信未来还可见"],[118.17,"对抗 不被命运阻挡"],[124.62,"让枷锁被时间埋葬"],[130.37,"未来 在废墟之中会盛放不败"],[138.86,"不愿再重来"],[142.55,"让 不会熄灭的信仰"],[148.5,"将 灰烬重燃起希望"],[154.37,"终将 在废墟之上将曙光点亮"],[162.75,"点亮那命运方向"],[172.21,"We seek"],[178.25,"Retrieve"],[184.28,"Believe and relieve"]],dys:[[15.92,"反乌托邦中的争夺"],[17.87,"把愿望敲碎成粉末"],[19.8,"心灵也被挂上门锁"],[21.89,"看不清灯火"],[23.55,"但我还想做些什么"],[25.82,"其实还想要说很多"],[27.83,"请你等等我"],[29.78,"请你等等我"],[32.14,"两块五的签字笔"],[33.96,"东拼西凑的词句"],[35.9,"妄想用它拯救你"],[37.85,"顺便拯救我自己"],[39.39,"只因为"],[40.74,"你那渴望自由的心脏"],[41.93,"困在一张没空隙的网"],[43.92,"我们的周围并非没光亮"],[45.92,"只是太耀眼将我们灼伤"],[47.93,"在这个世界难免会迷茫"],[49.97,"但别再把小刀带在身上"],[51.92,"至少我还在为你而歌唱"],[53.93,"在黑暗漫长的反乌托邦"],[55.97,"即便我们都在这黑暗漫长的反乌托邦"],[72.06,"忍着想要挣脱的生活"],[73.89,"做出不想做的承诺"],[75.93,"列车上坐错站的乘客"],[77.93,"困惑着沉默"],[79.56,"但我还想做些什么"],[81.87,"其实还想要说很多"],[83.84,"请你等等我"],[85.79,"请你等等我"],[88.02,"发着光的半平米"],[89.87,"胡乱哼唱的旋律"],[91.95,"但是还想拯救你"],[93.93,"同时拯救我自己"],[95.4,"就请你"],[96.75,"放心大胆更妄为肆意"],[97.95,"迈步向前别害怕失去"],[99.93,"没有犯下任何错的你"],[102.0,"在我心里只用做自己"],[103.92,"这段胡乱拼凑的词语"],[106.22,"如果伤到你也请你忘记"],[107.93,"但若你又找不到意义"],[110.34,"希望这首歌能被记起"],[113.88,"活下去"],[117.9,"活下去"],[121.85,"活下去"],[125.9,"活下去"],[129.93,"在这反乌托邦里"]]};
var MARK="data:image/webp;base64,UklGRiJGAABXRUJQVlA4WAoAAAAQAAAAYwIAtQAAQUxQSD0RAAABlyAQIBTw32siIhLP8+Dttq2qtm3bEhBQQBD+/6+trQql5EK1D12PENF/WpDtVLWtGb34YLkRA4QkoOd+Lv+/Ldk3DLnp1wvatOP92l5bS+8XWovqDQu3l+uIUltrzb5gx16w2L61rF+wSM2/XevePni2V1n3P2H/x7W++YPzCcv5u/5lmK/w8ZrAbftQ0Eb96pXrU76KrX8HzvU3G+vQPojP2BJ+tD9KyZnfu+P2h3V5xMEa9tRa+0U1f/7D/pydelT+XpKxTv2S1vcPj9pcuaitfdP+O0v5Q33eHooXCutvRI/tD/5x26/U4q4HivsNnWBrlrA+Yw1KJ7qdPYIbnH/al7GlXWmbugz59n2Vx07u7GzkPLBwrbV1aHda3njVHv0oKGfP3oHdfOhoLMpK6jcPf4SKMcuSGpyKRnur9a3wT/7nOw3O9y1d+4cGUVHcqtoXzuUNIDPCxuPW0nrkMTb4t8Dv1g/igwZf7piCYBZoq/54/SYpdAZnoNWuIv+JdAlfhKP1SIMf4TqsHFGvXJKk3oPtr0Rsg+geZ623jWZD0Ncm/2VYl8VlOU3cpRfcRbrUy+vjxzlYKRFadCvaBbKFYbF5D46NJMNUBgd2AakyfQmYr4FO7tIik8wCIzrCopiKD0LTvF2Tnp5/yKkgj324geXRbv1blrcADOPAiLBjjzslY38LdHKV4dq2DTcScEN36t0XYAL18XhLgECYg1nhh+o7YIPnjgUtdexThDXuxzfgIigX//HGmZ0G+Xk0d61KXxAondo4+m5Y29fYtVubbs8dwAkRSBvpMGyjRQuDGzSPfskgkdGHRiBP1/5e94cMH16N3WVRf56OhrJx7EaPsXUSNUrSc79MRncE1kYhw/C1JHZa8lMPAl6VN+7fOq+6KRu24G9AhIrXaPijkg5Eakje8I87uLqWiUeo6Xu2Fl8B1qsnrqeLIqxm/bebLsnyEPrhi7Ah5upPnS2hx/Mn3wkgPu9lWfDTbOs1Nh5ZREd6f9JIgk1mYMFhitQLYGTAqITjScaK8m07H/bi5PySqBsBJx087ThSmzqsmbbsy6Pe+A0eS7QNg9M928c8w7b44mOlKYQNTJH8lmwuS6NRhfy5x73IgxgBdDC/IotKjUGbwhx8Q5bQeLSBPALej6WvkiNVpadXiHTbt2PRXbfvxS2pUDY2yOxYL8dyEnS+Bd/rWB/0UkScsM0SG8ldLVFkw7QuC+On+8O+/C55bPzmdAJp9tQyy1sRS/lGdew21m4H1IBqnvRrwzJ+aR2ofhNMlwi/prZ9AUayoLVkWy+kVX6r63jqDt46bEg+v+ZpL00iPDmO4vt4YHu2ZtH64W8a5OJBDpGuncMDLEOFetS2efx5To/3W3s3jBBJ/ZbH6GQErRc9bt53GEPuG8J/0r8Qrt8KNMqO8f6Uw1nycOY3YUNVxBCooa5uLfwI7Wkvkf0j21uhHQQ3cAnJuyaOmX/aByHnM9oksfqBFiWRjGLL8hJsdKd0lH+3dQ6UQ897I3KN8N4ISQD9IaFxrJ1bn/YSqFo3Bw6JpSP0NywteNqdDkdU+8p3DFLs+4L3sT30eZG38flZvuph7SrqvP4vHai76nQY4rEJaEsdBV/+kv/af4zRK3q1bk97cGQK+x+FEKJduRy7+iN9US41h7vqdPQd0sSOAfrG4bPR/lMEam9gCgp2A1nf4twcs3Gg7Qw9KP6/Bdbc8HQcYVE8z667fK7HIIOUVH3P9tY18GL2ryoRWxOiwJ08+B7VUqOxA/NMxahN7k4KeQJAclba/kW9PCmygLlQzN39+6fcgJX0ZLOx9LQoqC6XeBjvrvo1TY7WUfodYaitui/57w+q0264C3e5yR7nVq9is8AkH1V8qiN9R+E0S7vRM00teums5cpdalYJIPwCb9rbe+BFAFSdfLpRFD3oGeVFfcv60yklu74galmx++JhvR/sTZQ40vK9zWbeBu82r2bWecv09ZzZWotY3nTiuKErV1EU5v52X6sdWNDXTp9+0vDbzLK2sM7Mm/Xu4GXD3FcsEUJzX4qSwRXTtDbNY8RoZjGc5xAni73+Y/aP0WQo45bmplC/n/064IQ6IRyh+M8c6ruMPYH6d7vP2K0NynTw38w14c5oTOhPxY535DEoC806n+9rVYNmo59pd6G1Uv+c2EsTxsLCfl9Wqy891qB0xtnwg7xp+8XhhvS+ShiRZ6RQtzVg3fV1iEr18+wu7NT/QhMpWbMSTmboq3ho1mvx15ojWun1i/SQwEW5z031u/r6efybVl4nNDI+LiXz0hg4fL+6uNfzi2o9PL1bncsnYfk4W6s57cRxlMdZLyzZpz+RMzqFPabP/p+IHV31f1QEZCeU9K3yG+t8pZsdHEhWMKPeoIfYcs9s+crmckEaDCuB94427334kP+ibT/IfsjbhxyZ9mAZzywdMeYhlbg7TgXlg7+Q1an7L7OL2zU9q/cMqSV0KYVA/K4AGtkPCe1HrFeIZyH20guBphQxI6M7RKi5BwVJf2cZ0GZONMUkISVUEOrunQilF/12yIIM+8mdDUAJ/2tsc94dUbBzFL87xpUtspQxCuqPkgC53C9uYRnBc+UZTHkC5hFa+c7LG3q6QBx18jqIuqFoA+t9N+zXfvT66Jb+CBQhrCi2kfOqq4q76m4OnmMWWIV05CObggQamhy3XVvA8LwO4ixVygn1yabcEEactJnRNvHa4NxlFzRt3E+1IWjhCqyFx6i/pRWaYnIIrulHiUZi1TrLlIdMo6Wwr2LVLSeD6w1IHPWCVtzIrP/Xv/OjsQMooCpCoXAyLAxgIgnanaCxOQquSBJ7MfarY1wxgj5T69SCziiVwZ3jcCPkmMxahJjUimKFjR9AfF6m4twR29EMyLAHshjoyhuGEjmJwkxAbRL9/qOItyZ/XfprRgFzm2KZswvAo5wqDUKNwGl6TumhcSwPjUIfQuYD7/E4VkPZIFgbGeoQ8dZkcWftszNU69ogaO1n9ptmeRNxUqQQx0Qtm46+0lpWpe3FkKSV+s6PkIk8BBInM2bfjbGLutRl9j+pUfdLvAfB8hhNqNe9yILnTYT1Zdu5mTHJ4dRkaWWJkycjk3aF0UbsBJ6S7763K0zl7LffDCfDggXnb7V5YOZxJlIcr1w/FmFAvFPUQN6FS72ctV9Xa6R6NPPkHyGBNUyEwkFig9PuuImwCm8zv2LgMu2XIVTRC9S2oLz0mHlK/7/LDPtCg0SoxcMkPjyI1dM9uQhziQ1+yjEqkWkbKIZcRReQ/vFkdKFbq9e0fSgS9zk53JV9qyUCZoPBPMOZPD3GULB2uJFBlX847cUBMa5OOSrdciVx3SmjmGJmyexpQSZCjIGkdeDPUcYRxFex50jZkgaPSVmxeZC7GWo3FQTrBLeqU8z6pTAkTQvSDkbyVUi+bKCrduud43oHRGyCj3GW1WJwstiQhcyNxMhokGGqzDdi2PL5y9LDw2D2q6H2YEDlYiNF6qZ7nDpI9S6zThYunP2CRACGGGtNEdA1oftiow6jptyAAtsWArWVNQWjb8P8unvTO1cz7UagFbEw2ZC3nS8isHWHwzznYcWtBqRFYkHISMF8ujsrYZTYSCl95d4vvcfLeAyxm9mWzhw3FVZOHQ+V9HhMN0GVPuEwqKhRcwSZSJDvSJlACAP5fc6W1AaUMQzjKXTFAY0d1i0RntPt48IdiMSrczDhLyh+2R6DDA3iSkMit7KJNk7gQ/WbSik1NkTo+gyXx7ynhgBkixiLytZCm1zHk5VeVoKTBDb6BNqicLjYGPGIfBXdZrFf9RknXRLHwC3GHjQ9YmjIHkr7GqM2pBNoW5gkUK7Re5SqYoxLgXpParp5cXOv1U9g7pIIldiI4VN8f8Eh8Z6VnsmJ65gDitYrDozGlxp7LmRGh2rpgZX9UlWjnzwsDEZUXKgRYFLrTOvSpgHJ8ZsuBewgl5NDtn7X9Aoq9iTCdZDtaBTMXD2Tx4ber0YpGZZZQav2cjyO9KHwTfvxoRAD9dODWbx5kotvayvKBgm2r7FZr59R9uiVsIZDnjv2iUmvxu2zJQCmhR7uGgAqzDpDh7MwwZH2vVDsqkVjB/pNld6trDwBRWi//mzsk404AF2VPXG4NSQ0p54ya2LEXmpDiODOkc9LKaYZTNfr1HxPeYCDlwg1ECMZ5hDY57dOhYjGtFCpmbBLw/fTRH60Wiy2aHjQM+zoPNTInaJAJkw/FW6cxptfr5Mr3RlChYu9YnEoyHxWDbMfybXvLnpl0p33plHYmAUnc5EhzzD/bOzMTzL9BRW/9GvwvGiBlRWMErGB7snJ2nDpeXt0Sku2zOcXZrUtiDbtChibD1BigwR23FV2/swHVLHVcKowQhfEYPS+6fIKpSnCNgp7zURh9VXuNbYM6ljZfBOxl5Ujbpmd0dYrtuKf6jXUtKxtwZArHtfplAfC82O6FJm5wzTZvuPjJIk+bNWF3/SHViZZT0bATvbC4gDNYS+DKT0KF7uGUuJxnikkApUPpSNG5+lhLxmaXUXcXmyFTjdFDEcruoVfvQCbMJZel7HmqGLMaXCixg9QC0aUmIZ/mOr4XSF8UhYxEBxjUH7XtgCAp5QUCiZaNaXa89By0GzvZWqMq3rQr+k1c5rgLSmFFiaApDNBbAXEyX/wlDa1sooGABqiB8wz4UDue1LHEjNiOFJ0MhinSOp+FZ46WHfuMACE6fvxJuKI0hkPUAd4IqzQ2KGRADnTGsJrdaMm25jYmnguDxNt6N9EX6FYMapZMdtCEd9XCAgIjqssIsmtNRwpXui4UMq5Mu3doXFUbySt6iD/ldKZpKkmlz2/aqXpwh9bnFGdUmQQQgK3akSUz2O2MAHHD0CQAOqFNFdsYbKQd/3utDIRU7qWHbJ2n+VxUFs5jiP+pf1K1/uIMeR1FImmk1sXBASqRrmaXs0cm9y8WUSF3SbaMf1VVp3MSpJwqUmtCU/zoIehCt9VGxwZE5uUAdY5pyj6LGvWbvGoIn5fnFCCwVCZmP/yUHPIWNGJD0C5QqtZhYcAXBrRID5+oNHO1wWPBoGRs/aIhxmDjW0TmNq4IH6Mk3X1A1Hf2aqUrB2eo1vywCa24mOjGYEuimfxfbKIvDOwzTOWnPyfTRqK6DE5lOUPsVZWdGej9oCuGrCiMDhZQtEMqPAwDwsXY+wGXt4vE72hd9YpG0G21kN4lMkhbCMlpCYARxq1zJHmp4AWti1IKGrwHBnnmbjcT/ObJbAsCFm41ETZM4143qOw4b9nRk6Cnm38AByMTug0oT6FX4vPe9eEFa7td2kpwjCeeuF9axBrqv4J4WfyJkIDaBCcBaYIb/ennOc1QbvIFYXnQG0MjjS8VY8fO/7rBuaIXcX3FziWieBnmyNorNlymdLGiiKJz86wE5/6lY8irlUSUINOvX8yHHKsMHjve5xk30pu1c2u3anK6Dcq5NtYtLjqUNM50jGdMPwQEmMDZBjBzGZbQIP7tvE5sAti4/d9JO+vGnm9TmFMKRiYT3+jI+MYwk8QOnnbAhhzfSjNOptSLlmAzkeLVdQH7fXjJoOhiLXhRZxLyPpCxmI4bWzOQ82iOOf6HJ/JzPCrQuSb08M8yrhqeQYtUWYwZOIyZiPDoj2F9hPLCAkTWwFtC2DM9S0rgfWW96PkL6r1q0TV62R154UuaTiOI9dWS/KU9ZMQs+XzkuKcj6jH7axWJqfWSj6O8n1/Hcq5HLm1XKtThuMRobNNR8qllFqv822NZuBKKeeSc2R66IXH9A9emfQTd9WPfKVIXN4uCq0191qhL869Yv8/1N+v1b9hx1RrSb9hoXrDzvvlBUPSb1ho36/VNv2KHVvesHB5w0L1gkHlVyxc3jDoNwz7G7Ya9Yph+R9tWgAAVlA4IL40AAAQuQCdASpkArYAPhkKhEGhBKp5XQQAYSxt34ljDTij+XuYHcb83+Q7ZihPR/xm/dP/F/KfUn5f/Wvx7/P/9t/l/kV/gPwA74Pn/Gk8k/Iv6n/Vf18/v///+q/+T/wf5Z/JL9Nf6r3AP4R/Ef6h/Z/75/uP7r//+9B/Zv+P/t/1V+AH9H/tX+q/wH7ufOZ+Gfua/rP+v/ID5AP45/RPv6/6PgP/uv7Av8x/2H/7/9fu0/6//of6/9//o7/ZP/m/5L9+P+h9in8w/uP+5/PH5AP//7Yv8A///Ek/2j8RPeT3YfXfxo/uHka+Z/tX47fvJ/j/jB/xvG/0j/y/T/+UfaT8f/gf2p/u/7J/L/+4/KfzZ+Vn+P6gX47/Nv8b/b/27/vXwc/Wdm3sH+j/7/qEevv0//P/4j9r/9j+1ntd/6Xoj9hv2A+AD+R/0H/J/2/9y/8T///ob/V+Dt9T/yf7T/AD/JP67/uf8x+V/0h/xH/N/wH+2/Zr2d/lX+I/7P+r/e//M/YL/Iv6R/tP7x/n/+//lf///8Pur9g37U/+z3LP2B/8H5/lq5EPpH0j4N8+Z47MjuR1Q4WMgbP1J2PpH0j6R9I+kfSPpH0j6Ok9VFmoZiw0jgs/AQwNeo5t1sX7b82+cbMUhnxYJ/teW89gwgYQMIGEDCBhAwgYQMIFT+KK8qTzZOJSRAFvlvxd6GywZS/ue41TD1ngdqlIP0TW4IclyMN6eMscn9ZEA+fCosH9D+h/Q/of0P6H9D+cFoTSBBMifnel5b8zPPJ77KwO/CKuJdxQsEIkorH1nrDoJEH4fPxB3t4T5yfHjAI22ajZRso2UbKNlGyjZRso2UHULfloC3swlex7UF89C036ykbg1sZrG5qk698eqt2n4AUmde6ESiE5W/PYh8dmidGNOkfSPpH0j6RyyOx0TC21XC4HyaSkZTLMSOgvFZ/If2mo2OR2ZEpiKAoDyA3kAjd5wE6FzII4BtmlNFJBxgK2ft+Sub9iioFDLf0hyhinxiA/6Sz2M6PHw1GyjYsuT7o+KB2O5KUR76B2JTCHlJu7FbeJgHMf5Cf+JOI8IrHKsNoRHRBWb9BR0V8WXugKAZSAz1pCjcK2/r+1/6p7h5oJvssQAcL/153cDPglICGBZB0ND0QnuWX7SIOn2e5sGIVErtT0B0SYee+MfcDPXkXQNynSKoqjcYhNa03ab8UYG3ihTW9Uto62xSgl+5sfIq3JcBCdum3QAAeKOK++WHuD9suo1QQWTzQCUSGlNfF7lYn/nVancnBDH56bQVviH1TE+DlkcRxYytA2/aWEJOByn0k+SHFTzRszKLiSYIZzSiyyshcVf7A4eksq4Ly3xAeUwIS4aZ0pF2pcydu1ejQB60gqZxAJvIEa6WsxsqeJpOSZI9+qCxRIOBe3fNNlHJB3pFsdPirbUcicdwkXfsAKsBpoRe5M4Hi8OpDeMWt+zODvGrVIAAsNnJXyAX7JA7LAFjTFz0edLWX0I7xwd2Xd4LlI/98GoqUwLr+i7NkvK/nFuK2wbQapXEEe5DWsiFf8aya5XO6Vq9nGItwMwe+L0gvKN5bl1WQrJIymLktZX7xakRzQBfwsPZbLXRS0vce8cUCK8dZ5Bvjxvs3dCSIpOqoJO1TwtF4/5pJFd9IWRJTW21N7FSgpPfROq4srbY9lbYiK2rmFdYqWGq8gEja5qROj7k3WGAbQFqcXNrg8xS2t8t6GAhyNo5A7NKiYbYuZ5nHlPm54ZrDdfpN1HQcINALOmE7j0qGOtgB2rpzjL0r7CSUGXxthuGYfkNEezp3Ym/nrzdbuS4UW1kafncOr8EIY/e62cOIe1HdbrDAshYaokULwdwCak/sKcjrkR2DBijw9i9E4W5D5HwwNg2vMhyXHHSmIMcrB9LnP96/Ccnh4oTkF4M/mX4GrcIiQEjASMBAuIfkdf7pRxcHpqNlGuHqymaaaaaaaaaaaaaaaaaaaaaRgAP72g3hwRQY+lZoyg1Fr/ff0xVAQAMi0v9hlERwiWi9VEgz5RgLANs0oxW5VMOX+9aBoErjyJ2GjAL1SlXR09NWptCjnAQcAORkQUFjai6rvGMfpJlVFjzU0xs446MVkT1CJbZjH/AC7QeQSUtRZnRMWXuCO+gRGs4scp9WJxvBP/xMNtYE+efsgtFN7U16yCBP23+yO5usGIwacJAjWf448xNanIkioKgBzVSvTfHxD1qE3SSeDvcCE3TB4yH5I0spigAdTyeuuk0a7IAksc/3pNGuFmgk1NTq/RVsrp4ZzYKLg9f+Rcs2RxEcBtoXfKWNGBDrz0vpl2ALxyTFyhe+qBVmgB5CTRqbDR2Llh3TZCQmN+s/z1+9r6pvrD71FNWErqmLxTNH4CXv4ujho3/zRdnDp+xoFSeJjeKhipe/iqaKj39cPzVnZS8iQvZ+4bjQx7VoNsMa+eqdnSs02O5yGvWty5JGPm8uQ0C8NVgNnG70IefwmwRlvV7P+TZYXB+Xh9p363t1SH73dRhxjzzuY6NYshj3ycya8X5MdPE5TO1E572Qzy1vSBIvepVxbhUIOej6MYRXLDtFVuRn0Vl4CB5pDJzMoaP2DRHLCzThWn6YAqoxfk+Kp4+IZCOogdGQLekFjbmy5bYaCmy21BbUuqlWdCrdZeA8kd/iOxSbIpnK+/cDZcbnVHQyZlpCIotMR5TfeUYNbz7GOrUoNyuDn4u0puIJH4ZBpLQuIu0KBIgUtb4oc9W/W4/kcTXi3mY+hWV4C+yCa+JVDqie8k1NvCbmBZy6/zAZH5xTjbdKYJBFcaQDYRGd5VsOhP+rCStbV0tPzEAAHHzhy4KZUJh+xGeuX6VMg7Y9m7AauzrXYyeYGEUVxMWqUafLwc93zrJoJKWCZli2k47NHg3gybygHcLCHfkwRvqaRtA5OnwTBOQZxEL1nNNlifaI/NnBbF/FhmBV4FwRGPxXEd4ycAth/2vvoC/l3CDUlvDKUTODkWbYf+eN0DYo9JxIHoj5VY31ne/Jrtj4KjvvWUBS/ywngsCYi7AX/+eKOeYulJT364qTty7zYcBj/W6dvKio0dYKPj7KfMpnhb2npmxzqw+5pSqwXzw+Squnj42wDq30h1ILa2jf1vy5P1k2jZXPAt++aLesBYGKqQ+wNZAQKvLRs0n7brJnCGWrFQpc14QZVtjoKLk7fUuydt+2BK0RZH+cWTihOalycf/TbE0s8RhZqgrzecmumG/E0I/w2Ut8EjPuJZxlfdui1ZuL1sdFt2ANAlKKwA8I4IJnjWqgD8aTwyXPeARWQcx/Aa6ehtNnuax1rxC+bd9zwagHJbb+qrjV8ckId+0FT+nUVCktpqKvQkO1tBV3tXJ8Ce296WTqyVfppxY8WE4LxtkE9GW3hM3d7ngBFU7IhjA4ADgjbiKrat/GdllJV6J3VOLKAsY+CTvWdJ5asryXFvLJ3KTRYIlCbj8mWdOMBmsZ3/20W0glqzRKIbpYdNcrNQrJGkDKxWFSjfV56eojTXCQ9ArtsoyzSqbnXc6SVxKNedjIafynD5MiYIbXNpm0gf5iWQmdqex1wzcODQPC1YbfPqvq+D/zDBrfh66HAnBB/06AlCdnS8/od4aPsddjDbsP0MGD1rp4lVcYQFUnwzQQ3lGEkX9o0GUnGN3sBzMvhQuBmJn4s2GrfX1FuVyRV9AcZP4sHCtqQmkZrNAPDswHevtMJ4iPXxBftNLd2mAKAAA4tAUQ6FSXpaKITI/XaKtsfGviYy6eS9Qgz1fGFQhiMYwEEbsxj28DGni6Zx0v86tNrSCtBXujPagGgPYx042uR9QP5LwLmTEAZWirpEgnlWYAdRh+fTQu4s1m+c5fvf4CgHSuXsRmMDN+I7m0mS9D+t1CjSECBO3LgcGrQUl3wi1UCchHEVjagAOCJFOW5DQeKAYBYPMs2sHpWgGcQ8UukuAAcT7VX1RrHzvPsxjMxY2xtiDOZFtNCZDdEDC7EoyTbDOaBVs+jDCT4swY13W3y6FBlyp9j/SP/4kmUgOhhBuxVVCgzMiU+e0e3K0ogrCv9xF+Kxsdf+HUzUZfaloH7IM+7VhdSV9MX1xQ37veEWHMPDAhhqPL+NPfb6NJ9omdzbEfF9TLFa0iKPxwT6NaXojHCGznXFKzUUJVjmLh+G8ZElmtSGEMOpjynwLYRkNYOtG2aASlAtoXwxpp9I7WF1NDmOwGqov+n5hHnyjyRtrKd7LLyH7vkl+FzDVIwGZyKjy9RvIvr2USssLVtuXZM69s90M8gxumooF8+LoRc4XiBVpslbWRFcwiwNk3z8a6YedzGrdPq1uAqGG03N2cLdlG6jq2zQJAM4JNOt89u02xUmcZ29cAykSEVbXcS4+sptL/8NaOLg/uaRhW8V83XCfvhmpS6qEWDIat83mbc8yTDwPbd7vfzdmyRJpfpIq3TROjnDCsdoLeVy5O/dV07ChKndVJ23ucUnUq/umz/4AD/yoX8INIvThOTh1CyWx95ITqdnyQ9O5FcSkSKuZzOacYkSWpUKHhl5sxQVV49cfirDNPRnBu4ubMfwXlABe+E6FeAM/20rfYOfMa5c3B713vCfXUD52u4ts0uX3fbTldYqjO2StuP46rhNFJKPkMu/3w09omNh/GfzoYsZIp/q3zMYZ3ljkJoK1vj0BgvENtpa0PCcE4tCwyHh3uCuUfsTVHv9e6AnmnhbgDnXeZV0nZpYqBocAkzmHov3cPVLOSE1es9lgAkJEfCYBY7V0Vw1Aa/NP24K4mOcBGAhPP+xtixM1mq0kb6OMzAcpA9XQ0yum9sMCpB24haxK1bolVszMhHtLcd+5fg4N2maUHa/9G8h4gy0J3l82wTetB8DgCowq8JkAzA0fJMk1LUGqXGJLiovs36QcbtRAd7Eb+Dqcxz8C1xu/KtVIVTKU2d08ej6DDvLmjab/U1uQ8U3++4bhWD0d0RNYgu67yQ0vg2BT0gbVvFgK6HMwdfL68tE5J3aaQmf4uW+UBmszNv9zJQ/NQMledLxRMNfX4qq0iZL5jcWrMm/Tfx+GMKSPhcF2YOapgbsRvneLhb1NXDDd/4n1xl7oh3YkG9k9rytJq2Dp2b1Fb8wxZDWYPdiWW9h1zbBPPPZFzEYAFFf37I5HtVAwuFmLLCkY1Bh9mKL2hkIf6/ykFSQ502sDEDDqHMSWWmPlq6NAjIyPLNPsSF+sS/Nj5QMD5Pb1Z3yA9QJbPRPVUKQ+PgKU1ls23QTtIqtI5HZZbfkD0KkgrXCg2RZHY+TQewO833DpqMxZY8kMLhZoM1BTFfsEpatBoMiO2ZnXDijyp8U/tY+2HMFbHMtmLMqSVrr8SlEEuH8Hw3MSSk8jahguhp4dVjwUKIClFKRzMkga+wxCLzqo8Sl6LKogiJ4E+YHWmdKIknF3LPG+Gtojd9z/xexTA9lvEfe8DnDC85w/KT6sua83Jkhmt6i0AC55/Xz2c46ZW/U1UK/gtSIf5jeUBCXlFrk9Ky12WxVm6Rdpd8FH9o58lb8pucbqdL8QvLt8ZxV/y1+jiN0Y0usPEnut9rMd9D6+uB0AVsYYCcO8+DeCoIG9XK9xxRmOYyZwJBCcwraL6hT7Mno4OXqNrifgjvsQYzOjtx+akHCj+tuxKNZBAtYSa770ldSOf+NvMzjX2ERgwXZ5PWkyham6Oo7xYaija4VJvZtUMlmKIzowTPlwZYcH46sUIDUclCe1dFi0UIyV+TaFLp7YK4WVt89PZi/yyN+uXyNpTv2EpbF3d2Au9y+DsCeHF/DfsmWLdC64WFjHR7IxUz2V00iquzwSkdgxPlSqiFUyUrVs559UTEg19HW/gVpqzEdakVzBfpFcR7ZDiBiWoohlo+LF4B25r8GkRU6Zr7b7R+98Pc78bSWeOjD75fG+uH8w/Qbg7I3y0lr6TXD41Z5P2rnlG1qKuB9KuXBRsWStwWE/uc1SBwNiuX4uCej3ORpvtrVQBOC19YrDoymOntrL/meIwhoDQDDdmN3Kd4OkCNz889Y6l4k7+xb2cvdlFNHkVUdpGSOrov9WcxzPvdmf8Pbe48jZ8/3tbnH83qvfcvybxOXIYi7XE25tixeOc0SvwjyJH4mA8FWda/6LGKzlHJy740fqeInBxhe3cFSopZXJIiFM3g0oAdR5GWW82QpM2b71cwjWlI7PUOl5E3ZBao+ze09hOuj3oOViYns83LlH/juk8+qc6PWrIeZQxigAITptpPyBrzVgziBFjGtt1B46GVuFHic7fvL5hYSxOT8bE7Ll5yyxvKfgdDf5ZCqLKHVauhjazm76KZ/aIxHyWPmQRIK2n6tcC6DavewCyUJTArsb2TS9NToFbJ6ElkCMkyNAeG0tmoOl+KytHL8TejFrkjM6NDs+z4O4IVtBMiu0ecnpb8bTz582iD0LDK1jaFKGz0ZIcjIlPZ73Ioi5XLYdsOmZYFaieCCfV8pvZcPbpoiUuUMiMS1Y496ArxgQJAa2joCoF4Nl/RiKeV/REsJb02vnXQ2cH3ejpSfqru/WtlmDNBaxKv6NsU2lmH588xlJXfLUfz4LCcfS2ldkPisLG0PuoT+YN9X5YeoQxF0LlijUqtNqpIzo5wqOyWhnBrn0//0LMGkaUcbpjZLMdscdTRy+Sb0er5kC01ftwQER2cH9mIKUZJRDRTeNdKxx6IZKdPa7rbw1jdCZ63R4oeqzI/wbDqyihq4OrXEsG/Zv23CYCoJNenKPIS2G/cAtQTaJAopiszvh5Z3p/P965MfdkOtSC+b2ZppMtlruA8B9tuHo7rCRucGNv4L8NUS4DGij5vg7GzxFZ3yE7bT88VRX+rvVDbmUyWqh71tdUABjPb2hIwqL4FP4RtX7oUD+cJ1XGLlnY2D3wy20LN3raaVrNCcXdVkG3py2Ywn1b4QsBot7/4w1nbZ9Kz35ML85OWombQsBBb3Stkb71orCKM/qFHYfSpUXNJNIV1yLAh12j5bjrFxssYXkg2mslaDt9xnnLBli6osKaSVdd8hVyhdOL3Ti/IrpewizmcQSGjOeq3k+UacA+PXFI0Ka4BC8zIW9zAvJ7/FbpjWIXfliIlre/+nfER0/8qkhHoUIIMyguhAqo0lmi+4Mtsy8tsteMcMv9xigPHXSIdPL7do39JyRquqjREmBu8zFjf6EZuPmqYfpagncwVFiboMPfgfhTzkdlD/kRBGoONHSG2E/izw5MSLG9u99Xk+CPuTrA1C8X3UcFJO6jhvUk9ArR766HSO5TcN2BCpBtM/40gC8AHd0Mf1IyvxjouCvXx6/qlX0PX86YNuxZWiVwPUm2BERiML03TALhzoeBFxlcID7441jvUgoQBV8KjAVVQKXNapL4oNbiwlP+YxVIGhEQ5J1zyjyAQgn86a89XvUHUpne+yW0IkT/uwcJxttnGCLDiF8jziIC2xarsMSRJOkzUmGCIGwOe7NNO43oDZJtosyeexUg8q3uonYV8yEjDJQAKjc8o3FvXBJwwy3TxqcFWkK18ccpcgNnvUSeACCtGEorG702uWvQXg4hYtmaOsTV2p4sjlD+uXtsAZ4vfcrNOVLLovefFFUirQAU0CVm66jNpC4mDzq2jGEzTlVSck2kHYEbSykAZF2OWOTnPCBLJyoVQw2Kl3RP+XMZIagvLnexFleDJjekwP/cRHDZIJH8CcLT30vOxYMy8QgXudOeh6UcLomDPBg0D7RuyktwYviOLa74Pm3/2uHgAXxiPAYpZxk4YR+wBVLB0204rrQ25ck0lINXPRRRzDxGIouJv3LThsCzfuUfq/EKbQZZAl2jWkyGQjAk//6eBLaRxCse0XgJzsKApm0nX04fxXhSaCXjZRq0F4d50ucL9irLTr1QSWwD0En6hcU+IBo7d1gPSH1P2hYwPGZ0MVFUrfoQj0p8ss3ToC4GIgXRlc3kngcYYOa9TVbLHb6qgKd38HMlQ9NwaWBX1Rg4yqRp5x/W0ivFUyF2xwUoL5QCT0ou+SYf30anYbr1zjEtlar6MpdiCzbBFw7Bz2QasjJ9KwHRJ+OhHRJbwNFqzRdsXyqHmGKtLB3uzEbV3R323cgvRF2BIw/v+xOaEps5AxgjO0WYYoW+VPf2Y/qDvQ1eAfO9JJMU3qEkYCY88bxMo7Hdv1pl9z8P0vqOwHT5CWLQCIzum/LcRdtFUFwC5X78FwAvjJXSroR9hbF2G8Rp9T0vZa81Ypg8948d6vybgOd696G7WmbHIlL91J8WH6YQl6j7nHjPfRm5GITRr483vZGPTSZr6NEPsgJip7nh8OP0iSII1+DCl6UuD+IvvF9i6tHqSjK6QetyrEJNh7vGstOTRH5q+PcZ8EI/LYNpALX75fFfPkm47lbcwru7WvX0OcviTAI4fGmduYx+4oxDU54X/BnIgxDo0RCPK3UQA7bmFJcSAVi8AQs7jBOkSsstgeIxgzwi1NqHQIecqTJQs6frDFKQoWGbm3YCniIV/ImvYhmP05+XLHy5ldBsCkJphJ3Qwis+OQUw5BY0LfKXgWox7kRe8rKJZHjATdAc6QY9R7cE9lFKz6g7izWwqtZHK3KiIDoXqjwiTdft9T6CV5/dp11+eD9NI0ALH8nKpMKVy0tMuR8GgrUTiQ2BcDvj7CvL2FVWYujcJcXuvPd90H1viqqDa1kBwUcdbVwohRaTGoPn/JHNs4f3HYclreFV+rAGwqh4yif0NYxVjjqnoaSXnkGprzM7CGNJQUKiaDpXbTkwurRGGDiRviQsNo11l7vg7Fa4cln+KrB2y8UG2/cT7o2g8fTRzLIkWbTDnjsEJ+R73TGb0hWnMZ3KWqV0hAhr+Mk2FOOnSGyEuTuw2wfanSiWYAdY/VphTeTkfDMa1Fc467se3G1w3MiQv2ek3kSPIeyNyUVDWiduj2LOWR4axBv14a3KWnbRRDZ6HsUAzGnKMjKlB00MmFG4/6V8qhoW8WeMF69IDiPYtIXWznLkPiU9utAo8AutkCP6AGi1ifGyea8VQqFFzEAnak0+wFS+kCM5DTJMZG7eAVRpvhGVrCCGvFzBDaMxxuDju7XA4U01fIbYVJiuA1oPAZASvfh9PpXDU55rVInbZh4zpHY0Xs0Ph5QbOryhr9qNHTXgkOXpccW/NQhEKSQTepncaB57DFQy4xpq5cBRCbESvLgZKR60//T9t2Ciuu+euGVpsr9PkyFlkprft0N1Sq/xQeWLob6bR0VPbfaxYhZFcqRqhisGbPdZP8SceCOsKH/1RR7CtcjHHMOYQ63iusz4GkDMssF0wC0Hrwxdd7fMTf7l4rlg6U/Z2ORvNoElVg1lmOnTpor4HkOBgTD+fSleNkykIAtoqRq8Kw4AovD0gF+kkVSnehqxqL8zGnTe8ItCNJnAm2VYBWf2zZLU40WB6fGqjkhOLz29hSjwYv8OOSR1YTXRmYFvyy0d8qN6ZT0DEGbrk16zmKfP4BRs5RmFe9M9Zisokx8o+U5EnNVCCGmrjmwl+4yuHo+njoPc6GG0cdrpkjriiKZgyxI3XPZw27dCri70M78I6iGGjc9zZSwD87EsZLz+xIJiIRhh13RVy4K/BppNhywmnG+QKzZn+jzP/rnC8P0dibWVG3G3svc3qfXaSLSuF5hGfjj7e+/1bYrqHoxzFRBC1DAd+UnFLS30p4A894mQkTjrb0adyaosYfluqY+JTzN840ybwZ7aOTkWKqMfAr7ZFQsP60/ZmSS56yxsf6sJCQFYbYVHb0IVFevOpDfkQ0BBW8DXshF2jTq9cFbUfdx7ENzMnsdo0e60Z0v+DzCi5dhY1pOJfDCn+sHZtcIyOMBHObh0MFlZxwDB0gj8E+TpivPjJGuPPYPCEJctK7miX+MVyh1uDLkYHLUXAgL2yGQWd/Jhlwr8tMFoQU88VY7SKql+PGI/zU/nJvbNzQqcK6FVSJtgMw2RLeTfQ53jQkDfmMYGklMBis/TSp1q6M8p4dd9nxjPQsbbon/6TR+Um0Tl6DrRrnryDT31fWXMh/tNFfihvFLK5DRwIirwsm/O788lWmajqLBwR+2OsKvfoNQ98MmBhdIScButK8GyCwqlCgG7Y1G38SgqNjnTOQpbeYo9r5fkbwdP7b909CPk0/HQKHf5xXvLgXlbQ2syjqx0kn17qVrVN+v1SCn7LU6j4WcGyY1szrLBqFFRbA0zGrFX62Gjlm90FHTzhwrKh9qtSPSZn9SM133/xBYOHuJNVlUDJP6phxLAd5clGRsXgjnwO2zWbdNTju9Gex/hoViBlLFaoP1/bMupVBMAvBweV7fi46YaL5Zqv71LIJ6G+uq+jilsBP6+QhaN7Gjkxb+dYEoTJXpeTEo+qhhjFCGFVcinUsKd6ZKpSlu0+hfSzX6kCCg74lv1acbyg5yVz0mXbjdVxvof6INSYWIX7reRDLHth1VfZMk2kc3UZaIhMwD3htNby30lBwVMjKbF+we+I4O85vJL0XK37D+A089+6FShRO43rjZG4XTAewHwCffSrEJnniuA3AHbKCm8LL6z+lQyPkL02h8sb1ErzSFEW65GwHU7ucwR8RTv/CeP48e3QBGCSrIJnqf9D4flrKh8WeqL6dDdWMuGsQypUTU7WKFiiTI2QgP0vVG8LH7/ypWHm9gVHQp7mk/H6i2mOjC59AFIugBPpqISdG3EBe29DWWdbzqTscHyIQyOCrslOPEKavUOh8umJLoDfg7c23zLTom2vhmB5+Rf/7AOy9xf9m9fmPGe1v+tMHb6Y2Ekdmz4u6QcyX/Pu51Jsoc82FSK9gLNroJz9xCTeAF5SRNZyN5J3G41Ujl1qPRZveOq2rnUR13M2TFsg29N4+7iZqq6nA8Ex1T9REi1WPdB3/cOy8JOAyKBvqb7jcM7Ib4KqkViP5Gzx/ehJbsL0FHczZeFljYx8/b1t+N3dr9gkpoouxVOuSNduD5EMOlaky1L3G7MvCV7FnuoaouHsUMa4K4Y05+M4My1x89qspFVPRYPgzL1qrnSRHiLeKfCvB1hnd13hKKufzeJPzF9F1zw41mVkQ26xa34GY+S0tLl6MkOda5mE4akp6D0UULkHQTjL3sk2QZKIe2nadhEaS/pQQc72nMjlTbFiTUyVH2LvG/uJDligRz3h3hAVHobaS/8FBDshfJGdFfiF4MOUTPCNBjE+6qq7RW+HBd7BeFeSwN3sNZm9w/jBmRuWVQNds2I2scXjePOEpHHBuwjZBVu4cd6QcLLmfWSbboDooL6mGGrXUmOn7RnQ5hlT45rgMyqFntm0dKBnLCAxMKO/mprSJH4AvING1OSoPaSFVK2j1wl3Lr8yUApcmhHdCZLeQFbVjVE+WVbV+XhDBhF8B/h/LiS1LcALHS6WcDYCRZuQ39NGH4t2ajVti43CYCvlwd7LpZaAOEIz54f7ofQX6oZ+HTBfxpjX0eJR/nKTxFrmKZHzy2sWxtfoSLuBiuLlv897sTcvN6lx+EKx3KBqaKJ2POoJST4YYtfooJT+UdwChhH9Zu7T0oCwBin622BtR7df9Re7ANQpyxfz0MWlnT5GdWu6qJWTD5Ys5bhwkhvAfbvvLUMXrFH0hX3+CLFqYoyMYgNKtdVHlGqLMSjpShHyLhyIgDqJArvroPbsmmGWOQU18uR6Hn0pgMFhvGgxU5pShR237VfRaLyoANDTID53dHqKx6yvnpWtGac+G0DMnmck5Ehnbp2cvg9NpQ0KQ0LmDQ6PuFkXee31CrbwzefHYAWycY46BidOwXK+47UJdj7qnb0hiQwWfHMbaQl6ZnUSCZLvLaUMBRoJuUKtc8EDAscaM/Ke4mB/jUi41VbxosV6SVbfTy/8wliHN2LYP+51it8zjiOsS2A7KGYFxXC0uSVZ4B7Bsg4ad93rTrBJWt1RxpxMdQR4Rnffadj1djtTuUmEWF4CceW+eVMRFltwgNAq60RzuifASaFpYZdhl3jJezFMjDhkGWm62s0ZyiTRSAHGmKHkmTcL2V4aVzDCA7lNNoVsvz///styGb25dfUpW8BAUmiAwomQhQX2FepH48uhK0HgDC/zrR4QwHYkhfJcfYsqnrtwOYHgGDwatmaWNYDbB+Lj7MFsPd4lJ/HGiA2ZEFWg3Slw7g5CDw4aDQ+tx4vwNWxvKCJrnucmYTf/GS+0GI7DtcedmHJLhum5EKdfKvyb4+MapzcAQXBbM2vEAcv9hoTDdcZeMF9cKtr5a6/S0KoIJJ2CVRMCrjro8d2nX5eKZDIxfrtSff6RBpbthe3H2J7anCtDs/6MWGgGrlbXCUWSCv5ZMzld6Ad32frkKGoQp4WXtFPLzUJyir+i3QTyYBOwVyYBN/YITOVecorTkqZ8USdiZmEQfeU0kX+7Uwoo2uHZ8t6sD1rZFKZxt3E6jqYLlr25KTvwjSh4sLI0jr2KGHH4SkJn1Gv9yNW815mJVshL1bDDw/Y49ZhTIz4Vd/ubdqPlKKOzq9uVExeuuX8xivIm4pij6+HCB4hh1dIU/mMV0CAyKxjM53JDhYE1S/kT1g7gcFPTCGAveoccpCJ22N9HmKgP56E0FayMxg8fvQ8GTruHCX0BqHQajturfSymrCyqw7MrbKYb2J6jEeoHxLuOBhI44vL3K0SOmeJAkmJVFOmW5CJWqDK7s8ODZE7X6NPnNePuoMg+2RyGacwO1ffVd4eHbBDxDmxXf7+gp/31pHDn+D7e3m5w4ozbGF17/PXrt9HZMzu667CxxIs86E6mH09vsDV39oj/L2hUqwVmuLdC71hP0aMczjHCLU7rjEPuFfN95VdN6sNHrnpxqjKlNnoiCMYGd0YiQ9A/543Q1UytBUYGXBy7KMWxaznAj9w9uwdBkI2jCHf4MkzCYU6PD35RW+xhU3qZa6uAyliw0hsvmTuEDqhcVuOOTu3nS6C1AILgjkEI+X18myf0GtY0m61fiwlqt3JZ/2sVFLFJ5CsXhpPegDhkwAl6/FO7/Z5z3Y+OGuwlnigl42ob7WIuVqYWidZQoNtBanP2NtFIT8yLfCr1iYcRylWoY9tmTSfdMq7LU8ffWo77CIsZivK1/fIblsiZz9e1dZPa7BdjizwyIG6YJWrqRHxhUxEKV/NPkhVPJVb1uGCh87umo0Lvtqpr1aVJf8s1nl4N2lN/VfMOH8Vksesr8tozT9nJ5v6zLvuoJIkhoIBNjudHFCPsQoobQ3LydDVyxa+4JgyRm9dyHCLmH5/0I+cDM1pMpXssDG9NVWQcioAiS1zhlveFNA0kVrJj5avLvEWb5dtR/uM80ipqURpD2e+lqq7mK0EKBQWLUi+zzVaPXxV4HhwI8ftoQvncGaWtF/VUZXV3WmQd6dzcS8K8jAt2fa4blMl8k/YiTZKbJTiNkFDkXS+jBWLs4QpQZwTZwRukaBNg/M8unR/40kkHwV02FX5SKUzLCbbBdD8C+zX6zUZpZjkZl+lQIoga5wu53VWSJq8jCcs4KV4JJJbuG+yDPONMyttyzX3SvDj1RzGVghqLyD8ShjS/45SaRDrDFVJwPz91r+f07/biAKU6Ka03VBCLqMCTdI+flfMFFFjMNJXLkWhf3GvzHPHKyAZU1IE+A/Gs3HUe2tAfEmYTXCthfoh4p8EUKPs9qZ0PB7IMho3vR+JmAfMqwBmCV1ihKhTSMB8+0+/MPNJ/ce0ENN5UuvmNiwW2thiLOJS8QH10LZGShyMx6K8D+h3axgDyIR8kQ3XA45r+nqaRtRmvy0FXW8QE8so2+ZO8mHynhoOODirTK4lot1m+ALUL3IuhJWuV74z/f8X2QiZuIKTYg5OT4mbDFLfaSkZgbK2+bTDH/o4mINKeeEhtbknIKflY6iBGyLHnAy4mmvHF/FCNXBpZjsePU5cFA6bTo0qtq6OY7vfRfqhsuDytaFJEngFGshjniRul358ejA7Voi/ZTdrN3NsNQ1qk4TxRuySIGrqwvOg8l59NsPz79FjwSAjFz1IBwxYy6bcUZMw8+AIpG4M1+pv1VLpRZcex3NTh16HoEkjupDOyxlO2pbaBF+JZGnjhSzB3EzXc0X2vkhhpbjxXNr0AW2vW7w78TSohzgOQT8SQOk7BTC2EDLwb+ehAnOuy/qgn50AeZZONpQk00t7/ezm/+K2CdNZyqI9ZcjSZMbaMIp6ZPSCjTCgMr9PQCh3ptX//lIfkRAkALuL5WTr1UrI5eF3j3fLyZ0+Qsu5/Yews86+QtuPSTss3ge7eLcvChCTv24WKpiZINcmy513usDuCFQil5xt2S4arDME4ycOYr3NzlnN32ME7DxS3PsZ3Ze1S84VF37nfNETruLDwOHEfG9GaUX04u5yEO8YDxYsle1/Dn86DoJvB190gkM8DsQltygcTjz2E9SmLSg0k7jdVfggvd1oFT1xgjbftVwUc07Yw4+AhV/wQbqnjv52vihlpby8uogevU+f1iX+FbskaI6lv8kIteO3uIMzjR8vOm7gvdNIqrkZs+AUbxoLNuyyGfMrepdQo0MgEzN0YuOeIr2aVvl/TcsdKmf5cMEOb6B5FdoiCrM/95N3Swk7NahUjcwAqyoRiedW7LaOpOxgM4HA5CAai8svQUk8pWhuXhSF6Qr5eeZS7JU72rrBKdVUP4YXq8Mnb3HczhcgWeztZuyNZ2uUc8O+ZtCqlJ/tBk+FZkn6RxBLCuHzWWHdOy4gbIdI4LetMIx82bf9DOLHfGbG6QFA9ZbhFCWgqQftQtNyGStt78+dat4qnRXmQQ1KhntvQf+fBmsePVbEYcjezVMqn/rnJN0LYU6Gf0lY+48XD65xmmw/HUEyn5MYGYq3IBaad0cG9b38SrCfyTV05eZBQq94tgz0ghZrlbqLjR1gAIOFLMxJC+/2aT5Gzo4FW7f5gXid2hdv8TWWZtcNcRgxcAguowx+ynmyt/Cg/UH3HsY9fgymnpt3v9nGeeXKcg5q10tFc+uGDlaPw+ckJfonLu2J+URsol9mHS7hVqRSNJzT7n3YzQpnlXAY9CTQh9aTXe4ZxzoDgNLBzDrVwhslaAXuxdfHoW0jBNDi99HXsOEsLAE10doOvJwSgdeifaNOMDmoxPRHZ0GgoLDsqxtYPgpz/FRkxmtMvuF03UMsDirDGBeZrX4sX8H57t8drPoeztuuthvHJpuscnXuG7vk0xN7mONsQ8fyrsnjHyrYa/D8DvoGSxs478m6+5NLPxMjpHFNOSvjvtrkh69vwaCwPIZ1excmCf3jWd161xy+UuAISntEE9eQfxOH0X5XVOcMBIbs3nMMaRzYtGi9BPoJey2CD/SAkfdTUrHd87d734V06johY704TaDk4RkZTwOt0SSFCYL2LaYCXJmpaTiutiZYA/JMEkcvZEu1eXOzn6qlJS74lhjgSnOiPAXhIjuaIChsFWpZmFUZv5bkpBnpF5QzkHMACgkT/tinNvJ60O7JsT2RL0sOyTzOYD03Y/9mRQQ3uVUKD9uLbSN1Jcod3GNm8rxeyMpID2eDMyOGWp75fC+JZEXF1YxYOszWDjCGADgRFs0OnwDADy/npAk7iM4XGFJogt/sYLDHuXnqCvf5V/OLW1FMUMGXPFucFYI2YmPXcJriRI4Fm+LH0HkwHJHMfK/NEF9DvWGYebowHErr6/XT43g6IVIth3C+q8m8UvE0K9rTOmGzlwV9S5e0sCCNcijBhZSYaNy67RBEghw9HSf/UAi+eoGI1lOlLL5f0oVWplhRa/bD4hYmJKB+E6xd2QlJzz0f1FdlQhIqCpYfiG0BtsKIoiDYSp7Ewd6MbiemHSlUVZI2Q/37ZLg31kY8nw0cqzgNyxVn1WYhWRibbKoZl+x8oY0JVfpm5A++f/lXhB7xtn/FZq+H0Ewe9uMQgcuSQ5lAIXI1abgGdRTquPrToQRr8IvzOtQN8mnEn6LE5RXucmQdrQei/om9BGWhT0d+WfQ0ybomBZ9B7rMcrPYnBbihcjq7q6j4Qn43O/hg61R4vfC2+gzCpdbxwQVDw2RmVlhXYoa3TX+umm7/Ldkc6Hbhm4HXUiv874oehDNNj7We/KZZX7v3onVYqJZiBz8W3nLTDLeT9FF4yRQEkt9BwjiVZRz5h3d2R2IErbIpr9RQo5fWWTHyjmvclbSHnSfrl/9jX+zxeCfwm9LWSHPVNVuFZqDPQqpk9azmgHQzVzPq7eyuaqV50TxYxO5q3IZmcQetDvSrWVdkvwGti0/WcFHJarf7YDyTyRLYn9uRTSv8EkM2k9HajxsE//5tbamR9mrvUx7x32/M8PjdQFWYhKZd3//y3JCvn1IA7SUjZKN4b+O2aZ7Q1qjvUOLkloRtSEAgLDD2jHLNWZtvyvgbsY+khByhFLspIp7PVn00CfveUdNwMpvWEAgO7suQZtvtuMtAXZyTE4B9UijNcBCYU+aDOeq/PgFIaYCzoOcSrQOog050rOfuzOy1TXUKk1SYXWdpZwDHXawe/3988nB2IiPAIXT2sqjjE5OYEG8W32RZIz7Kl0SEdntUxSKno+ceIhsIV4op6guEr/wLLARzKfdRSCRTk3W9qkfANn0zwcZa7fCPgUOHCVdfaWTEP/VT3vY6fElbD5cpm1ZaT2THyo+LUBV5fJKpQNfnNmekqZbTNI1uMIm0K2iP+qaPCoqPC7fwcmpxl7/F1ZNfkmetBDLekV3hzrcr9zaGR+L43zkpZTkLlviBqAkWDUvzJVreOC5NqTCvGGap5vclfoPd2joXe/nSYE1HRjuMgB1Evm9A8nsPczCYrNVRPkvSSycuslJzMhXyGxU6gWWSWJyVmyxvkzbHw20Yhs8ycHsZ6Mbo9d7SPUHh7ZHtsR4RVtX3bWPnmbTmhDLsCi1r+Vugdpm//BSU2IJQnSGYnvAdzvfpXdM6ND9iqyJLCshT7BRe10VT2ez6KE89bI5i00RbAoGmQbF85EHA3q7xGkmIeH84OnClumtV110/Pi3cwQjGKQcEBTp+tRms2W/MqnQioKszqSLEzGo94rh0ViLYtMQQ54SwZz7xU2//jqUPy6f0mHcuqwhEtY56j9Z3hXenClerY3Tg1C6S2tZMCysSyCu4ftiJmajyQkh7nGDTEM7+ZX1+YcPLfGBl4wnzfhesSw+7++eR67EOKVhr/2loexDxUPbYu8Dd/Me7T324U3atG/jhTNh805/UTZKpt8aIL2VQ7Zzdc0YFoC2Y4OY1cayFUFUWNPFqfua+d0UNCmSLuYbxfTlwFPPZvr5JUNHqk3Cg74C8FCfapPOexnyx6BpjpsCiaUxUvmoB07JZOCW+nv+q2nFf3ShIbsG46vLBIrSMA1lpl6LQ29ccj3n18MvHGSv9/I2tGVVfb9HhuutdO6/HMIESnhqLcdEn7yH0KbilEklOL/8D7g18UqoFBKkMB73F/QY33s9fJ2eOTIO1VYXofdHhk4EuINo1aIYblqZyZElsyAssNXQqmB1nXvf1eXD0e304dpNIQWuR3iCveGJMnMy2pOabye+w7cw9q/dOw6EozAvekKFBHaIBxfIZLmKFW+2WTzlrEDncnXpR9tMpeLKFpgtC2TVsmP0GahrZVGirCmqWyHwLBIORnsSPO9xucZXy2xdivhOt8Wm7EcIAjOWMxtAh9kEHY5IKR32eljfT7yG/Hygvj5eEEvZUIeiphMhdb+xWUvw1xPj0VjNbx9dVmXz1O0iuf4xbg72SnY18U9heGTegxYdrI0WnQJWUnZFVnN92Pr1R5pcC4QGLojLfQOvGlsxhvSo3hdseMQD2VohFyzG7aRV7wussE9+8RBO/Wj6LgGjIq6BR3YZkkdk/5jVsRchcOZg7gPJl5VV9ryX7EYDo1LNMgEe2O2XpyqEePzIbbBLyxOnDIWLD0KXcu6L6tOgEe/FwEwN+6js5wUQ2HMedkF04BdigdIAb8f3t0RO2A7f+I4L5tK8sXtOH3SIlmPOicbIPT/sljQ0R3xA3bnwhysX5wTqSwsyGR1v2NN8AAAAAGSoAOJV2GoCAXWUENsiyDbBekEqB3yiMnYevIAAAAAA==";
var MB=!!window.RL_MB;

var SEC={
  ba:{name:"蔚蓝档案",c:"#4fc3f7",tracks:[{t:"RE Aoharu",s:"纯音乐 · 无歌词",src:"https://aka.doubaocdn.com/s/WqjxRMjyJM",lrc:null}]},
  cod:{name:"使命召唤",c:"#ff8c3a",tracks:[
    {t:"使命之战",s:"希拉 / 使命召唤手游",src:"https://aka.doubaocdn.com/s/Y95VYY7nyU",lrc:LYR.cod1},
    {t:"成败之上",s:"Lithium Done / 使命召唤手游",src:"https://aka.doubaocdn.com/s/wes1TJRySD",lrc:LYR.cod2},
    {t:"命运征途",s:"汐汉三 / 使命召唤手游",src:"https://aka.doubaocdn.com/s/y6kqQx3IPp",lrc:LYR.cod3}]},
  mgwt:{name:"魔法少女的魔女审判",c:"#e2535f",tracks:[
    {t:"LaVI-Bavellabion",s:"三木谷奈々 · 魔女审判 OST",src:"https://aka.doubaocdn.com/s/145hXoGWTy",lrc:LYR.la}]},
  other:{name:"其它分区",c:"#ff7a18",tracks:[
    {t:"反乌托邦",s:"乌托邦P",src:"https://aka.doubaocdn.com/s/USQkhHY4Q7",lrc:LYR.dys}]}
};
var MAP={ba:"ba",cod:"cod",mgwt:"mgwt",crs:"other",rtl:"other",tech:"other",team:"other"};

/* ---------- 音频图 ---------- */
var el=document.createElement("audio");
el.preload="metadata";el.crossOrigin="anonymous";el.style.display="none";
document.body.appendChild(el);
var ac=null,an=null,fd=null,gain=null,rafOn=false;
function audioInit(){
  if(ac)return true;
  try{
    var AC=window.AudioContext||window.webkitAudioContext;
    if(!AC)return false;
    ac=new AC();
    var src=ac.createMediaElementSource(el);
    an=ac.createAnalyser();an.fftSize=MB?256:512;an.smoothingTimeConstant=.8;
    gain=ac.createGain();gain.gain.value=vol;
    src.connect(an);an.connect(gain);gain.connect(ac.destination);
    fd=new Uint8Array(an.frequencyBinCount);
  }catch(e){ac=null;an=null;return false;}
  return true;
}
var vol=.9,muted=false;

/* ---------- 状态 ---------- */
var cur=null, playing=false, wantPlay=false, posBySrc={}, lastTi={};
var gLast=0;            /* 全站共用进度（秒）：换分区接着放 */
var lyricOff=0;

/* ---------- DOM ---------- */
var mp=document.createElement("div");mp.id="mp";
mp.innerHTML='<div class="pnl">'+
 '<div class="hd"><span class="dot"></span><b>分区曲目</b><span class="grow" style="margin-left:auto;font-size:9px;opacity:.42;letter-spacing:.1em">进入分区自动播放</span></div>'+
 '<div class="list" id="mpList"></div>'+
 '<div class="ctrl"><button class="mb" data-a="prev" title="上一首">⏮</button>'+
 '<button class="mb" data-a="pp" title="播放/暂停" id="mpPP">▶</button>'+
 '<button class="mb" data-a="next" title="下一首">⏭</button>'+
 '<div class="seek" id="mpSeek"><div class="rail"></div><div class="fill" id="mpFill"></div><div class="knob" id="mpKnob"></div></div>'+
 '<span class="tm" id="mpTm">0:00</span></div>'+
 '<div class="cal" id="mpCal"><span>歌词偏移</span><button class="mb" data-a="om">−</button><b id="mpOff">0.0s</b><button class="mb" data-a="op">+</button><button class="mb al" id="mpAlTg">逐句对时</button></div>'+
 '<div class="alb2" id="mpAl"><div class="alhd"><b>逐句对时</b><i id="mpAlCnt">—</i><i id="mpAlNow">—</i></div>'+
 '<p id="mpAlTx">—</p>'+
 '<div class="albt"><button id="mpAlMark">● 打点</button><button id="mpAlUndo">撤销</button><button id="mpAlReset">重置</button><button id="mpAlDone">完成</button></div>'+
 '<i class="alhint">听到这一句开口的瞬间点“打点”，自动播到下一句</i></div>'+
 '</div>'+
 '<div class="pill"><button class="go" id="mpGo">▶</button>'+
 '<div class="meta"><b id="mpT">—</b><span id="mpS"></span></div>'+
 '<button class="tg2" id="mpTg">▲</button>'+
 '<div class="prog" id="mpProg"><i id="mpP"></i></div></div>';
document.body.appendChild(mp);

var lyr=document.createElement("div");lyr.id="lyr";
lyr.innerHTML='<div class="box"><p class="ln cur" id="lyrCur"></p><p class="ln nx" id="lyrNx"></p></div>';
document.body.appendChild(lyr);

var viz=document.createElement("canvas");viz.id="viz";document.body.appendChild(viz);
var vctx=viz.getContext("2d"),vfd=null,vPeak=[],vCol=[80,200,245],vW=0,vH=0,vDpr=1;

function $(id){return document.getElementById(id);}
var mpT=$("mpT"),mpS=$("mpS"),mpP=$("mpP"),mpFill=$("mpFill"),mpKnob=$("mpKnob"),mpTm=$("mpTm"),mpPP=$("mpPP"),mpGo=$("mpGo"),mpProg=$("mpProg"),mpSeek=$("mpSeek"),mpList=$("mpList");

/* ---------- 时间轴工具 ---------- */
function tsec(x){x=Math.max(0,Math.floor(x||0));return Math.floor(x/60)+":"+("0"+(x%60)).slice(-2);}
function idxAt(arr,t){
  var lo=0,hi=arr.length-1,r=-1;
  while(lo<=hi){var m=(lo+hi)>>1;if(arr[m][0]<=t){r=m;lo=m+1;}else hi=m-1;}
  return r;
}
function hex2rgb(h){h=h.replace("#","");return [parseInt(h.substr(0,2),16),parseInt(h.substr(2,2),16),parseInt(h.substr(4,2),16)];}

/* ---------- 播放核心 ---------- */
function setSectionUI(sec,tr){
  mp.style.setProperty("--mc",sec.c);lyr.style.setProperty("--mc",sec.c);
  vCol=hex2rgb(sec.c);
  mpT.textContent=tr?tr.t:"—";
  mpS.textContent=tr?tr.s:"";
  mpList.innerHTML="";
  sec.tracks.forEach(function(t,i){
    var b=document.createElement("button");b.className="tr"+(i===cur.ti?" cur":"");
    b.innerHTML='<span class="eq"><i></i><i></i><i></i></span><span class="nm"><b>'+esc(t.t)+'</b><span>'+esc(t.s)+'</span></span>'+
      (t.lrc?'<span class="tg">歌词</span>':'<span class="tg">纯音乐</span>');
    b.addEventListener("click",function(){load(sec,i,0,true);});
    mpList.appendChild(b);
  });
  var cal=$("mpCal");
  if(cur.tr&&cur.tr.est){cal.classList.add("on");$("mpOff").textContent=lyricOff.toFixed(1)+"s";if(alOn)drawAlign();}
  else cal.classList.remove("on");
}
function esc(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;");}

function load(sec,ti,at,auto){
  cur={sec:sec,ti:ti,tr:sec.tracks[ti],key:sec.tracks[ti].src};
  el.src=cur.tr.src;
  lyricOff=getOff(cur.tr);
  applyTimes(cur.tr);lyrIdx=-2;
  setSectionUI(sec,cur.tr);
  mp.classList.add("on");
  var resume=(at!=null?at:gLast);
  function ready(){
    var d=el.duration||0;
    if(d&&resume>Math.max(3,d-3))resume=0;      /* 下一首比共用进度短 → 从头放 */
    try{el.currentTime=Math.max(0,Math.min(resume,d||resume));}catch(e){}
    if(auto)play();else syncUI();
  }
  if(el.readyState>=1)ready();
  else el.addEventListener("loadedmetadata",ready,{once:true});
  renderLyric(true);
}
function play(){
  audioInit();
  if(ac&&ac.state==="suspended"){try{ac.resume();}catch(e){}}
  wantPlay=true;
  var p;
  try{p=el.play();}catch(e){p=null;}
  if(p&&p.then){p.then(function(){playing=true;syncUI();startLoop();},function(){playing=false;syncUI();needHint();});}
  else{playing=true;syncUI();startLoop();}
}
function pause(){wantPlay=false;try{el.pause();}catch(e){}playing=false;syncUI();}
function needHint(){mpS.textContent="点击播放按钮开始";}
function syncUI(){
  var ic=playing?"❚❚":"▶";
  if(mpPP)mpPP.textContent=ic;if(mpGo)mpGo.textContent=playing?"❚❚":"▶";
  if(playing){viz.classList.add("on");if(cur&&cur.tr&&cur.tr.lrc)lyr.classList.add("on");else lyr.classList.remove("on");}
  else{viz.classList.remove("on");}
}

/* ---------- 进度 ---------- */
function updateProg(){
  var d=el.duration||0,t=el.currentTime||0,pr=d?Math.min(1,t/d):0;
  if(t>0)gLast=t;
  mpF(pr*100);
  mpTm.textContent=tsec(t)+" / "+tsec(d);
  if(playing){lyricTick();}
  if(alOn&&alNow)alNow.textContent="当前 "+tsec(t);
}
function mpF(p){if(mpP)mpP.style.width=p.toFixed(2)+"%";if(mpFill)mpFill.style.width=p.toFixed(2)+"%";if(mpKnob)mpKnob.style.left=p.toFixed(2)+"%";}
function bindSeek(box,wide){
  if(!box)return;
  var drag=false;
  function pos(e){
    var r=box.getBoundingClientRect(),x=(e.touches?e.touches[0].clientX:e.clientX);
    return Math.max(0,Math.min(1,(x-r.left)/r.width));
  }
  function seekTo(e){
    var p=pos(e),d=el.duration||0;
    if(!d)return;
    try{el.currentTime=p*d;}catch(err){}
    mpF(p*100);renderLyric(true);lyricTick(true);
  }
  box.addEventListener("pointerdown",function(e){drag=true;box.classList.add("drag");box.setPointerCapture&&box.setPointerCapture(e.pointerId);seekTo(e);e.preventDefault();},{passive:false});
  box.addEventListener("pointermove",function(e){if(drag)seekTo(e);});
  function up(e){if(!drag)return;drag=false;box.classList.remove("drag");seekTo(e);}
  box.addEventListener("pointerup",up);box.addEventListener("pointercancel",up);
}

/* ---------- 歌词 ---------- */
var lyrIdx=-2,lyrCur=$("lyrCur"),lyrNx=$("lyrNx");
function renderLyric(force){
  var a=(cur&&cur.tr&&cur.tr.lrc)||null;
  if(!a){lyrCur.textContent="";lyrNx.textContent="";lyrNx.classList.remove("in");lyr.classList.remove("on");return;}
  var i=idxAt(a,el.currentTime+lyricOff);
  if(i===lyrIdx&&!force)return;
  lyrIdx=i;
  lyrCur.classList.remove("no");
  if(i<0){lyrCur.textContent=(a[0]&&a[0][1])||"";lyrCur.classList.add("no");lyrCur.style.opacity=".5";lyrCur.classList.remove("in");lyrNx.textContent="";lyrNx.classList.remove("in");return;}
  lyrCur.textContent=a[i][1];
  lyrNx.textContent=(a[i+1]?a[i+1][1]:"");
  lyrCur.style.opacity="";
  lyrCur.classList.add("in");
  if(a[i+1])lyrNx.classList.add("in");else lyrNx.classList.remove("in");
}
function lyricTick(){
  var a=(cur&&cur.tr&&cur.tr.lrc)||null;
  if(!a)return;
  var t=el.currentTime+lyricOff,i=idxAt(a,t);
  if(i!==lyrIdx)renderLyric(true);
  if(i>=0&&a[i]){
    var nx=a[i+1]?a[i+1][0]:a[i][0]+3.2;
    var p=Math.max(0,Math.min(100,(t-a[i][0])/Math.max(.35,nx-a[i][0])*100));
    lyrCur.style.setProperty("--p",p.toFixed(1)+"%");
  }
}

/* ---------- 声浪 ---------- */
function fitViz(){
  var w=viz.clientWidth||300,h=viz.clientHeight||800;
  vDpr=Math.min(window.devicePixelRatio||1,MB?1.5:2);
  viz.width=Math.round(w*vDpr);viz.height=Math.round(h*vDpr);
  vW=viz.width;vH=viz.height;
  vPeak=(function(){var a=[],n=MB?14:26;for(var i=0;i<n;i++)a.push(0);return a;})();
}
var vLast=0;
function drawViz(ts){
  if(!an||!vW)return;
  if(MB&&ts-vLast<30)return;vLast=ts;
  an.getByteFrequencyData(fd);
  vctx.clearRect(0,0,vW,vH);
  var n=MB?14:26,gap=vH*0.82/n,bh=Math.max(2,gap*0.56),maxW=vW*0.94,top=vH*0.09;
  var cnt=an.frequencyBinCount;
  for(var i=0;i<n;i++){
    var f=Math.pow(i/n,.85),idx=Math.floor(2+f*(cnt*0.62));
    var v=Math.min(1,fd[idx]/255*1.75);
    var len=Math.min(maxW,(0.14+1.02*Math.pow(v,0.92))*maxW);
    if(vPeak[i]===undefined)vPeak[i]=0;
    vPeak[i]=Math.max(vPeak[i]-vH*0.012,len);
    var y=top+i*gap+(gap-bh)/2;
    var al=.34+.62*Math.pow(1-i/n,.85);
    var g=vctx.createLinearGradient(vW-len,y,vW,y+bh);
    g.addColorStop(0,"rgba("+vCol[0]+","+vCol[1]+","+vCol[2]+",0)");
    g.addColorStop(.55,"rgba("+vCol[0]+","+vCol[1]+","+vCol[2]+","+(al*.55).toFixed(3)+")");
    g.addColorStop(1,"rgba("+vCol[0]+","+vCol[1]+","+vCol[2]+","+al.toFixed(3)+")");
    vctx.fillStyle=g;
    vctx.fillRect(vW-len,y,len,bh);
    vctx.fillStyle="rgba("+vCol[0]+","+vCol[1]+","+vCol[2]+",.14)";
    vctx.fillRect(vW-vPeak[i],y,bh*0.6,bh);
  }
  /* 低频呼吸光 */
  var bass=(fd[3]+fd[6]+fd[10])/765;
  var g2=vctx.createRadialGradient(vW,vH*0.86,0,vW,vH*0.86,vW*1.25);
  g2.addColorStop(0,"rgba("+vCol[0]+","+vCol[1]+","+vCol[2]+","+(0.13+bass*0.30).toFixed(3)+")");
  g2.addColorStop(1,"rgba("+vCol[0]+","+vCol[1]+","+vCol[2]+",0)");
  vctx.fillStyle=g2;vctx.fillRect(0,vH*0.5,vW,vH*0.5);
}

/* ---------- 主循环 ---------- */
function loop(ts){
  if(!rafOn)return;
  updateProg();
  drawViz(ts);
  requestAnimationFrame(loop);
}
function startLoop(){if(!rafOn){rafOn=true;fitViz();requestAnimationFrame(loop);}}
function stopLoop(){rafOn=false;}

/* ---------- 事件 ---------- */
el.addEventListener("ended",function(){
  if(!cur)return;
  var next=(cur.ti+1)%cur.sec.tracks.length;
  load(cur.sec,next,0,true);
});
el.addEventListener("play",function(){playing=true;startLoop();syncUI();});
el.addEventListener("pause",function(){playing=false;syncUI();});
el.addEventListener("timeupdate",function(){
  if(cur&&cur.key)posBySrc[cur.key]=el.currentTime;
  updateProg();
});
bindSeek(mpSeek);bindSeek(mpProg);

mp.addEventListener("click",function(e){
  var b=e.target.closest("button");if(!b)return;
  if(b.id==="mpAlTg"){toggleAlign();return;}
  if(b.id==="mpAlMark"){markAlign();return;}
  if(b.id==="mpAlUndo"){undoAlign();return;}
  if(b.id==="mpAlReset"){resetAlign();return;}
  if(b.id==="mpAlDone"){finishAlign(true);return;}
  var a=b.dataset.a;
  if(b.id==="mpTg"){mp.classList.toggle("exp");return;}
  if(b.id==="mpGo"||a==="pp"){playing?pause():play();return;}
  if(a==="prev"||a==="next"){
    if(!cur)return;
    var n=(cur.ti+(a==="next"?1:cur.sec.tracks.length-1))%cur.sec.tracks.length;
    load(cur.sec,n,0,true);return;
  }
  if(a==="om"||a==="op"){
    lyricOff=Math.round((lyricOff+(a==="op"?.2:-.2))*10)/10;
    setOff(cur&&cur.tr,lyricOff);$("mpOff").textContent=lyricOff.toFixed(1)+"s";renderLyric(true);return;
  }
});

/* 首次手势补一次播放授权 */
var needGesture=false;
function onceGesture(){
  if(needGesture||(!playing&&wantPlay)){play();}
  needGesture=false;
}
document.addEventListener("pointerdown",onceGesture,{passive:true});

/* ---------- 对外 ---------- */
function route(r){
  var k=MAP[r];
  if(!k){if(playing)pause();return;}
  var sec=SEC[k],n=sec.tracks.length,ti=0;
  if(n>1){                                   /* 每次进入分区随机一首，尽量不重复上一首 */
    var last=lastTi[k];
    if(last==null){ti=Math.floor(Math.random()*n);}
    else{do{ti=Math.floor(Math.random()*n);}while(ti===last);}
  }
  lastTi[k]=ti;
  if(cur&&cur.key===sec.tracks[ti].src&&playing){
    mp.classList.add("on");
    return;
  }
  load(sec,ti,undefined,true);
}
/* ---------- 逐句对时（无官方时间轴的曲目手动校准） ---------- */
var alOn=false,alIdx=0,alArr=null;
var alBox=$("mpAl"),alTx=$("mpAlTx"),alCnt=$("mpAlCnt"),alNow=$("mpAlNow");
function tkey(tr){return "rl_lyr_t3_"+(tr?tr.t:"x");}
function getTimes(tr){try{var v=JSON.parse(localStorage.getItem(tkey(tr)));return (v&&v.length)?v:null;}catch(e){return null;}}
function setTimes(tr,a){try{localStorage.setItem(tkey(tr),JSON.stringify(a));}catch(e){}}
function clearTimes(tr){try{localStorage.removeItem(tkey(tr));}catch(e){}}
function baseLrc(tr){if(!tr||!tr.lrc)return null;if(!tr._b)tr._b=tr.lrc.map(function(x){return [x[0],x[1]];});return tr._b;}
function applyTimes(tr){
  var b=baseLrc(tr);if(!b)return;
  var s=getTimes(tr);
  tr.lrc=b.map(function(x,i){var t=(s&&typeof s[i]==="number")?s[i]:x[0];return [t,x[1]];});
}
function drawAlign(){
  if(!alBox||!cur||!cur.tr)return;
  var L=cur.tr.lrc;
  alCnt.textContent=(Math.min(alIdx+1,L.length))+"/"+L.length;
  if(alIdx>=L.length){alTx.textContent="全部打完，点“完成”保存";alTx.classList.add("done");}
  else{alTx.textContent=L[alIdx][1];alTx.classList.remove("done");}
  alNow.textContent="当前 "+tsec(el.currentTime||0);
}
function finishAlign(save){
  if(!cur||!cur.tr)return;
  if(save!==false&&alArr)setTimes(cur.tr,alArr);
  alOn=false;mp.classList.remove("align");if(alBox)alBox.classList.remove("on");
  applyTimes(cur.tr);lyrIdx=-2;renderLyric(true);
}
function toggleAlign(){
  if(!cur||!cur.tr||!cur.tr.lrc)return;
  if(alOn){finishAlign(false);return;}
  var L=cur.tr.lrc,s=getTimes(cur.tr);
  alArr=(s&&s.length===L.length)?s.slice():L.map(function(x){return null;});
  alIdx=Math.max(0,Math.min(L.length-1,idxAt(L,el.currentTime)));
  alOn=true;mp.classList.add("exp","align");
  if(alBox)alBox.classList.add("on");
  drawAlign();if(!playing)play();
}
function markAlign(){
  if(!cur||!cur.tr||!cur.tr.lrc)return;
  if(!alOn){toggleAlign();return;}
  var L=cur.tr.lrc;
  if(alIdx>=L.length){finishAlign(true);return;}
  var t=Math.max(0,Math.round((el.currentTime||0)*100)/100);
  alArr[alIdx]=t;
  for(var i=alIdx+1;i<L.length;i++){if(alArr[i]!=null&&alArr[i]<=t)alArr[i]=t+0.01;}
  alIdx++;
  setTimes(cur.tr,alArr);applyTimes(cur.tr);
  lyrIdx=-2;renderLyric(true);lyricTick();drawAlign();
}
function undoAlign(){
  if(!alOn||alIdx<=0)return;
  alIdx--;alArr[alIdx]=null;
  setTimes(cur.tr,alArr);applyTimes(cur.tr);
  lyrIdx=-2;renderLyric(true);drawAlign();
}
function resetAlign(){
  if(!cur||!cur.tr)return;
  clearTimes(cur.tr);applyTimes(cur.tr);
  alArr=cur.tr.lrc.map(function(x){return null;});alIdx=0;
  lyrIdx=-2;renderLyric(true);drawAlign();
}
function setOff(tr,v){try{localStorage.setItem("rl_lyr_off3_"+(tr?tr.t:"x"),String(v));}catch(e){}}
function getOff(tr){try{var v=parseFloat(localStorage.getItem("rl_lyr_off3_"+(tr?tr.t:"x")));return isNaN(v)?0:v;}catch(e){return 0;}}

window.RL_MARK=MARK;window.RLMX={route:route,load:load,mark:MARK};
try{route(location.hash.replace(/^#\/?/,"")||"home");}catch(e){}
el.addEventListener("ended",function(){gLast=0;});
window.addEventListener("resize",function(){if(rafOn)fitViz();});
document.addEventListener("visibilitychange",function(){
  if(document.hidden){stopLoop();}
  else if(playing){startLoop();}
});
})();
;
/* SECTION: ba-press —— BA 按钮点击弹跳特效 */
(function(){
"use strict";
var SEL='#page-ba .hbtn,#page-ba .copybtn,#page-ba .rb-toggle,#page-ba .bmore,#page-ba .sl-cta,#page-ba .hbtn .copybtn';
document.addEventListener("pointerdown",function(e){
  var t=e.target&&e.target.closest?e.target.closest(SEL):null;
  if(!t)return;
  t.classList.remove("ba-press");
  void t.offsetWidth;
  t.classList.add("ba-press");
},true);
document.addEventListener("animationend",function(e){
  if(e.animationName==="baPop"&&e.target&&e.target.classList)e.target.classList.remove("ba-press");
},true);
})();
;
/* SECTION: mgwt-ink —— 插画轮播箭头 + 点击音效 */
(function(){
"use strict";
var g=document.getElementById("mgwtGallery");
if(g&&g.parentElement){
  var wrap=g.parentElement;
  var prev=wrap.querySelector(".mg-prev"),next=wrap.querySelector(".mg-next");
  function step(){
    var f=g.querySelector("figure");
    var gap=parseFloat(getComputedStyle(g).columnGap||getComputedStyle(g).gap||16)||16;
    return f?(f.getBoundingClientRect().width+gap):300;
  }
  function maxScroll(){return Math.max(0,g.scrollWidth-g.clientWidth-4);}
  function upd(){
    var max=maxScroll(),l=g.scrollLeft;
    if(prev)prev.disabled=l<=2;
    if(next)next.disabled=max<=2||l>=max-2;
  }
  function go(dir){
    var max=maxScroll();
    var target=Math.max(0,Math.min(max,g.scrollLeft+dir*step()));
    if(target===g.scrollLeft)return;
    try{g.scrollTo({left:target,behavior:"smooth"});}
    catch(e){g.scrollLeft=target;}
    setTimeout(upd,420);
  }
  if(prev)prev.addEventListener("click",function(e){e.preventDefault();go(-1);});
  if(next)next.addEventListener("click",function(e){e.preventDefault();go(1);});
  g.addEventListener("scroll",upd,{passive:true});
  window.addEventListener("resize",upd);
  if(window.ResizeObserver){new ResizeObserver(upd).observe(g);}
  if(window.MutationObserver){new MutationObserver(upd).observe(g,{childList:true,subtree:false});}
  [120,400,900,1600].forEach(function(t){setTimeout(upd,t);});
  upd();
}

var SRC={confirm:"https://aka.doubaocdn.com/s/Zf9U6bFVaV",
  confirm2:"https://aka.doubaocdn.com/s/vrobRGRNjf",
  tabA:"https://aka.doubaocdn.com/s/v8G0RCCx5O",
  tabB:"https://aka.doubaocdn.com/s/tQnZbC9KEi"};
var pool={},vol=.5;
function play(k){
  try{
    var a=pool[k];
    if(!a){a=pool[k]=new Audio(SRC[k]);a.preload="auto";a.volume=vol;}
    a.currentTime=0;
    var p=a.play();
    if(p&&p.catch)p.catch(function(){});
  }catch(e){}
}
window.__mgPlay=play;
var flip=0;
document.addEventListener("pointerdown",function(e){
  var t=e.target&&e.target.closest?e.target:null;
  if(!t)return;
  if(t.closest("#page-mgwt .hbtn.mg")){play("confirm");return;}
  if(t.closest("#page-mgwt .mg-arrow,#page-mgwt .rb-toggle,#page-mgwt .mgwt-gallery figure")){play("confirm2");return;}
  if(t.closest("#page-mgwt .rb-nav a,#page-mgwt .rb-i > summary,#page-mgwt #sec-mgwt-works .sec-head,#page-mgwt .card")){
    flip^=1;play(flip?"tabA":"tabB");
  }
},true);
})();
;
/* 魔裁墨迹按钮：手机端点按后的“放大 + 变玫”瞬时态 */
(function(){
  function hot(el){el.classList.add("hot");setTimeout(function(){el.classList.remove("hot");},460);}
  function pick(t){try{return t&&t.closest?t.closest("#page-mgwt .hbtn.mg"):null;}catch(e){return null;}}
  ["pointerdown","touchstart"].forEach(function(ev){
    document.addEventListener(ev,function(e){
      var b=pick(e.target);
      if(!b)return;
      if(!document.documentElement.classList.contains("mb"))return;
      hot(b);
    },{passive:true});
  });
})();
