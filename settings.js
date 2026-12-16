(window.__v=window.__v||{})['settings.js']='DT-02';
// Ustawienia: arkusz, listy, czas pracy, rozmiar tekstu, kopia, dane testowe.
function applyZoom(){var z=getSet().zoom||1;document.documentElement.style.fontSize=(17*z)+'px'}
function zoomBy(d){var s=getSet();s.zoom=Math.max(0.8,Math.min(1.6,Math.round(((s.zoom||1)+d)*10)/10));putSet(s);applyZoom();renderSettings()}
function listBox(title,key,ph,hint,plate){
  var s=getSet(),a=s[key]||[];
  var h='<div class="sec"><h3>'+title+'</h3>'+(hint?'<p class="hint">'+hint+'</p>':'')+'<div class="rml">';
  a.forEach(function(v,i){h+='<span class="rm">'+E(v)+'<button onclick="rmSet(\''+key+'\','+i+')">×</button></span>'});
  if(!a.length)h+='<span class="hint">pusto</span>';
  h+='</div><div class="addr"><input id="add_'+key+'" placeholder="'+ph+'">'+(plate?'<button class="micb" onclick="dictatePlate(\'add_'+key+'\')">🎤</button>':'')+'<button onclick="addSet(\''+key+'\')">Dodaj</button></div></div>';
  return h;
}
function addSet(key){var el=$('add_'+key),v=el.value.trim();if(!v)return;var s=getSet();if(s[key].indexOf(v)<0)s[key].push(v);putSet(s);_memo=null;renderSettings()}
function rmSet(key,i){var s=getSet();s[key].splice(i,1);putSet(s);_memo=null;renderSettings()}
function renderSettings(){
  var s=getSet(),h='';
  h+='<div class="sec"><h3>☁️ Arkusz Google</h3><p class="hint">Adres z instrukcji (kończy się na /exec). Dane zapisują się też w telefonie, więc bez internetu też działa.</p>'+
     '<input id="setUrl" value="'+E(getUrl())+'" placeholder="https://script.google.com/macros/s/…/exec"><div class="addr"><button onclick="if(saveUrl($(\'setUrl\').value))renderSettings()">Zapisz i połącz</button><button onclick="syncNow(true)">Synchronizuj teraz</button></div><p class="hint" id="cldSt2"></p></div>';
  h+=listBox('🚛 Auta','vehicles','numer rejestracyjny','Pojawiają się też same po pierwszym użyciu. Mikrofon: powiedz numer.',1);
  h+=listBox('🔗 Naczepy','trailers','numer i rodzaj, np. GD 5566 cysterna','',1);
  h+=listBox('☕ Rodzaje pauzy / przerwy','pauseKinds','np. w hotelu');
  h+=listBox('⚠️ Rodzaje zdarzeń','evKinds','np. Mandat');
  h+=listBox('📍 Rodzaje punktów na trasie','ptKinds','np. Stacja kontroli');
  h+=listBox('🛣️ Rodzaje transportu (przy starcie trasy)','ttKinds','np. Chłodnia');
  h+='<div class="sec"><h3>⏱ Czas pracy</h3><p class="hint">Czy przerwa ma domyślnie liczyć się do czasu pracy? Każdą przerwę możesz przestawić osobno.</p>'+
     '<div class="tg" id="setCnt" data-v="'+(s.counted!==false?1:0)+'"><button data-v="1" class="'+(s.counted!==false?'on':'')+'" onclick="setCnt(1)">Wliczać</button><button data-v="0" class="'+(s.counted===false?'on':'')+'" onclick="setCnt(0)">Nie wliczać</button></div>'+
     '<label class="sl">Stawka za godzinę (nieobowiązkowo)</label><input id="setRate" inputmode="decimal" value="'+(s.rate||'')+'" placeholder="np. 25" onchange="setTxt(\'rate\',this.value)">'+
     '<label class="sl">Imię i nazwisko (na wydruku PDF)</label><input id="setName" value="'+E(s.name||'')+'" onchange="setTxt(\'name\',this.value)"></div>';
  h+='<div class="sec"><h3>🔎 Rozmiar tekstu</h3><div class="addr"><button onclick="zoomBy(-0.1)">A −</button><button onclick="zoomBy(0.1)">A +</button></div><p class="hint">Teraz: '+Math.round((s.zoom||1)*100)+'%</p></div>';
  h+='<div class="sec"><h3>💾 Kopia zapasowa</h3><p class="hint">Plik z wszystkimi wpisami. Warto zrobić raz na jakiś czas i zachować na dysku lub w mailu.</p><div class="addr"><button onclick="exportBak()">Pobierz kopię</button><button onclick="$(\'impF\').click()">Wczytaj kopię</button></div><input type="file" id="impF" accept=".json,application/json" style="display:none" onchange="importBak(this)"></div>';
  h+='<div class="sec"><h3>🧹 Dane testowe</h3><p class="hint">Usuwa WSZYSTKIE wpisy z telefonu i z arkusza. Używaj tylko po testach, przed prawdziwym początkiem.</p><div class="addr"><button class="danger" onclick="clearAll()">Wyczyść wszystkie dane</button></div></div>';
  h+='<div class="sec"><h3>🛠 Naprawa</h3><p class="hint">Gdy aplikacja dziwnie się zachowuje po aktualizacji. Wpisy zostają.</p><div class="addr"><button onclick="repairApp()">Napraw aplikację</button></div><p class="hint">Wersja '+VER+'</p></div>';
  $('vSt').innerHTML=h;
  syncNow(false);
}
function setCnt(v){var s=getSet();s.counted=!!v;putSet(s);renderSettings()}
function setTxt(k,v){var s=getSet();s[k]=k==='rate'?(num(v)||0):v.trim();putSet(s)}
function exportBak(){
  var j=JSON.stringify({app:'DziennikTrasy',v:1,events:EV,settings:getSet()},null,0);
  var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([j],{type:'application/json'}));a.download='Dziennik_kopia_'+todayStr()+'.json';document.body.appendChild(a);a.click();setTimeout(function(){a.remove()},500);
}
function importBak(inp){
  var f=inp.files&&inp.files[0];if(!f)return;
  var r=new FileReader();r.onload=function(){
    try{var j=JSON.parse(r.result),n=0;if(!j.events)throw 0;
      for(var k in j.events){var e=j.events[k];if(!EV[k]||(e.u||0)>(EV[k].u||0)){EV[k]=e;markDirty(k);n++}}
      persist();schedSync();renderAll();toast('Wczytano wpisów: '+n)}catch(e){toast('To nie jest plik kopii Dziennika Trasy')}
    inp.value='';
  };r.readAsText(f);
}
function clearAll(){
  askYN('Na pewno usunąć <b>wszystkie</b> wpisy z telefonu i z arkusza?',function(){
    askYN('Ostatnie pytanie. Tego nie da się cofnąć.<br>Usunąć wszystko?',async function(){
      EV={};persist();setDirty([]);
      var u=getUrl(),ok=true;
      if(u){try{var r=await fetch(u,{method:'POST',redirect:'follow',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({action:'clear',confirm:'WYCZYSC'})});var j=await r.json();ok=!!(j&&j.ok)}catch(e){ok=false}}
      renderAll();toast(ok?'Wyczyszczono':'Wyczyszczono w telefonie; arkusza nie udało się (brak sieci)',null,6000);
    },'Tak, usuń');
  },'Usuń');
}
async function repairApp(){
  try{var rg=await navigator.serviceWorker.getRegistrations();for(var i=0;i<rg.length;i++)await rg[i].unregister();var ks=await caches.keys();for(var j=0;j<ks.length;j++)await caches.delete(ks[j])}catch(e){}
  location.reload();
}
