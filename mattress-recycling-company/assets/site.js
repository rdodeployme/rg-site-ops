(function(){
var T=window.TMRC,ROOT=document.documentElement.dataset.root||'';
var ORDER=['vic','qld','syd'];
var norm=function(s){return s.toLowerCase().replace(/[^a-z0-9]/g,'').replace(/^saint/,'st').replace(/^mt(?=[a-z]{3})/,'mount')};
var L=[];
ORDER.forEach(function(r){T[r].zones.forEach(function(z,i){z.s.forEach(function(e){var a=Array.isArray(e);L.push({t:a?e[0]:e,v:a?e[1]:e,r:r,z:i})});z.p.forEach(function(p){L.push({t:p,v:p,r:r,z:i,num:1})})})});
L.forEach(function(x){x.k=norm(x.t)});
function near(a,b){ // edit distance up to 2
  if(Math.abs(a.length-b.length)>2)return 9;var p=[],i,j;for(j=0;j<=b.length;j++)p[j]=j;
  for(i=1;i<=a.length;i++){var c=[i];for(j=1;j<=b.length;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]!==b[j-1]));p=c}return p[b.length]}
function search(q){var k=norm(q);if(!k)return[];
  var a=L.filter(function(x){return x.k.indexOf(k)===0});
  a.sort(function(x,y){return x.k.length-y.k.length||(x.k<y.k?-1:1)});
  if(a.length<6&&k.length>3&&isNaN(k))L.forEach(function(x){if(!x.num&&x.k.indexOf(k)>0&&a.indexOf(x)<0)a.push(x)});
  if(!a.length&&k.length>4&&isNaN(k)){a=L.filter(function(x){return !x.num&&near(k,x.k)<=2});a.sort(function(x,y){return near(k,x.k)-near(k,y.k)})}
  return a.slice(0,7)}
function exact(q){var k=norm(q);var m=L.filter(function(x){return x.k===k});return m.length===1?m[0]:(m.length&&m.every(function(x){return x.r===m[0].r})?m[0]:null)}
var iso=function(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)};
function dates(r,z,n){var now=new Date(new Date().toLocaleString('en-US',{timeZone:'Australia/Sydney'})),out=[],days=T[r].zones[z].d,off=T[r].off;
  for(var i=1;i<150&&out.length<n;i++){var d=new Date(now.getFullYear(),now.getMonth(),now.getDate()+i);if(days.indexOf(d.getDay())>-1&&off.indexOf(iso(d))<0)out.push(d)}return out}
var SIZES={s:['Single mattress','92 × 188 cm',92,188],ks:['King single mattress','107 × 203 cm',107,203],d:['Double mattress','138 × 188 cm',138,188],q:['Queen mattress','153 × 203 cm',153,203],k:['King mattress','183 × 203 cm',183,203],bs:['Single or king single base','Bed base or bed head',107,60],bl:['Double, queen or king base','Bed base or bed head',163,60]};
function price(b){var R=T[b.r],z=R.zones[b.z],n=0,items=0,x=0;for(var k in b.i){items+=R.items[k][0]*b.i[k];n+=b.i[k]}
  var fee=n?z.f:0;if(b.w==='in'){x=[0,5,5,10,10,10,20,20,20,20,20][b.f||0]+10*(b.t||0)+({walk:20,hike:20,complicated:50}[b.p]||0)}
  var sub=items+fee+x,disc=b.w==='out'?Math.round(sub*10)/100:0;return{n:n,items:items,fee:fee,extra:x,disc:disc,total:Math.round((sub-disc)*100)/100}}
var money=function(n){return '$'+(n%1?n.toFixed(2):n)};
window.App={T:T,L:L,search:search,exact:exact,dates:dates,price:price,money:money,SIZES:SIZES,iso:iso,
 track:function(e,o){(window.dataLayer=window.dataLayer||[]).push(Object.assign({event:e},o||{}))}};
