(window.__v=window.__v||{})['data.js']='DT-02';
// Dane: zdarzenia w telefonie + synchronizacja z arkuszem Google + ustawienia.
var EV={},EVV=0;
var COUNTRIES=[['PL','Polska'],['DE','Niemcy'],['NL','Holandia'],['BE','Belgia'],['FR','Francja'],['CZ','Czechy'],['SK','Słowacja'],['AT','Austria'],['HU','Węgry'],['LT','Litwa'],['LV','Łotwa'],['EE','Estonia'],['DK','Dania'],['SE','Szwecja'],['NO','Norwegia'],['IT','Włochy'],['ES','Hiszpania'],['PT','Portugalia'],['CH','Szwajcaria'],['LU','Luksemburg'],['SI','Słowenia'],['HR','Chorwacja'],['RO','Rumunia'],['BG','Bułgaria'],['GR','Grecja'],['UA','Ukraina'],['GB','Wielka Brytania'],['IE','Irlandia'],['FI','Finlandia'],['RS','Serbia'],['TR','Turcja']];
function cName(c){for(var i=0;i<COUNTRIES.length;i++)if(COUNTRIES[i][0]===c)return COUNTRIES[i][1];return c||''}
var DEFSET={vehicles:[],trailers:[],pauseKinds:['w aucie','w domu','inna'],evKinds:['Awaria','Zakup','Opóźnienie','Inne'],ptKinds:['Urząd celny','Pobranie kontenera','Zwrot kontenera','Baza','Waga','Parking'],ttKinds:['Cysterna','Kontener','Inne'],countries:['PL','DE','NL','BE','FR','CZ'],rate:0,counted:true,name:'',zoom:1,pdf:null};
function getSet(){var s={};try{s=JSON.parse(localStorage.getItem('dt_set')||'{}')}catch(e){}var d=JSON.parse(JSON.stringify(DEFSET));for(var k in s)d[k]=s[k];return d}
function putSet(s){localStorage.setItem('dt_set',JSON.stringify(s))}
function loadEv(){try{EV=JSON.parse(localStorage.getItem('dt_ev')||'{}')}catch(e){EV={}}EVV++}
function persist(){localStorage.setItem('dt_ev',JSON.stringify(EV));EVV++;_memo=null}
function newId(){return'e'+Date.now().toString(36)+Math.random().toString(36).slice(2,6)}
function getDirty(){try{return JSON.parse(localStorage.getItem('dt_dirty')||'[]')}catch(e){return[]}}
function setDirty(a){localStorage.setItem('dt_dirty',JSON.stringify(a))}
function markDirty(id){var a=getDirty();if(a.indexOf(id)<0){a.push(id);setDirty(a)}}
function upsertEv(ev){ev.u=Date.now();EV[ev.id]=ev;persist();markDirty(ev.id);schedSync()}
function delEv(id){var e=EV[id];if(!e)return;e.x=1;e.u=Date.now();persist();markDirty(id);schedSync()}
function undelEv(id){var e=EV[id];if(!e)return;delete e.x;e.u=Date.now();persist();markDirty(id);schedSync()}
function getUrl(){return(localStorage.getItem('dt_url')||'').trim()}

// ---------- synchronizacja ----------
var syncing=false,_st=null;
function setSt(t,ok){var s=$('cldSt');if(s){s.textContent=t;s.className=ok?'ok':''}var s2=$('cldSt2');if(s2){s2.textContent=t}}
function schedSync(){clearTimeout(_st);_st=setTimeout(function(){syncNow(false)},900)}
async function syncNow(manual){
  var u=getUrl();
  if(!u){setSt('📱 Tylko telefon');return}
  if(syncing)return;syncing=true;setSt('☁️ Synchronizacja...');
  try{
    var rows=getDirty().map(function(id){return EV[id]}).filter(Boolean);
    var r=await fetch(u,{method:'POST',redirect:'follow',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({action:'sync',rows:rows})});
    if(!r.ok)throw new Error('http '+r.status);
    var j=await r.json();if(!j||!j.ok)throw new Error((j&&j.error)||'zła odpowiedź');
    var sent={};rows.forEach(function(x){sent[x.id]=x.u});
    setDirty(getDirty().filter(function(id){return !(id in sent)||(EV[id]&&EV[id].u!==sent[id])}));
    var dirty=getDirty(),ch=false;
    (j.rows||[]).forEach(function(s){
      if(!s||!s.id)return;var l=EV[s.id];
      if(!l||(s.u>(l.u||0)&&dirty.indexOf(s.id)<0)){EV[s.id]=s;ch=true}
    });
    if(ch)persist();
    setSt('☁️ OK',true);
    if(ch&&window.renderAll)renderAll();
    if(manual)toast('Zsynchronizowano');
  }catch(e){
    var n=getDirty().length;setSt(n?('📴 Czeka: '+n):'📴 Brak sieci');
    if(manual)toast('Brak połączenia z arkuszem — zapisane w telefonie.');
  }finally{syncing=false}
}
function saveUrl(v){
  v=(v||'').trim();
  if(v&&v.indexOf('http')!==0){toast('Wklej poprawny adres (zaczyna się od https://)');return false}
  if(!v){localStorage.removeItem('dt_url');setSt('📱 Tylko telefon');return true}
  localStorage.setItem('dt_url',v);
  var a=[];for(var k in EV)a.push(k);setDirty(a);   // wyślij wszystko, co jest w telefonie
  syncNow(true);return true;
}

// ---------- podręczne listy z danych ----------
var _memo=null;
function memo(){
  if(_memo)return _memo;
  var s=getSet(),M={veh:[],tra:[],cargo:[],places:[]},cnt={veh:{},tra:{},cargo:{},pl:{}},last={};
  for(var k in EV){var e=EV[k];if(e.x)continue;var t=(e.d||'')+(e.h||'');
    if(e.veh){cnt.veh[e.veh]=(cnt.veh[e.veh]||0)+1}
    if(e.tra){cnt.tra[e.tra]=(cnt.tra[e.tra]||0)+1}
    if(e.car){cnt.cargo[e.car]=(cnt.cargo[e.car]||0)+1}
    if(e.ci||e.fi){var key=(e.co||'')+'|'+(e.ci||'')+'|'+(e.fi||'');cnt.pl[key]=(cnt.pl[key]||0)+1;if(!last[key]||t>last[key])last[key]=t}
  }
  function merge(base,c){var a=base.slice();Object.keys(c).sort(function(x,y){return c[y]-c[x]}).forEach(function(v){if(a.indexOf(v)<0)a.push(v)});return a}
  M.veh=merge(s.vehicles,cnt.veh);M.tra=merge(s.trailers,cnt.tra);M.cargo=merge([],cnt.cargo);
  M.places=Object.keys(cnt.pl).sort(function(a,b){return last[b]>last[a]?1:-1}).map(function(k){var p=k.split('|');return{co:p[0],ci:p[1],fi:p[2]}});
  _memo=M;return M;
}
