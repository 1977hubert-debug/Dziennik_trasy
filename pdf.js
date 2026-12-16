(window.__v=window.__v||{})['pdf.js']='DT-02';
// Raport: ekran wyboru (okres, zdarzenia, rubryki, zestawienia) + generator PDF (poziomo, kolumny na stronie).
var RT=[['dayStart','Początek dnia'],['dayEnd','Koniec dnia'],['trip','Start i koniec trasy'],['load','Załadunki'],['unload','Rozładunki'],['point','Punkty na trasie (urząd celny, kontener…)'],['fuel','Tankowania'],['break','Przerwy'],['border','Granice'],['event','Zdarzenia (awarie, zakupy)'],['note','Notatki'],['vehicle','Zmiany auta / naczepy']];
var RC=[['h','Godzina',10,'Godz.',0],['ty','Zdarzenie',23,'Zdarzenie',1],['pl','Miejsce',26,'Miejsce',1],['od','Licznik',11.5,'Licznik',0],['km','Km od poprzedniego',8,'Km',0],['au','Auto',15,'Auto',0],['na','Naczepa',17,'Naczepa',0],['pa','Paliwo (l)',15,'Paliwo l',0],['ab','AdBlue (l)',10,'AdBlue',0],['pz','Pauza / wliczanie',12,'Pauza',0],['tw','Towar',14,'Towar',1],['cz','Czas trwania / postój',14,'Czas',0],['uw','Uwagi',28,'Uwagi',1]];
var RA=[['sum','Podsumowanie na górze (dni, godziny, km, paliwo)'],['hours','Godziny dzień po dniu'],['trips','Zestawienie tras'],['fuel','Spalanie i AdBlue'],['countries','Kraje (dni i km)'],['places','Lista miejsc'],['customs','Czas na odprawach (urzędy celne)']];
var LASTPDF=null;
function pdfDef(){
  var t={},c={},a={};RT.forEach(function(x){t[x[0]]=1});RC.forEach(function(x){c[x[0]]=1});RA.forEach(function(x){a[x[0]]=0});
  a.sum=1;a.hours=1;a.trips=1;a.fuel=1;c.au=0;c.na=0;c.km=1;
  var d=new Date();return{mode:'cur',from:todayStr(new Date(d.getFullYear(),d.getMonth(),1)),to:todayStr(),types:t,cols:c,an:a,n:2,pay:0};
}
function pdfState(){var s=getSet(),d=pdfDef(),p=s.pdf||{};var o=clone(d);for(var k in p){if(typeof p[k]==='object'&&p[k]&&!Array.isArray(p[k])){for(var q in p[k])o[k][q]=p[k][q]}else o[k]=p[k]}return o}
function periodOf(st){
  var now=new Date(),y=now.getFullYear(),m=now.getMonth(),from,to,label,fname;
  if(st.mode==='cur'||st.mode==='prev'){
    if(st.mode==='prev'){m--;if(m<0){m=11;y--}}
    from=y+'-'+p2(m+1)+'-01';to=todayStr(new Date(y,m+1,0));label=MONTHS[m]+' '+y;fname='Dziennik_trasy_'+y+'-'+p2(m+1);
  }else{from=st.from;to=st.to;label=fmtD(from)+' – '+fmtD(to);fname='Dziennik_trasy_'+from+'_'+to}
  return{from:from,to:to,label:label,fname:fname};
}
function inRange(d,p){return d>=p.from&&d<=p.to}
function summary(p){
  var ev=evs().filter(function(e){return inRange(e.d,p)}),dd=days().filter(function(x){return x.d&&inRange(x.d,p)&&x.start});
  var mins=0,nd=0;dd.forEach(function(x){var h=dayHours(x);if(h.min!=null){mins+=h.min;nd++}});
  return{ev:ev,days:dd,nd:nd,mins:mins,km:kmOf(ev),fs:fuelStats(ev)};
}
function renderReport(){
  var st=pdfState(),p=periodOf(st),S=summary(p),h='';
  h+='<div class="sec"><h3>📅 Okres</h3><div class="seg" id="rpMode"><button data-m="cur" class="'+(st.mode==='cur'?'on':'')+'">Ten miesiąc</button><button data-m="prev" class="'+(st.mode==='prev'?'on':'')+'">Poprzedni</button><button data-m="rng" class="'+(st.mode==='rng'?'on':'')+'">Od – do</button></div>';
  if(st.mode==='rng')h+='<div class="row2"><input type="date" id="rpFrom" value="'+st.from+'"><input type="date" id="rpTo" value="'+st.to+'"></div>';
  h+='<p class="hint"><b>'+E(p.label)+'</b></p></div>';
  var fs=S.fs;
  h+='<div class="sec sumb"><h3>📊 W tym okresie</h3><div class="sg">'+
    '<div><b>'+S.nd+'</b><small>dni pracy</small></div><div><b>'+fmtHM(S.mins)+'</b><small>godzin</small></div><div><b>'+fmtNum(S.km)+'</b><small>km</small></div>'+
    '<div><b>'+fmtNum(fs.total,fs.total%1?1:0)+'</b><small>litrów paliwa</small></div><div><b>'+(fs.ok?fmtNum(fs.l100,1):'—')+'</b><small>l/100 km</small></div><div><b>'+(fs.adTotal?fmtNum(fs.adTotal,fs.adTotal%1?1:0):'—')+'</b><small>AdBlue l</small></div></div>'+
    (getSet().rate>0?'<p class="hint">Wg stawki '+fmtNum(getSet().rate,2)+' zł/h: <b>'+fmtNum(S.mins/60*getSet().rate,2)+' zł</b></p>':'')+'</div>';
  function ck(group,arr,fixed){return arr.map(function(x){var on=st[group][x[0]];var fx=fixed&&fixed.indexOf(x[0])>=0;return'<label class="ck"><input type="checkbox" data-g="'+group+'" data-k="'+x[0]+'" '+((on||fx)?'checked':'')+(fx?' disabled':'')+'><span>'+E(x[1])+'</span></label>'}).join('')}
  h+='<div class="sec"><h3>🧾 Które wpisy mają być na wydruku</h3>'+ck('types',RT)+'</div>';
  h+='<div class="sec"><h3>🗂 Jakie rubryki</h3>'+ck('cols',RC.map(function(x){return[x[0],x[1]]}),['h','ty'])+'<p class="hint">Im więcej rubryk i kolumn na stronie, tym drobniejszy druk.</p></div>';
  h+='<div class="sec"><h3>➕ Dodatkowo</h3>'+ck('an',RA)+(getSet().rate>0?'<label class="ck"><input type="checkbox" id="rpPay" '+(st.pay?'checked':'')+'><span>Pokaż kwotę wg stawki</span></label>':'')+'</div>';
  h+='<div class="sec"><h3>📄 Kolumn na stronie</h3><div class="seg" id="rpN"><button data-n="1" class="'+(st.n===1?'on':'')+'">1</button><button data-n="2" class="'+(st.n===2?'on':'')+'">2</button><button data-n="3" class="'+(st.n===3?'on':'')+'">3</button></div><p class="hint">Strona A4 poziomo. 2 kolumny to dobry początek.</p>'+(layoutOf(st,colWOf(st.n)).ok?'':'<p class="warn">Za dużo rubryk na tyle kolumn — druk będzie nieczytelny. Odznacz kilka rubryk albo wybierz mniej kolumn.</p>')+'</div>';
  h+='<button class="bigbtn" onclick="doPdf()">📄 Utwórz PDF</button><div id="rpRes"></div>';
  $('vRp').innerHTML=h;
}
function pdfSave(){
  var st=pdfState();
  document.querySelectorAll('#vRp input[type=checkbox][data-g]').forEach(function(c){st[c.getAttribute('data-g')][c.getAttribute('data-k')]=c.checked?1:0});
  var f=$('rpFrom'),t=$('rpTo');if(f&&f.value)st.from=f.value;if(t&&t.value)st.to=t.value;
  var pe=$('rpPay');if(pe)st.pay=pe.checked?1:0;
  var s=getSet();s.pdf=st;putSet(s);return st;
}
document.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('#rpMode button, #rpN button');if(!b)return;
  var st=pdfSave();if(b.hasAttribute('data-m'))st.mode=b.getAttribute('data-m');else st.n=+b.getAttribute('data-n');
  var s=getSet();s.pdf=st;putSet(s);renderReport();
});
document.addEventListener('change',function(e){if(e.target&&e.target.closest&&e.target.closest('#vRp')){pdfSave();if(e.target.type==='date')renderReport()}});

