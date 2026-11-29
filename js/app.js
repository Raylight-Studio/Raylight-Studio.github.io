/* SECTION: router */
(function(){
"use strict";
var routes=["home","ba","mgwt","cod","crs","rtl","tech","join","events","projects","changelog","download","faq","legal"];
var ANIM_INTRO={ba:1,mgwt:1,cod:1,crs:1,rtl:1,tech:1};
var current="home";
var pendingIntro=null;
var introSeen={};
["ba","mgwt","cod","crs","rtl","tech"].forEach(function(m){try{introSeen[m]=sessionStorage.getItem("rl_intro_"+m)==="1";}catch(e){}});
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
var dpr=Math.min(window.devicePixelRatio||1,2);
function fit(cv){
  var w,h,r=(cv.getBoundingClientRect?cv.getBoundingClientRect():null);
  if(r&&r.width>=8&&r.height>=8){w=Math.round(r.width);h=Math.round(r.height);}
  else{w=window.innerWidth;h=window.innerHeight;}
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

function playIntro(mode){
  introMode=mode;introStart=performance.now();introDone=false;
  overlay.classList.add("show");overlay.classList.remove("fade");
  var bg={ba:"#f2f9ff",mgwt:"#0a0208",cod:"#070502",home:"#04060d",tech:"#05070d",crs:"#080502",rtl:"#060607"};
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
    homeStars=[];for(var i=0;i<26;i++){homeStars.push({a:Math.random()*6.283,r:1.05+Math.random()*0.35,ph:Math.random()*6.283,s:0.6+Math.random()*1.4});}
  }else{introLogo.style.display="none";}
  if(mode==="ba"){baSetupFx(w,h);}
  if(mode==="cod"){codParts=[];for(var k=0;k<40;k++){codParts.push({x:Math.random(),y:0.3+Math.random()*0.4,v:0.4+Math.random()*0.9,red:Math.random()<0.5,s:0.6+Math.random()*1.6});}codSetupFx(w,h);}
  if(mode==="tech"){techParts=[];for(var m=0;m<30;m++){techParts.push({a:Math.random()*6.283,r:0.85+Math.random()*0.3,sp:0.2+Math.random()*0.5,ph:Math.random()*6.283});}tSetupFx(w,h);}
  if(mode==="crs"){crsSetupFx(w,h);}
  if(mode==="rtl"){rtlSetupFx(w,h);}
  if(mode==="mgwt"){mgwtSetup(w,h);}
}
function endIntro(){
  if(introDone)return;introDone=true;
  overlay.classList.add("fade");
  setTimeout(function(){overlay.classList.remove("show","fade");introMode=null;introLogo.style.display="none";},480);
}
document.getElementById("introSkip").addEventListener("click",endIntro);

/* ---- BA：光柱 + 光之碎片聚合 + 光环 + 光瓣 + 标题逐字掉落 ---- */
var baShards=[],baPetals=[],baRays=[],baSpark=[],baPrevEl=0,baLetterDone=-1;
var BA_FF="'Trebuchet MS','Yuanti SC','Varela Round','PingFang SC','Microsoft YaHei',sans-serif";
function baSetupFx(w,h){
  var M=Math.min(w,h);
  baShards=[];for(var i=0;i<190;i++){var ta=Math.random()*6.283;
    baShards.push({sx:Math.random()*w,sy:Math.random()*h,tx:w/2+Math.cos(ta)*M*0.2,ty:h/2+Math.sin(ta)*M*0.2,
      rot:Math.random()*6.283,vr:(Math.random()-0.5)*6,size:3+Math.random()*9,delay:Math.random()*0.55,
      hue:192+Math.random()*22,lit:52+Math.random()*28,px:0,py:0});}
  baPetals=[];for(var j=0;j<36;j++){baPetals.push({x:Math.random(),y:-Math.random()*1.1,v:0.045+Math.random()*0.1,sw:0.5+Math.random()*1.3,
      s:4+Math.random()*8,rot:Math.random()*6.283,vr:(Math.random()-0.5)*1.7,hue:190+Math.random()*34});}
  baRays=[];for(var k=0;k<8;k++){baRays.push({x:(0.06+k*0.125)*w,wid:(0.015+Math.random()*0.05)*w,
      ang:(Math.random()-0.5)*0.34,ph:Math.random()*6.283,a:0.05+Math.random()*0.09});}
  baSpark=[];baPrevEl=0;baLetterDone=-1;
}
function baBurst(x,y,n,pow){
  for(var i=0;i<n;i++){var a=Math.random()*6.283,v=(0.3+Math.random())*pow;
    baSpark.push({x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-pow*0.35,life:0,ttl:0.4+Math.random()*0.7,s:0.8+Math.random()*2.2,g:pow*1.2,hue:188+Math.random()*34});}
  if(baSpark.length>900)baSpark.splice(0,baSpark.length-900);
}
function baLayout(ctx,txt,fs,cx,cy){
  ctx.font="700 "+fs.toFixed(1)+"px "+BA_FF;
  var ws=[],tot=0,i,ch;
  for(i=0;i<txt.length;i++){ch=txt.charAt(i);var wd=ctx.measureText(ch).width;ws.push(wd);tot+=wd;}
  var x=cx-tot/2,out=[];
  for(i=0;i<txt.length;i++){out.push({ch:txt.charAt(i),x:x+ws[i]/2,w:ws[i]});x+=ws[i];}
  return {L:out,tot:tot};
}
function drawBA(ctx,w,h,el){
  var dt=Math.min(0.05,Math.max(0.001,el-baPrevEl));baPrevEl=el;
  ctx.clearRect(0,0,w,h);
  var cx=w/2,cy=h/2,M=Math.min(w,h),R=M*0.2;
  /* --- 亮场底 + 天光 --- */
  var bg=ctx.createRadialGradient(cx,h*0.34,0,cx,h*0.42,Math.max(w,h)*0.86);
  bg.addColorStop(0,"#ffffff");bg.addColorStop(0.5,"#eaf6ff");bg.addColorStop(1,"#c9e6f8");
  ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
  /* --- 光柱 --- */
  var rayA=seg(el,0.05,0.9);
  if(rayA>0){ctx.save();
    for(var ri=0;ri<baRays.length;ri++){var ry=baRays[ri];
      var fl=0.55+0.45*Math.sin(el*1.6+ry.ph);
      ctx.save();ctx.translate(ry.x,0);ctx.rotate(ry.ang);
      var rgd=ctx.createLinearGradient(0,0,0,h*1.15);
      rgd.addColorStop(0,"rgba(255,255,255,"+(ry.a*3*rayA*fl).toFixed(3)+")");
      rgd.addColorStop(0.45,"rgba(150,215,250,"+(ry.a*1.8*rayA*fl).toFixed(3)+")");
      rgd.addColorStop(1,"rgba(120,190,235,0)");
      ctx.fillStyle=rgd;ctx.fillRect(-ry.wid/2,-h*0.1,ry.wid,h*1.2);ctx.restore();}
    ctx.restore();}
  /* --- 网点纹理（Halftone） --- */
  var ht=seg(el,0.2,1.1)*0.5;
  if(ht>0){ctx.save();ctx.fillStyle="rgba(90,160,205,"+(0.1*ht).toFixed(3)+")";
    var gs=Math.max(14,M*0.03);
    for(var gy=gs;gy<h;gy+=gs){for(var gx=gs;gx<w;gx+=gs){
      var dd=Math.sqrt((gx-cx)*(gx-cx)+(gy-cy)*(gy-cy))/(M*0.7);
      var rr=Math.max(0,(1-dd))*1.7;
      if(rr>0.15){ctx.beginPath();ctx.arc(gx,gy,rr,0,6.283);ctx.fill();}}}
    ctx.restore();}
  /* --- 光瓣飘落 --- */
  var peA=seg(el,1.3,2.1);
  if(peA>0){for(var pi=0;pi<baPetals.length;pi++){var pe=baPetals[pi];
    var py=(((pe.y+el*pe.v)%1.35)*h),px=(pe.x*w+Math.sin(el*pe.sw+pe.y*9)*M*0.05);
    ctx.save();ctx.translate(px,py);ctx.rotate(pe.rot+el*pe.vr);ctx.globalAlpha=peA*0.72;
    var pgd=ctx.createLinearGradient(0,-pe.s,0,pe.s);
    pgd.addColorStop(0,"hsla("+pe.hue.toFixed(0)+",92%,86%,.95)");pgd.addColorStop(1,"hsla("+pe.hue.toFixed(0)+",86%,66%,.6)");
    ctx.fillStyle=pgd;
    ctx.beginPath();ctx.moveTo(0,-pe.s);ctx.quadraticCurveTo(pe.s*0.9,0,0,pe.s);ctx.quadraticCurveTo(-pe.s*0.55,0,0,-pe.s);ctx.fill();
    ctx.restore();}}
  /* --- 碎片聚合（带运动拖尾） --- */
  var gIn=0;
  for(var si=0;si<baShards.length;si++){var s=baShards[si];
    var e0=easeOut(seg(el,0.25+s.delay,1.55+s.delay));
    var x=s.sx+(s.tx-s.sx)*e0,y=s.sy+(s.ty-s.sy)*e0;
    gIn=Math.max(gIn,e0);
    ctx.save();ctx.translate(x,y);ctx.rotate(s.rot*(1-e0)+el*s.vr*0.2);
    if(e0<0.96){ctx.strokeStyle="hsla("+s.hue.toFixed(0)+",88%,"+s.lit.toFixed(0)+"%,"+(0.35*(1-e0)).toFixed(3)+")";
      ctx.lineWidth=s.size*0.42;ctx.beginPath();ctx.moveTo((s.sx-x)*0.06,(s.sy-y)*0.06);ctx.lineTo(0,0);ctx.stroke();}
    ctx.fillStyle="hsla("+s.hue.toFixed(0)+",84%,"+s.lit.toFixed(0)+"%,"+(0.35+0.6*e0).toFixed(2)+")";
    ctx.shadowColor="hsla("+s.hue.toFixed(0)+",90%,70%,.8)";ctx.shadowBlur=8*e0;
    ctx.fillRect(-s.size/2,-s.size/2,s.size,s.size*0.68);ctx.restore();}
  /* --- 光环（蔚蓝档案标志性的光轮） --- */
  if(el>0.9){ctx.save();ctx.translate(cx,cy);
    var ha=seg(el,0.9,1.7);ctx.globalAlpha=ha;
    ctx.rotate(el*0.22);
    ctx.strokeStyle="rgba(70,165,225,.9)";ctx.lineWidth=3.4;ctx.shadowColor="rgba(90,190,240,.9)";ctx.shadowBlur=22;
    ctx.beginPath();ctx.arc(0,0,R*1.32,-1.5708,-1.5708+6.283*easeOut(seg(el,0.9,1.9)));
    ctx.stroke();
    ctx.rotate(-el*0.5);
    ctx.strokeStyle="rgba(255,255,255,.85)";ctx.lineWidth=2;ctx.shadowBlur=10;
    ctx.beginPath();ctx.arc(0,0,R*1.5,0.4,0.4+2.2*ha);ctx.stroke();
    ctx.beginPath();ctx.arc(0,0,R*1.5,3.6,3.6+2.2*ha);ctx.stroke();
    ctx.rotate(el*0.72);
    ctx.strokeStyle="rgba(120,190,235,.6)";ctx.lineWidth=1.4;ctx.shadowBlur=0;
    for(var tk=0;tk<44;tk++){var an=tk/44*6.283,ll=(tk%4===0)?M*0.022:M*0.009;
      ctx.beginPath();ctx.moveTo(Math.cos(an)*(R*1.68-ll),Math.sin(an)*(R*1.68-ll));ctx.lineTo(Math.cos(an)*R*1.68,Math.sin(an)*R*1.68);ctx.stroke();}
    ctx.rotate(-el*0.22);
    ctx.setLineDash([6,9]);ctx.strokeStyle="rgba(255,255,255,.7)";ctx.lineWidth=1.2;
    ctx.beginPath();ctx.arc(0,0,R*1.06,el*0.9,el*0.9+4.2);ctx.stroke();ctx.setLineDash([]);
    ctx.restore();}
  /* --- 聚合冲击 --- */
  if(baLetterDone<0&&el>=1.85){baLetterDone=1;baBurst(cx,cy,150,M*0.05);}
  var imp=seg(el,1.85,2.7);
  if(imp>0&&imp<1){
    ctx.save();ctx.fillStyle="rgba(255,255,255,"+(0.42*Math.sin(Math.min(1,imp*2.4)*Math.PI)).toFixed(3)+")";ctx.fillRect(0,0,w,h);
    for(var wi=0;wi<3;wi++){var wp=seg(el,1.85+wi*0.22,2.9+wi*0.22);
      if(wp>0&&wp<1){ctx.strokeStyle="rgba(70,160,225,"+(0.55*(1-wp)).toFixed(3)+")";ctx.lineWidth=1+4*(1-wp);
        ctx.shadowColor="rgba(90,190,240,.8)";ctx.shadowBlur=16*(1-wp);
        ctx.beginPath();ctx.arc(cx,cy,easeOut(wp)*M*(0.42+wi*0.16),0,6.283);ctx.stroke();}}
    ctx.restore();}
  /* --- 火花 --- */
  for(var bi=0;bi<baSpark.length;bi++){var sp=baSpark[bi];sp.life+=dt;if(sp.life>sp.ttl)continue;
    sp.vy+=sp.g*dt;sp.x+=sp.vx*dt;sp.y+=sp.vy*dt;
    var la=1-sp.life/sp.ttl;
    ctx.strokeStyle="hsla("+sp.hue.toFixed(0)+",88%,62%,"+(la*0.85).toFixed(3)+")";
    ctx.lineWidth=sp.s*la;ctx.beginPath();ctx.moveTo(sp.x,sp.y);ctx.lineTo(sp.x-sp.vx*dt*2.4,sp.y-sp.vy*dt*2.4);ctx.stroke();}
  /* --- 标题逐字掉落 --- */
  var FS=Math.min(w*0.108,M*0.13),lay=baLayout(ctx,"Blue Archive",FS,cx,cy*0.98);
  var subFS=Math.max(12,Math.min(w*0.028,M*0.034));
  var sh=(el>1.85&&el<2.2)?(1-(el-1.85)/0.35):0;
  ctx.save();
  if(sh>0)ctx.translate((Math.random()-0.5)*sh*14,(Math.random()-0.5)*sh*10);
  ctx.textAlign="center";ctx.textBaseline="middle";
  for(var li=0;li<lay.L.length;li++){
    var lt=lay.L[li],t0=1.95+li*0.055,p=easeOut(seg(el,t0,t0+0.5));
    if(p<=0)continue;
    var y0=cy*0.98-(1-p)*M*0.34,rot=(1-p)*-0.4;
    ctx.save();ctx.translate(lt.x,y0);ctx.rotate(rot);ctx.globalAlpha=p;
    ctx.font="700 "+FS.toFixed(1)+"px "+BA_FF;
    ctx.shadowColor="rgba(60,150,215,.55)";ctx.shadowBlur=26*p;
    ctx.fillStyle="#2f78b4";ctx.fillText(lt.ch,0,0);
    ctx.shadowBlur=0;ctx.lineWidth=Math.max(1.2,FS*0.035);ctx.strokeStyle="#ffffff";ctx.strokeText(lt.ch,0,0);
    ctx.globalAlpha=p*0.5;ctx.fillStyle="rgba(255,255,255,.85)";
    ctx.fillRect(-lt.w*0.34,-FS*0.46,lt.w*0.68,FS*0.05);
    ctx.restore();}
  /* 地面光池（取代水面倒影，避免与光环穿插） */
  var rf=seg(el,2.5,3.2);
  if(rf>0){ctx.save();ctx.globalAlpha=rf*0.55;
    ctx.translate(cx,cy+R*2.25);ctx.scale(1,0.26);
    var pgp=ctx.createRadialGradient(0,0,0,0,0,R*1.35);
    pgp.addColorStop(0,"rgba(120,200,245,.6)");pgp.addColorStop(0.55,"rgba(120,200,245,.2)");pgp.addColorStop(1,"rgba(120,200,245,0)");
    ctx.fillStyle=pgp;ctx.beginPath();ctx.arc(0,0,R*1.35,0,6.283);ctx.fill();
    ctx.restore();
    ctx.save();ctx.globalAlpha=rf*0.7;
    var ln=ctx.createLinearGradient(cx-R*1.6,0,cx+R*1.6,0);
    ln.addColorStop(0,"rgba(255,255,255,0)");ln.addColorStop(0.5,"rgba(255,255,255,.85)");ln.addColorStop(1,"rgba(255,255,255,0)");
    ctx.fillStyle=ln;ctx.fillRect(cx-R*1.6,cy+R*1.92,R*3.2,2);ctx.restore();}
  /* 副标题 */
  var SUBY=cy*0.98+FS*1.06,SUB="BA 分区 · 蔚蓝档案二创",slay=baLayout(ctx,SUB,subFS,cx,SUBY);
  for(var sj=0;sj<slay.L.length;sj++){var st=slay.L[sj],s0=2.85+sj*0.03,sp2=easeOut(seg(el,s0,s0+0.42));
    if(sp2<=0)continue;
    ctx.save();ctx.globalAlpha=sp2*0.92;ctx.font="700 "+subFS.toFixed(1)+"px "+BA_FF;
    ctx.fillStyle="rgba(46,110,160,.95)";ctx.shadowColor="rgba(255,255,255,.9)";ctx.shadowBlur=8;
    ctx.fillText(st.ch,st.x,SUBY-(1-sp2)*M*0.07);ctx.restore();}
  ctx.restore();
  /* 星芒闪烁 */
  if(el>2.4){for(var sm=0;sm<16;sm++){var sa=sm*2.399+el*0.4,sr=R*(1.25+0.5*Math.abs(Math.sin(sm*1.7)));
    var sx2=cx+Math.cos(sa)*sr,sy2=cy+Math.sin(sa)*sr,tw=Math.abs(Math.sin(el*4+sm));
    ctx.save();ctx.globalAlpha=tw*0.8;ctx.strokeStyle="rgba(255,255,255,.95)";ctx.lineWidth=1.2;
    var L3=4+tw*7;ctx.beginPath();ctx.moveTo(sx2-L3,sy2);ctx.lineTo(sx2+L3,sy2);ctx.moveTo(sx2,sy2-L3);ctx.lineTo(sx2,sy2+L3);ctx.stroke();ctx.restore();}}
  /* 细颗粒 + 亮角光晕 */
  for(var gn=0;gn<70;gn++){ctx.fillStyle="rgba(90,150,190,"+(Math.random()*0.07).toFixed(3)+")";
    ctx.fillRect(Math.random()*w,Math.random()*h,1,1);}
  var vg=ctx.createRadialGradient(cx,cy,M*0.3,cx,cy,Math.max(w,h)*0.78);
  vg.addColorStop(0,"rgba(255,255,255,0)");vg.addColorStop(1,"rgba(120,175,210,.34)");
  ctx.fillStyle=vg;ctx.fillRect(0,0,w,h);
  if(el>4.6)endIntro();
}
/* ---- COD：战术HUD + 曳光弹 + 冲击火花 + 故障色差 + 余烬热浪 ---- */
var codEmbers=[],codSparks=[],codTracers=[],codSmoke=[],codSlices=[],codWordDone=-1,codPrevEl=0;
function codSetupFx(w,h){
  codEmbers=[];for(var i=0;i<84;i++){codEmbers.push({x:Math.random(),y:1.02+Math.random()*0.55,v:0.05+Math.random()*0.2,s:0.6+Math.random()*2.4,ph:Math.random()*6.283,dx:(Math.random()-0.5)*0.05});}
  codTracers=[];for(var j=0;j<9;j++){codTracers.push({y:0.08+Math.random()*0.86,t0:0.12+Math.random()*1.5,sp:0.5+Math.random()*0.9,sl:(Math.random()-0.5)*0.26,th:1+Math.random()*2.4,red:Math.random()<0.35,len:0.1+Math.random()*0.18});}
  codSmoke=[];for(var k=0;k<10;k++){codSmoke.push({x:0.06+Math.random()*0.88,y:0.25+Math.random()*0.8,r:0.15+Math.random()*0.3,v:0.03+Math.random()*0.08,ph:Math.random()*6.283,a:0.045+Math.random()*0.07});}
  codSlices=[];for(var g=0;g<14;g++){codSlices.push({t:1.72+Math.random()*0.66,y:Math.random(),h:0.012+Math.random()*0.05,off:(Math.random()-0.5)*56});}
  codSparks=[];codWordDone=-1;codPrevEl=0;
}
function codBurst(x,y,n,pow){
  for(var i=0;i<n;i++){var a=Math.random()*6.283,v=(0.25+Math.random())*pow;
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
      ctx.shadowColor=tr.red?"rgba(255,90,40,.8)":"rgba(255,210,120,.8)";ctx.shadowBlur=10;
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
    ctx.strokeStyle="rgba(230,193,90,.55)";ctx.lineWidth=2;ctx.shadowColor="rgba(230,193,90,.5)";ctx.shadowBlur=8;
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
    ctx.font="600 "+Math.max(8,M*0.016)+"px Consolas,monospace";ctx.shadowBlur=0;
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
    ctx.lineWidth=2;ctx.strokeStyle="#f2f5f8";ctx.shadowColor="rgba(255,255,255,.7)";ctx.shadowBlur=10;strokeTextAll();
    ctx.globalAlpha=0.55;ctx.shadowBlur=0;ctx.strokeStyle="rgba(255,40,70,.9)";ctx.save();ctx.translate(3.5,0);strokeTextAll();ctx.restore();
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
      ctx.shadowColor="rgba(230,193,90,.65)";ctx.shadowBlur=14*wa;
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
    ctx.strokeStyle=mg;ctx.lineWidth=2.4;ctx.shadowColor="rgba(255,235,170,.7)";ctx.shadowBlur=12;strokeTextAll();ctx.restore();}
  /* --- 副标题 --- */
  var sub=seg(el,1.4,1.85);
  if(sub>0){ctx.save();ctx.globalAlpha=sub;ctx.textAlign="center";
    ctx.fillStyle="#e6c15a";ctx.shadowColor="rgba(230,193,90,.65)";ctx.shadowBlur=12;
    ctx.font="700 "+Math.round(Math.max(fs*0.34,M*0.035))+"px 'PingFang SC','Microsoft YaHei',sans-serif";
    ctx.fillText("使 命 召 唤",cx,cy+fs*0.92);
    ctx.shadowBlur=0;ctx.globalAlpha=sub*0.75;ctx.fillStyle="rgba(215,200,170,.8)";
    ctx.font="600 "+Math.round(M*0.019)+"px Consolas,'Trebuchet MS',monospace";
    ctx.fillText("R A Y L I G H T   ·   C O D   D I V I S I O N",cx,cy+fs*1.18);ctx.restore();}
  /* --- 定格外发光 + 色差呼吸 --- */
  if(el>1.9){var br=0.32+0.12*Math.sin(el*6);
    ctx.save();ctx.globalAlpha=br;ctx.lineWidth=1.5;ctx.strokeStyle="rgba(230,193,90,.7)";
    ctx.shadowColor="rgba(230,193,90,.85)";ctx.shadowBlur=22;strokeTextAll();ctx.restore();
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
      ctx.shadowColor="rgba(255,190,80,.8)";ctx.shadowBlur=14*(1-rp);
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
  for(var gn=0;gn<130;gn++){ctx.fillStyle="rgba(255,235,200,"+(Math.random()*0.06).toFixed(3)+")";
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
    ctx.shadowColor="rgba(180,210,240,.9)";ctx.shadowBlur=12;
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
  for(var p=0;p<14;p++){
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
  for(var i=0;i<n;i++){var a=Math.random()*6.283,v=(0.3+Math.random())*pow;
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
  ctx.shadowColor="rgba(90,200,255,.9)";ctx.shadowBlur=10;
  ctx.strokeStyle="rgba(120,205,255,.85)";
  ctx.beginPath();
  for(var a=0;a<oEdge.length;a++){var A=proj(octa[oEdge[a][0]],1),B=proj(octa[oEdge[a][1]],1);ctx.moveTo(A[0],A[1]);ctx.lineTo(B[0],B[1]);}
  ctx.stroke();
  ctx.strokeStyle="rgba(255,180,90,.55)";ctx.shadowColor="rgba(255,160,60,.7)";ctx.lineWidth=1.1;
  ctx.beginPath();
  for(var b=0;b<cEdge.length;b++){var C=proj(cube[cEdge[b][0]],0.62),D=proj(cube[cEdge[b][1]],0.62);ctx.moveTo(C[0],C[1]);ctx.lineTo(D[0],D[1]);}
  ctx.stroke();
  ctx.shadowBlur=0;ctx.fillStyle="rgba(235,250,255,.95)";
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
  ctx.shadowColor="rgba(120,200,255,.9)";ctx.shadowBlur=12;ctx.lineWidth=1.4;
  ctx.beginPath();ctx.moveTo(cx+Math.cos(ang)*r0,cy+Math.sin(ang)*r0);
  var st=5;
  for(var i=1;i<=st;i++){var t=i/st,rr=r0+(r1-r0)*t;
    var ja=ang+(Math.sin(seed*7.3+i*3.1+el_noise)*0.12+(Math.random()-0.5)*0.06)*(1-t*0.4);
    ctx.lineTo(cx+Math.cos(ja)*rr,cy+Math.sin(ja)*rr);}
  ctx.stroke();ctx.restore();
}
var el_noise=0;
function drawTech(ctx,w,h,el){
  var dt=Math.min(0.05,Math.max(0.001,el-tPrevEl));tPrevEl=el;el_noise=el*9.7;

  ctx.clearRect(0,0,w,h);

  var cx=w/2,cy=h/2,U=Math.min(w,h)*0.30,M=Math.min(w,h);
  var bg=ctx.createRadialGradient(cx,cy,0,cx,cy,Math.max(w,h)*0.72);
  bg.addColorStop(0,"#0b1220");bg.addColorStop(0.6,"#060b14");bg.addColorStop(1,"#03050a");
  ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
  /* --- 透视网格（地面 + 天顶） --- */
  var grid=seg(el,0.25,1.15);
  if(grid>0){ctx.save();ctx.strokeStyle="rgba(90,150,205,"+(grid*0.2).toFixed(3)+")";ctx.lineWidth=1;
    var hz2=h*0.74,top2=h*0.26;
    for(var vi=0;vi<=14;vi++){var vx=-w*0.5+vi*(w*2/14);
      ctx.beginPath();ctx.moveTo(cx+(vx-cx)*0.18,hz2);ctx.lineTo(vx,h);ctx.stroke();
      ctx.beginPath();ctx.moveTo(cx+(vx-cx)*0.18,top2);ctx.lineTo(vx,0);ctx.stroke();}
    for(var hi2=1;hi2<=6;hi2++){var t2=hi2/6,yy2=hz2+(h-hz2)*t2*t2;ctx.beginPath();ctx.moveTo(0,yy2);ctx.lineTo(w,yy2);ctx.stroke();
      var yy3=top2-top2*t2*t2;ctx.beginPath();ctx.moveTo(0,yy3);ctx.lineTo(w,yy3);ctx.stroke();}
    ctx.restore();}
  /* --- 代码雨 --- */
  var rainA=seg(el,0.15,0.8)*(1-seg(el,5.0,6.0)*0.72);
  if(rainA>0.01){ctx.save();ctx.textAlign="center";ctx.textBaseline="top";
    ctx.font="600 "+tRain[0].lh.toFixed(1)+"px Consolas,'Courier New',monospace";
    for(var ri=0;ri<tRain.length;ri++){var col=tRain[ri];
      var hy2=((col.y+el*col.sp)%(h+col.chars.length*col.lh))-col.chars.length*col.lh;
      for(var ci=0;ci<col.chars.length;ci++){
        var yy4=hy2-ci*col.lh;if(yy4<-col.lh||yy4>h)continue;
        var la=1-ci/col.chars.length;
        if(ci===0){ctx.fillStyle="rgba(235,252,255,"+(0.9*rainA).toFixed(3)+")";ctx.shadowColor="rgba(120,220,255,.9)";ctx.shadowBlur=10;}
        else{ctx.fillStyle="rgba(90,190,235,"+(0.5*la*rainA).toFixed(3)+")";ctx.shadowBlur=0;}
        var ch=(Math.random()<0.06)?tPick():col.chars[ci];
        ctx.fillText(ch,col.x,yy4);}
      ctx.shadowBlur=0;}
    ctx.restore();}
  /* --- 电路走线 + 数据包 --- */
  var cirA=seg(el,0.5,1.0)*(1-seg(el,5.4,6.2)*0.6);
  if(cirA>0.01){
    for(var pi=0;pi<tPaths.length;pi++){var path=tPaths[pi];
      var grow=easeOut(seg(el,0.55+pi*0.035,1.5+pi*0.035))*path.len;
      ctx.save();ctx.strokeStyle="rgba(100,180,235,"+(0.5*cirA).toFixed(3)+")";ctx.lineWidth=1.4;
      ctx.shadowColor="rgba(90,190,255,.7)";ctx.shadowBlur=6;
      ctx.beginPath();ctx.moveTo(path.pts[0][0],path.pts[0][1]);
      var acc=0;
      for(var sg=0;sg<path.segs.length&&acc<grow;sg++){
        var L2=path.segs[sg],take=Math.min(L2,grow-acc),p0=path.pts[sg],p1=path.pts[sg+1];
        ctx.lineTo(p0[0]+(p1[0]-p0[0])*(take/L2),p0[1]+(p1[1]-p0[1])*(take/L2));acc+=L2;}
      ctx.stroke();
      /* 节点 */
      if(grow>path.len*0.98){for(var nd=1;nd<path.pts.length;nd++){
        var pl=0;for(var q2=0;q2<nd;q2++)pl+=path.segs[q2];
        if(pl>grow)continue;
        var pu=0.5+0.5*Math.sin(el*3+path.ph+nd);
        ctx.fillStyle="rgba(160,225,255,"+(0.75*cirA*(0.4+0.6*pu)).toFixed(3)+")";
        ctx.beginPath();ctx.arc(path.pts[nd][0],path.pts[nd][1],1.8+pu*1.8,0,6.283);ctx.fill();}
        /* 沿线跑的数据包 */
        var pk=((el*path.sp+path.ph)%1)*path.len,acc2=0;
        for(var sg2=0;sg2<path.segs.length;sg2++){
          if(acc2+path.segs[sg2]>=pk){var f2=(pk-acc2)/path.segs[sg2],a2=path.pts[sg2],b2=path.pts[sg2+1];
            var px4=a2[0]+(b2[0]-a2[0])*f2,py4=a2[1]+(b2[1]-a2[1])*f2;
            var pg=ctx.createRadialGradient(px4,py4,0,px4,py4,M*0.03);
            pg.addColorStop(0,"rgba(255,255,255,"+(0.95*cirA).toFixed(3)+")");pg.addColorStop(0.4,"rgba(140,220,255,"+(0.6*cirA).toFixed(3)+")");pg.addColorStop(1,"rgba(140,220,255,0)");
            ctx.fillStyle=pg;ctx.beginPath();ctx.arc(px4,py4,M*0.03,0,6.283);ctx.fill();break;}
          acc2+=path.segs[sg2];}}
      ctx.restore();}}
  /* --- 星座网络 --- */
  var netA=seg(el,2.5,3.2)*(1-seg(el,4.3,4.9));
  if(netA>0.01){
    for(var ni=0;ni<tNet.length;ni++){var na=tNet[ni];na.x+=na.vx*dt;na.y+=na.vy*dt;
      if(na.x<0)na.x+=w;if(na.x>w)na.x-=w;if(na.y<0)na.y+=h;if(na.y>h)na.y-=h;}
    var DD=M*0.17;
    ctx.save();ctx.lineWidth=1;
    for(var i1=0;i1<tNet.length;i1++)for(var i2=i1+1;i2<tNet.length;i2++){
      var A2=tNet[i1],B2=tNet[i2],dx2=A2.x-B2.x,dy2=A2.y-B2.y,dd2=Math.sqrt(dx2*dx2+dy2*dy2);
      if(dd2<DD){ctx.strokeStyle="rgba(120,200,240,"+(netA*0.3*(1-dd2/DD)).toFixed(3)+")";
        ctx.beginPath();ctx.moveTo(A2.x,A2.y);ctx.lineTo(B2.x,B2.y);ctx.stroke();}}
    for(var i3=0;i3<tNet.length;i3++){var n3=tNet[i3];
      ctx.fillStyle="rgba(200,235,255,"+(netA*(0.4+0.4*Math.sin(el*2.4+n3.ph))).toFixed(3)+")";
      ctx.beginPath();ctx.arc(n3.x,n3.y,1.9,0,6.283);ctx.fill();}
    ctx.restore();}
  /* --- 中心线框多面体 --- */
  var wireA=seg(el,0.95,1.5)*(1-seg(el,4.0,4.6));
  if(wireA>0.01){ctx.save();ctx.translate(0,0);
    var ws=1+0.06*Math.sin(el*1.8);ctx.translate(cx,cy);ctx.scale(ws,ws);ctx.translate(-cx,-cy);
    tWire(ctx,cx,cy,U*0.92,el,wireA);ctx.restore();}
  /* --- HUD 外环 + 刻度 + 终端打字 --- */
  var hudA2=seg(el,1.25,2.0)*(1-seg(el,4.4,5.0)*0.78);
  if(hudA2>0.01){ctx.save();ctx.globalAlpha=hudA2;
    ctx.strokeStyle="rgba(120,190,240,.4)";ctx.lineWidth=1;
    ctx.beginPath();ctx.arc(cx,cy,U*1.62,0,6.283);ctx.stroke();
    var rot2=el*0.6;
    ctx.strokeStyle="rgba(150,215,255,.8)";ctx.lineWidth=2.4;
    ctx.beginPath();ctx.arc(cx,cy,U*1.62,rot2,rot2+0.55);ctx.stroke();
    ctx.beginPath();ctx.arc(cx,cy,U*1.62,rot2+2.2,rot2+2.6);ctx.stroke();
    ctx.strokeStyle="rgba(255,170,80,.75)";ctx.lineWidth=2;
    ctx.beginPath();ctx.arc(cx,cy,U*1.74,-rot2*0.8,-rot2*0.8+0.9);ctx.stroke();
    ctx.strokeStyle="rgba(120,190,240,.5)";ctx.lineWidth=1;
    for(var ti2=0;ti2<48;ti2++){var an2=ti2/48*6.283+el*0.25,ll=(ti2%6===0)?U*0.07:U*0.03;
      ctx.beginPath();ctx.moveTo(cx+Math.cos(an2)*(U*1.5-ll),cy+Math.sin(an2)*(U*1.5-ll));ctx.lineTo(cx+Math.cos(an2)*U*1.5,cy+Math.sin(an2)*U*1.5);ctx.stroke();}
    /* 进度弧 */
    var pr=easeOut(seg(el,1.8,5.6));
    ctx.strokeStyle="rgba(120,220,255,.9)";ctx.lineWidth=3;ctx.shadowColor="rgba(120,200,255,.9)";ctx.shadowBlur=12;
    ctx.beginPath();ctx.arc(cx,cy,U*1.86,-1.5708,-1.5708+6.283*pr);ctx.stroke();ctx.shadowBlur=0;
    /* 终端 */
    ctx.textAlign="left";ctx.textBaseline="top";
    ctx.font="600 "+Math.max(9,M*0.019).toFixed(1)+"px Consolas,'Courier New',monospace";
    var lines=Math.min(T_TERM.length,Math.floor((el-1.6)/0.42));
    for(var li=0;li<lines;li++){var txt=T_TERM[li];
      var typed=(li===lines-1)?txt.slice(0,Math.max(1,Math.floor(((el-1.6-li*0.42)/0.42)*txt.length))):txt;
      ctx.fillStyle=li===lines-1?"rgba(200,245,255,.95)":"rgba(110,190,235,.55)";
      ctx.fillText(typed+((li===lines-1&&Math.sin(el*12)>0)?"_":""),M*0.05,M*0.06+li*M*0.031);}
    ctx.textAlign="right";
    ctx.fillStyle="rgba(255,170,80,.8)";
    ctx.fillText("BUILD 1284  ·  CORE "+Math.round(pr*100)+"%",w-M*0.05,M*0.06);
    ctx.fillStyle="rgba(110,190,235,.5)";
    ctx.fillText("RAYLIGHT // TECH DIVISION",w-M*0.05,M*0.06+M*0.031);
    ctx.restore();}
  /* --- 两枚齿轮（飞入 → 聚合） --- */
  var assemble=seg(el,4.4,5.9);
  var gIn=seg(el,1.2,1.9),gFade=1-seg(el,5.3,5.95);
  if(gIn>0&&gFade>0){var off=(1-easeOut(gIn))*U*1.6;
    var glx=cx-U*1.6-off+assemble*U*1.6,grx=cx+U*1.6+off-assemble*U*1.6;
    var gsp=el*(1.6-assemble*1.3);
    tGear(ctx,glx,cy,U*0.56,10,gsp,gIn*gFade);
    tGear(ctx,grx,cy,U*0.56,10,-gsp+0.31,gIn*gFade);
    /* 齿轮咬合处的碎屑光 */
    if(gIn>0.6&&assemble<0.9){ctx.save();ctx.fillStyle="rgba(200,235,255,"+(0.5*gFade).toFixed(3)+")";
      ctx.shadowColor="rgba(120,200,255,.9)";ctx.shadowBlur=12;
      ctx.beginPath();ctx.arc(cx,cy,2.5+Math.abs(Math.sin(el*8))*2,0,6.283);ctx.fill();ctx.restore();}}
  /* --- 扳手横扫 + 扫描线 --- */
  var wr=seg(el,2.7,3.6);
  if(wr>0&&assemble<1){var wAlpha=(1-assemble)*seg(el,2.7,3.0);
    var wx=-U*2+easeOut(wr)*(w+U*4);
    tWrench(ctx,wx,cy,0,U*1.2,wAlpha);
    ctx.save();ctx.strokeStyle="rgba(120,200,255,"+(0.75*wAlpha).toFixed(3)+")";ctx.lineWidth=2;
    ctx.shadowColor="rgba(120,200,255,.9)";ctx.shadowBlur=14;
    ctx.beginPath();ctx.moveTo(0,cy);ctx.lineTo(wx,cy);ctx.stroke();
    var wgd=ctx.createLinearGradient(wx-40,0,wx,0);wgd.addColorStop(0,"rgba(160,225,255,0)");wgd.addColorStop(1,"rgba(220,245,255,"+(0.5*wAlpha).toFixed(3)+")");
    ctx.fillStyle=wgd;ctx.fillRect(wx-40,0,40,h);
    ctx.restore();}
  /* --- 光标 + 点击波纹 --- */
  var cur2=seg(el,3.7,4.35);
  if(cur2>0&&assemble<0.6){var mx=cx+U*2.1*(1-easeOut(cur2)),my=cy-U*2.1*(1-easeOut(cur2));
    tCursor(ctx,mx,my,seg(el,3.7,4.0));
    ctx.save();ctx.strokeStyle="rgba(120,200,255,.35)";ctx.lineWidth=1;
    ctx.beginPath();ctx.moveTo(mx,my);ctx.lineTo(cx,cy);ctx.stroke();ctx.restore();}
  var ripple=seg(el,4.25,5.0);
  if(ripple>0&&ripple<1){ctx.save();ctx.strokeStyle="rgba(120,200,255,"+(0.75*(1-ripple)).toFixed(3)+")";ctx.lineWidth=2.5;
    ctx.shadowColor="rgba(120,200,255,.8)";ctx.shadowBlur=10;
    ctx.beginPath();ctx.arc(cx,cy,easeOut(ripple)*U*2.3,0,6.283);ctx.stroke();
    ctx.strokeStyle="rgba(255,255,255,"+(0.4*(1-ripple)).toFixed(3)+")";ctx.lineWidth=1;
    ctx.beginPath();ctx.arc(cx,cy,easeOut(ripple)*U*1.7,0,6.283);ctx.stroke();ctx.restore();}
  /* --- 大括号 --- */
  var brace=seg(el,4.0,4.6);
  if(brace>0){var spread=U*0.55*brace*(1-assemble*0.6),by2=cy-assemble*U*0.18;
    ctx.save();ctx.globalAlpha=brace*(1-seg(el,4.7,5.3));ctx.fillStyle="rgba(150,215,255,.95)";ctx.shadowColor="rgba(120,200,255,.9)";ctx.shadowBlur=16;
    ctx.font="700 "+(U*0.72).toFixed(1)+"px Consolas,monospace";ctx.textAlign="center";ctx.textBaseline="middle";
    ctx.fillText("{",cx-spread,by2);ctx.fillText("}",cx+spread,by2);
    ctx.strokeStyle="rgba(120,200,255,.5)";ctx.lineWidth=1;
    ctx.beginPath();ctx.moveTo(cx-spread+U*0.2,by2);ctx.lineTo(cx+spread-U*0.2,by2);ctx.stroke();
    ctx.restore();}
  /* 代码行上浮到徽章上方，聚合开始前淡出，避免被齿轮压住 */
  var codeA=brace*(1-seg(el,4.5,5.15));
  if(codeA>0.02){ctx.save();ctx.globalAlpha=codeA;ctx.textAlign="center";ctx.textBaseline="middle";
    ctx.font="600 "+(U*0.15).toFixed(1)+"px Consolas,monospace";
    ctx.fillStyle="rgba(200,240,255,.95)";ctx.shadowColor="rgba(120,200,255,.7)";ctx.shadowBlur=10;
    ctx.fillText("class RayLight extends Studio {",cx,Math.max(Math.min(w,h)*0.12,cy-U*1.28));ctx.restore();}
  /* --- 镜头震动包裹：聚合冲击 --- */
  var sh2=tShake(el,[4.45,4.9,5.35],1);
  ctx.save();
  if(sh2>0)ctx.translate((Math.random()-0.5)*sh2*22,(Math.random()-0.5)*sh2*17);
  if(assemble>0){
    var ringA=seg(el,4.7,5.9);
    /* 六边形晶格 */
    tHex(ctx,cx,cy,U*1.5,easeOut(seg(el,4.5,5.8)),ringA);
    /* 齿轮本体 */
    tGear(ctx,cx,cy,U,18,el*0.28,ringA);
    tWrench(ctx,cx,cy+U*0.94,0,U*1.12,ringA);
    /* 扫描圆 */
    var circ=seg(el,4.85,5.85);
    if(circ>0&&circ<1){ctx.save();ctx.strokeStyle="rgba(120,200,255,"+(0.85*(1-circ*0.25)).toFixed(3)+")";ctx.lineWidth=2.5;
      ctx.shadowColor="rgba(120,200,255,.9)";ctx.shadowBlur=14;
      ctx.beginPath();ctx.arc(cx,cy,U*1.14,-1.5708,-1.5708+6.283*circ);ctx.stroke();ctx.restore();}
    /* 能量弧 */
    var ar=seg(el,4.5,5.6)*(1-seg(el,6.2,7.0)*0.8);
    if(ar>0.01){var nArc=7;for(var ai=0;ai<nArc;ai++){
      if(Math.sin(el*13+ai*2.7)>0.1)continue;
      tArc(ctx,cx,cy,U*1.02,U*1.55,ai/nArc*6.283+el*0.6,ar*0.8,ai);}}
    /* 橙色能量点环绕 */
    for(var tp=0;tp<techParts.length;tp++){var pt2=techParts[tp],an3=pt2.a+el*pt2.sp;
      var rr3=U*pt2.r*(1+0.08*Math.sin(el*2+pt2.ph));
      var px5=cx+Math.cos(an3)*rr3,py5=cy+Math.sin(an3)*rr3;
      ctx.save();ctx.fillStyle="rgba(255,170,70,"+(0.8*ringA*(0.5+0.5*Math.sin(el*3+pt2.ph))).toFixed(3)+")";
      ctx.shadowColor="rgba(255,150,50,.9)";ctx.shadowBlur=8;
      ctx.beginPath();ctx.arc(px5,py5,1.9,0,6.283);ctx.fill();ctx.restore();}}
  /* --- 聚合冲击：白闪 + 冲击波 + 火花 + 镜头光斑 --- */
  var imp=seg(el,4.45,5.0);
  if(imp>0&&imp<1){
    ctx.fillStyle="rgba(220,245,255,"+(0.16*Math.sin(imp*Math.PI)).toFixed(3)+")";ctx.fillRect(0,0,w,h);
    for(var wi2=0;wi2<3;wi2++){var ip=seg(el,4.45+wi2*0.45,5.2+wi2*0.45);
      if(ip>0&&ip<1){var rr4=easeOut(ip)*M*(0.55+wi2*0.2);
        ctx.save();ctx.strokeStyle="rgba(150,215,255,"+(0.6*(1-ip)).toFixed(3)+")";ctx.lineWidth=1+5*(1-ip);
        ctx.shadowColor="rgba(120,200,255,.9)";ctx.shadowBlur=16*(1-ip);
        ctx.beginPath();ctx.arc(cx,cy,rr4,0,6.283);ctx.stroke();ctx.restore();}}
    if(imp<0.35){var lf=1-imp/0.35;
      var lg3=ctx.createLinearGradient(cx-w*0.6,cy,cx+w*0.6,cy);
      lg3.addColorStop(0,"rgba(120,200,255,0)");lg3.addColorStop(0.5,"rgba(235,250,255,"+(0.5*lf).toFixed(3)+")");lg3.addColorStop(1,"rgba(120,200,255,0)");
      ctx.fillStyle=lg3;ctx.fillRect(cx-w*0.6,cy-U*0.05,w*1.2,U*0.1);}}
  if(el>4.44&&el<4.5+tPrevEl*0+tPrevEl*0+99){}
  ctx.restore();/* end shake */
  /* --- 火花 --- */
  for(var spi=0;spi<tFxSpark.length;spi++){var sp2=tFxSpark[spi];sp2.life+=dt;if(sp2.life>sp2.ttl)continue;
    sp2.vy+=sp2.g*dt;sp2.x+=sp2.vx*dt;sp2.y+=sp2.vy*dt;
    var la2=1-sp2.life/sp2.ttl;
    ctx.strokeStyle=sp2.warm?"rgba(255,180,90,"+(la2*0.9).toFixed(3)+")":"rgba(190,235,255,"+(la2*0.95).toFixed(3)+")";
    ctx.lineWidth=sp2.s*la2;ctx.beginPath();ctx.moveTo(sp2.x,sp2.y);ctx.lineTo(sp2.x-sp2.vx*dt*2.5,sp2.y-sp2.vy*dt*2.5);ctx.stroke();}
  /* --- 全息定格 --- */
  if(el>5.9){
    var brt=0.34+0.14*Math.sin((el-5.9)*2.6);
    ctx.save();
    /* 呼吸光环 + RGB 分离 */
    ctx.globalAlpha=brt;ctx.lineWidth=2.5;ctx.strokeStyle="rgba(120,200,255,.75)";
    ctx.shadowColor="rgba(120,200,255,.9)";ctx.shadowBlur=24;
    ctx.beginPath();ctx.arc(cx,cy,U*1.14,0,6.283);ctx.stroke();
    ctx.globalAlpha=brt*0.5;ctx.lineWidth=1.4;ctx.strokeStyle="rgba(255,70,110,.9)";
    ctx.save();ctx.translate(3,0);ctx.beginPath();ctx.arc(cx,cy,U*1.14,0,6.283);ctx.stroke();ctx.restore();
    ctx.strokeStyle="rgba(50,220,255,.9)";ctx.save();ctx.translate(-3,0);ctx.beginPath();ctx.arc(cx,cy,U*1.14,0,6.283);ctx.stroke();ctx.restore();
    ctx.restore();
    /* 外圈刻度环反向缓转 + 橙色游标弧 */
    ctx.save();ctx.globalAlpha=0.55;ctx.strokeStyle="rgba(140,205,245,.55)";ctx.lineWidth=1;
    for(var tk2=0;tk2<60;tk2++){var an6=tk2/60*6.283-el*0.35,ll6=(tk2%5===0)?U*0.075:U*0.03;
      ctx.beginPath();ctx.moveTo(cx+Math.cos(an6)*(U*1.42-ll6),cy+Math.sin(an6)*(U*1.42-ll6));
      ctx.lineTo(cx+Math.cos(an6)*U*1.42,cy+Math.sin(an6)*U*1.42);ctx.stroke();}
    ctx.strokeStyle="rgba(255,170,80,.55)";ctx.lineWidth=2;
    ctx.beginPath();ctx.arc(cx,cy,U*1.5,-el*0.6,-el*0.6+0.5);ctx.stroke();ctx.restore();
    /* 全息横向扫描条 */
    var swp=(el-5.9)*0.75,sx4=swp>1?999:(cx-U*1.3+swp*U*2.6);
    if(swp<=1){var swg=ctx.createLinearGradient(sx4-U*0.3,0,sx4+U*0.3,0);
      swg.addColorStop(0,"rgba(255,255,255,0)");swg.addColorStop(0.5,"rgba(255,255,255,.2)");swg.addColorStop(1,"rgba(255,255,255,0)");
      ctx.save();ctx.translate(cx,cy);ctx.rotate(-0.5);ctx.translate(-cx,-cy);
      ctx.fillStyle=swg;ctx.fillRect(sx4-U*0.3,cy-U*2,U*0.6,U*4);ctx.restore();}
    ctx.restore();
    /* 标题打字 */
    var ttl=seg(el,6.05,6.7),tc=Math.max(1,Math.floor(ttl*13));
    var TT="TECH DIVISION";
    ctx.save();ctx.globalAlpha=Math.min(1,ttl*1.4);ctx.textAlign="center";ctx.textBaseline="middle";
    ctx.fillStyle="rgba(225,245,255,.96)";ctx.shadowColor="rgba(120,200,255,.9)";ctx.shadowBlur=18;
    ctx.font="800 "+Math.max(14,M*0.055).toFixed(1)+"px 'JetBrains Mono',Consolas,'SF Mono',Menlo,monospace";
    ctx.fillText(TT.slice(0,tc)+(ttl<1&&Math.sin(el*14)>0?"_":""),cx,cy+U*1.52);
    ctx.shadowBlur=0;ctx.globalAlpha=seg(el,6.5,7.1)*0.8;
    ctx.fillStyle="rgba(150,205,240,.9)";
    ctx.font="600 "+Math.max(10,M*0.021).toFixed(1)+"px 'PingFang SC','Microsoft YaHei',sans-serif";
    ctx.fillText("技 术 部 门 · 同 人 游 戏 研 发",cx,cy+U*1.52+M*0.05);
    ctx.restore();
    /* 全息闪烁 */
    if(Math.sin(el*23)>0.985){ctx.fillStyle="rgba(180,230,255,.06)";ctx.fillRect(0,0,w,h);}
  }
  /* --- CRT 扫描线 + 噪点 + 暗角 --- */
  ctx.save();ctx.globalAlpha=0.06;ctx.fillStyle="#000";
  for(var cy2=0;cy2<h;cy2+=3){ctx.fillRect(0,cy2,w,1);}
  ctx.restore();
  for(var gn2=0;gn2<90;gn2++){ctx.fillStyle="rgba(190,225,255,"+(Math.random()*0.05).toFixed(3)+")";
    ctx.fillRect(Math.random()*w,Math.random()*h,1,1);}
  var vg2=ctx.createRadialGradient(cx,cy,M*0.22,cx,cy,Math.max(w,h)*0.72);
  vg2.addColorStop(0,"rgba(0,0,0,0)");vg2.addColorStop(1,"rgba(0,0,0,.6)");
  ctx.fillStyle=vg2;ctx.fillRect(0,0,w,h);
  if(el>7.4)endIntro();
}
/* ---- CRS & UCL：羊皮古卷展开 + 墨线地图 + 罗盘 + 军团盾徽 + 进军箭头 + 火漆印章 ---- */
var crsPaper=[],crsLand=[],crsMark=[],crsArrow=[],crsDust=[],crsInk=[],crsPrevEl=0,crsMarkDone=-1,crsSealHit=false;
var CRS_SERIF="Georgia,'Times New Roman','Songti SC','STSong','SimSun',serif";
function crsRnd(seed){var s=seed||1;return function(){s=(s*16807)%2147483647;return (s%100000)/100000;};}
function crsBlob(bx,by,rx,ry,pts,jit,seed){
  var rnd=crsRnd(seed),arr=[],i;
  for(i=0;i<pts;i++){var a=i/pts*6.283;
    var r=1+(Math.sin(a*3.1+seed)*0.13+Math.cos(a*2.3+seed*1.7)*0.1+(rnd()-0.5)*0.1)*jit;
    arr.push([bx+Math.cos(a)*rx*r,by+Math.sin(a)*ry*r]);}
  arr.push(arr[0].slice());
  var segs=[],tot=0;
  for(i=1;i<arr.length;i++){var d=Math.sqrt(Math.pow(arr[i][0]-arr[i-1][0],2)+Math.pow(arr[i][1]-arr[i-1][1],2));segs.push(d);tot+=d;}
  return {pts:arr,segs:segs,len:tot};
}
function crsSetupFx(w,h){
  var M=Math.min(w,h),cx=w/2,cy=h/2;
  crsPaper=[];var rnd=crsRnd(97);
  for(var i=0;i<150;i++){crsPaper.push({x:rnd(),y:rnd(),l:0.004+rnd()*0.02,a:rnd()*6.283,o:0.03+rnd()*0.07});}
  crsLand=[crsBlob(cx-M*0.2,cy-M*0.06,M*0.26,M*0.17,44,1.1,7),
           crsBlob(cx+M*0.2,cy+M*0.08,M*0.22,M*0.2,38,1.25,23),
           crsBlob(cx+M*0.02,cy-M*0.22,M*0.12,M*0.07,26,0.9,41)];
  crsMark=[{x:cx-M*0.24,y:cy-M*0.05,t:2.2,hue:14},
           {x:cx+M*0.2,y:cy+M*0.05,t:2.68,hue:32},
           {x:cx-M*0.01,y:cy-M*0.2,t:3.16,hue:258}];
  crsArrow=[{a:[cx-M*0.24,cy-M*0.05],b:[cx+M*0.17,cy+M*0.04],cxp:cx-M*0.02,cyp:cy+M*0.3,t0:2.95},
            {a:[cx-M*0.01,cy-M*0.2],b:[cx+M*0.18,cy-M*0.02],cxp:cx+M*0.1,cyp:cy-M*0.28,t0:3.4}];
  crsDust=[];for(var d=0;d<70;d++){crsDust.push({x:Math.random(),y:Math.random(),vx:(Math.random()-0.5)*0.02,vy:-0.008-Math.random()*0.02,ph:Math.random()*6.283,s:0.6+Math.random()*1.8});}
  crsInk=[];for(var k=0;k<40;k++){crsInk.push({a:Math.random()*6.283,r:0.05+Math.random()*0.5,s:0.6+Math.random()*2.6});}
  crsPrevEl=0;crsMarkDone=-1;crsSealHit=false;
}
function crsPoly(ctx,path,grow){
  var lim=path.len*grow;ctx.beginPath();ctx.moveTo(path.pts[0][0],path.pts[0][1]);
  var acc=0;
  for(var i=1;i<path.pts.length&&acc<lim;i++){var L=path.segs[i-1],take=Math.min(L,lim-acc),t=take/L;
    ctx.lineTo(path.pts[i-1][0]+(path.pts[i][0]-path.pts[i-1][0])*t,path.pts[i-1][1]+(path.pts[i][1]-path.pts[i-1][1])*t);acc+=L;}
}
function crsSeal(ctx,x,y,r,rot,al,squash){
  ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.scale(1+0.34*squash,1-0.3*squash);ctx.globalAlpha=al;
  ctx.beginPath();
  for(var i=0;i<28;i++){var a=i/28*6.283,rr=r*(i%2===0?1:0.9);
    if(i===0)ctx.moveTo(Math.cos(a)*rr,Math.sin(a)*rr);else ctx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr);}
  ctx.closePath();
  var g=ctx.createRadialGradient(-r*0.3,-r*0.3,r*0.1,0,0,r);
  g.addColorStop(0,"#d8413a");g.addColorStop(0.55,"#9e1f1c");g.addColorStop(1,"#5c0f0e");
  ctx.fillStyle=g;ctx.shadowColor="rgba(70,10,10,.6)";ctx.shadowBlur=r*0.35;ctx.fill();ctx.shadowBlur=0;
  ctx.strokeStyle="rgba(255,210,190,.35)";ctx.lineWidth=Math.max(1,r*0.05);
  ctx.beginPath();ctx.arc(0,0,r*0.78,0,6.283);ctx.stroke();
  ctx.strokeStyle="rgba(255,225,205,.55)";ctx.lineWidth=Math.max(1,r*0.055);
  ctx.beginPath();ctx.moveTo(-r*0.34,-r*0.3);ctx.lineTo(r*0.34,r*0.3);ctx.moveTo(r*0.34,-r*0.3);ctx.lineTo(-r*0.34,r*0.3);ctx.stroke();
  ctx.fillStyle="rgba(255,235,215,.7)";
  for(var k=0;k<8;k++){var ka=k/8*6.283;ctx.beginPath();ctx.arc(Math.cos(ka)*r*0.6,Math.sin(ka)*r*0.6,r*0.05,0,6.283);ctx.fill();}
  ctx.restore();
}
function drawCRSIntro(ctx,w,h,el){
  var dt=Math.min(0.05,Math.max(0.001,el-crsPrevEl));crsPrevEl=el;
  ctx.clearRect(0,0,w,h);
  var M=Math.min(w,h),cx=w/2,cy=h/2;
  /* --- 暗场 + 烛光呼吸 --- */
  var flick=1+0.05*Math.sin(el*7.3)+0.03*Math.sin(el*13.7);
  var bg=ctx.createRadialGradient(cx,cy,0,cx,cy,Math.max(w,h)*0.75);
  bg.addColorStop(0,"#1d1409");bg.addColorStop(1,"#070402");
  ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
  /* --- 羊皮纸：双卷筒展开 --- */
  var op=easeOut(seg(el,0.12,1.15));
  var pw=w*0.86,ph=h*0.72*op,top=cy-ph/2,bot=cy+ph/2;
  if(op>0.002){
    ctx.save();
    ctx.beginPath();ctx.rect(cx-pw/2,top,pw,ph);ctx.clip();
    var pg=ctx.createLinearGradient(cx-pw/2,top,cx+pw/2,bot);
    pg.addColorStop(0,"#e9d7ae");pg.addColorStop(0.4,"#dfc79b");pg.addColorStop(0.75,"#d3b787");pg.addColorStop(1,"#c6a776");
    ctx.fillStyle=pg;ctx.fillRect(cx-pw/2,top,pw,ph);
    /* 烛光亮度 */
    ctx.fillStyle="rgba(255,240,200,"+(0.09*(flick-1)*8).toFixed(3)+")";ctx.fillRect(cx-pw/2,top,pw,ph);
    /* 污渍与纤维 */
    for(var st2=0;st2<7;st2++){var sxa=cx-pw/2+pw*(0.12+st2*0.12),sya=top+ph*(0.2+((st2*37)%50)/100),srr=M*(0.05+0.03*(st2%3));
      var sg=ctx.createRadialGradient(sxa,sya,0,sxa,sya,srr);
      sg.addColorStop(0,"rgba(120,80,35,"+(0.1+0.04*(st2%2)).toFixed(2)+")");sg.addColorStop(1,"rgba(120,80,35,0)");
      ctx.fillStyle=sg;ctx.beginPath();ctx.arc(sxa,sya,srr,0,6.283);ctx.fill();}
    ctx.strokeStyle="rgba(120,86,44,.1)";ctx.lineWidth=1;
    for(var fi=0;fi<crsPaper.length;fi++){var fp=crsPaper[fi];
      if(fp.y*ph>ph*op)continue;
      var fx=cx-pw/2+fp.x*pw,fy=top+fp.y*ph;
      ctx.beginPath();ctx.moveTo(fx,fy);ctx.lineTo(fx+Math.cos(fp.a)*fp.l*w,fy+Math.sin(fp.a)*fp.l*w);ctx.stroke();}
    /* 焦边 */
    var evg=ctx.createRadialGradient(cx,cy,M*0.28,cx,cy,Math.max(pw,ph)*0.66);
    evg.addColorStop(0,"rgba(90,50,20,0)");evg.addColorStop(0.72,"rgba(78,42,16,"+(0.16).toFixed(3)+")");evg.addColorStop(1,"rgba(38,18,6,.62)");
    ctx.fillStyle=evg;ctx.fillRect(cx-pw/2,top,pw,ph);
    ctx.restore();
    /* 卷筒 */
    for(var rl=0;rl<2;rl++){
      var ry2=rl===0?top:bot;
      var rg2=ctx.createLinearGradient(0,ry2-M*0.05,0,ry2+M*0.05);
      rg2.addColorStop(0,"#6b4a24");rg2.addColorStop(0.35,"#e4cfa4");rg2.addColorStop(0.62,"#f2e3c0");rg2.addColorStop(1,"#5d3f1e");
      ctx.fillStyle=rg2;
      ctx.beginPath();ctx.ellipse(cx,ry2,pw/2*0.99,M*0.034,0,0,6.283);ctx.fill();
      ctx.strokeStyle="rgba(60,36,14,.55)";ctx.lineWidth=1.4;ctx.stroke();
      ctx.fillStyle="rgba(90,58,26,.5)";
      ctx.beginPath();ctx.ellipse(cx-pw/2,ry2,M*0.014,M*0.036,0,0,6.283);ctx.fill();
      ctx.beginPath();ctx.ellipse(cx+pw/2,ry2,M*0.014,M*0.036,0,0,6.283);ctx.fill();}
  }
  /* --- 墨线地图 --- */
  if(op>0.98){
    ctx.save();ctx.lineCap="round";ctx.lineJoin="round";
    for(var li=0;li<crsLand.length;li++){var lp=crsLand[li];
      var grow=easeOut(seg(el,0.95+li*0.32,2.15+li*0.32));
      if(grow<=0)continue;
      ctx.strokeStyle="rgba(64,42,18,.85)";ctx.lineWidth=Math.max(1.4,M*0.0045);
      ctx.shadowColor="rgba(64,42,18,.35)";ctx.shadowBlur=3;
      crsPoly(ctx,lp,grow);ctx.stroke();
      ctx.shadowBlur=0;
      ctx.strokeStyle="rgba(64,42,18,.16)";ctx.lineWidth=Math.max(3,M*0.012);
      crsPoly(ctx,lp,grow);ctx.stroke();
      /* 山脉短线 */
      if(grow>0.9){ctx.strokeStyle="rgba(74,48,20,.5)";ctx.lineWidth=1;
        for(var mm=0;mm<14;mm++){var mp=lp.pts[(mm*3)%lp.pts.length];
          ctx.beginPath();ctx.moveTo(mp[0]-M*0.012,mp[1]+M*0.006);ctx.lineTo(mp[0],mp[1]-M*0.012);ctx.lineTo(mp[0]+M*0.012,mp[1]+M*0.006);ctx.stroke();}}
      /* 墨滴 */
      if(grow>0.2){for(var ik=0;ik<crsInk.length;ik++){var ip=crsInk[ik];
        if((ik+li)%3!==0)continue;
        var ix=lp.pts[ik%lp.pts.length][0]+Math.cos(ip.a)*M*ip.r*0.14,iy=lp.pts[ik%lp.pts.length][1]+Math.sin(ip.a)*M*ip.r*0.14;
        ctx.fillStyle="rgba(64,42,18,"+(0.22*grow).toFixed(3)+")";
        ctx.beginPath();ctx.arc(ix,iy,ip.s,0,6.283);ctx.fill();}}}
    ctx.restore();}
  /* --- 罗盘玫瑰 --- */
  var cmp=seg(el,1.5,2.7);
  if(cmp>0){ctx.save();ctx.translate(cx+M*0.32,cy-M*0.24);ctx.globalAlpha=cmp;
    ctx.rotate(-0.2+ (1-cmp)*0.9);
    var rr=M*0.085;
    ctx.strokeStyle="rgba(64,42,18,.7)";ctx.lineWidth=1.4;
    ctx.beginPath();ctx.arc(0,0,rr*1.2,0,6.283);ctx.stroke();
    ctx.beginPath();ctx.arc(0,0,rr*1.02,0,6.283);ctx.stroke();
    for(var ct=0;ct<32;ct++){var ca=ct/32*6.283,cl=(ct%4===0)?rr*0.16:rr*0.07;
      ctx.beginPath();ctx.moveTo(Math.cos(ca)*rr*1.2,Math.sin(ca)*rr*1.2);ctx.lineTo(Math.cos(ca)*(rr*1.2-cl),Math.sin(ca)*(rr*1.2-cl));ctx.stroke();}
    for(var pt=0;pt<8;pt++){var pa=pt/8*6.283,long=(pt%2===0);
      ctx.beginPath();ctx.moveTo(0,0);
      ctx.lineTo(Math.cos(pa-0.16)*(long?rr*0.4:rr*0.24),Math.sin(pa-0.16)*(long?rr*0.4:rr*0.24));
      ctx.lineTo(Math.cos(pa)*(long?rr:rr*0.5),Math.sin(pa)*(long?rr:rr*0.5));
      ctx.lineTo(Math.cos(pa+0.16)*(long?rr*0.4:rr*0.24),Math.sin(pa+0.16)*(long?rr*0.4:rr*0.24));
      ctx.closePath();
      ctx.fillStyle=(pt%2===0)?"rgba(142,27,27,.85)":"rgba(64,42,18,.7)";ctx.fill();}
    ctx.fillStyle="rgba(64,42,18,.9)";ctx.textAlign="center";ctx.textBaseline="bottom";
    ctx.font="700 "+(M*0.03).toFixed(1)+"px "+CRS_SERIF;ctx.fillText("N",0,-rr*1.3);
    ctx.restore();}
  /* --- 军团盾徽砸下 --- */
  var shk=0;
  for(var mi=0;mi<crsMark.length;mi++){var mk=crsMark[mi];
    var mp2=seg(el,mk.t,mk.t+0.36);
    if(mp2<=0)continue;
    if(crsMarkDone<mi&&el>=mk.t){crsMarkDone=mi;}
    var drop=1-easeOut(mp2),yy=mk.y-drop*M*0.6,xq=mk.x;
    shk=Math.max(shk,(mp2<0.35?(1-mp2/0.35):0));
    /* 尘环 */
    if(mp2>0.3){var dp=(mp2-0.3)/0.7;
      ctx.save();ctx.strokeStyle="rgba(120,88,50,"+(0.5*(1-dp)).toFixed(3)+")";ctx.lineWidth=1+3*(1-dp);
      ctx.beginPath();ctx.ellipse(xq,mk.y+M*0.03,M*0.1*dp*1.4,M*0.03*dp*1.4,0,0,6.283);ctx.stroke();ctx.restore();}
    ctx.save();ctx.translate(xq,yy);
    var sq=mp2<0.32?0:(1-seg(el,mk.t+0.32,mk.t+0.6));
    ctx.scale(1+0.22*sq,1-0.22*sq);
    var sr=M*0.042;
    ctx.beginPath();ctx.moveTo(-sr,-sr*0.9);ctx.lineTo(sr,-sr*0.9);ctx.lineTo(sr,sr*0.15);
    ctx.quadraticCurveTo(sr*0.9,sr*0.85,0,sr*1.2);ctx.quadraticCurveTo(-sr*0.9,sr*0.85,-sr,sr*0.15);ctx.closePath();
    var mg2=ctx.createLinearGradient(-sr,-sr,sr,sr);
    mg2.addColorStop(0,"hsl("+mk.hue+",58%,42%)");mg2.addColorStop(1,"hsl("+mk.hue+",62%,22%)");
    ctx.fillStyle=mg2;ctx.shadowColor="rgba(40,20,8,.5)";ctx.shadowBlur=sr*0.4;ctx.fill();ctx.shadowBlur=0;
    ctx.strokeStyle="rgba(240,220,180,.8)";ctx.lineWidth=Math.max(1,sr*0.09);ctx.stroke();
    ctx.strokeStyle="rgba(248,236,206,.9)";ctx.lineWidth=Math.max(1.2,sr*0.12);
    ctx.beginPath();ctx.moveTo(0,-sr*0.55);ctx.lineTo(0,sr*0.55);ctx.moveTo(-sr*0.42,-sr*0.1);ctx.lineTo(sr*0.42,-sr*0.1);ctx.stroke();
    ctx.restore();}
  /* --- 进军箭头 --- */
  if(op>0.98){ctx.save();ctx.lineCap="round";
    for(var ai=0;ai<crsArrow.length;ai++){var ar=crsArrow[ai];
      var ag=easeOut(seg(el,ar.t0,ar.t0+1.35));
      if(ag<=0)continue;
      var steps=46,lim=Math.floor(steps*ag),prev=null;
      ctx.strokeStyle="rgba(142,27,27,.92)";ctx.lineWidth=Math.max(2.4,M*0.0075);
      ctx.shadowColor="rgba(142,27,27,.45)";ctx.shadowBlur=6;
      ctx.beginPath();ctx.moveTo(ar.a[0],ar.a[1]);
      for(var sp=1;sp<=lim;sp++){var t=sp/steps,mt=1-t;
        var px=mt*mt*ar.a[0]+2*mt*t*ar.cxp+t*t*ar.b[0],py=mt*mt*ar.a[1]+2*mt*t*ar.cyp+t*t*ar.b[1];
        ctx.lineTo(px,py);prev=[px,py];}
      ctx.stroke();ctx.shadowBlur=0;
      /* 箭头头部 */
      if(prev&&ag>0.02){var t2=Math.max(0.001,ag-0.03),mt2=1-t2;
        var hx=mt2*mt2*ar.a[0]+2*mt2*t2*ar.cxp+t2*t2*ar.b[0],hy=mt2*mt2*ar.a[1]+2*mt2*t2*ar.cyp+t2*t2*ar.b[1];
        var ang2=Math.atan2(prev[1]-hy,prev[0]-hx);
        ctx.save();ctx.translate(prev[0],prev[1]);ctx.rotate(ang2);
        ctx.fillStyle="rgba(142,27,27,.95)";
        ctx.beginPath();ctx.moveTo(M*0.026,0);ctx.lineTo(-M*0.008,-M*0.014);ctx.lineTo(-M*0.008,M*0.014);ctx.closePath();ctx.fill();
        ctx.restore();}
      if(ag>0.5){ctx.fillStyle="rgba(142,27,27,.28)";
        ctx.beginPath();ctx.arc(ar.b[0],ar.b[1],M*0.02*ag,0,6.283);ctx.fill();}}
    ctx.restore();}
  /* --- 火漆印章 --- */
  var seal=seg(el,4.15,4.78);
  if(seal>0){
    if(seal>0.62&&!crsSealHit){crsSealHit=true;}
    var se=easeOut(seal),sy=cy+M*0.28-(se*M*0.28),sq2=seal>0.62?(1-seg(el,4.62,5.1))*1:0;
    if(seal>0.62){var bp=(seal-0.62)/0.38;shk=Math.max(shk,(1-bp)*1.5);
      ctx.fillStyle="rgba(180,60,40,"+(0.16*(1-bp)).toFixed(3)+")";ctx.fillRect(0,0,w,h);
      var puff=ctx.createRadialGradient(cx,cy+M*0.28,0,cx,cy+M*0.28,M*0.3*bp);
      puff.addColorStop(0,"rgba(190,70,45,"+(0.3*(1-bp)).toFixed(3)+")");puff.addColorStop(1,"rgba(190,70,45,0)");
      ctx.fillStyle=puff;ctx.fillRect(0,0,w,h);
      for(var wd=0;wd<12;wd++){var wa=wd/12*6.283,wr=M*0.03+M*0.09*bp*(0.4+0.6*((wd%3)/2));
        ctx.fillStyle="rgba(158,31,28,"+(0.7*(1-bp)).toFixed(3)+")";
        ctx.beginPath();ctx.arc(cx+Math.cos(wa)*wr,cy+M*0.28+Math.sin(wa)*wr*0.5,M*0.007*(1-bp*0.6),0,6.283);ctx.fill();}}
    crsSeal(ctx,cx,cy+M*0.28,M*0.062,0.18,Math.min(1,seal*2.2),sq2);}
  /* --- 尘埃 --- */
  for(var di=0;di<crsDust.length;di++){var du=crsDust[di];
    du.x+=du.vx*dt;du.y+=du.vy*dt;
    if(du.y<-0.05){du.y=1.05;du.x=Math.random();}
    if(du.x<-0.05)du.x=1.05;if(du.x>1.05)du.x=-0.05;
    var da=(0.1+0.25*(0.5+0.5*Math.sin(el*2+du.ph)))*seg(el,0.5,1.6);
    ctx.fillStyle="rgba(255,225,175,"+da.toFixed(3)+")";
    ctx.fillRect(du.x*w,du.y*h,du.s,du.s);}
  /* --- 镜头震动（盾徽与印章） --- */
  var shxD=codShake(el,[2.2,2.68,3.16,4.6],1)*0.6;
  ctx.save();
  if(shxD>0)ctx.translate((Math.random()-0.5)*shxD*16,(Math.random()-0.5)*shxD*12);
  /* --- 标题 --- */
  var TITLE="CRS & UCL",FS=Math.min(w*0.12,M*0.14);
  ctx.textAlign="center";ctx.textBaseline="middle";
  ctx.font="700 "+FS.toFixed(1)+"px "+CRS_SERIF;
  var tw2=ctx.measureText(TITLE).width,scale2=Math.min(1,(w*0.8)/tw2),FS2=FS*scale2;
  ctx.font="700 "+FS2.toFixed(1)+"px "+CRS_SERIF;
  var chars=TITLE.split(""),cw=[],tot=0;
  for(var ci=0;ci<chars.length;ci++){var wdt=ctx.measureText(chars[ci]).width;cw.push(wdt);tot+=wdt;}
  var lx=cx-tot/2,ty0=cy+M*0.02;
  /* 标题衬底：在地图上“揭”出一块干净的纸面，避免图文互相遮挡 */
  var plate=seg(el,4.5,5.25);
  if(plate>0){ctx.save();ctx.globalAlpha=plate;
    ctx.translate(cx,ty0+M*0.05);ctx.scale(1,0.56);
    var pgg=ctx.createRadialGradient(0,0,0,0,0,M*0.46);
    pgg.addColorStop(0,"rgba(233,216,180,.98)");pgg.addColorStop(0.6,"rgba(228,209,170,.94)");
    pgg.addColorStop(0.85,"rgba(224,203,164,.5)");pgg.addColorStop(1,"rgba(224,203,164,0)");
    ctx.fillStyle=pgg;ctx.beginPath();ctx.arc(0,0,M*0.46,0,6.283);ctx.fill();
    ctx.scale(1,1/0.56);
    ctx.strokeStyle="rgba(120,86,44,"+(0.35*plate).toFixed(3)+")";ctx.lineWidth=1;
    ctx.beginPath();ctx.ellipse(0,M*0.05,M*0.4,M*0.13,0,0,6.283);ctx.stroke();
    ctx.restore();}
  for(var c2=0;c2<chars.length;c2++){
    var c0=4.7+c2*0.07,pe2=easeOut(seg(el,c0,c0+0.5));
    if(pe2<=0){lx+=cw[c2];continue;}
    ctx.save();ctx.globalAlpha=pe2;
    ctx.translate(lx+cw[c2]/2,ty0-(1-pe2)*M*0.26);
    ctx.rotate((1-pe2)*-0.22);
    ctx.font="700 "+FS2.toFixed(1)+"px "+CRS_SERIF;
    ctx.shadowColor="rgba(40,20,6,.5)";ctx.shadowBlur=16*pe2;
    ctx.fillStyle="#3a2410";ctx.fillText(chars[c2],0,0);
    ctx.shadowBlur=0;ctx.lineWidth=Math.max(1,FS2*0.018);ctx.strokeStyle="rgba(201,154,60,.9)";ctx.strokeText(chars[c2],0,0);
    ctx.restore();lx+=cw[c2];}
  var sub3=seg(el,5.4,6.0);
  if(sub3>0){ctx.save();ctx.globalAlpha=sub3;
    ctx.font="600 "+Math.max(11,Math.min(w*0.026,M*0.03)).toFixed(1)+"px "+CRS_SERIF;
    ctx.fillStyle="rgba(74,48,20,.92)";ctx.textAlign="center";
    ctx.fillText("战 争 与 战 役 的 架 空 叙 事 协 作",cx,ty0+FS2*0.78);
    ctx.strokeStyle="rgba(142,27,27,.5)";ctx.lineWidth=1.2;
    var lw=w*0.24*sub3;
    ctx.beginPath();ctx.moveTo(cx-lw,ty0+FS2*1.05);ctx.lineTo(cx+lw,ty0+FS2*1.05);ctx.stroke();ctx.restore();}
  ctx.restore();
  /* --- 纸面噪点 + 暗角 --- */
  for(var gn2=0;gn2<110;gn2++){ctx.fillStyle="rgba(60,36,14,"+(Math.random()*0.07).toFixed(3)+")";
    ctx.fillRect(Math.random()*w,Math.random()*h,1,1);}
  var vg2=ctx.createRadialGradient(cx,cy,M*0.24,cx,cy,Math.max(w,h)*0.74);
  vg2.addColorStop(0,"rgba(0,0,0,0)");vg2.addColorStop(1,"rgba(0,0,0,.62)");
  ctx.fillStyle=vg2;ctx.fillRect(0,0,w,h);
  if(el>6.7)endIntro();
}
/* ---- RTL：锻打火花 + 金属字 ---- */


/* ---- MGWT：血红色蝴蝶 + 天平 + 审判标题 ---- */
var mgwtFlies=[];
function mgwtSetup(w,h){
  mgwtFlies=[];
  for(var i=0;i<9;i++){
    mgwtFlies.push({ox:Math.random()*6.283,sp:0.55+Math.random()*0.75,s:0.5+Math.random()*0.8,
      flap:Math.random()*6.283,hx:(0.14+Math.random()*0.72)*w,hy:(0.16+Math.random()*0.6)*h,
      x:Math.random()*w,y:Math.random()*h});
  }
}
function drawButterfly(ctx,x,y,s,flap,al){
  var f=0.3+0.7*Math.abs(Math.cos(flap));
  ctx.save();ctx.translate(x,y);ctx.globalAlpha=al;ctx.scale(s,s);
  ctx.shadowColor="rgba(200,20,44,.7)";ctx.shadowBlur=12;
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
    ctx.shadowBlur=0;
    ctx.strokeStyle="rgba(26,0,6,.8)";ctx.lineWidth=1.2;
    ctx.beginPath();ctx.moveTo(0,-2);ctx.bezierCurveTo(8,-26,34,-24,28,-6);ctx.stroke();
    ctx.strokeStyle="rgba(255,170,180,.3)";ctx.lineWidth=.7;
    ctx.beginPath();ctx.moveTo(3,-3);ctx.lineTo(22,-13);ctx.moveTo(4,2);ctx.lineTo(19,6);ctx.stroke();
    ctx.restore();
  }
  ctx.shadowBlur=0;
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
  ctx.shadowColor="rgba(255,180,90,"+Math.max(0,glow).toFixed(2)+")";ctx.shadowBlur=S*0.16;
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
function drawMGWT(ctx,w,h,el){
  ctx.clearRect(0,0,w,h);
  var cx=w/2,cy=h*0.44;
  var g=ctx.createRadialGradient(cx,cy*0.9,0,cx,cy,Math.max(w,h)*0.78);
  g.addColorStop(0,"#31091f");g.addColorStop(.5,"#160410");g.addColorStop(1,"#07010a");
  ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
  var br=0.5+0.5*Math.sin(el*2.3);
  var c1=ctx.createRadialGradient(w*0.16,h*0.74,0,w*0.16,h*0.74,w*0.24);
  c1.addColorStop(0,"rgba(255,168,92,"+(0.13+0.09*br).toFixed(3)+")");c1.addColorStop(1,"rgba(255,140,60,0)");
  ctx.fillStyle=c1;ctx.fillRect(0,0,w,h);
  var c2=ctx.createRadialGradient(w*0.85,h*0.28,0,w*0.85,h*0.28,w*0.22);
  c2.addColorStop(0,"rgba(150,70,220,"+(0.1+0.07*(1-br)).toFixed(3)+")");c2.addColorStop(1,"rgba(120,50,200,0)");
  ctx.fillStyle=c2;ctx.fillRect(0,0,w,h);
  if(!mgwtFlies.length)mgwtSetup(w,h);
  var up=easeOut(seg(el,1.15,2.5));
  var tilt=Math.sin(el*1.6)*0.15*(1-seg(el,2.9,4.1));
  if(up>0)drawScales(ctx,cx,cy-h*0.02,Math.min(w,h)*0.34*(0.55+0.45*up),tilt,up,0.45+0.35*Math.sin(el*3));
  var orb=seg(el,2.4,3.6);
  for(var i=0;i<mgwtFlies.length;i++){
    var b=mgwtFlies[i],tt=el*b.sp,tx,ty;
    if(orb<1){
      var a0=b.ox+tt*0.8;
      tx=b.hx+Math.cos(a0)*w*0.15;ty=b.hy+Math.sin(a0*1.3)*h*0.12;
    }else{
      var a1=b.ox+(tt-2.4)*0.6+i*0.7;
      var rr=Math.min(w,h)*(0.17+0.09*(i%3));
      tx=cx+Math.cos(a1)*rr*1.5;ty=cy+Math.sin(a1)*rr*0.8;
    }
    b.x+=(tx-b.x)*0.05;b.y+=(ty-b.y)*0.05;b.flap+=0.3+b.sp*0.2;
    var ap=seg(el,0.3+i*0.1,0.85+i*0.1);
    drawButterfly(ctx,b.x,b.y,b.s*(0.6+0.4*ap),b.flap,0.3+0.7*ap);
  }
  var pl=seg(el,2.9,3.7);
  if(pl>0&&pl<1){
    ctx.save();ctx.globalAlpha=0.45*(1-pl);ctx.strokeStyle="#ff3b5c";ctx.lineWidth=2.5;
    ctx.beginPath();ctx.arc(cx,cy,Math.min(w,h)*(0.08+0.62*pl),0,6.283);ctx.stroke();ctx.restore();
  }
  var FF="Georgia,'Times New Roman','Songti SC','STSong',serif";
  var FS=Math.min(w*0.15,h*0.24);
  ctx.save();ctx.textBaseline="middle";ctx.font="700 "+FS+"px "+FF;
  var chars=["M","G","W","T"],gap=FS*0.14,ws=[],tot=0;
  for(var q=0;q<chars.length;q++){ws[q]=ctx.measureText(chars[q]).width;tot+=ws[q];}
  tot+=gap*(chars.length-1);
  var k=Math.min(1,(w*0.78)/tot);FS*=k;tot*=k;gap*=k;
  for(var q2=0;q2<chars.length;q2++)ws[q2]*=k;
  var x0=cx-tot/2,by=cy+FS*0.06;
  for(var ci=0;ci<chars.length;ci++){
    var cp=easeOut(seg(el,3.5+ci*0.17,4.25+ci*0.17));
    if(cp>0){
      var ccx=x0+ws[ci]/2;
      ctx.save();ctx.globalAlpha=cp;ctx.textAlign="center";ctx.textBaseline="middle";
      ctx.font="700 "+FS+"px "+FF;
      ctx.translate(ccx,by+(1-cp)*FS*0.3);
      ctx.fillStyle="rgba(178,16,42,"+(0.9*cp).toFixed(2)+")";ctx.fillText(chars[ci],FS*0.05,FS*0.055);
      ctx.lineJoin="round";ctx.lineWidth=FS*0.11;ctx.strokeStyle="rgba(8,1,7,"+cp.toFixed(2)+")";ctx.strokeText(chars[ci],0,0);
      var lg=ctx.createLinearGradient(0,-FS*0.5,0,FS*0.5);
      lg.addColorStop(0,"#ffffff");lg.addColorStop(.55,"#f4e9f1");lg.addColorStop(1,"#dcc6d6");
      ctx.fillStyle=lg;ctx.fillText(chars[ci],0,0);
      ctx.restore();
    }
    x0+=ws[ci]+gap;
  }
  var mi=easeOut(seg(el,4.35,5.0));
  if(mi>0){
    drawScales(ctx,cx-tot/2-FS*0.55,by,FS*0.42,Math.sin(el*1.3)*0.12,mi*0.95,0.4);

    drawScales(ctx,cx+tot/2+FS*0.55,by,FS*0.42,-Math.sin(el*1.3)*0.12,mi*0.95,0.4);
  }
  var su=easeOut(seg(el,4.7,5.5));
  if(su>0){
    var label="魔法少女的魔女审判";
    ctx.save();ctx.globalAlpha=su;ctx.textAlign="left";ctx.textBaseline="middle";
    var sfs=Math.max(13,FS*0.27);
    ctx.font="600 "+sfs+"px 'STXingkai','华文行楷','Xingkai SC','STKaiti','KaiTi','楷体',cursive";
    var sp=sfs*0.5,wt=0;
    for(var z=0;z<label.length;z++)wt+=ctx.measureText(label.charAt(z)).width+sp;
    var lx=cx-wt/2,ly=by+FS*0.82;
    for(var z2=0;z2<label.length;z2++){
      var ch=label.charAt(z2),cw=ctx.measureText(ch).width;
      ctx.fillStyle="rgba(10,1,8,.9)";ctx.fillText(ch,lx+sfs*0.06,ly+sfs*0.06);
      ctx.lineJoin="round";ctx.lineWidth=sfs*0.14;ctx.strokeStyle="rgba(248,238,246,.92)";
      ctx.strokeText(ch,lx,ly);
      ctx.fillStyle="#f8eef6";ctx.fillText(ch,lx,ly);
      lx+=cw+sp;
    }
    ctx.restore();
  }
  ctx.restore();
  var vg=ctx.createRadialGradient(cx,cy,Math.min(w,h)*0.2,cx,cy,Math.max(w,h)*0.72);
  vg.addColorStop(0,"rgba(0,0,0,0)");vg.addColorStop(1,"rgba(0,0,0,.62)");
  ctx.fillStyle=vg;ctx.fillRect(0,0,w,h);
  if(el>6.0)endIntro();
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
  var dpr=Math.min(window.devicePixelRatio||1,2);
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
  ctx.shadowColor="rgba(255,90,20,.85)";ctx.shadowBlur=Math.min(w,h)*0.06;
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
  rtlMotes=[];for(i=0;i<92;i++){rtlMotes.push({x:Math.random(),y:Math.random(),v:0.05+Math.random()*0.18,
    dx:(Math.random()-0.5)*0.05,s:0.7+Math.random()*2.6,ph:Math.random()*6.283});}
  rtlSparks=[];
  for(i=0;i<330;i++){rtlSparks.push(rtlSeedSpark(w,h,cx,h*0.6,M,true));}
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
function drawRTLIntro(ctx,w,h,el){
  var dt=Math.min(0.05,Math.max(0.001,el-rtlPrevEl));rtlPrevEl=el;
  ctx.clearRect(0,0,w,h);
  var M=Math.min(w,h),cx=w/2,cy=h*0.5,srcX=cx,srcY=h*0.62;
  /* --- 炉膛底 --- */
  var bg=ctx.createRadialGradient(cx,h*0.62,0,cx,h*0.62,Math.max(w,h)*0.8);
  bg.addColorStop(0,"#1a0d07");bg.addColorStop(0.55,"#0d0705");bg.addColorStop(1,"#050406");
  ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
  /* --- 倒放胶片条纹（向左跑） --- */
  var stA=0.1*(1-seg(el,5.2,6.0));
  if(stA>0.002){ctx.save();ctx.globalAlpha=stA;ctx.fillStyle="rgba(255,190,120,1)";
    var bw=Math.max(10,M*0.02),sp2=bw*2.4,off=(-el*w*0.16)%(sp2*2);
    for(var sx0=-sp2*2+off;sx0<w+sp2;sx0+=sp2*2){ctx.fillRect(sx0,0,bw*0.42,h);}
    ctx.restore();}
  /* --- 铁砧 --- */
  var anvA=seg(el,0,0.5);
  if(anvA>0){ctx.save();ctx.globalAlpha=anvA*0.95;
    ctx.fillStyle="#0a0d11";ctx.strokeStyle="rgba(255,150,70,.5)";ctx.lineWidth=2;
    ctx.beginPath();
    ctx.moveTo(srcX-M*0.16,h*0.62);ctx.lineTo(srcX+M*0.16,h*0.62);
    ctx.lineTo(srcX+M*0.1,h*0.68);ctx.lineTo(srcX+M*0.13,h*0.76);
    ctx.lineTo(srcX-M*0.13,h*0.76);ctx.lineTo(srcX-M*0.1,h*0.68);ctx.closePath();
    ctx.fill();ctx.stroke();ctx.restore();}
  /* --- 锤子倒放：从砧面抬起 --- */
  var hm=1-easeOut(seg(el,0.05,1.55));
  if(hm>0.001){ctx.save();ctx.translate(srcX+M*0.03,h*0.62-M*0.02);
    ctx.rotate(-0.35-hm*1.85);
    ctx.globalAlpha=0.95;
    var gg=ctx.createLinearGradient(0,-M*0.02,0,M*0.02);
    gg.addColorStop(0,"#3d444c");gg.addColorStop(1,"#171b20");
    ctx.fillStyle=gg;ctx.strokeStyle="rgba(255,170,90,.45)";ctx.lineWidth=1.6;
    ctx.fillRect(-M*0.012,-M*0.3,M*0.024,M*0.3);ctx.strokeRect(-M*0.012,-M*0.3,M*0.024,M*0.3);
    ctx.fillRect(-M*0.06,-M*0.38,M*0.12,M*0.085);ctx.strokeRect(-M*0.06,-M*0.38,M*0.12,M*0.085);
    ctx.restore();
    /* 锤头拖影 */
    ctx.save();ctx.globalAlpha=0.16*hm;ctx.strokeStyle="rgba(255,190,110,1)";ctx.lineWidth=M*0.02;
    ctx.beginPath();ctx.arc(srcX+M*0.03,h*0.62-M*0.02,M*0.34,-0.35-hm*1.85,-0.35-hm*1.85+0.55);ctx.stroke();ctx.restore();}
  /* --- 逆向冲击波（外收） --- */
  for(var rw=0;rw<3;rw++){var t0=0.1+rw*0.5,rp=seg(el,t0,t0+1.0);
    if(rp>0&&rp<1){var rr=(1-easeOut(rp))*M*(0.55+rw*0.12)+M*0.02;
      ctx.save();ctx.strokeStyle="rgba(255,160,70,"+(0.5*Math.sin(rp*Math.PI)).toFixed(3)+")";
      ctx.lineWidth=1+4*Math.sin(rp*Math.PI);ctx.shadowColor="rgba(255,140,50,.8)";ctx.shadowBlur=14;
      ctx.beginPath();ctx.ellipse(srcX,srcY,rr,rr*0.42,0,0,6.283);ctx.stroke();ctx.restore();}}
  /* --- 火花倒吸 --- */
  var spA=(1-seg(el,1.9,2.6));
  if(spA>0.001){
    for(var si=0;si<rtlSparks.length;si++){var sp=rtlSparks[si];
      var ddx=srcX-sp.x,ddy=srcY-sp.y,LL=Math.max(1,Math.sqrt(ddx*ddx+ddy*ddy));
      sp.vx+=ddx/LL*dt*M*2.4;sp.vy+=ddy/LL*dt*M*2.4;
      sp.x+=sp.vx*dt;sp.y+=sp.vy*dt;sp.life+=dt;
      if(LL<M*0.05||sp.life>sp.ttl){rtlSparks[si]=rtlSeedSpark(w,h,srcX,srcY,M,false);continue;}
      var la=Math.min(1,sp.life*3)*(1-sp.life/sp.ttl)*spA;
      ctx.strokeStyle=sp.red?"rgba(255,110,45,"+(la*0.95).toFixed(3)+")":"rgba(255,220,150,"+la.toFixed(3)+")";
      ctx.lineWidth=sp.s*la;ctx.beginPath();ctx.moveTo(sp.x,sp.y);ctx.lineTo(sp.x-sp.vx*0.03,sp.y-sp.vy*0.03);ctx.stroke();}
    ctx.save();ctx.globalAlpha=spA*0.5;
    var cg=ctx.createRadialGradient(srcX,srcY,0,srcX,srcY,M*0.16);
    cg.addColorStop(0,"rgba(255,225,160,.9)");cg.addColorStop(1,"rgba(255,120,40,0)");
    ctx.fillStyle=cg;ctx.beginPath();ctx.arc(srcX,srcY,M*0.16,0,6.283);ctx.fill();ctx.restore();}
  /* --- 火海退去（逆放：水位下撤） --- */
  var lv=easeOut(seg(el,1.1,2.7));
  var seaY=h*(0.5+0.46*lv);
  if(lv<0.999){ctx.save();
    var hgt=h-seaY;
    var lg=ctx.createLinearGradient(0,seaY,0,h);
    lg.addColorStop(0,"rgba(255,150,50,"+(0.3*(1-lv*0.6)).toFixed(3)+")");
    lg.addColorStop(0.4,"rgba(220,70,18,"+(0.34*(1-lv*0.5)).toFixed(3)+")");
    lg.addColorStop(1,"rgba(120,20,8,"+(0.4*(1-lv*0.4)).toFixed(3)+")");
    ctx.fillStyle=lg;ctx.beginPath();ctx.moveTo(0,h);
    for(var xx=0;xx<=w;xx+=14){ctx.lineTo(xx,seaY+Math.sin(xx*0.013-el*3.2)*hgt*0.12);}
    ctx.lineTo(w,h);ctx.closePath();ctx.fill();
    ctx.strokeStyle="rgba(255,215,140,"+(0.5*(1-lv)).toFixed(3)+")";ctx.lineWidth=2;
    ctx.beginPath();
    for(var x2=0;x2<=w;x2+=14){var yy=seaY+Math.sin(x2*0.013-el*3.2)*hgt*0.12;
      if(x2===0)ctx.moveTo(x2,yy);else ctx.lineTo(x2,yy);}
    ctx.stroke();ctx.restore();
    /* 熔滴从海面往上倒流 */
    for(var dr=0;dr<16;dr++){var dxp=(dr*97%w),dyp=seaY-((el*140+dr*77)%(h*0.5));
      ctx.fillStyle="rgba(255,170,80,"+(0.5*(1-lv)).toFixed(3)+")";
      ctx.beginPath();ctx.ellipse(dxp,dyp,1.8,5.5,0,0,6.283);ctx.fill();}}
  /* --- 熔滴粒子回流成字 --- */
  for(var pi=0;pi<rtlParts.length;pi++){var pt=rtlParts[pi];
    var pp=easeOut(seg(el,1.45+pt.dl*0.9,2.55+pt.dl*0.9+0.85));
    if(pp<=0)continue;
    var px=pt.sx+(pt.tx-pt.sx)*pp,py=pt.sy+(pt.ty-pt.sy)*pp;
    var arc=Math.sin(pp*Math.PI)*M*0.05;
    ctx.save();ctx.globalAlpha=0.35+0.65*pp;
    ctx.fillStyle="hsl("+pt.hue.toFixed(0)+",92%,"+(48+22*pp).toFixed(0)+"%)";
    ctx.shadowColor="rgba(255,130,40,.85)";ctx.shadowBlur=9*pp;
    ctx.beginPath();ctx.arc(px,py-arc,pt.size*(1-0.28*pp),0,6.283);ctx.fill();
    if(pp<0.9){ctx.strokeStyle="hsla("+pt.hue.toFixed(0)+",92%,55%,"+(0.4*(1-pp)).toFixed(3)+")";
      ctx.lineWidth=pt.size*0.5;ctx.beginPath();ctx.moveTo(px,py-arc);ctx.lineTo(pt.sx+(pt.tx-pt.sx)*(pp-0.05),pt.sy+(pt.ty-pt.sy)*(pp-0.05));ctx.stroke();}
    ctx.restore();}
  /* --- 字形实体化（内部熔液向上倒流） --- */
  var solid=seg(el,3.1,4.2);
  if(solid>0){
    var FS=Math.min(w*0.30,h*0.30);
    ctx.save();ctx.textAlign="center";ctx.textBaseline="middle";
    ctx.font="900 "+FS.toFixed(1)+"px "+rtlFF;
    ctx.globalAlpha=solid;
    ctx.save();
    ctx.beginPath();ctx.rect(0,cy-FS,w,FS*1.4);ctx.clip();
    var lgd=ctx.createLinearGradient(0,cy-FS*0.6,0,cy+FS*0.6);
    lgd.addColorStop(0,"#fff2c8");lgd.addColorStop(0.34,"#ffb44a");lgd.addColorStop(0.62,"#e0561c");lgd.addColorStop(1,"#8a1c0c");
    ctx.fillStyle=lgd;ctx.fillText("RTL",cx,cy);
    /* 向上流动的熔液光带 */
    ctx.globalCompositeOperation="lighter";
    for(var bb=0;bb<4;bb++){var bpos=cy+FS*0.7-(((el*0.34+bb*0.25)%1)*FS*1.6);
      var bgd=ctx.createLinearGradient(0,bpos-FS*0.16,0,bpos+FS*0.16);
      bgd.addColorStop(0,"rgba(255,170,80,0)");bgd.addColorStop(0.5,"rgba(255,225,150,.35)");bgd.addColorStop(1,"rgba(255,170,80,0)");
      ctx.fillStyle=bgd;ctx.fillRect(cx-w*0.4,bpos-FS*0.16,w*0.8,FS*0.32);}
    ctx.globalCompositeOperation="source-over";
    ctx.restore();
    ctx.lineWidth=Math.max(1.4,FS*0.016);ctx.strokeStyle="rgba(255,235,170,.9)";
    ctx.shadowColor="rgba(255,140,40,.9)";ctx.shadowBlur=FS*0.28;
    ctx.strokeText("RTL",cx,cy);ctx.shadowBlur=0;
    /* 焦壳裂纹 */
    if(solid>0.5){ctx.save();ctx.globalAlpha=(solid-0.5)*1.6;ctx.strokeStyle="rgba(40,12,4,.6)";ctx.lineWidth=1.4;
      for(var ck=0;ck<9;ck++){var cx0=cx-FS*0.5+FS*(ck/9),cy0=cy-FS*0.3;
        ctx.beginPath();ctx.moveTo(cx0,cy0);
        ctx.lineTo(cx0+FS*0.05*Math.sin(ck*2.1),cy0+FS*0.22);
        ctx.lineTo(cx0-FS*0.03,cy0+FS*0.44);ctx.stroke();}
      ctx.restore();}
    /* 色散 */
    ctx.globalAlpha=solid*0.3;ctx.lineWidth=1.2;
    ctx.strokeStyle="rgba(255,60,70,.8)";ctx.save();ctx.translate(3.5,0);ctx.strokeText("RTL",cx,cy);ctx.restore();
    ctx.strokeStyle="rgba(60,200,255,.8)";ctx.save();ctx.translate(-3.5,0);ctx.strokeText("RTL",cx,cy);ctx.restore();
    ctx.restore();}
  /* --- 逆向收拢闪 + 副标题 --- */
  var inw=seg(el,3.85,4.75);
  if(inw>0&&inw<1){ctx.save();
    var ir=(1-easeOut(inw))*M*0.9+M*0.02;
    ctx.strokeStyle="rgba(255,220,160,"+(0.55*Math.sin(inw*Math.PI)).toFixed(3)+")";ctx.lineWidth=2+3*Math.sin(inw*Math.PI);
    ctx.shadowColor="rgba(255,170,70,.9)";ctx.shadowBlur=18;
    ctx.beginPath();ctx.arc(cx,cy,ir,0,6.283);ctx.stroke();ctx.restore();
    ctx.fillStyle="rgba(255,200,140,"+(0.1*Math.sin(inw*Math.PI)).toFixed(3)+")";ctx.fillRect(0,0,w,h);}
  var SUB="逆 时 序 · 从 结 局 开 始 的 世 界";
  var sfs=Math.max(11,Math.min(w*0.026,M*0.032));
  ctx.textAlign="center";ctx.textBaseline="middle";
  ctx.font="600 "+sfs.toFixed(1)+"px "+rtlFF;
  var sc=ctx.measureText(SUB).width,k=Math.min(1,(w*0.8)/sc),sf2=sfs*k;
  ctx.font="600 "+sf2.toFixed(1)+"px "+rtlFF;
  /* 副标题整行（从下方升回位＝倒放） */
  var sub2=seg(el,4.15,5.25);
  if(sub2>0){ctx.save();ctx.globalAlpha=sub2;
    ctx.font="600 "+sf2.toFixed(1)+"px "+rtlFF;
    ctx.fillStyle="rgba(255,206,150,.95)";ctx.shadowColor="rgba(255,120,40,.65)";ctx.shadowBlur=12;
    ctx.fillText(SUB,cx,cy+Math.min(w*0.3,h*0.3)*0.66+(1-sub2)*M*0.08);
    ctx.shadowBlur=0;ctx.strokeStyle="rgba(255,150,70,.45)";ctx.lineWidth=1.2;
    var lw2=w*0.22*sub2;ctx.beginPath();ctx.moveTo(cx-lw2,cy+Math.min(w*0.3,h*0.3)*0.66+M*0.05);ctx.lineTo(cx+lw2,cy+Math.min(w*0.3,h*0.3)*0.66+M*0.05);ctx.stroke();
    ctx.restore();}
  /* --- 倒放 HUD --- */
  var hudA=seg(el,0,0.6)*(1-seg(el,5.4,6.1));
  if(hudA>0.001){ctx.save();ctx.globalAlpha=hudA;
    var M2=M;
    ctx.font="700 "+Math.max(9,M2*0.019).toFixed(1)+"px Consolas,'Courier New',monospace";
    ctx.textBaseline="top";
    ctx.textAlign="left";ctx.fillStyle="rgba(255,170,90,.9)";
    ctx.fillText(((Math.sin(el*9)>0)?"◀◀ REVERSE PLAY":"◀◀ REVERSE PLAY"),M2*0.05,M2*0.06);
    ctx.fillStyle="rgba(200,160,120,.6)";
    ctx.fillText("SPEED 0.5x  ·  FIELD RECOVER",M2*0.05,M2*0.06+M2*0.028);
    ctx.textAlign="right";ctx.fillStyle="rgba(255,210,150,.95)";
    ctx.fillText("TC "+rtlTCstr(Math.max(0,(6.6-el)*24)),w-M2*0.05,M2*0.06);
    /* 倒带回卷条（右→左） */
    var segs=10,done=Math.floor((1-seg(el,0,6.0))*segs);
    for(var sg=0;sg<segs;sg++){
      ctx.fillStyle=(sg<done)?"rgba(255,160,70,.9)":"rgba(120,90,70,.28)";
      ctx.fillRect(w-M2*0.05-(sg+1)*M2*0.026,M2*0.06+M2*0.03,M2*0.02,M2*0.008);}
    ctx.textAlign="right";ctx.fillStyle="rgba(200,160,120,.55)";
    ctx.fillText("RTL · REVERSE-CHRONOLOGY",w-M2*0.05,M2*0.06+M2*0.052);
    ctx.restore();}
  /* --- 余烬上升（反向重力） --- */
  for(var mi=0;mi<rtlMotes.length;mi++){var mo=rtlMotes[mi];
    mo.y-=mo.v*dt*0.35;if(mo.y<-0.05){mo.y=1.05;mo.x=Math.random();}
    var mxa=(mo.x+mo.dx*Math.sin(el*0.9+mo.ph))*w;
    var mda=(0.12+0.3*(0.5+0.5*Math.sin(el*3+mo.ph)))*seg(el,0.4,1.5);
    ctx.fillStyle="rgba(255,"+(150+Math.floor(60*Math.abs(Math.sin(mo.ph)))).toString()+",70,"+mda.toFixed(3)+")";
    ctx.fillRect(mxa,mo.y*h,mo.s,mo.s);}
  /* --- 倒放跳帧闪烁 --- */
  if(Math.floor(el*4)!==Math.floor((el-dt)*4)&&Math.sin(el*31)>0.2){
    ctx.fillStyle="rgba(255,225,180,.05)";ctx.fillRect(0,0,w,h);
    ctx.fillStyle="rgba(0,0,0,.06)";ctx.fillRect(0,h*0.3+(el*40%h*0.4),w,2);}
  /* --- 颗粒 + 暗角 --- */
  for(var gn=0;gn<110;gn++){ctx.fillStyle="rgba(255,200,150,"+(Math.random()*0.06).toFixed(3)+")";
    ctx.fillRect(Math.random()*w,Math.random()*h,1,1);}
  var vg=ctx.createRadialGradient(cx,cy,M*0.2,cx,cy,Math.max(w,h)*0.74);
  vg.addColorStop(0,"rgba(0,0,0,0)");vg.addColorStop(1,"rgba(0,0,0,.66)");
  ctx.fillStyle=vg;ctx.fillRect(0,0,w,h);
  if(el>6.6)endIntro();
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
  function restart(){clearInterval(timer);timer=setInterval(function(){go(idx+1);},6000);}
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

/* SECTION: image-loader */
document.querySelectorAll("img[data-image]").forEach(function(img){
  img.addEventListener("error",function(){img.style.display="none";});
  img.loading="lazy";
  img.src=img.dataset.image;
});

/* SECTION: main-loop */
function loop(t){
  if(activeEngine)activeEngine.draw(t);
  drawIntro(t);
  requestAnimationFrame(loop);
}
show(parseHash());
requestAnimationFrame(loop);
})();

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
  var mm=monthSpan(new Date(),new Date(Date.now()+ms)),r=mm.rest;
  var s=Math.floor(r/1000);
  return {mo:mm.mo,d:Math.floor(s/86400),h:Math.floor(s/3600)%24,m:Math.floor(s/60)%60,s:s%60};}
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
    c.appendChild(cdBox(parts(o.d-new Date()),[["d","天"],["h","时"],["m","分"],["s","秒"]]));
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
    if(bs.length===4){bs[0].textContent=q.d;bs[1].textContent=q.h;bs[2].textContent=q.m;bs[3].textContent=q.s;}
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
 {cls:"b-rtl",cat:"recruit",tag:"招募 · 征集",title:"RTL分区招募与概念征集",text:"招募写作、绘画、叙事逻辑成员；同步开放世界观概念征集。",extra:"群号 854519632 · 工业 / 锻造 / 机械 / 文明重启方向关键词均可提交"},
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

/* SECTION: scroll-reveal-engine —— 下滑逐字掉落 / 图片入场（含动态内容重扫） */
(function(){
"use strict";
if(!document.querySelectorAll)return;
var TXT=['.sec h2','.sec-head h2','.sec-head .sub','.sec .sub','.hero-text h1','.hero-text p','.hero-kicker','.kicker','.est','.oneline','.col-label',
'.card p','.card .lead','.card .tt','.card b.tt','.step b','.step p','.bitem b','.bitem p','.slide .cap','.hv-cap','figcaption',
'.faq-q','.faq-a','.note','.sitefoot','.mgwt-soon','.mgwt-open'].join(',');
var CUP='.hv-frame,.card,.step,.entry,.bitem,.sec-head,.proj .card';
var IMGSEL='img[data-image]';
var BLOCK='#introOverlay,#topnav,#topbar,.car-frame,.fogdigits,.mgwt-flies,canvas';
function blocked(el){return el.closest&&el.closest(BLOCK);}
function tokens(str){
  var out=[],re=/[A-Za-z0-9@#%&*+\-=.\/:;'’"“”()\[\]{}<>_|$^~]+/g,last=0,m;
  function chars(s){for(var i=0;i<s.length;i++){var c=s.charAt(i);
    if(/^\s$/.test(c))out.push({raw:c});else out.push({t:c});}}
  while((m=re.exec(str))){
    if(m.index>last)chars(str.slice(last,m.index));
    out.push({t:m[0]});last=m.index+m[0].length;}
  if(last<str.length)chars(str.slice(last));
  return out;
}
function prep(el){
  if(el.dataset.rv==='1')return;
  if(blocked(el))return;
  el.dataset.rv='1';
  var idx=0,kids=[].slice.call(el.childNodes);
  for(var i=0;i<kids.length;i++){var n=kids[i];
    if(n.nodeType===3){
      var str=n.nodeValue;
      if(!str||!str.replace(/\s/g,''))continue;
      var frag=document.createDocumentFragment(),tk=tokens(str);
      for(var j=0;j<tk.length;j++){
        if(tk[j].raw){frag.appendChild(document.createTextNode(tk[j].raw));continue;}
        var sp=document.createElement('span');
        sp.className='rv-word';
        sp.style.setProperty('--d',Math.min(760,idx*26)+'ms');
        frag.appendChild(sp);
        sp.textContent=tk[j].t;
        idx++;
      }
      el.replaceChild(frag,n);
    }else if(n.nodeType===1){
      if(!blocked(n)&&!n.classList.contains('rv-fade')&&!n.classList.contains('rv-word')){
        n.classList.add('rv-fade');
        n.style.setProperty('--d',Math.min(700,idx*26)+'ms');idx++;}
      if(n.classList.contains('rv-word'))idx++;
    }
  }
}
var IO=null,IO2=null;
if('IntersectionObserver' in window){
  IO=new IntersectionObserver(function(es){
    for(var i=0;i<es.length;i++){if(es[i].isIntersecting){
      es[i].target.classList.add('rv-go');IO.unobserve(es[i].target);}}
  },{threshold:0.1,rootMargin:'0px 0px -6% 0px'});
  IO2=new IntersectionObserver(function(es){
    for(var i=0;i<es.length;i++){if(es[i].isIntersecting){
      es[i].target.classList.add('rv-in');IO2.unobserve(es[i].target);}}
  },{threshold:0.06,rootMargin:'0px 0px -4% 0px'});
}
function watch(el,obs,cls){
  if(!obs){el.classList.add(cls);return;}
  obs.observe(el);
}
var counts={t:0,i:0,c:0};
function scan(){
  var els=document.querySelectorAll(TXT),i,el;
  for(i=0;i<els.length;i++){el=els[i];
    if(el.dataset.rv==='1'||blocked(el))continue;
    if(el.querySelector(TXT))continue;
    prep(el);
    if(el.querySelectorAll('.rv-word').length){watch(el,IO,'rv-go');counts.t++;}
  }
  var cups=document.querySelectorAll(CUP);
  for(i=0;i<cups.length;i++){el=cups[i];
    if(el.dataset.rvc==='1'||blocked(el))continue;
    el.dataset.rvc='1';
    if(!el.classList.contains('rv-fade')){el.classList.add('rv-fade');
      el.style.setProperty('--d',Math.min(420,(i%4)*70)+'ms');}
    watch(el,IO2,'rv-in');counts.c++;}
  var imgs=document.querySelectorAll(IMGSEL);
  for(i=0;i<imgs.length;i++){el=imgs[i];
    if(el.dataset.rvi==='1'||blocked(el))continue;
    el.dataset.rvi='1';
    if(!el.classList.contains('rv-img')){el.classList.add('rv-img');
      el.style.setProperty('--r',((i%2?-1:1)*(0.8+(i%3)*0.5)).toFixed(2)+'deg');}
    watch(el,IO2,'rv-in');counts.i++;}
}
var busy=false;
function run(){if(busy)return;busy=true;try{scan();}catch(e){}busy=false;}
function deb(fn,ms){var t=null;return function(){clearTimeout(t);t=setTimeout(fn,ms);};}
var debRun=deb(run,240);
function inView(el){
  var r=el.getBoundingClientRect();
  return r.top<(window.innerHeight||800)*0.96&&r.bottom>-60&&(r.width>0||r.height>0);
}
function sync(){
  var i,n;
  var pend=document.querySelectorAll('[data-rv]:not(.rv-go)');
  for(i=0;i<pend.length;i++){if(inView(pend[i]))pend[i].classList.add('rv-go');}
  var im=document.querySelectorAll('.rv-img:not(.rv-in)');
  for(i=0;i<im.length;i++){if(inView(im[i]))im[i].classList.add('rv-in');}
  var fd=document.querySelectorAll('.rv-fade:not(.rv-in)');
  for(i=0;i<fd.length;i++){if(inView(fd[i]))fd[i].classList.add('rv-in');}
}
var rafId=0;
function syncSoon(){if(rafId)return;rafId=requestAnimationFrame(function(){rafId=0;try{sync();}catch(e){}});}
function boot(){
  run();syncSoon();
  document.addEventListener('hashchange',function(){setTimeout(function(){run();syncSoon();},150);
    setTimeout(function(){run();syncSoon();},780);});
  window.addEventListener('scroll',syncSoon,{passive:true});
  window.addEventListener('resize',syncSoon);
  if('MutationObserver' in window){
    try{new MutationObserver(function(){debRun();}).observe(document.body,{childList:true,subtree:true});}catch(e){}
  }
  setTimeout(run,1200);
  var ticks=0,iv=setInterval(function(){ticks++;try{run();sync();}catch(e){}if(ticks>10)clearInterval(iv);},900);
  /* 兜底：无论如何 6 秒后全部显形，避免任何内容被永久藏起来 */
  setTimeout(function(){
    var i,nodes=document.querySelectorAll('.rv-word');
    for(i=0;i<nodes.length;i++){var p=nodes[i].closest('[data-rv]');if(p)p.classList.add('rv-go');}
    var f=document.querySelectorAll('.rv-fade');for(i=0;i<f.length;i++)f[i].classList.add('rv-in');
    var g=document.querySelectorAll('.rv-img');for(i=0;i<g.length;i++)g[i].classList.add('rv-in');
    try{sync();}catch(e){}
  },6000);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
window.__rvStats=function(){return JSON.stringify(counts);};
})();
