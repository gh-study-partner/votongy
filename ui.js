/* UI helpers, router, shell (header, bottom nav, install) */
(function(){
var V=window.V;
V.esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
var esc=V.esc,I=V.icon;
V.$=function(s,r){return (r||document).querySelector(s)};
V.$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
V.initials=function(n){return String(n||'?').replace(/^(dr|prof|mr|mrs|ms)\.?\s+/i,'').split(/\s+/).slice(0,2).map(function(w){return w[0]}).join('').toUpperCase()};
V.actions={};V.forms={};V.inputs={};

/* ---------- toast ---------- */
V.toast=function(msg,kind){var w=V.$('#toasts');if(!w)return;var d=document.createElement('div');d.className='toast '+(kind||'ok');d.innerHTML=I(kind==='bad'?'alert':'checkCircle',18)+'<span>'+esc(msg)+'</span>';w.appendChild(d);setTimeout(function(){d.style.transition='opacity .3s,transform .3s';d.style.opacity=0;d.style.transform='translateY(-10px)';setTimeout(function(){d.remove()},320)},2800)};
V.copy=function(txt,msg){
  function ok(){V.toast(msg||'Copied')}
  try{navigator.clipboard.writeText(txt).then(ok,function(){fb()})}catch(e){fb()}
  function fb(){var t=document.createElement('textarea');t.value=txt;t.style.position='fixed';t.style.opacity=0;document.body.appendChild(t);t.select();try{document.execCommand('copy');ok()}catch(e){V.toast('Copy failed','bad')}t.remove()}
};
V.download=function(name,text,type){try{var b=new Blob([text],{type:type||'text/plain'});var a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();a.remove();V.toast('Download started')}catch(e){V.toast('Download is not available here','bad')}};
V.csv=function(rows){return rows.map(function(r){return r.map(function(c){c=String(c==null?'':c);return /[",\n]/.test(c)?'"'+c.replace(/"/g,'""')+'"':c}).join(',')}).join('\n')};

/* ---------- sheet (bottom sheet on phone, dialog on desktop) ---------- */
var sheets=[];
V.sheet=function(html,opt){
  opt=opt||{};var s=document.createElement('div');s.className='scrim';s.setAttribute('role','dialog');s.setAttribute('aria-modal','true');
  s.innerHTML='<div class="sheet'+(opt.wide?' wide':'')+'"><div class="grab"></div>'+html+'</div>';
  document.body.appendChild(s);requestAnimationFrame(function(){s.classList.add('on')});
  var api={el:s,body:s.firstChild,close:function(){s.classList.remove('on');setTimeout(function(){s.remove()},260);sheets=sheets.filter(function(x){return x!==api});if(opt.onclose)opt.onclose()},set:function(h){api.body.innerHTML='<div class="grab"></div>'+h}};
  s.addEventListener('click',function(e){if(e.target===s&&!opt.locked)api.close()});
  sheets.push(api);return api;
};
V.closeSheets=function(){sheets.slice().forEach(function(s){s.close()})};
V.confirm=function(title,msg,okLabel,cb,danger){
  var s=V.sheet('<h3>'+esc(title)+'</h3><p class="mut" style="margin:8px 0 18px">'+esc(msg)+'</p><div class="row" style="justify-content:flex-end"><button class="btn o" data-act="sheet-close">Cancel</button><button class="btn '+(danger?'d':'p')+'" id="cfm-ok">'+esc(okLabel||'Confirm')+'</button></div>');
  V.$('#cfm-ok',s.el).onclick=function(){s.close();cb()};
};
V.actions['sheet-close']=function(){V.closeSheets()};

/* ---------- common fragments ---------- */
V.avatar=function(u,cls){
  if(u&&u.avatar)return '<span class="avatar '+(cls||'')+'"><img src="'+esc(u.avatar)+'" alt=""></span>';
  return '<span class="avatar '+(cls||'')+'">'+esc(V.initials(u&&u.name))+'</span>';
};
V.flyer=function(e,withChip){
  var g=V.grads[e.grad%V.grads.length],st=V.state(e);
  var inner=e.flyerImg?'<img src="'+esc(e.flyerImg)+'" alt="'+esc(e.title)+' flyer" loading="lazy">':'<div class="fly" style="background:linear-gradient(145deg,'+g[0]+','+g[1]+')"><div>'+esc(e.title)+'<small>'+esc(V.fmtDate(e.start))+' · '+esc(e.venue.split(',')[0])+'</small></div></div>';
  return '<div class="flyer">'+inner+(withChip===false?'':'<span class="chip '+(st==='live'?'live':st==='upcoming'?'glass2':st==='ended'?'glass2':'warn')+'">'+(st==='live'?'<i class="dot"></i>':'')+V.stateLabel[st]+'</span>')+'</div>';
};
V.eventCard=function(e,small){
  var st=V.state(e),org=V.user(e.organizerId);
  var canNom=e.nominationOpen&&st!=='ended';
  return '<article class="ecard">'+V.flyer(e)+'<div class="ebody"><h3>'+esc(e.title)+'</h3><div class="emeta"><span>'+I('calendar',14)+V.fmtDate(e.start)+' – '+V.fmtDate(e.end)+'</span>'+(st==='live'?'<span>'+I('clock',14)+V.until(e.end)+'</span>':'')+'<span>'+I('vote',14)+V.num(V.votesOf(e.id))+' votes</span></div>'
   +'<div class="eact"><a class="btn p sm" href="#event-'+esc(e.slug)+'">'+I('eye',16)+'View page</a>'+(canNom?'<a class="btn o sm" href="#nominate-'+esc(e.slug)+'">'+I('file',16)+'File nomination</a>':'<a class="btn o sm" href="#results-'+esc(e.slug)+'">'+I('trophy',16)+'Results</a>')+'</div></div></article>';
};
V.empty=function(icon,title,msg,btn){return '<div class="empty"><span class="ico">'+I(icon,26)+'</span><b>'+esc(title)+'</b><span class="sm">'+esc(msg||'')+'</span>'+(btn||'')+'</div>'};
V.dots=function(n,on,attr){var h='';for(var i=0;i<n;i++)h+='<i class="'+(i===on?'on':'')+'"></i>';return h};
V.contactLinks=function(cls){
  var s=V.db.settings,h='';
  s.phones.forEach(function(p){h+='<a class="cl" href="'+V.tel(p)+'"><span class="ico">'+I('phone',18)+'</span><span><small>Call us</small><b>'+esc(V.prettyPhone(p))+'</b></span></a>'});
  s.emails.forEach(function(m){h+='<a class="cl" href="mailto:'+esc(m)+'"><span class="ico">'+I('mail',18)+'</span><span><small>Email</small><b>'+esc(m)+'</b></span></a>'});
  h+='<a class="cl wa" target="_blank" rel="noopener" href="'+V.waLink()+'"><span class="ico">'+I('whatsapp',20)+'</span><span><small>Vote on WhatsApp</small><b>'+esc(V.prettyPhone(s.whatsapp))+'</b></span></a>';
  return h;
};
V.waLink=function(msg){return 'https://wa.me/'+V.intl(V.db.settings.whatsapp)+'?text='+encodeURIComponent(msg||'Hello Votongy! I would like to vote.\nNominee code: \nNumber of votes: ')};

/* charts (SVG, theme tokens) */
V.lineChart=function(data,key,fmt){
  var W=640,H=220,p={l:44,r:12,t:12,b:28},max=Math.max.apply(null,data.map(function(d){return d[key]}).concat([1]));
  var step=Math.pow(10,Math.floor(Math.log10(max)));var top=Math.ceil(max/step)*step;if(top/step<2)top=step*2;
  var x=function(i){return p.l+i*(W-p.l-p.r)/(data.length-1||1)},y=function(v){return H-p.b-v*(H-p.t-p.b)/top};
  var g='';for(var i=0;i<=4;i++){var v=top*i/4;g+='<line class="gl" x1="'+p.l+'" x2="'+(W-p.r)+'" y1="'+y(v)+'" y2="'+y(v)+'"/><text x="'+(p.l-8)+'" y="'+(y(v)+4)+'" text-anchor="end">'+(fmt?fmt(v):Math.round(v))+'</text>'}
  var pts=data.map(function(d,i){return x(i)+','+y(d[key])}).join(' ');
  var area='M'+x(0)+','+y(0)+' L'+pts.replace(/ /g,' L')+' L'+x(data.length-1)+','+y(0)+'Z';
  var lbl=data.map(function(d,i){return i%Math.ceil(data.length/7)===0?'<text x="'+x(i)+'" y="'+(H-8)+'" text-anchor="middle">'+esc(d.label)+'</text>':''}).join('');
  var last=data[data.length-1];
  return '<svg class="chart" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Trend chart"><defs><linearGradient id="lg'+key+'" x1="0" x2="0" y1="0" y2="1"><stop offset="0" style="stop-color:var(--chart)" stop-opacity=".18"/><stop offset="1" style="stop-color:var(--chart)" stop-opacity="0"/></linearGradient></defs>'+g+'<path d="'+area+'" fill="url(#lg'+key+')"/><polyline points="'+pts+'" fill="none" style="stroke:var(--chart)" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="'+x(data.length-1)+'" cy="'+y(last[key])+'" r="5" fill="#F58220" stroke="#fff" stroke-width="2"/>'+lbl+'</svg>';
};
V.barChart=function(items,fmt){
  var max=Math.max.apply(null,items.map(function(i){return i.v}).concat([1]));
  return '<div class="stack" style="gap:10px">'+items.map(function(i){return '<div><div class="row between sm" style="margin-bottom:4px"><b>'+esc(i.label)+'</b><span class="mut num">'+(fmt?fmt(i.v):V.num(i.v))+'</span></div><div class="bar"><i style="width:'+Math.max(2,i.v/max*100)+'%"></i></div></div>'}).join('')+'</div>';
};

/* ---------- router ---------- */
var routes={};V.routes=routes;
V.route=function(name,fn){routes[name]=fn};
V.parse=function(){var h=(location.hash||'#home').replace(/^#\/?/,'');if(!h)h='home';var i=h.indexOf('-');return {name:i<0?h:h.slice(0,i),arg:i<0?'':h.slice(i+1)}};
V.go=function(h){if(location.hash==='#'+h)V.render();else location.hash=h};
V.rerender=function(keepScroll){var y=window.scrollY;V.render(true);if(keepScroll!==false)window.scrollTo(0,y)};
var NAVMAP={home:'home',events:'events',event:'events',nominate:'events',vote:'events',tickets:'events',whatsapp:'events',results:'results',about:'about',why:'about'};
var PUBLIC={home:1,events:1,event:1,nominate:1,vote:1,tickets:1,whatsapp:1,results:1,about:1,why:1,organizer:0};
V.render=function(same){
  if(!V.db||!V.$('#view'))return;
  var r=V.parse(),db=V.db;
  var fn=routes[r.name]||routes.home;
  var pub=!!NAVMAP[r.name];
  document.body.classList.toggle('is-public',pub);
  V.$('#hdr').hidden=!pub;V.$('#bnav').hidden=!pub;V.$('#canvas').hidden=!pub;
  var tab=NAVMAP[r.name];V.$$('#bnav a').forEach(function(a){a.classList.toggle('on',a.dataset.tab===tab)});
  var view=V.$('#view');
  if(db.settings.maintenance&&pub&&V.me()===null&&r.name!=='about'){view.innerHTML='<div class="wrap page">'+V.empty('settings','We are doing quick maintenance','Voting is paused for a few minutes. Please check back shortly.','<a class="btn p" href="#login">Staff sign in</a>')+'</div>';return}
  var out=fn(r.arg,r);
  if(out&&out.then){out.then(function(h){view.innerHTML=h.html||h;if(h.mount)h.mount(view)})}
  else if(out&&typeof out==='object'){view.innerHTML=out.html;if(out.mount)out.mount(view)}
  else view.innerHTML=out||'';
  if(!same){window.scrollTo(0,0);document.title=(db.settings.brand||'Votongy')+(r.name==='home'?' | Vote, nominate and celebrate':'')}
  V.closeMenus&&V.closeMenus();
};

/* ---------- global delegation ---------- */
document.addEventListener('click',function(e){
  var el=e.target.closest('[data-act]');
  if(el&&V.actions[el.dataset.act]){V.actions[el.dataset.act](el,e)}
  var m=V.$('#tmenu');if(m&&!e.target.closest('.tools'))V.closeMenus();
});
document.addEventListener('submit',function(e){var f=e.target.closest('[data-form]');if(f&&V.forms[f.dataset.form]){e.preventDefault();V.forms[f.dataset.form](f,e)}});
document.addEventListener('input',function(e){var f=e.target.closest('[data-input]');if(f&&V.inputs[f.dataset.input])V.inputs[f.dataset.input](f,e)});
document.addEventListener('change',function(e){var f=e.target.closest('[data-change]');if(f&&V.inputs[f.dataset.change])V.inputs[f.dataset.change](f,e)});
document.addEventListener('keydown',function(e){if(e.key==='Escape'){V.closeSheets();V.closeMenus&&V.closeMenus()}});

/* ---------- shell ---------- */
V.mountShell=function(){
  var s=V.db.settings;
  document.getElementById('shell').innerHTML=
  '<div class="canvas" id="canvas" aria-hidden="true"></div>'
  +'<header class="hdr" id="hdr"><a class="hdr-logo" href="#home" aria-label="Votongy home"><img src="assets/logo.png" alt="Votongy" width="120" height="40"></a>'
  +'<a class="hdr-org" id="hdr-org" href="#organizer" aria-label="Organiser"><span class="av">'+I('user',17)+'</span>Organiser</a></header>'
  +'<main id="view"></main>'
  +'<nav class="bnav" id="bnav" aria-label="Main">'
  +[['home','home','Home'],['events','calendar','Events'],['results','trophy','Results'],['about','info','About Us']].map(function(t){return '<a href="#'+t[0]+'" data-tab="'+t[0]+'" aria-label="'+t[2]+'">'+I(t[1],22)+'<span>'+t[2]+'</span></a>'}).join('')+'</nav>'
  +'<div class="toasts" id="toasts" aria-live="polite"></div>';
};
V.refreshHeader=function(){var u=V.me(),a=V.$('#hdr-org');if(!a)return;if(u){a.href='#dash-overview';a.innerHTML='<span class="av">'+(u.avatar?'<img src="'+esc(u.avatar)+'" alt="">':I('user',17))+'</span>'+(u.role==='organizer'?'My dashboard':'Dashboard')}else{a.href='#organizer';a.innerHTML='<span class="av">'+I('user',17)+'</span>Organiser'}};
window.addEventListener('hashchange',function(){if(!V.db)return;V.render();V.refreshHeader()});
window.addEventListener('vt-change',function(){V.rerender()});

/* ---------- PWA install ---------- */
var deferred=null;V.canInstall=function(){return !!deferred};
V.isStandalone=function(){return (window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||window.navigator.standalone};
window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();deferred=e;V.$$('[data-install-hint]').forEach(function(x){x.hidden=false})});
window.addEventListener('appinstalled',function(){deferred=null;V.toast('Votongy is installed');V.rerender()});
V.install=function(){
  if(deferred){deferred.prompt();deferred.userChoice.finally(function(){deferred=null});return}
  var ios=/iphone|ipad|ipod/i.test(navigator.userAgent);
  V.sheet('<h3>Install Votongy</h3><p class="mut" style="margin:6px 0 14px">Add Votongy to your home screen for one-tap access, full-screen voting and offline support.</p><div class="steps">'+
   (ios?'<div class="step"><div>Tap the <b>Share</b> button in Safari.</div></div><div class="step"><div>Scroll and choose <b>Add to Home Screen</b>.</div></div><div class="step"><div>Tap <b>Add</b>. Votongy appears on your home screen.</div></div>'
   :'<div class="step"><div>Open the browser menu (⋮ in Chrome or Edge).</div></div><div class="step"><div>Choose <b>Install app</b> or <b>Add to Home screen</b>.</div></div><div class="step"><div>Confirm. Votongy opens like a normal app.</div></div>')+
   '</div><button class="btn p block" style="margin-top:16px" data-act="sheet-close">Got it</button>');
};
V.actions['install']=function(){V.install()};
V.installCard=function(){
  if(V.isStandalone())return '';
  return '<div class="install glass"><span class="ico">'+I('smartphone',24)+'</span><div class="grow"><b>Get the Votongy app</b><div class="sm mut">Install on your phone for faster voting and results.</div></div><button class="btn p sm" data-act="install">'+I('download',16)+'Install</button></div>';
};
})();
