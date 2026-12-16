(window.__v=window.__v||{})['glos.js']='DT-02';
// Głos: nagrywanie (rozpoznawanie mowy robi przeglądarka, wymaga internetu) + rozumienie zdań.
var VOICE=(function(){
var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
var rec=null,lastText='',cb=null,active=false;
function open(){$('vo').style.display='flex';$('voLive').textContent='';$('voT').textContent='Słucham…'}
function close(){$('vo').style.display='none'}
function listen(fn){
  if(!SR){toast('Na tym telefonie przeglądarka nie obsługuje rozpoznawania mowy. Wpisz ręcznie.',null,6000);return}
  if(active)return;
  cb=fn;lastText='';active=true;open();
  try{
    rec=new SR();rec.lang='pl-PL';rec.interimResults=true;rec.continuous=false;rec.maxAlternatives=1;
    rec.onresult=function(e){var t='';for(var i=0;i<e.results.length;i++)t+=e.results[i][0].transcript+' ';lastText=t.trim();$('voLive').textContent=lastText};
    rec.onerror=function(e){if(e&&e.error==='not-allowed'){finish('',"Brak zgody na mikrofon. Włącz w ustawieniach przeglądarki.")}else if(e&&e.error==='network'){finish('','Brak internetu — rozpoznawanie mowy go potrzebuje.')}};
    rec.onend=function(){if(active)finish(lastText)};
    rec.start();
  }catch(e){finish('','Nie udało się uruchomić mikrofonu.')}
}
function finish(text,err){
  if(!active)return;active=false;close();
  try{rec&&rec.abort&&rec.abort()}catch(e){}
  if(err){toast(err,null,6000);return}
  if(!text){toast('Nic nie usłyszałem. Spróbuj jeszcze raz.');return}
  if(cb)cb(text);
}
function stop(){if(rec&&active){try{rec.stop()}catch(e){finish(lastText)}}else{finish(lastText)}}
function cancel(){active=false;close();try{rec&&rec.abort()}catch(e){}}
function start(){
  listen(function(text){
    var r=parseSpeech(text,null);
    if(r.type){var pre=r.f;pre._heard=text;pre._hv=!!r.f.h;openForm(r.type,null,pre);return}
    var tp=[['note','📝 Notatka'],['load','📦 Załadunek'],['unload','🏭 Rozładunek'],['fuel','⛽ Tankowanie'],['break','☕ Przerwa'],['event','⚠️ Zdarzenie']];
    var b=tp.map(function(x){return{label:x[1],fn:function(){var rr=parseSpeech(text,x[0]);var p=rr.f;p._heard=text;p._hv=!!rr.f.h;openForm(x[0],null,p)}}});
    b.push({label:'Wróć'});
    uiShow('Nie wiem, co to było:<br><i>„'+E(text)+'”</i><br>Wybierz rodzaj wpisu:',b);
  });
}
return{listen:listen,stop:stop,cancel:cancel,start:start};
})();
function dictate(id){
  var el=$(id);if(!el)return;
  VOICE.listen(function(text){var t=text.charAt(0).toUpperCase()+text.slice(1);el.value=(el.value?el.value+' ':'')+t;el.dispatchEvent(new Event('input',{bubbles:true}))});
}

