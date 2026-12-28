(function(){
var A=window.App,T=A.T,$=function(i){return document.getElementById(i)},K='tmrc-book',S={i:{},f:0,t:0,p:'door',lift:'',step:0};
try{Object.assign(S,JSON.parse(sessionStorage.getItem(K)||'{}'))}catch(e){}
var save=function(){try{sessionStorage.setItem(K,JSON.stringify(S))}catch(e){}};
var H=new URLSearchParams(location.hash.slice(1)),start=null;
if(H.get('at')){var v=H.get('at'),r=H.get('r'),x=A.L.find(function(l){return l.r===r&&l.v===v});if(x){place(x,H.get('z'));start=1}}
if(H.get('add')&&A.SIZES[H.get('add')]){if(!S.i[H.get('add')])S.i[H.get('add')]=1;start=S.r?1:0}
if(H.get('way')){S.w=H.get('way')==='out'?'out':'in';start=S.r?1:0}
if(start===null)start=S.r?Math.min(S.step||0,reach()):0;
function place(x,zoneOnly){if(S.r!==x.r||S.z!==x.z)S.date=null;S.r=x.r;S.z=x.z;S.at=x.v;S.label=zoneOnly?T[x.r].zones[x.z].n:x.t+(x.num?'':', '+T[x.r].st);S.zo=!!zoneOnly}
function count(){var n=0;for(var k in S.i)n+=S.i[k];return n}
function reach(){return !S.r?0:!count()?1:!S.w?2:!(S.date&&S.time)?3:4}
var fmt=function(d,o){return d.toLocaleDateString('en-AU',o)},D=function(s){var p=s.split('-');return new Date(p[0],p[1]-1,p[2])};
var shown=8,first=true;
function go(n,noPush){n=Math.min(n,reach());S.step=n;save();for(var i=0;i<5;i++)$('s'+i).hidden=i!==n;
  [].forEach.call(document.querySelectorAll('.prog i'),function(e,i){e.classList.toggle('on',i<=Math.min(n,4)-(n===4?0:0)&&i<Math.max(n,1))});
  document.querySelector('.prog').setAttribute('aria-label','Step '+Math.max(n,1)+' of 4');
  if(!noPush)history[first?'replaceState':'pushState']({s:n},'',location.pathname);
  draw();window.scrollTo(0,0);if(!first&&n)$('s'+n).querySelector('h1').focus({preventScroll:true});first=false;if(n===0)$('f1').focus({preventScroll:true});A.track('booking_step',{step:n,region:S.r})}
window.addEventListener('popstate',function(e){go(e.state&&e.state.s||0,true)});
function stepper(el,val,max,label,cb){el.innerHTML='';var m=document.createElement('button'),o=document.createElement('output'),p=document.createElement('button');m.type=p.type='button';m.textContent='−';p.textContent='+';m.setAttribute('aria-label','Fewer: '+label);p.setAttribute('aria-label','More: '+label);o.textContent=val;m.disabled=val<1;m.style.opacity=val<1?.35:1;p.disabled=val>=max;m.onclick=function(){cb(val-1)};p.onclick=function(){cb(val+1)};el.append(m,o,p)}
function draw(){var R=S.r&&T[S.r],n=S.step,P=R?A.price(S):null;
  if(R){$('wh').textContent=S.label;var z=R.zones[S.z];
    if(n===1){var box=$('items');box.innerHTML='';[['Mattresses',['s','ks','d','q','k']],['Bases and bed heads',['bs','bl']]].forEach(function(g){var h=document.createElement('p');h.className='gh';h.textContent=g[0];box.append(h);
      g[1].forEach(function(k){var s=A.SIZES[k],q=S.i[k]||0,c=count(),d=document.createElement('div');d.className='item'+(q?' on':'');var pr=R.items[k][0],shownP=c-q>0||q>1?pr:pr+z.f;
        d.innerHTML='<span class="t"><span class="m" style="width:'+s[2]*.33+'px;height:'+s[3]*.33+'px"></span></span><span><b>'+s[0]+'</b><small>'+s[1]+'</small><small class="pp" style="color:#0b0b0b">'+(c-q>0?'+':'')+A.money(shownP)+(q>1?' each':'')+'</small></span><span class="step"></span>';
        var st=d.querySelector('.step');if(q)stepper(st,q,20,s[0],function(v){set(k,v)});else{var b=document.createElement('button');b.type='button';b.className='add';b.textContent='Add';b.setAttribute('aria-label','Add '+s[0]);b.onclick=function(){set(k,1)};st.append(b)}box.append(d)})})}
    if(n===2){[].forEach.call(document.querySelectorAll('.opt'),function(b){b.setAttribute('aria-pressed',String(b.dataset.w===S.w))});$('ext').hidden=S.w!=='in';var o=Object.assign({},S,{w:'out'});$('sv').textContent='Save '+A.money(A.price(o).disc);
      stepper(document.querySelector('[data-k=f]'),S.f,10,'flights of stairs',function(v){S.f=v;if(!v)S.lift='';draw()});stepper(document.querySelector('[data-k=t]'),S.t,10,'items to take apart',function(v){S.t=v;draw()});$('lf').hidden=!S.f;$('park').value=S.p;$('lift').value=S.lift}
    if(n===3){var ds=A.dates(S.r,S.z,shown),dd=$('days'),N=['Sundays','Mondays','Tuesdays','Wednesdays','Thursdays','Fridays'];$('dn').textContent=z.d.length===5?'We’re in your area every weekday.':'We’re in your area on '+z.d.map(function(x){return N[x]}).join(', ').replace(/, ([^,]*)$/,' and $1')+'.';dd.innerHTML='';
      ds.forEach(function(d,i){var b=document.createElement('button');b.type='button';b.setAttribute('aria-pressed',String(S.date===A.iso(d)));b.innerHTML='<span>'+(i?fmt(d,{weekday:'short'}):'Next: '+fmt(d,{weekday:'short'}))+'</span><b>'+d.getDate()+'</b><span>'+fmt(d,{month:'short'})+'</span>';b.setAttribute('aria-label',fmt(d,{weekday:'long',day:'numeric',month:'long'}));b.onclick=function(){S.date=A.iso(d);draw()};dd.append(b)});
      [].forEach.call(document.querySelectorAll('.win button'),function(b){b.setAttribute('aria-pressed',String(b.dataset.t===S.time))})}
    if(n===4){var h='',row=function(a,b){h+='<div class="l"><span>'+a+'</span><span>'+b+'</span></div>'};var tmp=document.createElement('i');tmp.textContent=S.label;
      row(fmt(D(S.date),{weekday:'long',day:'numeric',month:'long'})+'<br><small style="color:var(--soft)">'+S.time.replace(/ \(.*/,'')+', '+(S.time.match(/\((.*)\)/)[1]).toLowerCase().replace(' - ',' to ')+'</small>','');row((S.w==='out'?'Kerbside pickup in ':'Inside pickup in ')+tmp.innerHTML,'');
      for(var k in S.i)if(S.i[k])row(S.i[k]+' × '+A.SIZES[k][0],A.money(R.items[k][0]*S.i[k]));if(P.fee)row('Transport to your area',A.money(P.fee));row('Recycling','Included');if(P.extra)row('Stairs and access',A.money(P.extra));if(P.disc)row('Kerbside saving, 10%','−'+A.money(P.disc));
      $('sum').innerHTML=h+'<div class="tot"><span>Total</span><span>'+A.money(P.total)+'</span></div>'}}
  $('pay').hidden=n===0||!P;if(P&&n){$('tot').textContent=A.money(P.total);$('tn').textContent=!P.n?'Add an item':n>1&&S.w==='out'?'10% saving applied':'All included';var ok=reach()>n||n===4;$('next').disabled=!ok;$('next').textContent=n===4?'Go to payment':'Continue'}save()}
function set(k,v){if(v<1)delete S.i[k];else S.i[k]=v;var y=document.activeElement&&document.activeElement.getAttribute('aria-label');draw();if(y){var e=document.querySelector('[aria-label="'+y.replace('Add ','More: ')+'"]');if(e)e.focus({preventScroll:true})}}
document.querySelector('.finder').addEventListener('place',function(e){place(e.detail);go(1)});
document.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;if(b.dataset.to)go(+b.dataset.to);if(b.dataset.w){S.w=b.dataset.w;draw();if(S.w==='in')$('ext').scrollIntoView({block:'nearest',behavior:'smooth'})}if(b.dataset.t){S.time=b.dataset.t;draw()}});
$('more').onclick=function(){shown+=8;draw()};$('park').onchange=function(){S.p=this.value;draw()};$('lift').onchange=function(){S.lift=this.value;draw()};
$('next').onclick=function(){if(S.step<4)return go(S.step+1);
  var R=T[S.r],q={};for(var k in S.i){var id=R.items[k][1];q[id]=(q[id]||0)+S.i[k]}
  var h=new URLSearchParams({at:S.at,items:Object.keys(q).map(function(i){return i+'x'+q[i]}).join('.'),date:S.date,time:S.time,way:S.w,stairs:S.w==='in'?S.f:0,apart:S.w==='in'?S.t:0,lift:S.w==='in'&&S.lift?1:0,park:S.p,total:A.price(S).total});
  A.track('checkout_start',{value:A.price(S).total,currency:'AUD',region:S.r});location.href=R.url+'#tmrc&'+h.toString()};
go(start);
})();
