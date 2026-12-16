(window.__v=window.__v||{})['utils.js']='1216-A';
// Pomocnicze: daty, liczby, okienka.
var $=function(id){return document.getElementById(id)};
function E(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function p2(n){return(n<10?'0':'')+n}
function todayStr(dt){dt=dt||new Date();return dt.getFullYear()+'-'+p2(dt.getMonth()+1)+'-'+p2(dt.getDate())}
function nowHM(dt){dt=dt||new Date();return p2(dt.getHours())+':'+p2(dt.getMinutes())}
function tsOf(d,h){return new Date(d+'T'+(h||'00:00')+':00').getTime()}
function addDays(d,n){var x=new Date(d+'T12:00:00');x.setDate(x.getDate()+n);return todayStr(x)}
var DOW=['Nd','Pn','Wt','Śr','Cz','Pt','So'];
var MONTHS=['Styczeń','Luty','Marzec','Kwiecień','Maj','Czerwiec','Lipiec','Sierpień','Wrzesień','Październik','Listopad','Grudzień'];
function fmtD(d){if(!d)return'';var a=String(d).split('-');return a[2]+'.'+a[1]+'.'+a[0]}
function fmtDS(d){if(!d)return'';var a=String(d).split('-');return a[2]+'.'+a[1]}
function dowOf(d){return DOW[new Date(d+'T12:00:00').getDay()]}
function fmtMin(m){if(m==null||isNaN(m))return'';m=Math.round(m);var h=Math.floor(m/60),mm=m%60;return h?(h+' h'+(mm?' '+mm+' min':'')):(mm+' min')}
function fmtHM(m){if(m==null||isNaN(m))return'';m=Math.round(m);return Math.floor(m/60)+':'+p2(m%60)}
function fmtNum(n,dec){if(n==null||n===''||isNaN(n))return'';var s=Number(n).toFixed(dec||0);var a=s.split('.');a[0]=a[0].replace(/\B(?=(\d{3})+(?!\d))/g,' ');return a.join(',')}
function num(v){if(v===''||v==null)return null;var x=parseFloat(String(v).replace(/[\s ]/g,'').replace(',','.'));return isNaN(x)?null:x}
function clone(o){return JSON.parse(JSON.stringify(o))}
function validHM(h){return /^([01]?\d|2[0-3]):[0-5]\d$/.test(h||'')}
function normHM(h){var m=/^(\d{1,2}):(\d{2})$/.exec(h||'');return m?p2(+m[1])+':'+m[2]:h}

// ---------- okienka ----------
function uiShow(html,btns){
  var ov=$('ov');ov.innerHTML='<div class="ui-box"><div class="ui-t">'+html+'</div><div class="ui-bs'+(btns.length>2?' col':'')+'"></div></div>';
  var bs=ov.querySelector('.ui-bs');
  btns.forEach(function(b){var el=document.createElement('button');el.className='ui-b '+(b.cls||'');el.innerHTML=b.label;el.onclick=function(){closeUi();if(b.fn)b.fn()};bs.appendChild(el)});
  ov.style.display='flex';
}
function closeUi(){var ov=$('ov');ov.style.display='none';ov.innerHTML=''}
function askYN(txt,fn,yes){uiShow(txt,[{label:yes||'Tak',cls:'ok',fn:fn},{label:'Wróć'}])}
var _tt=null;
function toast(msg,undo,ms){
  var t=$('toast');t.innerHTML='<span>'+E(msg)+'</span>';
  if(undo){var b=document.createElement('button');b.textContent='Cofnij';b.onclick=function(){t.style.display='none';undo()};t.appendChild(b)}
  t.style.display='flex';clearTimeout(_tt);_tt=setTimeout(function(){t.style.display='none'},ms||5000);
}
