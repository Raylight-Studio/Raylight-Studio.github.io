/* 设备判定：手机端走精简渲染，桌面端完全不变 */
(function(){
  var ua=navigator.userAgent||"";
  var coarse=window.matchMedia?matchMedia("(pointer:coarse)").matches:false;
  var w=Math.min(window.innerWidth||999,window.innerHeight||999);
  var mobile=/Android|iPhone|iPod|iPad|Mobile|HarmonyOS|MiuiBrowser|MicroMessenger|QQBrowser/i.test(ua)||w<=760||(coarse&&w<=820);
  window.RL_MB=mobile;
  if(mobile){document.documentElement.classList.add("mb");}
})();