// ---------- generator ----------
function cellText(k,e){
  var pl=function(){if(e.ty==='border')return cName(e.co);var a=[];if(e.ci)a.push(e.ci+(e.co?' ('+e.co+')':''));else if(e.co)a.push(cName(e.co));if(e.fi)a.push(e.fi);return a.join(', ')};
  var L=fuelL(e);
  switch(k){
    case'h':return e.h+((e.he&&(e.ty==='load'||e.ty==='unload'||e.ty==='break'||e.ty==='point'))?'–'+e.he:'');
    case'ty':var t=TL[e.ty];if(e.ty==='tripStart')t='Start trasy nr '+(e.trip||'');if(e.ty==='tripEnd')t='Koniec trasy'+(e.trip?' nr '+e.trip:'');if(e.ty==='break'&&e.ki)t+=' · '+e.ki;if(e.ty==='event')t+=e.ki?': '+e.ki:'';if(e.ty==='border')t='Granica → '+cName(e.co);if(e.ty==='point')t='Punkt: '+(e.ki||'inny');if(e.ty==='vehicle')t=AC[e.ac]||'Auto / naczepa';return t;
    case'pl':return pl();
    case'od':return(e.odo!==''&&e.odo!=null)?fmtNum(e.odo):'';
    case'km':return e._km?'+'+fmtNum(e._km):'';
    case'au':return e._veh||'';case'na':return e._tra||'';
    case'pa':if(e.ty!=='fuel'||!L)return'';var s=fmtNum(L,L%1?1:0);if(+e.fl&&+e.fr)s+=' (L'+fmtNum(e.fl,e.fl%1?1:0)+'+P'+fmtNum(e.fr,e.fr%1?1:0)+')';if(e._l100!=null)s+='\nśr. '+fmtNum(e._l100,1)+' l/100';return s;
    case'ab':return(e.ty==='fuel'&&+e.ad)?fmtNum(e.ad,e.ad%1?1:0):'';
    case'pz':if(e.ty==='dayStart')return e.ki||'';if(e.ty==='break')return isCounted(e,getSet())?'wliczona':'niewliczona';return'';
    case'tw':return e.car||(e.ct?'kontener '+e.ct:'');
    case'cz':if(e.ty==='load'||e.ty==='unload'||e.ty==='break'||e.ty==='point'){var m=brkMin(e);return m!=null?((e.da?'ok. ':'')+fmtMin(m)):''}return'';
    case'uw':var u=[];if(e.no)u.push(e.no);if(e.ty==='event'&&e.am!==''&&e.am!=null)u.push('kwota '+fmtNum(e.am,2));if(e.ty==='fuel'&&e.pr!==''&&e.pr!=null)u.push('cena '+fmtNum(e.pr,2));if(e.ty==='vehicle'){var vv=(e.ac==='drop')?(e.ex&&e.ex.prevTra||''):(e.ac==='veh'?(e.veh||''):((e.ex&&e.ex.prevTra&&e.ac==='swap'?e.ex.prevTra+' → ':'')+(e.tra||'')));if(vv)u.push(vv)}if(e.ty==='point'&&e.ct&&e.car)u.push('kontener '+e.ct);return u.join('; ');
  }
  return'';
}
function typeOn(st,e){var k=(e.ty==='tripStart'||e.ty==='tripEnd')?'trip':e.ty;return!!st.types[k]}
function layoutOf(st,colW){
  var n=st.n,cols=RC.filter(function(c){return st.cols[c[0]]||c[0]==='h'||c[0]==='ty'}),fx=0,fl=0,widths=[];
  var FS=n===3?6.6:(n===2?7:7.8);
  cols.forEach(function(c){if(c[4])fl+=c[2];else fx+=c[2]});
  while(FS>5.4&&(colW-fx*FS/7)<fl*(FS/7)*0.8)FS-=0.2;
  var sc=FS/7,avail=colW-fx*sc,ok=avail>=fl*sc*0.3;
  if(!ok){var all=fx+fl;cols.forEach(function(c){widths.push(colW*c[2]/all)})}
  else cols.forEach(function(c){widths.push(c[4]?avail*c[2]/fl:c[2]*sc)});
  return{FS:FS,widths:widths,ok:ok,cols:cols};
}
function colWOf(n){return(297-16-(n-1)*5)/n}
function makePdf(st){
  var J=window.jspdf.jsPDF,doc=new J({orientation:'landscape',unit:'mm',format:'a4'});
  doc.addFileToVFS('LSr.ttf',window.__pdfFont.r);doc.addFont('LSr.ttf','LS','normal');doc.addFileToVFS('LSb.ttf',window.__pdfFont.b);doc.addFont('LSb.ttf','LS','bold');
  var PW=297,PH=210,M=8,GAP=5,n=st.n,colW=(PW-2*M-(n-1)*GAP)/n,bottom=PH-M-3;
  var p=periodOf(st),S=summary(p),set=getSet();
  var col=0,y=M,pageNo=1,firstTop=M,inTable=false,cols=RC.filter(function(c){return st.cols[c[0]]||c[0]==='h'||c[0]==='ty'}),widths=[];
  var Lo=layoutOf(st,colW),FS=Lo.FS;widths=Lo.widths;
  var LH=FS*0.40;
  function cx(){return M+col*(colW+GAP)}
  function setF(b,sz){doc.setFont('LS',b?'bold':'normal');doc.setFontSize(sz||FS)}
  function newCol(){col++;if(col>=n){doc.addPage();col=0;pageNo++}y=(pageNo===1?firstTop:M);if(inTable)colHead()}
  function need(h){if(y+h>bottom)newCol()}
  function txt(lines,x,yy,w){lines.forEach(function(l,i){doc.text(l,x,yy+i*LH,{baseline:'top'})})}
  function wrap(s,w){return doc.splitTextToSize(String(s==null?'':s),Math.max(3,w))}
  function rowH(cells,ws){var mx=1;cells.forEach(function(c,i){var l=String(c).split('\n').reduce(function(a,part){return a+wrap(part,ws[i]-1.4).length},0);if(l>mx)mx=l});return mx*LH+1}
  function drawRow(cells,ws,o){
    o=o||{};var h=rowH(cells,ws);need(h+(o.keep||0));
    var x=cx();
    if(o.fill){doc.setFillColor(o.fill[0],o.fill[1],o.fill[2]);doc.rect(x,y,colW,h,'F')}
    setF(o.bold,FS);var tc=o.color||[20,32,46];doc.setTextColor(tc[0],tc[1],tc[2]);
    var xx=x;cells.forEach(function(c,i){
      var ls=[];String(c).split('\n').forEach(function(part){wrap(part,ws[i]-1.4).forEach(function(l){ls.push(l)})});
      if(o.right&&o.right.indexOf(i)>=0){ls.forEach(function(l,k){doc.text(l,xx+ws[i]-0.7,y+0.5+k*LH,{baseline:'top',align:'right'})})}
      else txt(ls,xx+0.7,y+0.5,ws[i]);
      xx+=ws[i]});
    doc.setDrawColor(210,216,224);doc.setLineWidth(0.1);doc.line(x,y+h,x+colW,y+h);
    y+=h;
  }
  function colHead(){drawRow(cols.map(function(c){return c[3]}),widths,{bold:1,fill:[31,58,95],color:[255,255,255]})}
  // --- nagłówek strony ---
  setF(1,15);doc.setTextColor(31,58,95);doc.text('Dziennik Trasy',M,y,{baseline:'top'});
  setF(0,8.5);doc.setTextColor(80,92,106);
  var sub='Okres: '+p.label+(set.name?'  ·  '+set.name:'')+'  ·  wydruk: '+fmtD(todayStr())+' '+nowHM();
  doc.text(sub,M+44,y+2.4,{baseline:'top'});y+=8;
  if(st.an.sum){
    var fs=S.fs,bx=[['Dni pracy',String(S.nd)],['Godziny',fmtHM(S.mins)],['Kilometry',fmtNum(S.km)],['Paliwo (l)',fmtNum(fs.total,fs.total%1?1:0)],['Śr. spalanie',fs.ok?fmtNum(fs.l100,1)+' l/100':'—'],['AdBlue (l)',fs.adTotal?fmtNum(fs.adTotal,fs.adTotal%1?1:0):'—']];
    if(st.pay&&set.rate>0)bx.push(['Kwota wg stawki',fmtNum(S.mins/60*set.rate,2)+' zł']);
    var bw=(PW-2*M-(bx.length-1)*3)/bx.length;
    bx.forEach(function(b,i){var x=M+i*(bw+3);doc.setFillColor(238,242,247);doc.roundedRect(x,y,bw,11,1.5,1.5,'F');setF(0,6.5);doc.setTextColor(90,102,116);doc.text(b[0],x+2,y+1.6,{baseline:'top'});setF(1,11);doc.setTextColor(31,58,95);doc.text(b[1],x+2,y+5.2,{baseline:'top'})});
    y+=14;
  }
  doc.setTextColor(20,32,46);
  firstTop=y;
  // --- tabela zdarzeń ---
  var rows=0;
  inTable=true;colHead();
  var dd=days().filter(function(x){return x.d&&inRange(x.d,p)});
  dd.forEach(function(dy){
    var evl=dy.evs.filter(function(e){return typeOn(st,e)&&inRange(e.d,p)});
    var H=dayHours(dy),hs=H.min!=null?(fmtHM(H.min)+' h'+(H.h24?' (doba)':'')):(dy.start?(dy.end?'':'brak końca dnia'):'brak początku dnia');
    var km=kmOf(dy.evs);
    var head=dowOf(dy.d)+' '+fmtD(dy.d)+(dy.trip!==''?'  ·  Trasa nr '+dy.trip:'')+'  ·  '+hs+(km?'  ·  '+fmtNum(km)+' km':'');
    if(!evl.length&&!st.an.sum&&!dy.start)return;
    var fr=evl.length?rowH(cols.map(function(c){return cellText(c[0],evl[0])}),widths):0;
    need(rowH([head],[colW])+fr);
    drawRow([head],[colW],{bold:1,fill:[226,233,242]});
    evl.forEach(function(e){drawRow(cols.map(function(c){return cellText(c[0],e)}),widths);rows++});
  });
  inTable=false;
  // --- zestawienia ---
  function block(title,hdr,ws,data,o){
    y+=3;need(LH*3+rowH(hdr,ws)+(data[0]?rowH(data[0],ws):0));
    setF(1,FS+1.2);doc.setTextColor(31,58,95);doc.text(title,cx(),y,{baseline:'top'});y+=LH+2;doc.setTextColor(20,32,46);
    drawRow(hdr,ws,{bold:1,fill:[226,233,242],right:o&&o.right});
    data.forEach(function(r,i){drawRow(r,ws,{bold:o&&o.boldLast&&i===data.length-1,right:o&&o.right})});
  }
  var w5=function(a){var s=0;a.forEach(function(x){s+=x});return a.map(function(x){return colW*x/s})};
  if(st.an.hours){
    var hr=[],tot=0,pay=st.pay&&set.rate>0;
    dd.filter(function(x){return x.start}).forEach(function(dy){var H=dayHours(dy);
      var row=[dowOf(dy.d)+' '+fmtDS(dy.d),dy.start.h,dy.end?dy.end.h:'—',H.excl?('−'+fmtHM(H.excl)):'',H.min!=null?(fmtHM(H.min)+(H.h24?' (doba)':'')):'?'];
      if(pay)row.push(H.min!=null?fmtNum(H.min/60*set.rate,2):'');hr.push(row);if(H.min!=null)tot+=H.min});
    var hh=['Dzień','Start','Koniec','Odjęte','Godziny'];if(pay)hh.push('Kwota zł');
    var tr=['Razem','','','',fmtHM(tot)];if(pay)tr.push(fmtNum(tot/60*set.rate,2));hr.push(tr);
    block('Godziny dzień po dniu',hh,w5(pay?[14,8,8,9,13,11]:[16,9,9,10,14]),hr,{boldLast:1,right:[1,2,3,4,5]});
  }
  if(st.an.trips){
    var ts=tripSums(S.ev).map(function(t){return['Nr '+t.n,fmtDS(t.from)+(t.to!==t.from?'–'+fmtDS(t.to):''),t.tt||'',t.km?fmtNum(t.km):'',t.fuel?fmtNum(t.fuel,t.fuel%1?1:0):'',String(t.loads),String(t.unloads)]});
    if(ts.length)block('Trasy',['Trasa','Okres','Rodzaj','Km','Paliwo l','Zał.','Rozł.'],w5([8,14,12,9,9,5,5]),ts,{right:[3,4,5,6]});
  }
  if(st.an.fuel){
    var f2=S.fs,fr2=[['Paliwo razem (tankowania w okresie)',fmtNum(f2.total,f2.total%1?1:0)+' l'],['AdBlue razem',f2.adTotal?fmtNum(f2.adTotal,f2.adTotal%1?1:0)+' l':'—']];
    if(f2.ok){fr2.splice(1,0,['Średnie spalanie z okresu',fmtNum(f2.l100,1)+' l/100 km'],['Przejechano między tankowaniami',fmtNum(f2.km)+' km']);fr2.push(['AdBlue na 100 km',f2.adTotal?fmtNum(f2.ad100,2)+' l':'—'],['AdBlue w stosunku do paliwa',f2.adPct!=null&&f2.ad?fmtNum(f2.adPct,1)+' %':'—'])}
    else fr2.push(['Spalanie','za mało danych (potrzeba min. 2 tankowań z licznikiem)']);
    block('Spalanie i AdBlue',['Pozycja','Wartość'],w5([20,14]),fr2,{right:[1]});
  }
  if(st.an.countries){
    var cs=countryStats(S.ev).map(function(c){return[cName(c.co),String(c.days),c.kmOk?'ok. '+fmtNum(c.km):'—']});
    if(cs.length)block('Kraje (wg zapisanych granic)',['Kraj','Dni','Km'],w5([16,6,10]),cs,{right:[1,2]});
  }
  if(st.an.customs){
    var cl=customsList(S.ev),ct=0,cr=cl.map(function(x){if(x.m!=null)ct+=x.m;return[fmtDS(x.e.d)+' '+x.e.h,[x.e.ci,x.e.fi].filter(Boolean).join(', ')||cName(x.e.co),x.m!=null?((x.e.da?'ok. ':'')+fmtMin(x.m)):'—']});
    if(cr.length){cr.push(['Razem','',fmtMin(ct)]);block('Czas na odprawach (wliczony w czas pracy)',['Kiedy','Miejsce','Czas'],w5([12,22,10]),cr,{boldLast:1,right:[2]})}
  }
  if(st.an.places){
    var pm={};S.ev.forEach(function(e){if(e.ty!=='load'&&e.ty!=='unload')return;var k=[e.ci?e.ci+(e.co?' ('+e.co+')':''):(e.co?cName(e.co):''),e.fi].filter(Boolean).join(', ');if(!k)return;pm[k]=(pm[k]||0)+1});
    var pa=Object.keys(pm).sort(function(a,b){return pm[b]-pm[a]}).slice(0,40).map(function(k){return[k,String(pm[k])]});
    if(pa.length)block('Miejsca załadunku i rozładunku',['Miejsce','Razy'],w5([24,4]),pa,{right:[1]});
  }
  // stopki
  var N=doc.getNumberOfPages();
  for(var i=1;i<=N;i++){doc.setPage(i);setF(0,6.2);doc.setTextColor(130,140,152);doc.text('Dziennik Trasy · strona '+i+' z '+N,PW/2,PH-4.5,{baseline:'top',align:'center'})}
  return{blob:doc.output('blob'),name:p.fname+'.pdf',pages:N,rows:rows};
}
function doPdf(){
  var st=pdfSave();
  try{
    LASTPDF=makePdf(st);
    $('rpRes').innerHTML='<div class="sec ok"><h3>✅ PDF gotowy</h3><p class="hint">'+E(LASTPDF.name)+' · stron: '+LASTPDF.pages+'</p><div class="addr"><button onclick="dlPdf()">Pobierz</button><button onclick="sharePdf()">Wyślij / udostępnij</button></div></div>';
    $('rpRes').scrollIntoView({behavior:'smooth',block:'center'});
  }catch(e){$('rpRes').innerHTML='<div class="sec"><p class="hint">Nie udało się: '+E(e&&e.message||e)+'</p></div>'}
}
function dlPdf(){if(!LASTPDF)return;var a=document.createElement('a');a.href=URL.createObjectURL(LASTPDF.blob);a.download=LASTPDF.name;document.body.appendChild(a);a.click();setTimeout(function(){a.remove()},800)}
async function sharePdf(){
  if(!LASTPDF)return;var f=new File([LASTPDF.blob],LASTPDF.name,{type:'application/pdf'});
  try{if(navigator.canShare&&navigator.canShare({files:[f]}))await navigator.share({files:[f],title:LASTPDF.name});else dlPdf()}catch(e){}
}
