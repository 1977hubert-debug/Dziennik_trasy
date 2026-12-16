(window.__v=window.__v||{})['forms.js']='DT-02';
// Formularze zdarzeń (jeden ekran, pola zależą od rodzaju).
var FS={
  dayStart:['dh','odo','ki','place','no'],dayEnd:['dh','odo','place','no'],
  tripStart:['dh','tt','odo','place','no'],tripEnd:['dh','odo','place','no'],
  load:['dh','he','dur','odo','place','car','no'],unload:['dh','he','dur','odo','place','car','no'],
  fuel:['dh','odo','lit','ad','pr','ful','place','no'],break:['dh','he','dur','ki','cn','no'],
  border:['dh','co','odo','no'],event:['dh','ki','am','odo','place','no'],note:['dh','no'],vehicle:['dh','ac','odo','veh','tra','place','no'],point:['dh','he','dur','ki','ct','odo','place','no']
};
var HC={dayStart:'#2f6f50',dayEnd:'#1f3a5f',tripStart:'#1f3a5f',tripEnd:'#1f3a5f',load:'#1f3a5f',unload:'#1f3a5f',fuel:'#1f3a5f',break:'#1f3a5f',border:'#1f3a5f',event:'#b4573a',note:'#1f3a5f',vehicle:'#1f3a5f',point:'#1f3a5f'};
var FM=null,formOpen=false;
function fld(lab,inner,cls,attr){return'<div class="fl '+(cls||'')+'"'+(attr?' data-ac="'+attr+'"':'')+'><label>'+lab+'</label>'+inner+'</div>'}
function micP(id){return'<button type="button" class="mic" onclick="dictatePlate(\'f_'+id+'\')">🎤</button>'}
var ACL=[['hook','Podpinam naczepę'],['drop','Zostawiam naczepę'],['swap','Zamieniam naczepę'],['veh','Zmiana auta']];
function chipsL(id,list,cur){return'<div class="chips" data-for="f_'+id+'">'+list.map(function(v){return'<button type="button" data-v="'+v[0]+'" class="'+(v[0]===cur?'on':'')+'">'+E(v[1])+'</button>'}).join('')+'</div>'}
function inp(id,val,attrs){return'<input id="f_'+id+'" value="'+E(val==null?'':val)+'" '+(attrs||'')+'>'}
function micB(id){return'<button type="button" class="mic" onclick="dictate(\'f_'+id+'\')">🎤</button>'}
function tgl(id,val,a,b){return'<div class="tg" id="f_'+id+'" data-v="'+val+'"><button type="button" data-v="1" class="'+(val==1?'on':'')+'">'+a+'</button><button type="button" data-v="0" class="'+(val===0||val==='0'?'on':'')+'">'+b+'</button></div>'}
function chips(id,list,cur){
  if(!list.length)return'';
  return'<div class="chips" data-for="f_'+id+'">'+list.map(function(v){return'<button type="button" data-v="'+E(v)+'" class="'+(v===cur?'on':'')+'">'+E(v)+'</button>'}).join('')+'</div>';
}
function countrySel(id,cur){
  var s=getSet(),rec=s.countries.slice(),all=COUNTRIES.map(function(c){return c[0]});
  var o='<option value=""></option>';
  rec.forEach(function(c){o+='<option value="'+c+'"'+(c===cur?' selected':'')+'>'+E(cName(c))+'</option>'});
  o+='<option disabled>──────</option>';
  all.forEach(function(c){if(rec.indexOf(c)<0)o+='<option value="'+c+'"'+(c===cur?' selected':'')+'>'+E(cName(c))+'</option>'});
  if(cur&&all.indexOf(cur)<0)o+='<option value="'+E(cur)+'" selected>'+E(cur)+'</option>';
  return'<select id="f_'+id+'">'+o+'</select>';
}
function openForm(ty,ev,pre){
  var s=getSet(),c=ctx(),isNew=!ev;
  var F=ev?clone(ev):{id:newId(),ty:ty,d:todayStr(),h:nowHM(),trip:c.tripOpen?c.trip:'',veh:c.veh||'',tra:c.tra||'',ex:{}};
  if(!F.ex)F.ex={};
  if(pre){for(var k in pre){if(k.charAt(0)!=='_')F[k]=pre[k]}}
  ty=F.ty;
  if(ty==='vehicle'&&!F.ac)F.ac=isNew?(c.tra?'swap':'hook'):'veh';
  FM={F:F,isNew:isNew,orig:ev?clone(ev):null,heard:pre&&pre._heard||'',hv:!!(pre&&pre._hv),ty:ty};
  var lab={dh:'Data i godzina',he:'Godzina wyjazdu (jeśli chcesz)'};
  if(ty==='load'||ty==='unload')lab.dh='Przyjazd — data i godzina';
  if(ty==='break'){lab.dh='Od — data i godzina';lab.he='Do — godzina'}
  var h='';
  if(FM.heard)h+='<div class="heard"><small>🎤 Usłyszałem:</small>'+E(FM.heard)+'</div>';
  FS[ty].forEach(function(k){
    if(k==='dh'){h+=fld(lab.dh,'<div class="row2"><input id="f_d" type="date" value="'+E(F.d)+'"><input id="f_h" type="time" value="'+E(F.h)+'"></div>'+(FM.hv?'<span class="badge">godzina z Twojej wypowiedzi</span>':''))}
    else if(k==='he'){h+=fld(lab.he,'<input id="f_he" type="time" value="'+E(F.he||'')+'">')}
    else if(k==='dur'){var dm=(F.dm===''||F.dm==null)?null:+F.dm;h+=fld('Albo czas trwania'+(F.da?' (szacunek)':''),'<div class="row2"><span class="u"><input id="f_dmH" inputmode="numeric" value="'+(dm!=null?Math.floor(dm/60):'')+'" placeholder="0"><i>godz.</i></span><span class="u"><input id="f_dmM" inputmode="numeric" value="'+(dm!=null?dm%60:'')+'" placeholder="0"><i>min</i></span></div>')}
    else if(k==='odo'){h+=fld('Licznik (km)',inp('odo',F.odo===''||F.odo==null?'':fmtNum(F.odo),'inputmode="numeric" placeholder="np. 412 390"')+(c.odo!=null&&isNew?'<div class="chips" data-for="f_odo"><span class="lc">ostatni znany:</span><button type="button" data-v="'+fmtNum(c.odo)+'">'+fmtNum(c.odo)+'</button></div>':''))}
    else if(k==='ki'){
      if(ty==='event'){h+=fld('Rodzaj zdarzenia',inp('ki',F.ki,'type="hidden"')+chips('ki',s.evKinds,F.ki))}
      else if(ty==='point'){h+=fld('Rodzaj punktu',inp('ki',F.ki,'type="hidden"')+chips('ki',s.ptKinds,F.ki))}
      else{h+=fld(ty==='dayStart'?'Pauza (gdzie odpoczywałeś przed startem)':'Rodzaj przerwy',inp('ki',F.ki,'type="hidden"')+chips('ki',s.pauseKinds,F.ki))}
    }
    else if(k==='cn'){var cv=(F.cn===1||F.cn==='1')?1:(F.cn===0||F.cn==='0')?0:(s.counted!==false?1:0);h+=fld('Wliczać do czasu pracy?',tgl('cn',cv,'Tak, wliczać','Nie wliczać'))}
    else if(k==='ful'){var fv=(F.ful===1||F.ful==='1')?1:(F.ful===0||F.ful==='0')?0:1;h+=fld('Tankowanie do pełna?',tgl('ful',fv,'Do pełna','Nie do pełna')+'<div class="info" id="f_info"></div>')}
    else if(k==='lit'){h+=fld('Paliwo — litry','<div class="row3"><span class="u"><input id="f_fl" inputmode="decimal" value="'+E(F.fl===''||F.fl==null?'':F.fl)+'" placeholder="0"><i>lewy</i></span><span class="u"><input id="f_fr" inputmode="decimal" value="'+E(F.fr===''||F.fr==null?'':F.fr)+'" placeholder="0"><i>prawy</i></span><span class="u"><input id="f_rz" inputmode="decimal" value="" placeholder="0"><i>razem</i></span></div><div class="info">Znasz tylko sumę? Wpisz ją w „razem”.</div>')}
    else if(k==='ad'){h+=fld('AdBlue (litry)',inp('ad',F.ad===''||F.ad==null?'':F.ad,'inputmode="decimal" placeholder="0"'))}
    else if(k==='pr'){h+=fld('Cena (nieobowiązkowo)',inp('pr',F.pr===''||F.pr==null?'':F.pr,'inputmode="decimal" placeholder="—"'))}
    else if(k==='am'){h+=fld('Kwota (nieobowiązkowo)',inp('am',F.am===''||F.am==null?'':F.am,'inputmode="decimal" placeholder="—"'))}
    else if(k==='co'){h+=fld('Kraj',countrySel('co',F.co))}
    else if(k==='place'){
      var pl=memo().places.slice(0,6);
      h+=fld(ty==='fuel'?'Miejsce (kraj, miejscowość, stacja)':'Miejsce (kraj, miejscowość, firma)',
        '<div class="plc">'+countrySel('co',F.co)+'<div class="mw">'+inp('ci',F.ci,'placeholder="Miejscowość"')+micB('ci')+'</div><div class="mw">'+inp('fi',F.fi,'placeholder="'+(ty==='fuel'?'Stacja':'Firma')+'"')+micB('fi')+'</div></div>'+
        (pl.length?'<div class="chips pl">'+pl.map(function(p,i){return'<button type="button" data-i="'+i+'">'+E((p.co?p.co+' · ':'')+[p.ci,p.fi].filter(Boolean).join(', '))+'</button>'}).join('')+'</div>':''));
      FM.pl=pl;
    }
    else if(k==='car'){h+=fld('Towar','<div class="mw">'+inp('car',F.car,'placeholder="np. metanol"')+micB('car')+'</div>'+chips('car',memo().cargo.slice(0,6),F.car))}
    else if(k==='veh'){h+=fld('Auto (numer rejestracyjny)','<div class="mw">'+inp('veh',F.veh,'placeholder="np. PO 4821K"')+micP('veh')+'</div>'+chips('veh',memo().veh,F.veh),'','veh')}
    else if(k==='tra'){h+=fld('Naczepa (numer / rodzaj)','<div class="mw">'+inp('tra',F.tra,'placeholder="np. GD 5566 cysterna"')+micP('tra')+'</div>'+chips('tra',memo().tra,F.tra),'','hook swap')}
    else if(k==='tt'){h+=fld('Rodzaj transportu (nieobowiązkowo)',inp('tt',F.tt,'type="hidden"')+chips('tt',s.ttKinds,F.tt))}
    else if(k==='ct'){h+=fld('Nr kontenera (nieobowiązkowo)','<div class="mw">'+inp('ct',F.ct,'placeholder="np. MSKU1234567"')+micP('ct')+'</div>')}
    else if(k==='ac'){h+=fld('Co robisz?',inp('ac',F.ac,'type="hidden"')+chipsL('ac',ACL,F.ac))}
    else if(k==='no'){h+=fld(ty==='tripStart'?'Cel / uwaga':'Uwaga (nieobowiązkowo)','<div class="mw"><textarea id="f_no" rows="2" placeholder="">'+E(F.no)+'</textarea>'+micB('no')+'</div>')}
  });
  if(ty!=='vehicle'){
    h+='<details class="more"><summary>Więcej: trasa, auto, naczepa</summary>'+fld('Trasa nr',inp('trip',F.trip,'inputmode="numeric"'))+fld('Auto','<div class="mw">'+inp('veh',F.veh)+micP('veh')+'</div>'+chips('veh',memo().veh,F.veh))+fld('Naczepa','<div class="mw">'+inp('tra',F.tra)+micP('tra')+'</div>'+chips('tra',memo().tra,F.tra))+'</details>';
  }
  var tt=TI[ty]+' '+TL[ty]+(ty==='tripStart'&&isNew?'':'');
  $('frmHead').style.background=HC[ty];
  $('frmTitle').textContent=tt;
  $('frmBody').innerHTML=h;
  var ft='<button class="b-mic" onclick="formVoice()">🎤 Popraw głosem</button>';
  if(!isNew)ft+='<button class="b-del" onclick="delForm()">Usuń</button>';
  ft+='<button class="b-ok" onclick="saveForm()">Zapisz</button>';
  $('frmFoot').innerHTML=ft;
  $('toast').style.display='none';$('frm').style.display='flex';$('frmBody').scrollTop=0;
  if(!formOpen){formOpen=true;try{history.pushState({f:1},'')}catch(e){}}
  formChanged();
}
function closeForm(fromPop){
  if(!formOpen)return;formOpen=false;$('frm').style.display='none';FM=null;
  if(!fromPop){try{if(history.state&&history.state.f)history.back()}catch(e){}}
}
function gv(k){var el=$('f_'+k);return el?el.value.trim():undefined}
function curFuel(){
  var F=FM.F,o={id:F.id,d:gv('d')||F.d,h:gv('h')||F.h,odo:num(gv('odo')),veh:gv('veh')!==undefined?gv('veh'):F.veh,fl:num(gv('fl')),fr:num(gv('fr')),ful:1};
  var rz=num(gv('rz'));if(rz!=null&&o.fl==null&&o.fr==null)o.fl=rz;return o;
}
function acVis(){
  var a=$('f_ac');if(!a)return;var v=a.value;
  document.querySelectorAll('#frmBody [data-ac]').forEach(function(el){el.style.display=el.getAttribute('data-ac').split(' ').indexOf(v)>=0?'':'none'});
}
function formChanged(){
  if(!FM)return;var ty=FM.ty;
  if(ty==='vehicle')acVis();
  if(ty==='fuel'){
    var o=curFuel(),L=fuelL(o),rzEl=$('f_rz');
    if(rzEl&&document.activeElement!==rzEl&&(o.fl!=null||o.fr!=null)){rzEl.value=L?String(Math.round(L*10)/10).replace('.',','):''}
    var inf=$('f_info'),fv=$('f_ful').getAttribute('data-v')==='1',msg='';
    if(fv&&o.odo!=null&&L>0){
      var t=tsOf(o.d,o.h),acc=L,fo=null,a=evs().filter(function(e){return e.ty==='fuel'&&e.id!==o.id&&(e._veh||'')===(o.veh||'')&&e._t<t});
      for(var i=a.length-1;i>=0;i--){if(a[i].ful===1||a[i].ful==='1'){fo=(a[i].odo===''||a[i].odo==null)?null:+a[i].odo;break}acc+=fuelL(a[i])}
      if(fo!=null&&o.odo>fo)msg='Średnie spalanie od poprzedniego pełnego: <b>'+fmtNum(acc/(o.odo-fo)*100,1)+' l/100 km</b>';
      else msg='Spalanie policzy się po drugim tankowaniu do pełna.';
    }
    if(inf)inf.innerHTML=msg;
  }
}
function applyParsed(f,heard){
  if(!FM)return;
  var set=function(k,v){var el=$('f_'+k);if(!el||v==null||v==='')return;el.value=v;if(el.type==='hidden'){var ch=document.querySelector('.chips[data-for="f_'+k+'"]');if(ch)Array.prototype.forEach.call(ch.children,function(b){b.classList.toggle('on',b.getAttribute('data-v')===String(v))})}};
  ['d','h','he','ci','fi','car','no','veh','tra','ki','co'].forEach(function(k){if(f[k])set(k,f[k])});
  if(f.odo!=null)set('odo',fmtNum(f.odo));
  ['fl','fr','ad','pr','am'].forEach(function(k){if(f[k]!=null)set(k,String(f[k]).replace('.',','))});
  if(f.dm!=null){set('dmH',Math.floor(f.dm/60)||'');set('dmM',f.dm%60||'0');if($('f_dmH')&&!f.dm)$('f_dmH').value='0'}
  ['ful','cn'].forEach(function(k){if(f[k]!=null&&$('f_'+k)){var t=$('f_'+k);t.setAttribute('data-v',f[k]);Array.prototype.forEach.call(t.children,function(b){b.classList.toggle('on',b.getAttribute('data-v')===String(f[k]))})}});
  if(f.h){var fh=$('f_h');if(fh&&!document.querySelector('.badge')){var sp=document.createElement('span');sp.className='badge';sp.textContent='godzina z Twojej wypowiedzi';fh.parentNode.parentNode.appendChild(sp)}}
  if(heard){var hb=document.querySelector('.heard');if(!hb){hb=document.createElement('div');hb.className='heard';$('frmBody').insertBefore(hb,$('frmBody').firstChild)}hb.innerHTML='<small>🎤 Usłyszałem:</small>'+E(heard)}
  formChanged();
}
function formVoice(){
  if(!FM)return;var ty=FM.ty;
  VOICE.listen(function(text){var r=parseSpeech(text,ty);applyParsed(r.f,text)});
}
function saveForm(){
  if(!FM)return;var F=FM.F,ty=FM.ty,o=clone(F);
  var d=gv('d'),h=normHM(gv('h'));
  if(!d){toast('Wpisz datę');return}
  if(!validHM(h)){toast('Wpisz godzinę (np. 08:03)');return}
  o.d=d;o.h=h;
  ['he','ci','fi','car','no','veh','tra','ki','co','ct','tt','ac'].forEach(function(k){var v=gv(k);if(v!==undefined)o[k]=v});
  if(ty==='vehicle'){
    if(o.ac==='drop'){o.ex=o.ex||{};if(FM.isNew)o.ex.prevTra=ctx().tra||'';o.tra=''}
    else if((o.ac==='hook'||o.ac==='swap')&&!o.tra){toast('Wpisz numer naczepy');return}
    else if(o.ac==='veh'&&!o.veh){toast('Wpisz numer auta');return}
    if(o.ac==='swap'&&FM.isNew){o.ex=o.ex||{};o.ex.prevTra=ctx().tra||''}
  }
  if(ty==='border'&&!o.co){toast('Wybierz kraj');return}
  if(o.he&&!validHM(normHM(o.he))){toast('Godzina wyjazdu: np. 11:50');return}
  if(o.he)o.he=normHM(o.he);
  ['odo','fl','fr','ad','pr','am'].forEach(function(k){var el=$('f_'+k);if(el){var v=num(el.value);o[k]=v==null?'':v}});
  var rz=num(gv('rz'));if(rz!=null&&(o.fl===''||o.fl==null)&&(o.fr===''||o.fr==null))o.fl=rz;
  var tv=gv('trip');if(tv!==undefined)o.trip=tv===''?'':+tv;
  ['ful','cn'].forEach(function(k){var t=$('f_'+k);if(t)o[k]=+t.getAttribute('data-v')});
  // czas trwania
  if($('f_dmH')||$('f_dmM')){
    var hh=num(gv('dmH')),mm=num(gv('dmM'));
    if(o.he){o.dm=brkMin(o);o.da=0}
    else if(hh!=null||mm!=null){o.dm=(hh||0)*60+(mm||0);o.da=(FM.orig&&FM.orig.dm===o.dm)?(FM.orig.da||0):1}
    else{o.dm='';o.da=0}
  }
  if(FM.isNew){
    if(ty==='tripStart'&&(o.trip===''||o.trip==null))o.trip=nextTripNo();
    if(ty==='tripEnd'&&(o.trip===''||o.trip==null)){var c=ctx();if(c.tripOpen)o.trip=c.trip}
  }
  if(o.co){var s=getSet();s.countries=[o.co].concat(s.countries.filter(function(x){return x!==o.co})).slice(0,8);putSet(s)}
  var prev=FM.orig,isNew=FM.isNew,id=o.id;
  upsertEv(o);closeForm();renderAll();
  toast('Zapisano',function(){if(isNew)delEv(id);else{upsertEv(prev)}renderAll()});
}
function delForm(){
  if(!FM||FM.isNew)return;var id=FM.F.id;
  askYN('Usunąć ten wpis?',function(){delEv(id);closeForm();renderAll();toast('Usunięto',function(){undelEv(id);renderAll()})},'Usuń');
}
document.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('#frmBody button[data-v], #frmBody .chips button');
  if(!b||!FM)return;
  var p=b.parentNode;
  if(p.classList.contains('tg')){Array.prototype.forEach.call(p.children,function(x){x.classList.toggle('on',x===b)});p.setAttribute('data-v',b.getAttribute('data-v'));formChanged();return}
  if(p.classList.contains('chips')){
    if(p.classList.contains('pl')){var pl=FM.pl[+b.getAttribute('data-i')];if(pl){var c=$('f_co'),ci=$('f_ci'),fi=$('f_fi');if(c)c.value=pl.co||'';if(ci)ci.value=pl.ci||'';if(fi)fi.value=pl.fi||''}return}
    var id=p.getAttribute('data-for'),el=$(id),v=b.getAttribute('data-v'),was=b.classList.contains('on')&&id!=='f_ac';
    if(el){el.value=was&&el.type==='hidden'?'':v}
    Array.prototype.forEach.call(p.children,function(x){x.classList.toggle('on',x===b&&!(was&&el&&el.type==='hidden'))});
    // te same chipsy auto/naczepy w sekcji "Więcej" i w głównej części trzymaj zgodnie
    if(id==='f_ac')acVis();
    if(id==='f_veh'||id==='f_tra'){document.querySelectorAll('[id="'+id+'"]').forEach(function(x){x.value=v})}
  }
});
document.addEventListener('input',function(e){if(FM&&e.target&&e.target.id&&e.target.id.indexOf('f_')===0)formChanged()});
