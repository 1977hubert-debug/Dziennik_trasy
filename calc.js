(window.__v=window.__v||{})['calc.js']='DT-02';
// Obliczenia: kolejność zdarzeń, dni, godziny, kilometry, spalanie, kraje, trasy.
var TL={dayStart:'Początek dnia',dayEnd:'Koniec dnia',tripStart:'Start trasy',tripEnd:'Koniec trasy',load:'Załadunek',unload:'Rozładunek',fuel:'Tankowanie',break:'Przerwa',border:'Granica',event:'Zdarzenie',note:'Notatka',vehicle:'Auto / naczepa',point:'Punkt na trasie'};
var TI={dayStart:'☀️',dayEnd:'🌙',tripStart:'🛣️',tripEnd:'🏁',load:'📦',unload:'🏭',fuel:'⛽',break:'☕',border:'🛂',event:'⚠️',note:'📝',vehicle:'🚛',point:'📍'};
var _ec={v:-1,a:null},_dc={v:-1,a:null};
function RK(e){return e.ty==='dayStart'?0:(e.ty==='dayEnd'?3:(e.ty==='tripStart'?1:2))}
function fuelL(e){return(+e.fl||0)+(+e.fr||0)}
function isCounted(e,s){if(e.cn===1||e.cn==='1')return true;if(e.cn===0||e.cn==='0')return false;return s.counted!==false}
function brkMin(e){
  if(e.dm!==''&&e.dm!=null&&!isNaN(e.dm))return+e.dm;
  if(e.he&&e.h){var d=(tsOf(e.d,e.he)-tsOf(e.d,e.h))/60000;if(d<0)d+=1440;return d}
  return null;
}
// zdarzenia (bez usuniętych) w kolejności czasu, z dopisanymi: _t, _veh, _tra, _km, _l100
function evs(){
  if(_ec.v===EVV&&_ec.a)return _ec.a;
  var a=[];for(var k in EV){var e=EV[k];if(!e.x&&e.d&&e.ty){e._t=tsOf(e.d,e.h||'00:00');a.push(e)}}
  a.sort(function(x,y){return x._t-y._t||RK(x)-RK(y)||(x.u||0)-(y.u||0)});
  var cv='',ct='',lastO={},fst={};
  a.forEach(function(e){
    var dr=(e.ty==='vehicle'&&e.ac==='drop');
    if(e.veh)cv=e.veh;if(dr)ct='';else if(e.tra)ct=e.tra;
    e._veh=e.veh||cv;e._tra=dr?'':(e.tra||ct);
    e._km=null;e._l100=null;
    var o=(e.odo===''||e.odo==null)?null:+e.odo;
    if(o!=null&&!isNaN(o)){var v=e._veh||'';if(lastO[v]!=null){var d=o-lastO[v];if(d>=0&&d<3000)e._km=d}lastO[v]=o}
    if(e.ty==='fuel'){
      var v2=e._veh||'',st=fst[v2]||(fst[v2]={acc:0,fo:null});
      st.acc+=fuelL(e);
      if(e.ful===1||e.ful==='1'){
        if(st.fo!=null&&o!=null&&o>st.fo&&st.acc>0)e._l100=st.acc/(o-st.fo)*100;
        st.fo=(o!=null&&!isNaN(o))?o:null;st.acc=0;
      }
    }
  });
  _ec={v:EVV,a:a};return a;
}
function mkDay(s){return{start:s||null,end:null,evs:[],d:s?s.d:null,pseudo:!s}}
function days(){
  if(_dc.v===EVV&&_dc.a)return _dc.a;
  var out=[],cur=null;
  evs().forEach(function(e){
    if(e.ty==='dayStart'){cur=mkDay(e);cur.evs.push(e);out.push(cur);return}
    if(cur&&!cur.end){cur.evs.push(e);if(e.ty==='dayEnd')cur.end=e;return}
    var last=out[out.length-1];
    if(last&&last.pseudo&&last.d===e.d&&!last.end){last.evs.push(e);if(e.ty==='dayEnd')last.end=e;return}
    var p=mkDay(null);p.d=e.d;p.evs.push(e);if(e.ty==='dayEnd')p.end=e;out.push(p);
  });
  out.forEach(function(dy){var t='';dy.evs.forEach(function(e){if(!t&&e.trip)t=e.trip});dy.trip=t;dy.id=dy.start?dy.start.id:('p'+dy.d)});
  _dc={v:EVV,a:out};return out;
}
function dayHours(dy){
  var s=getSet();
  if(dy.start&&dy.start.ex&&dy.start.ex.h24)return{min:1440,h24:true};
  if(!dy.start||!dy.end)return{min:null,why:dy.start?'open':'nostart'};
  var tot=(dy.end._t-dy.start._t)/60000,ex=0,unk=false;
  dy.evs.forEach(function(e){if(e.ty==='break'&&!isCounted(e,s)){var m=brkMin(e);if(m==null)unk=true;else ex+=m}});
  return{min:Math.max(0,tot-ex),excl:ex,unk:unk};
}
function kmOf(list){
  var last={},km=0;
  list.forEach(function(e){var o=(e.odo===''||e.odo==null)?null:+e.odo;if(o==null||isNaN(o))return;var v=e._veh||'';if(last[v]!=null){var d=o-last[v];if(d>=0&&d<3000)km+=d}last[v]=o});
  return km;
}
// zużycie paliwa i AdBlue w okresie: litry po pierwszym tankowaniu / km od pierwszego do ostatniego
function fuelStats(list){
  var by={};
  list.forEach(function(e){if(e.ty!=='fuel')return;var o=(e.odo===''||e.odo==null)?null:+e.odo;if(o==null||isNaN(o))return;(by[e._veh||'']=by[e._veh||'']||[]).push(e)});
  var L=0,A=0,K=0,n=0,fills=0,adAny=false;
  Object.keys(by).forEach(function(v){
    var a=by[v];if(a.length<2)return;
    var km=a[a.length-1].odo-a[0].odo;if(km<=0)return;
    var l=0,ad=0;for(var i=1;i<a.length;i++){l+=fuelL(a[i]);ad+=(+a[i].ad||0)}
    L+=l;A+=ad;K+=km;n++;fills+=a.length;
  });
  var tot=0,adTot=0;list.forEach(function(e){if(e.ty==='fuel'){tot+=fuelL(e);adTot+=(+e.ad||0)}});
  if(!n||K<=0||L<=0)return{ok:false,total:tot,adTotal:adTot};
  return{ok:true,l:L,km:K,l100:L/K*100,ad:A,ad100:A/K*100,adPct:L>0?A/L*100:null,total:tot,adTotal:adTot,fills:fills};
}
// kraje: dni i km
function countryStats(list){
  var b=list.filter(function(e){return e.ty==='border'&&e.co}).sort(function(x,y){return x._t-y._t});
  if(!b.length)return[];
  var seq=[];
  var first=list.filter(function(e){return e.co&&e._t<b[0]._t})[0];
  if(first)seq.push({co:first.co,t:first._t,d:first.d,odo:first.odo});
  b.forEach(function(e){seq.push({co:e.co,t:e._t,d:e.d,odo:e.odo})});
  var endT=list.length?list[list.length-1]._t:b[b.length-1]._t,endD=list.length?list[list.length-1].d:b[b.length-1].d;
  var lastOdo=null;list.forEach(function(e){if(e._t>=b[b.length-1]._t&&e.odo!==''&&e.odo!=null)lastOdo=+e.odo});
  var res={};
  seq.forEach(function(s,i){
    var nx=seq[i+1],t2=nx?nx.t:endT,d2=nx?nx.d:endD;
    var r=res[s.co]||(res[s.co]={co:s.co,days:{},km:0,kmOk:false});
    var d=s.d;while(d<=d2){r.days[d]=1;d=addDays(d,1)}
    var o1=(s.odo===''||s.odo==null)?null:+s.odo,o2=nx?((nx.odo===''||nx.odo==null)?null:+nx.odo):lastOdo;
    if(o1!=null&&o2!=null&&o2>=o1&&o2-o1<20000){r.km+=o2-o1;r.kmOk=true}
  });
  return Object.keys(res).map(function(k){var r=res[k];return{co:k,days:Object.keys(r.days).length,km:r.km,kmOk:r.kmOk}}).sort(function(a,b){return b.days-a.days});
}
function tripSums(list){
  var m={};
  list.forEach(function(e){if(e.trip===''||e.trip==null)return;var t=m[e.trip]||(m[e.trip]={n:e.trip,from:e.d,to:e.d,evs:[],fuel:0,ad:0,loads:0,unloads:0});
    t.evs.push(e);if(e.ty==='tripStart'&&e.tt)t.tt=e.tt;if(e.d<t.from)t.from=e.d;if(e.d>t.to)t.to=e.d;
    if(e.ty==='fuel'){t.fuel+=fuelL(e);t.ad+=(+e.ad||0)}if(e.ty==='load')t.loads++;if(e.ty==='unload')t.unloads++});
  return Object.keys(m).map(function(k){var t=m[k];t.km=kmOf(t.evs);return t}).sort(function(a,b){return a.n-b.n});
}
// stan bieżący: aktywny dzień/trasa, auto, naczepa, ostatni licznik
function ctx(){
  var a=evs(),c={veh:'',tra:'',day:null,trip:'',odo:null,tripOpen:false};
  var lastStart=null,lastDayEnd=null,tripS=null,tripE=null;
  var anyV=false,anyT=false;
  a.forEach(function(e){
    c.veh=e._veh;c.tra=e._tra;if(e._veh)anyV=true;if(e._tra||(e.ty==='vehicle'&&e.ac==='drop'))anyT=true;
    if(e.odo!==''&&e.odo!=null)c.odo=+e.odo;
    if(e.ty==='dayStart'){lastStart=e;lastDayEnd=null}
    if(e.ty==='dayEnd')lastDayEnd=e;
    if(e.ty==='tripStart'){tripS=e;tripE=null}
    if(e.ty==='tripEnd')tripE=e;
  });
  if(lastStart&&!lastDayEnd)c.day=lastStart;
  if(tripS&&!tripE){c.trip=tripS.trip;c.tripOpen=true}
  var s=getSet();if(!anyV&&s.vehicles.length===1)c.veh=s.vehicles[0];if(!anyT&&s.trailers.length===1)c.tra=s.trailers[0];
  return c;
}
function nextTripNo(){var m=0;for(var k in EV){var e=EV[k];if(!e.x&&e.trip!==''&&e.trip!=null&&+e.trip>m)m=+e.trip}return m+1}

// czas na punktach typu "urząd celny" (minuty)
function customsList(list){
  return list.filter(function(e){return e.ty==='point'&&/celn/i.test(PNs(e.ki))}).map(function(e){return{e:e,m:brkMin(e)}});
}
function PNs(s){return String(s||'').toLowerCase().replace(/ą/g,'a').replace(/ć/g,'c').replace(/ę/g,'e').replace(/ł/g,'l').replace(/ń/g,'n').replace(/ó/g,'o').replace(/ś/g,'s').replace(/[źż]/g,'z')}
var AC={hook:'Podpięcie naczepy',drop:'Zostawienie naczepy',swap:'Zamiana naczepy',veh:'Zmiana auta'};
