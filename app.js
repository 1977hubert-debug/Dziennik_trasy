(window.__v=window.__v||{})['app.js']='1216-A';
var VER='1216-A';
(function(){
  var need=['pdf-font.js','utils.js','data.js','calc.js','forms.js','view.js','settings.js','glos.js','pdf.js','app.js'];
  var bad=need.filter(function(n){return(window.__v||{})[n]!==VER});
  if(bad.length||!window.jspdf){
    var miss=bad.concat(window.jspdf?[]:['jspdf.min.js']);
    document.body.innerHTML='<div style="padding:24px;font:18px/1.4 sans-serif"><h2>Niekompletna wersja programu</h2><p>Na GitHubie nie wszystkie pliki są z tej samej wersji ('+VER+') albo któregoś brakuje.</p><p><b>Sprawdź pliki:</b><br>'+miss.join('<br>')+'</p><p>Wgraj ponownie wszystkie pliki z folderu 1_GITHUB i poczekaj 2 minuty. Wpisy w telefonie są bezpieczne.</p><button style="font-size:18px;padding:14px 20px" onclick="(async function(){try{var r=await navigator.serviceWorker.getRegistrations();for(var i=0;i<r.length;i++)await r[i].unregister();var k=await caches.keys();for(var j=0;j<k.length;j++)await caches.delete(k[j])}catch(e){}location.reload()})()">Spróbuj jeszcze raz</button></div>';
    return;
  }
  function barH(){document.documentElement.style.setProperty('--barh',($('bar').style.display==='none'?0:$('bar').offsetHeight)+'px')}
  window.measureBar=barH;
  loadEv();applyZoom();setTab('dz');barH();
  window.addEventListener('resize',barH);
  setTimeout(barH,300);
  window.addEventListener('online',function(){syncNow(false)});
  document.addEventListener('visibilitychange',function(){if(!document.hidden){syncNow(false);renderAll()}});
  window.addEventListener('popstate',function(){if(formOpen){formOpen=false;$('frm').style.display='none';FM=null}});
  syncNow(false);
  if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(function(){});
})();