function dictatePlate(id){
  var el=$(id);if(!el)return;
  VOICE.listen(function(text){
    var raw=text.trim(),kind=(id==='f_tra'||id==='add_trailers')?'tra':(id==='f_ct'?'ct':'veh');
    var v=plateFrom(raw,kind);
    el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}));
    var ch=document.querySelector('.chips[data-for="'+id+'"]');if(ch)Array.prototype.forEach.call(ch.children,function(b){b.classList.toggle('on',b.getAttribute('data-v')===v)});
    toast('Usłyszałem: '+raw+' → '+v,null,6000);
  });
}
// ---------- rozumienie zdań ----------
function PN(s){return String(s==null?'':s).toLowerCase().replace(/ą/g,'a').replace(/ć/g,'c').replace(/ę/g,'e').replace(/ł/g,'l').replace(/ń/g,'n').replace(/ó/g,'o').replace(/ś/g,'s').replace(/[źż]/g,'z')}
var D1={zero:0,jeden:1,jedna:1,jedno:1,dwa:2,dwie:2,trzy:3,cztery:4,piec:5,szesc:6,siedem:7,osiem:8,dziewiec:9};
var D2={dziesiec:10,jedenascie:11,dwanascie:12,trzynascie:13,czternascie:14,pietnascie:15,szesnascie:16,siedemnascie:17,osiemnascie:18,dziewietnascie:19,dwadziescia:20,trzydziesci:30,czterdziesci:40,piecdziesiat:50,szescdziesiat:60,siedemdziesiat:70,osiemdziesiat:80,dziewiecdziesiat:90};
var HUND={sto:100,dwiescie:200,trzysta:300,czterysta:400,piecset:500,szescset:600,siedemset:700,osiemset:800,dziewiecset:900};
var ORD={pierwszej:1,pierwsza:1,drugiej:2,druga:2,trzeciej:3,trzecia:3,czwartej:4,czwarta:4,piatej:5,piata:5,szostej:6,szosta:6,siodmej:7,siodma:7,osmej:8,osma:8,dziewiatej:9,dziewiata:9,dziesiatej:10,dziesiata:10,jedenastej:11,jedenasta:11,dwunastej:12,dwunasta:12,trzynastej:13,trzynasta:13,czternastej:14,czternasta:14,pietnastej:15,pietnasta:15,szesnastej:16,szesnasta:16,siedemnastej:17,siedemnasta:17,osiemnastej:18,osiemnasta:18,dziewietnastej:19,dziewietnasta:19,dwudziestej:20,dwudziesta:20};
var CSTEM=[['niemc','DE'],['niemie','DE'],['holand','NL'],['belgi','BE'],['francj','FR'],['franc','FR'],['czech','CZ'],['slowacj','SK'],['austri','AT'],['wegr','HU'],['litw','LT'],['lotw','LV'],['estoni','EE'],['dani','DK'],['szwecj','SE'],['norwegi','NO'],['wloch','IT'],['wlosz','IT'],['hiszpani','ES'],['portugal','PT'],['szwajcar','CH'],['luksemburg','LU'],['sloweni','SI'],['chorwacj','HR'],['rumuni','RO'],['bulgari','BG'],['grecj','GR'],['ukrain','UA'],['brytani','GB'],['angli','GB'],['irland','IE'],['finland','FI'],['serbi','RS'],['turcj','TR'],['polsk','PL'],['polsc','PL']];
var BRANDS=['orlen','shell','bp','aral','esso','total','lotos','eni','omv','repsol','avia','q8','agip','moya','amic','lukoil','mol','petrol','tamoil','texaco','maxol','tinq','circle'];
var LET={a:'A',be:'B',ce:'C',de:'D',e:'E',ef:'F',gie:'G',ha:'H',i:'I',jot:'J',ka:'K',el:'L',em:'M',en:'N',o:'O',pe:'P',ku:'Q',er:'R',es:'S',te:'T',u:'U',fau:'V',wu:'W',iks:'X',igrek:'Y',zet:'Z'};
// numer rejestracyjny / kontenera ze zdania: litery słowami, cyfry słowami, gotowe "PO4821K"; dopasowanie do znanych numerów
function plateFrom(text,kind){
  var mem=memo(),pool=kind==='tra'?mem.tra:(kind==='ct'?[]:mem.veh);
  var tk=String(text||'').split(/\s+/).filter(Boolean),out='';
  for(var i=0;i<tk.length;i++){
    var o=tk[i].replace(/[,.;:!?"„”]/g,''),p=PN(o);
    if(!o)continue;
    if(LET.hasOwnProperty(p)&&p.length>1){out+=LET[p];continue}
    if(p==='o'||p==='i'||p==='a'||p==='e'||p==='u'){if(tk.length>1){out+=o.toUpperCase();continue}}
    if(D1.hasOwnProperty(p)){out+=D1[p];continue}
    if(D2.hasOwnProperty(p)){out+=D2[p];continue}
    if(HUND.hasOwnProperty(p)){out+=HUND[p];continue}
    if(/^[A-Za-z0-9]+$/.test(o)&&(/\d/.test(o)||o.length<=3)){out+=o.toUpperCase();continue}
  }
  var norm=out.replace(/[^A-Z0-9]/g,'');
  // słowa opisowe ("cysterna", "kontener") dopasuj do znanych pozycji
  var words=tk.map(function(t){return PN(t)}).filter(function(w){return w.length>=4&&!/^\d+$/.test(w)&&!LET.hasOwnProperty(w)&&!D1.hasOwnProperty(w)&&!D2.hasOwnProperty(w)&&!HUND.hasOwnProperty(w)});
  var hit=null;
  if(norm.length>=3){pool.forEach(function(v){var nv=v.toUpperCase().replace(/[^A-Z0-9]/g,'');if(!hit&&nv&&(nv===norm||nv.indexOf(norm)>=0||(norm.length>=4&&norm.indexOf(nv)>=0)))hit=v})}
  if(!hit&&words.length){pool.forEach(function(v){if(hit)return;var pv=PN(v);if(words.some(function(w){return pv.indexOf(w)>=0}))hit=v})}
  if(hit)return hit;
  if(kind==='ct'){var m=/^([A-Z]{4})(\d{6,7})$/.exec(norm);return m?m[1]+' '+m[2]:norm}
  var m2=/^([A-Z]{1,3})(\d{2,5}[A-Z]{0,3})$/.exec(norm);
  return m2?m2[1]+' '+m2[2]:(norm||String(text||'').trim());
}
var KWRE=/^(poczatek|start|dnia|dzien|koniec|trasy|trase|trasa|zaczynam|rozpoczynam|koncze|zakonczenie|zakonczylem|pracy|prace|nowa|zalad\w*|rozlad\w*|laduje|ladowanie|tankow\w*|tankuje|zatankowal\w*|paliwo|diesel|przerwa|przerwe|pauza|pauze|granica|granice|przekroczylem|przekraczam|wjazd|wjechalem|wjezdzam|notatka|notatke|zdarzenie|uwaga|zapisz|zmiana|zmiane|zmieniam|przesiadka|przesiadam|dodaj|prosze|zrob)$/;
var STOP=/^(i|oraz|na|w|we|z|ze|do|od|o|to|jest|sa|u|dla|mam|ma|bylem|byl|jestem|teraz|dzisiaj|dzis|juz|tez|a|po|za|przez|sie|przyjechalem|dojechalem|dotarlem|stanalem|stoje|wyjechalem|wyjezdzam|ruszylem|ruszam|skonczylem|zaczalem|jade)$/;
function cap(s){s=String(s||'').trim();return s?s.charAt(0).toUpperCase()+s.slice(1):s}
function parseSpeech(text,force){
  var set=getSet(),mem=memo();
  var toks=String(text||'').split(/\s+/).filter(Boolean).map(function(w){var o=w.replace(/^[,.;:!?"„”()]+|[,.;:!?"„”()]+$/g,'');return{o:o,p:PN(o),u:false}}).filter(function(t){return t.o});
  var j=toks.map(function(t){return t.p}).join(' '),f={},ty=force||null;
  if(!ty){
    if(/poczatek dnia|start dnia|zaczynam dzien|rozpoczynam dzien|zaczynam prace|rozpoczynam prace|dzien start/.test(j))ty='dayStart';
    else if(/koniec dnia|koncze dzien|koncze prace|koniec pracy|zakonczenie dnia|zakonczylem dzien/.test(j))ty='dayEnd';
    else if(/(start|poczatek) trasy|(zaczynam|rozpoczynam) trase|nowa trasa/.test(j))ty='tripStart';
    else if(/koniec trasy|koncze trase|zakonczenie trasy|zakonczylem trase/.test(j))ty='tripEnd';
    else if(/rozladun|rozladow|rozladuj/.test(j))ty='unload';
    else if(/zaladun|zaladow|laduje|ladowanie/.test(j))ty='load';
    else if(/tankow|tankuje|zatankowal|paliwo|adblue|ad blue|diesel|olej napedowy/.test(j))ty='fuel';
    else if(/granic|przekrocz|wjazd do|wjechal|wjezdzam/.test(j))ty='border';
    else if(/urzad celny|urzedzie celnym|urzedu celnego|urzad celn|odpraw|kontener|wazen|wage|waga/.test(j))ty='point';
    else if(/przerw|pauz|odpoczyn|odpoczyw|postoj/.test(j))ty='break';
    else if(/(na|w) bazie|na baze|parking/.test(j))ty='point';
    else if(/notatk/.test(j))ty='note';
    else if(/awari|wystrzal|zepsul|zdarzeni|wypadek|dokupil|kupil|naprawa|kolizj|mandat|opoznien|wymian|zakup/.test(j))ty='event';
    else if(/uwaga|zapisz/.test(j))ty='note';
    else if(/naczep|zmian\w* (auta|samochodu|ciagnika)|przesiad|nowe auto|zmieniam auto|podpinam|podpial|podpiecie|odpinam|odpial|odczep/.test(j))ty='vehicle';
  }
  if(!ty)return{type:null,f:{}};
  if(ty==='note'){
    var nt=toks.slice();while(nt.length&&KWRE.test(nt[0].p))nt.shift();
    f.no=cap(nt.map(function(t){return t.o}).join(' '));return{type:'note',f:f};
  }
  toks.forEach(function(t){if(KWRE.test(t.p))t.u=true});
  function free(i){return toks[i]&&!toks[i].u}
  var plateOk=function(t){return/^[A-Za-z]{1,3}\d{2,5}[A-Za-z]{0,3}$/.test(t.o)||/^\d{2,5}[A-Za-z]{0,3}$/.test(t.o)||(LET.hasOwnProperty(t.p)&&t.p.length>1)||D1.hasOwnProperty(t.p)||D2.hasOwnProperty(t.p)||HUND.hasOwnProperty(t.p)||/^[A-Za-z]{2}$/.test(t.o)&&t.o===t.o.toUpperCase()};
  // numer kontenera (4 litery + 6-7 cyfr) albo po słowie "numer"
  if(ty==='point'||ty==='load'||ty==='unload'){
    toks.forEach(function(t,i){
      if(t.u)return;
      if(/^[A-Za-z]{4}\d{6,7}$/.test(t.o)){f.ct=t.o.slice(0,4).toUpperCase()+' '+t.o.slice(4);t.u=true;return}
      if(/^[A-Za-z]{4}$/.test(t.o)&&toks[i+1]&&/^\d{6,7}$/.test(toks[i+1].o)){f.ct=t.o.toUpperCase()+' '+toks[i+1].o;t.u=true;toks[i+1].u=true;return}
      if(/^(numer|numerze|numeru|nr)$/.test(t.p)&&!f.ct){
        var seq=[],k=i+1;while(k<toks.length&&seq.length<14&&!toks[k].u&&(plateOk(toks[k])||/^[A-Za-z0-9]+$/.test(toks[k].o)&&/\d/.test(toks[k].o))){seq.push(toks[k].o);k++}
        if(seq.length){f.ct=plateFrom(seq.join(' '),'ct');t.u=true;for(var q=i+1;q<k;q++)toks[q].u=true}
      }
    });
  }
  // rodzaj transportu przy starcie trasy
  if(ty==='tripStart'){
    toks.forEach(function(t){if(free(toks.indexOf(t))&&/^(cystern\w*|kontener\w*)$/.test(t.p)){var st=/cystern/.test(t.p)?'cystern':'kontener';var hit=null;set.ttKinds.forEach(function(x){if(!hit&&PN(x).indexOf(st)>=0)hit=x});f.tt=hit||(st==='cystern'?'Cysterna':'Kontener');t.u=true}});
  }
  // --- liczby ---
  function numAt(i){ // {v,n} liczba cyframi lub słownie (do 999)
    if(!free(i))return null;var p=toks[i].p;
    if(/^\d+([.,]\d+)?$/.test(p))return{v:parseFloat(p.replace(',','.')),n:1};
    var h=0,t=0,u=0,n=0,any=false;
    for(var k=i;k<toks.length&&!toks[k].u;k++){
      var q=toks[k].p;
      if(HUND.hasOwnProperty(q)){if(h||t||u)break;h=HUND[q]}
      else if(D2.hasOwnProperty(q)){if(t||u)break;t=D2[q]}
      else if(D1.hasOwnProperty(q)){if(u||(t>=10&&t<20))break;u=D1[q]}
      else break;
      n++;any=true;
    }
    return any?{v:h+t+u,n:n}:null;
  }
  function bigAt(i){ // licznik: "412 390", "czterysta dwanaście trzysta dziewięćdziesiąt", "412 tysięcy 390"
    if(!free(i))return null;
    var parts=[],cur={h:0,t:0,u:0,any:false},n=0,k=i,marker=false;
    function push(){if(cur.any){parts.push({g:cur.h+cur.t+cur.u})}cur={h:0,t:0,u:0,any:false}}
    if(/^\d/.test(toks[i].p)){
      var s=toks[i].o.replace(/[^\d]/g,'');n=1;k=i+1;
      while(k<toks.length&&!toks[k].u&&/^\d{3}$/.test(toks[k].o)&&s.length<=3){s+=toks[k].o;n++;k++}
      return s?{v:+s,n:n}:null;
    }
    for(;k<toks.length&&!toks[k].u;k++){
      var q=toks[k].p;
      if(/^tysia|^tysie|^tys$/.test(q)){var gv=cur.any?cur.h+cur.t+cur.u:1;parts.push({k:gv*1000});cur={h:0,t:0,u:0,any:false};marker=true;n++;continue}
      if(HUND.hasOwnProperty(q)){if(cur.h||cur.t||cur.u)push();cur.h=HUND[q]}
      else if(D2.hasOwnProperty(q)){if(cur.t||cur.u)push();cur.t=D2[q]}
      else if(D1.hasOwnProperty(q)){if(cur.u||(cur.t>=10&&cur.t<20))push();cur.u=D1[q]}
      else if(/^\d+$/.test(q)){push();parts.push({g:+q});n++;continue}
      else break;
      cur.any=true;n++;
    }
    push();if(!n||!parts.length)return null;
    var v;
    if(marker){v=0;parts.forEach(function(p){v+=(p.k||p.g||0)})}
    else if(parts.length===1)v=parts[0].g;
    else{var str=String(parts[0].g);for(var x=1;x<parts.length;x++)str+=('00'+parts[x].g).slice(-3);v=+str}
    return{v:v,n:n};
  }
  function use(i,n){for(var x=0;x<n;x++)if(toks[i+x])toks[i+x].u=true}
  // --- dzień ---
  toks.forEach(function(t,i){if(t.p==='wczoraj'){f.d=addDays(todayStr(),-1);t.u=true}else if(t.p==='przedwczoraj'){f.d=addDays(todayStr(),-2);t.u=true}});
  // --- czas trwania ---
  if(ty==='load'||ty==='unload'||ty==='break'||ty==='point'){
    var dm=null,approx=false;
    toks.forEach(function(t,i){if(/^(okolo|kolo|mniej|wiecej|prawie|ponad)$/.test(t.p)){approx=true;t.u=true}});
    toks.forEach(function(t,i){if(/^(trwal|trwalo|trwala|trwal\w*|zajelo|czekalem|postoj|stalem|trwanie)$/.test(t.p)&&free(i)){t.u=true}});
    for(var d=0;d<toks.length&&dm==null;d++){
      if(!free(d))continue;var q=toks[d].p,mins=0,got=false,e2=d;
      if(q==='pol'&&free(d+1)&&/^godzin/.test(toks[d+1].p)){mins=30;got=true;e2=d+2}
      else if(q==='poltorej'&&free(d+1)&&/^godzin/.test(toks[d+1].p)){mins=90;got=true;e2=d+2}
      else if(q==='kwadrans'){mins=15;got=true;e2=d+1}
      else if(/^godzin(e|y|a|)$/.test(q)&&toks[d-1]&&/^(trwal\w*|zajelo|czekalem|przez|stalem|postoj|okolo|kolo|ponad|prawie|mniej|wiecej)$/.test(toks[d-1].p)){mins=60;got=true;e2=d+1}
      else{
        var nm3=numAt(d);
        if(nm3&&free(d+nm3.n)){var un=toks[d+nm3.n].p;
          if(/^godzin/.test(un)){mins=nm3.v*60;got=true;e2=d+nm3.n+1}
          else if(/^minut/.test(un)){mins=nm3.v;got=true;e2=d+nm3.n+1}}
      }
      if(got){ // dalej ewentualnie minuty
        var nm4=free(e2)?numAt(e2):null;
        if(nm4&&free(e2+nm4.n)&&/^minut/.test(toks[e2+nm4.n].p)){mins+=nm4.v;e2+=nm4.n+1}
        else if(free(e2)&&toks[e2].p==='pol'){mins+=30;e2++}
        else if(free(e2)&&toks[e2].p==='kwadrans'){mins+=15;e2++}
        dm=mins;use(d,e2-d);
      }
    }
    if(dm!=null){f.dm=dm;f.da=approx?1:0}
    if(ty==='break'){
      var cnY=toks.some(function(t,i){return/^(wliczam|wliczona|wliczone|wliczac|wliczyc|wlicz)$/.test(t.p)&&!(toks[i-1]&&toks[i-1].p==='nie')});
      var cnN=toks.some(function(t,i){return/^(niewliczona|niewliczam|niewliczac|niewliczone)$/.test(t.p)||(/^(wliczam|wliczona|wliczone|wliczac|wliczyc|wlicz)$/.test(t.p)&&toks[i-1]&&toks[i-1].p==='nie')||(/^liczy/.test(t.p)&&toks[i-1]&&toks[i-1].p==='nie')});
      if(cnN)f.cn=0;else if(cnY)f.cn=1;
      toks.forEach(function(t,i){if(/^(wliczam|wliczona|wliczone|wliczac|wliczyc|wlicz|niewliczona|niewliczam|niewliczac|niewliczone|liczy|liczyc)$/.test(t.p)){t.u=true;if(toks[i-1]&&toks[i-1].p==='nie')toks[i-1].u=true}});
    }
  }
  // --- godziny ---
  var times=[];
  function hourAt(i){ // godzina słownie: porządkowa albo zwykła liczba 0..23 -> {h,n}
    if(!free(i))return null;var p=toks[i].p;
    if(ORD.hasOwnProperty(p)){var h=ORD[p],n=1;if(h===20&&free(i+1)&&ORD.hasOwnProperty(toks[i+1].p)&&ORD[toks[i+1].p]<=4){h=20+ORD[toks[i+1].p];n=2}return{h:h,n:n}}
    var nm=numAt(i);if(nm&&nm.v>=0&&nm.v<=23&&nm.v%1===0)return{h:nm.v,n:nm.n};
    return null;
  }
  for(var i=0;i<toks.length;i++){
    if(!free(i))continue;var p=toks[i].p,m=/^([01]?\d|2[0-3])[:.]([0-5]\d)$/.exec(toks[i].o);
    if(m&&(toks[i].o.indexOf(':')>=0||(i>0&&/^(o|godzina|godz|do|od)$/.test(toks[i-1].p)))){
      var pre=i>0&&toks[i-1].p,trg=pre&&/^(o|godzina|godz|do|od)$/.test(pre),vbi=trg?i-2:i-1;times.push({t:p2(+m[1])+':'+m[2],prev:pre,vb:toks[vbi]?toks[vbi].p:''});use(i,1);if(trg&&free(i-1))use(i-1,1);continue}
    if(/^(o|godzina|godz|do|od)$/.test(p)){
      var hr=hourAt(i+1);if(!hr)continue;
      var mm=0,used=hr.n,k2=i+1+hr.n;
      if(free(k2)&&toks[k2].p==='zero'&&free(k2+1)){var n0=numAt(k2+1);if(n0&&n0.v<10){mm=n0.v;used+=1+n0.n}else if(!n0){mm=0;used+=1}}
      else if(free(k2)){var nm2=numAt(k2);if(nm2&&nm2.v<=59&&nm2.v%1===0&&!/^(litr|zlot|euro|eur|minut|godzin)/.test((toks[k2+nm2.n]||{p:''}).p)){mm=nm2.v;used+=nm2.n}}
      times.push({t:p2(hr.h)+':'+p2(mm),prev:p,vb:toks[i-1]?toks[i-1].p:''});use(i,1+used);i+=used;
    }
  }
  // względnie: "pięć minut temu", "godzinę temu"
  var ti=toks.map(function(t){return t.p}).indexOf('temu');
  if(ti>0&&!times.length){
    var mins=null,k3=ti-1,u3=toks[k3].p;
    if(/^minut/.test(u3)||u3==='minute'){var nn=null;for(var back=3;back>=1;back--){if(k3-back<0)continue;nn=numAt(k3-back);if(nn&&nn.n===back){mins=nn.v;use(k3-back,back);break}}use(k3,1)}
    else if(/^godzin|^godzine/.test(u3)){var q2=toks[k3-1]?toks[k3-1].p:'';if(q2==='pol'){mins=30;use(k3-1,1)}else{var n4=k3>0?numAt(k3-1):null;mins=n4?n4.v*60:60;if(n4)use(k3-1,n4.n)}use(k3,1)}
    else if(u3==='kwadrans'){mins=15;use(k3,1)}
    if(mins!=null){var dt=new Date(Date.now()-mins*60000);f.h=nowHM(dt);f.d=todayStr(dt);toks[ti].u=true}
  }
  if(times.length){
    var multi=(ty==='load'||ty==='unload'||ty==='break'||ty==='point'),LV=/^(wyjechalem|wyjezdzam|wyjezdzamy|ruszylem|ruszam|skonczylem|skonczyli|wyjazd|zakonczylem)$/;
    times.forEach(function(t){
      if(multi&&(LV.test(t.vb)||t.prev==='do')&&!f.he)f.he=t.t;
      else if(!f.h)f.h=t.t;
      else if(multi&&!f.he)f.he=t.t;
    });
  }
  // --- licznik ---
  var oi=-1;for(var a=0;a<toks.length;a++){if(/^(licznik|licznika|licznikiem|przebieg|przebiegu|stan|stanie|stanu)$/.test(toks[a].p)){oi=a;break}}
  if(oi>=0){
    use(oi,1);var s2=oi+1;while(toks[s2]&&/^(licznika|licznik|wynosi|jest|na|to|stan|stanu)$/.test(toks[s2].p)){use(s2,1);s2++}
    var bg=bigAt(s2);if(bg){f.odo=bg.v;use(s2,bg.n)}
  }else{
    for(var b=0;b<toks.length&&ty!=='vehicle'&&ty!=='point';b++){if(free(b)&&/^\d{5,7}$/.test(toks[b].o.replace(/[\s.]/g,''))){var bg2=bigAt(b);if(bg2&&bg2.v>=10000){f.odo=bg2.v;use(b,bg2.n);break}}}
  }
  // --- paliwo ---
  if(ty==='fuel'||ty==='event'||/litr/.test(j)){
    toks.forEach(function(t,i){
      if(!free(i))return;
      if(/^(lewy|lewego|lewym|lewa|lewej)$/.test(t.p)){var n1=numAt(i+1);if(n1){f.fl=n1.v;use(i,1+n1.n)}}
      else if(/^(prawy|prawego|prawym|prawa|prawej)$/.test(t.p)){var n2=numAt(i+1);if(n2){f.fr=n2.v;use(i,1+n2.n)}}
      else if(/^(adblue|adblu|adblue.)$/.test(t.p)||(t.p==='ad'&&toks[i+1]&&/^(blue|blu)$/.test(toks[i+1].p))){
        var sk=(t.p==='ad')?2:1,n3=numAt(i+sk);
        if(!n3&&toks[i+sk]&&/^(po|na)$/.test(toks[i+sk].p))n3=numAt(i+sk+1),sk++;
        if(n3){f.ad=n3.v;use(i,sk+n3.n);if(toks[i+sk+n3.n]&&/^litr/.test(toks[i+sk+n3.n].p))use(i+sk+n3.n,1)}else use(i,sk)}
      else if(/^(razem|lacznie|suma|sumie)$/.test(t.p)){var n5=numAt(i+1);if(n5){f.fl=n5.v;use(i,1+n5.n)}}
    });
    toks.forEach(function(t,i){
      if(!free(i)||!/^litr/.test(t.p))return;
      var pv=null,k4;for(k4=3;k4>=1;k4--){if(i-k4<0)continue;var c1=numAt(i-k4);if(c1&&c1.n===k4){pv=c1;break}}
      if(!pv)return;
      if(f.fl==null)f.fl=pv.v;else if(f.fr==null)f.fr=pv.v;use(i-pv.n,pv.n+1);
    });
    if(/do pelna|pelny|pelen|pelne|full/.test(j)&&!/nie do pelna|niepelny|nie pelny/.test(j)){f.ful=1}
    if(/nie do pelna|niepelny|nie pelny|czesciowo|czesciowe/.test(j))f.ful=0;
    toks.forEach(function(t){if(/^(pelna|pelny|pelen|pelne|full|niepelny|czesciowo|czesciowe)$/.test(t.p))t.u=true});
    // "do" przed "pełna"
    toks.forEach(function(t,i){if(t.p==='do'&&toks[i+1]&&toks[i+1].p==='pelna')t.u=true;if(t.p==='nie'&&toks[i+1]&&/^(do|pelny|pelna)$/.test(toks[i+1].p)&&toks[i+2]&&toks[i+2].u)t.u=true});
  }
  // --- cena / kwota ---
  var money=null;
  toks.forEach(function(t,i){
    if(!free(i)||!/^(euro|eur|zlotych|zloty|zlote|zl|pln|zlotowek)$/.test(t.p))return;
    for(var k=3;k>=1;k--){if(i-k<0)continue;var c=numAt(i-k);if(c&&c.n===k){money=c.v;use(i-k,k+1);break}}
  });
  toks.forEach(function(t,i){
    if(!free(i)||!/^(cena|cene|koszt|kosztowalo|kwota|kwote)$/.test(t.p))return;
    var c=numAt(i+1);if(c){if(money==null)money=c.v;use(i,1+c.n)}else t.u=true;
  });
  if(money!=null){if(ty==='fuel')f.pr=money;else if(ty==='event')f.am=money}
  // --- kraj ---
  var cwi=-1;
  toks.forEach(function(t,i){if(cwi>=0||!free(i))return;for(var k=0;k<CSTEM.length;k++){if(t.p.indexOf(CSTEM[k][0])===0&&t.p.length<=CSTEM[k][0].length+5){f.co=CSTEM[k][1];t.u=true;cwi=i;if(i>0&&/^(do|w|we|z|ze|na)$/.test(toks[i-1].p)&&free(i-1))toks[i-1].u=true;break}}});
  // --- pauza / rodzaj ---
  function pk(sub,def){for(var q=0;q<set.pauseKinds.length;q++)if(PN(set.pauseKinds[q]).indexOf(sub)>=0)return set.pauseKinds[q];return def}
  if(ty==='dayStart'||ty==='break'){
    toks.forEach(function(t,i){
      if(!free(i))return;
      if(/^(aucie|samochodzie|kabinie|ciezarowce|ciagniku)$/.test(t.p)){f.ki=pk('aucie','w aucie');t.u=true;if(toks[i-1]&&/^(w|we)$/.test(toks[i-1].p))toks[i-1].u=true}
      else if(t.p==='domu'){f.ki=pk('domu','w domu');t.u=true;if(toks[i-1]&&/^(w|we)$/.test(toks[i-1].p))toks[i-1].u=true}
      else if(/^(hotelu|hotel|pensjonacie|motelu)$/.test(t.p)){f.ki=pk(t.p.slice(0,4),'w '+t.o);t.u=true;if(toks[i-1]&&/^(w|we)$/.test(toks[i-1].p))toks[i-1].u=true}
    });
  }
  if(ty==='point'){
    var pkp=function(sub,def){for(var q=0;q<set.ptKinds.length;q++)if(PN(set.ptKinds[q]).indexOf(sub)>=0)return set.ptKinds[q];return def};
    if(/celn|odpraw|oclen/.test(j))f.ki=pkp('celn','Urząd celny');
    else if(/(zwrot|oddaj|zwrac|oddam)\w* ?kontener|zwrot kontenera/.test(j)||(/kontener/.test(j)&&/zwrot|oddaj|zwrac/.test(j)))f.ki=pkp('zwrot','Zwrot kontenera');
    else if(/kontener/.test(j))f.ki=pkp('pobran','Pobranie kontenera');
    else if(/wazen|wage|waga/.test(j))f.ki=pkp('wag','Waga');
    else if(/baz/.test(j))f.ki=pkp('baz','Baza');
    else if(/parking/.test(j))f.ki=pkp('parking','Parking');
    toks.forEach(function(t){if(/^(urzad|urzedzie|urzedu|celny|celnym|celnego|odprawa|odprawie|odprawe|pobranie|pobieram|odbieram|zwrot|oddaje|zwracam|kontener|kontenera|kontenerem|baza|bazie|baze|waga|wage|wazenie|parking|parkingu)$/.test(t.p))t.u=true});
  }
  if(ty==='event'){
    if(/awari|wystrzal|zepsul|naprawa|kolizj|wypadek|usterk/.test(j))f.ki=pkEv('awari');
    else if(/kupil|dokupil|zakup|kupno/.test(j))f.ki=pkEv('zakup');
    else if(/opoznien|opozni/.test(j))f.ki=pkEv('opozn');
    else f.ki=pkEv('inne');
  }
  function pkEv(sub){for(var q=0;q<set.evKinds.length;q++)if(PN(set.evKinds[q]).indexOf(sub)>=0)return set.evKinds[q];return sub==='awari'?'Awaria':sub==='zakup'?'Zakup':sub==='opozn'?'Opóźnienie':'Inne'}
  // --- uwaga po słowach "opóźnienie / z powodu / z winy" ---
  if(ty==='load'||ty==='unload'||ty==='break'||ty==='point'){
    var ni=-1;toks.forEach(function(t,i){if(ni<0&&free(i)&&(/^opoznien|^opozni|^poniewaz$/.test(t.p)||(t.p==='powodu'&&toks[i-1]&&toks[i-1].p==='z')||(t.p==='winy'&&toks[i-1]&&toks[i-1].p==='z')))ni=(t.p==='powodu'||t.p==='winy')?i-1:i});
    if(ni>=0){var seg=[];for(var q2=ni;q2<toks.length;q2++){if(!toks[q2].u){seg.push(toks[q2].o);toks[q2].u=true}}f.no=cap(seg.join(' '))}
  }
  // --- towar / firma po słowach kluczowych ---
  function untilBoundary(i){var seg=[];for(var q=i;q<toks.length&&free(q)&&!/^(firma|firmie|firmy|towar|towaru|ladunek|ladunku|uwaga|licznik)$/.test(toks[q].p);q++)seg.push(q);return seg}
  toks.forEach(function(t,i){
    if(!free(i))return;
    if(/^(towar|towaru|ladunek|ladunku|przewoze)$/.test(t.p)){var sg=untilBoundary(i+1);if(sg.length){f.car=cap(sg.map(function(x){return toks[x].o}).join(' '));t.u=true;sg.forEach(function(x){toks[x].u=true})}}
    else if(/^(firma|firmie|firmy)$/.test(t.p)){var sg2=untilBoundary(i+1);if(sg2.length){f.fi=cap(sg2.map(function(x){return toks[x].o}).join(' '));t.u=true;sg2.forEach(function(x){toks[x].u=true})}}
  });
  // --- auto / naczepa ---
  if(ty==='vehicle'){
    if(/zamian|zamieni|wymian/.test(j))f.ac='swap';
    else if(/(^| )(zostawiam|zostawil|odpinam|odpial|odczepiam|odczepil)|bez naczepy/.test(j))f.ac='drop';
    else if(/podpinam|podpial|podpiecie|doczep|biore|zabieram/.test(j))f.ac='hook';
    else if(/auta|auto|samochod|ciagnik|przesiad/.test(j)&&!/naczep/.test(j))f.ac='veh';
    var isTra=/naczep/.test(j)||f.ac==='drop'||f.ac==='hook'||f.ac==='swap',pt=[];
    toks.forEach(function(t,i){if(!t.u&&plateOk(t)){pt.push(t.o);t.u=true}});
    toks.forEach(function(t){if(/^(naczepa|naczepy|naczepe|naczepie|naczepa|auta|auto|samochodu|ciagnika|ciagnik|zostawiam|zostawilem|odpinam|odpialem|podpinam|podpialem|zamieniam|zamiana|zamiane|bez|biore|zabieram|nowa|nowe|swoja|swoje)$/.test(t.p))t.u=true});
    var pl=plateFrom(pt.join(' ')||toks.filter(function(t){return!t.u&&!STOP.test(t.p)&&!/^[A-Z]/.test(t.o)}).map(function(t){return t.o}).join(' '),isTra?'tra':'veh');
    if(!f.ac)f.ac=isTra?(pl?'hook':'swap'):'veh';
    if(f.ac==='drop'){/* bez numeru */}
    else if(f.ac==='veh'){if(pl)f.veh=pl}
    else if(pl)f.tra=pl;
  }
  // --- reszta słów: miejsce, towar, uwaga ---
  var left=[];toks.forEach(function(t,i){if(!t.u&&!STOP.test(t.p))left.push(i)});
  // miejsca i towary znane z wcześniejszych wpisów
  function matchKnown(list,field,cb2){
    for(var L=3;L>=1;L--){for(var s0=0;s0+L<=left.length;s0++){
      var idxs=left.slice(s0,s0+L);if(idxs.some(function(x){return toks[x].u}))continue;
      var phrase=idxs.map(function(x){return toks[x].p}).join(' ');
      for(var q=0;q<list.length;q++){var cmp=PN(field(list[q]));if(cmp&&cmp.length>=3&&(cmp===phrase||(phrase.length>=4&&cmp.indexOf(phrase)===0)||(cmp.length>=4&&phrase.indexOf(cmp)===0))){cb2(list[q]);idxs.forEach(function(x){toks[x].u=true});return true}}
    }}return false;
  }
  if(ty==='load'||ty==='unload'||ty==='fuel'||ty==='dayStart'||ty==='dayEnd'||ty==='tripStart'||ty==='tripEnd'||ty==='event'||ty==='break'||ty==='point'){
    matchKnown(mem.places,function(p){return p.ci||''},function(p){if(!f.ci)f.ci=p.ci;if(!f.co&&p.co)f.co=p.co;if(!f.fi&&p.fi)f.fi=p.fi});
    matchKnown(mem.places.filter(function(p){return p.fi}),function(p){return p.fi||''},function(p){if(!f.fi)f.fi=p.fi;if(!f.ci&&p.ci)f.ci=p.ci;if(!f.co&&p.co)f.co=p.co});
    if(ty==='load'||ty==='unload')matchKnown(mem.cargo,function(c){return c},function(c){if(!f.car)f.car=c});
  }
  left=left.filter(function(x){return!toks[x].u});
  if(ty==='fuel'){
    left.forEach(function(x){var p=toks[x].p;if(BRANDS.indexOf(p)>=0&&!f.fi){f.fi=cap(toks[x].o);toks[x].u=true;if(p==='circle'&&toks[x+1]&&toks[x+1].p==='k'){f.fi='Circle K';toks[x+1].u=true}}});
    left=left.filter(function(x){return!toks[x].u});
  }
  if(ty!=='event'){
    var city=[];left.forEach(function(x){var o=toks[x].o;if(/^[A-ZĄĆĘŁŃÓŚŹŻ]/.test(o)&&x>0){city.push(o);toks[x].u=true}});
    if(city.length&&!f.ci)f.ci=city.join(' ');
    left=left.filter(function(x){return!toks[x].u});
  }
  var restI=[];toks.forEach(function(t,i){if(!t.u)restI.push(i)});
  while(restI.length&&STOP.test(toks[restI[0]].p))restI.shift();
  while(restI.length&&STOP.test(toks[restI[restI.length-1]].p))restI.pop();
  var rest=restI.map(function(x){return toks[x].o});
  if(rest.length){
    var rs=cap(rest.join(' '));
    if(ty==='load'||ty==='unload'){if(!f.car)f.car=rs;else f.no=(f.no?f.no+' ':'')+rs}
    else f.no=(f.no?f.no+' ':'')+rs;
  }
  return{type:ty,f:f};
}
window.__voiceParse=parseSpeech;
