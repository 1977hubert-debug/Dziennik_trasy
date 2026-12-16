(window.__v=window.__v||{})['view.js']='DT-02';
// Ekran główny: lista dni, pasek przycisków, zakładki.
var TAB='dz',dayLimit=14;
function evLine(e){
  var t=TL[e.ty],s=[],tags=[],pl=[];
  var place=[e.co?cName(e.co):'',e.ci,e.fi].filter(Boolean).join(', ');
  var odo=(e.odo!==''&&e.odo!=null)?'licznik '+fmtNum(e.odo):'';
  if(e.ty==='dayStart'){if(e.ki)tags.push('pauza '+e.ki)}
  if(e.ty==='tripStart'){t='Start trasy nr '+(e.trip||'');if(e.tt)tags.push(e.tt)}
  if(e.ty==='point'){t='Punkt: '+(e.ki||'inny');if(e.ct)s.push('kontener '+e.ct);var pm=brkMin(e);if(pm!=null)tags.push('postój '+(e.da?'ok. ':'')+fmtMin(pm))}
  if(e.ty==='tripEnd')t='Koniec trasy'+(e.trip?' nr '+e.trip:'');
  if(e.ty==='load'||e.ty==='unload'){
    if(e.car)t+=': '+e.car;
    if(e.ct)s.push('kontener '+e.ct);
    var dm=brkMin(e);
    if(dm!=null)tags.push('postój '+(e.da?'ok. ':'')+fmtMin(dm));else tags.push('?');
  }
  if(e.ty==='fuel'){
    var L=fuelL(e);s.push(fmtNum(L,L%1?1:0)+' l'+((+e.fl&&+e.fr)?' (L '+fmtNum(e.fl,e.fl%1?1:0)+' · P '+fmtNum(e.fr,e.fr%1?1:0)+')':((+e.fl&&!+e.fr)?'':'')));
    if(+e.ad)s.push('AdBlue '+fmtNum(e.ad,e.ad%1?1:0)+' l');
    if(e._l100!=null)tags.push('śr. '+fmtNum(e._l100,1)+' l/100 km');
    if(e.pr!==''&&e.pr!=null)s.push('cena '+fmtNum(e.pr,2));
  }
  if(e.ty==='break'){
    if(e.ki)t+=' · '+e.ki;
    var bm=brkMin(e);if(bm!=null)s.push((e.he?e.h+'–'+e.he+' · ':'')+(e.da?'ok. ':'')+fmtMin(bm));
    if(!isCounted(e,getSet()))tags.push('niewliczona');
  }
  if(e.ty==='border')t='Granica → '+(cName(e.co)||'?');
  if(e.ty==='event'){t='Zdarzenie'+(e.ki?': '+e.ki:'');if(e.am!==''&&e.am!=null)s.push('kwota '+fmtNum(e.am,2));tags.push('uwaga')}
  if(e.ty==='vehicle'){t=AC[e.ac]||'Auto / naczepa';if(e.ac==='drop'){if(e.ex&&e.ex.prevTra)s.push(e.ex.prevTra)}else if(e.ac==='veh')s.push(e.veh||'');else s.push((e.ex&&e.ex.prevTra&&e.ac==='swap'?e.ex.prevTra+' → ':'')+(e.tra||''))}
  if(place&&e.ty!=='border')s.push(place);
  if(odo)s.push(odo);
  if(e._km&&e.ty!=='vehicle')s.push('+'+fmtNum(e._km)+' km');
  return{t:t,s:s.join(' · '),tags:tags,note:e.no||''};
}
function evHtml(e){
  var L=evLine(e);
  return'<div class="ev" onclick="openForm(null,EV[\''+e.id+'\'])"><div class="tm">'+E(e.h)+'</div><div class="eb"><b>'+TI[e.ty]+' '+E(L.t)+'</b>'+(L.s?'<span>'+E(L.s)+'</span>':'')+
    (L.note?'<span class="nt">„'+E(L.note)+'”</span>':'')+
    (L.tags.length?'<div class="tags">'+L.tags.map(function(g){return'<i class="tag'+(g==='uwaga'||g==='niewliczona'?' c':(g==='?'?' q':''))+'">'+E(g)+'</i>'}).join('')+'</div>':'')+'</div></div>';
}
function dayHtml(dy,c){
  var H=dayHours(dy),hs;
  if(H.min!=null)hs=fmtHM(H.min)+' h'+(H.h24?' (doba)':'');
  else if(H.why==='open')hs=(c.day&&c.day.id===dy.start.id)?'trwa':'brak końca dnia';
  else hs='brak początku dnia';
  var km=kmOf(dy.evs);
  var key=dy.id.replace(/'/g,'');
  return'<div class="day"><div class="dh" onclick="dayMenu(\''+key+'\')"><b>'+dowOf(dy.d)+' '+fmtDS(dy.d)+'</b>'+(dy.trip!==''?'<i class="chip">Trasa '+dy.trip+'</i>':'')+'<span class="dr">'+E(hs)+(km?' · '+fmtNum(km)+' km':'')+'</span></div>'+dy.evs.map(evHtml).join('')+'</div>';
}
function renderList(){
  var all=days().slice().reverse(),c=ctx(),h='',shown=0,lastTrip='__';
  if(!all.length)h='<div class="empty">Nic jeszcze nie zapisano.<br>Zacznij od przycisku <b>Początek dnia</b> albo powiedz „początek dnia”.</div>';
  var sums={};tripSums(evs()).forEach(function(t){sums[t.n]=t});
  all.forEach(function(dy,i){
    if(i>=dayLimit)return;shown++;
    if(dy.trip!==''&&dy.trip!==lastTrip&&sums[dy.trip]){var t=sums[dy.trip];h+='<div class="trip">Trasa nr '+t.n+' · '+fmtDS(t.from)+(t.to!==t.from?'–'+fmtDS(t.to):'')+(t.km?' · '+fmtNum(t.km)+' km':'')+'</div>'}
    lastTrip=dy.trip;
    h+=dayHtml(dy,c);
  });
  if(all.length>dayLimit)h+='<button class="more-d" onclick="dayLimit+=14;renderList()">Pokaż starsze dni ('+(all.length-dayLimit)+')</button>';
  $('vDz').innerHTML=h;
}
function renderTop(){
  var c=ctx();
  var vt=(c.veh||c.tra)?('<b>'+E(c.veh||'—')+'</b> · naczepa <b>'+E(c.tra||'brak')+'</b>'):'ustaw auto i naczepę';
  $('topSub').innerHTML='<span class="lnk" onclick="openForm(\'vehicle\')">🚛 '+vt+'</span>';
  var ds=c.day?('Dzień od <b>'+E(c.day.h)+'</b>'):'Dzień nie rozpoczęty';
  var tk='';if(c.tripOpen)evs().forEach(function(e){if(e.ty==='tripStart'&&e.trip==c.trip&&e.tt)tk=e.tt});
  var tr=c.tripOpen?('Trasa nr <b>'+c.trip+'</b>'+(tk?' · '+E(tk):'')):'Brak trasy';
  $('topSub2').innerHTML=ds+' · '+tr;
  var w=$('btnDay');
  if(c.day){w.className='wide end';w.innerHTML='🌙 Koniec dnia';w.onclick=function(){openForm('dayEnd')}}
  else{w.className='wide start';w.innerHTML='☀️ Początek dnia';w.onclick=function(){openForm('dayStart')}}
}
function renderAll(){
  renderTop();
  if(TAB==='dz')renderList();
  else if(TAB==='rp'&&window.renderReport)renderReport();
  else if(TAB==='st'&&window.renderSettings)renderSettings();
}
function setTab(t){
  TAB=t;['dz','rp','st'].forEach(function(k){$('v'+(k==='dz'?'Dz':k==='rp'?'Rp':'St')).style.display=(k===t?'block':'none');$('tab_'+k).classList.toggle('on',k===t)});
  $('bar').style.display=(t==='dz'?'block':'none');
  renderAll();window.scrollTo(0,0);
}
function moreMenu(){
  var c=ctx(),b=[
    {label:'📍 Punkt na trasie (urząd celny, kontener…)',fn:function(){openForm('point')}},
    {label:'📝 Notatka',fn:function(){openForm('note')}},
    {label:'⚠️ Zdarzenie (awaria, zakup…)',fn:function(){openForm('event')}},
    c.tripOpen?{label:'🏁 Koniec trasy',fn:function(){openForm('tripEnd')}}:{label:'🛣️ Start trasy',fn:function(){openForm('tripStart')}},
    {label:'🚛 Naczepa / auto (podpięcie, zostawienie, zamiana)',fn:function(){openForm('vehicle')}},
    {label:'Wróć'}];
  uiShow('Dodaj wpis',b);
}
function dayMenu(id){
  var dy=days().filter(function(x){return x.id===id})[0];if(!dy)return;
  var b=[];
  if(dy.start){
    var on=dy.start.ex&&dy.start.ex.h24;
    b.push({label:on?'Wyłącz „całą dobę”':'Liczyć jako cała doba (24 h)',fn:function(){setH24([dy.start.id],!on)}});
    if(dy.trip!==''){var ids=days().filter(function(x){return x.start&&x.trip===dy.trip}).map(function(x){return x.start.id});b.push({label:'Cała doba dla wszystkich dni trasy '+dy.trip,fn:function(){setH24(ids,true)}})}
    if(!dy.end)b.push({label:'Dodaj koniec dnia',fn:function(){openForm('dayEnd',null,{d:dy.d,h:'20:00'})}});
  }else{
    b.push({label:'Dodaj początek dnia',fn:function(){openForm('dayStart',null,{d:dy.d,h:'06:00'})}});
  }
  b.push({label:'Wróć'});
  uiShow('<b>'+dowOf(dy.d)+' '+fmtD(dy.d)+'</b>',b);
}
function setH24(ids,on){
  ids.forEach(function(id){var e=EV[id];if(!e)return;e.ex=e.ex||{};if(on)e.ex.h24=1;else delete e.ex.h24;upsertEv(e)});
  renderAll();toast(on?'Dzień liczony jako 24 h':'Wyłączono');
}
function micAll(){VOICE.start()}