function finder(f){var inp=f.querySelector('input'),box=f.querySelector('.sug'),err=f.querySelector('.err'),cur=-1,res=[],pick=null;
  function close(){box.hidden=true;inp.setAttribute('aria-expanded','false');cur=-1}
  function choose(x){pick=x;inp.value=x.t+(x.num?'':', '+T[x.r].st);close();err.hidden=true;f.dispatchEvent(new CustomEvent('place',{detail:x}))}
  function show(){box.innerHTML='';res.forEach(function(x,i){var b=document.createElement('button');b.type='button';b.setAttribute('role','option');b.id=box.id+i;b.tabIndex=-1;var s=document.createElement('span');s.textContent=x.t;var m=document.createElement('small');m.textContent=T[x.r].name;b.append(s,m);b.onmousedown=function(e){e.preventDefault()};b.onclick=function(){choose(x)};box.append(b)});box.hidden=!res.length;inp.setAttribute('aria-expanded',String(!!res.length))}
  inp.addEventListener('input',function(){pick=null;err.hidden=true;res=search(inp.value);show()});
  inp.addEventListener('blur',function(){setTimeout(close,120)});
  inp.addEventListener('keydown',function(e){if(e.key==='Escape')return close();if(box.hidden||!/^Arrow(Up|Down)$/.test(e.key)){if(e.key==='Enter'&&cur>-1&&!box.hidden){e.preventDefault();choose(res[cur])}return}
    e.preventDefault();cur=(cur+(e.key==='ArrowDown'?1:-1)+res.length)%res.length;[].forEach.call(box.children,function(b,i){b.classList.toggle('on',i===cur)});inp.setAttribute('aria-activedescendant',box.id+cur)});
  f.addEventListener('submit',function(e){e.preventDefault();var x=pick||exact(inp.value);if(!x&&res.length===1)x=res[0];
    if(x)return choose(x);err.hidden=false;close();
    if(!inp.value.trim())err.textContent='Enter your postcode or suburb to see your price.';
    else{res=search(inp.value);if(res.length){err.textContent='Pick your suburb from the list.';show()}else err.innerHTML='We can’t price that area online yet. Try your postcode, or call <a href="tel:1300223300">1300 22 33 00</a> and we’ll check it for you.'}
    inp.focus()})}
[].forEach.call(document.querySelectorAll('.finder'),function(f){finder(f);if(f.dataset.go)f.addEventListener('place',function(e){App.track('area_checked',{region:e.detail.r});location.href=ROOT+'book/#at='+encodeURIComponent(e.detail.v)+'&r='+e.detail.r})});
var bg=document.querySelector('.burger');if(bg)bg.onclick=function(){var m=document.getElementById('menu');m.hidden=!m.hidden;bg.setAttribute('aria-expanded',String(!m.hidden))};
var bar=document.querySelector('.bar'),h=document.querySelector('.hero .finder');if(bar&&h&&window.IntersectionObserver){var end=document.querySelector('.end'),a=1,b=0;var up=function(){bar.classList.toggle('show',!a&&!b)};
  new IntersectionObserver(function(e){a=e[e.length-1].isIntersecting;up()}).observe(h);if(end)new IntersectionObserver(function(e){b=e[e.length-1].isIntersecting;up()}).observe(end)}
var A=document.querySelector('.areas');if(A){var P={mel:['vic','Melbourne city and inner suburbs'],gee:['vic','Greater Geelong'],bne:['qld','Brisbane'],gc:['qld','Gold Coast and Scenic Rim'],syd:['syd','City of Sydney']};
  var set=function(k){var p=P[k],i=T[p[0]].zones.findIndex(function(z){return z.n===p[1]});[].forEach.call(A.children,function(b){b.setAttribute('aria-pressed',String(b.dataset.a===k))});
    [].forEach.call(document.querySelectorAll('.bed'),function(el){var o={r:p[0],z:i,i:{}};o.i[el.dataset.s]=1;el.querySelector('.p').textContent=money(price(o).total);el.href=ROOT+'book/#add='+el.dataset.s})};
  A.onclick=function(e){if(e.target.dataset.a)set(e.target.dataset.a)};set('mel')}
var bf=document.getElementById('bulk');if(bf)bf.onsubmit=function(e){e.preventDefault();var d=new FormData(bf),t='';d.forEach(function(v,k){t+=k+': '+v+'\n'});location.href='mailto:info@themattressrecyclingcompany.com.au?subject='+encodeURIComponent('Bulk mattress collection: '+d.get('Organisation'))+'&body='+encodeURIComponent(t);document.getElementById('sent').hidden=false};
})();
