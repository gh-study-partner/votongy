(function(){
var V=window.V,esc=V.esc,I=V.icon;

V.ytId=function(u){var m=String(u||'').match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([A-Za-z0-9_-]{11})/);return m?m[1]:(/^[A-Za-z0-9_-]{11}$/.test(u)?u:'')};

/* ---------- hero slideshow ---------- */
var H={i:0,t:null,pause:0};
function slideHtml(s,i){
  var inner='';
  if(s.type==='video')inner='<video muted loop playsinline preload="metadata" '+(s.mediaId?'data-mid="'+esc(s.mediaId)+'"':'src="'+esc(s.src)+'"')+' aria-hidden="true"></video>';
  else if(s.type==='youtube')inner='<iframe title="Background video" data-yt="'+esc(s.yt)+'" tabindex="-1" allow="autoplay; encrypted-media" loading="lazy"></iframe>';
  else inner='<img '+(s.mediaId?'data-mid="'+esc(s.mediaId)+'"':'src="'+esc(s.src)+'"')+' alt="">';
  return '<div class="hero-slide'+(i===0?' on':'')+'" data-i="'+i+'">'+inner+'</div>';
}
V.heroHtml=function(){
  var s=V.db.settings,sl=s.hero||[];
  if(!sl.length)sl=[{type:'image',src:'assets/hero-wave.jpg',title:s.tagline,sub:''}];
  H.slides=sl;H.i=Math.min(H.i,sl.length-1);
  return '<section class="hero" id="hero" aria-roledescription="carousel" aria-label="Featured">'
   +'<div class="hero-slides">'+sl.map(slideHtml).join('')+'</div>'
   +(s.showHeroText!==false?'<div class="hero-cap" id="hero-cap" aria-live="polite"></div>':'')
   +(sl.length>1?'<div class="hero-arrows"><button class="cbtn" data-act="hero-next" aria-label="Next slide">'+I('right',22)+'</button><button class="cbtn" data-act="hero-prev" aria-label="Previous slide">'+I('left',22)+'</button></div>':'')
   +'<div class="hero-blur"></div><div class="hero-fade"></div>'
   +'<div class="dots" id="hero-dots">'+sl.map(function(_,i){return '<button data-act="hero-go" data-i="'+i+'" aria-label="Go to slide '+(i+1)+'"><i class="'+(i===H.i?'on':'')+'"></i></button>'}).join('')+'</div></section>';
};
function heroShow(i,user){
  var sl=H.slides;if(!sl||!sl.length)return;i=(i+sl.length)%sl.length;H.i=i;
  V.$$('.hero-slide').forEach(function(el,k){var on=k===i;el.classList.toggle('on',on);var v=V.$('video',el);if(v){if(on){try{v.currentTime=0}catch(e){}var p=v.play();if(p&&p.catch)p.catch(function(){})}else v.pause()}});
  V.$$('#hero-dots i').forEach(function(d,k){d.classList.toggle('on',k===i)});
  var cap=V.$('#hero-cap');if(cap){var s=sl[i];cap.style.opacity=0;setTimeout(function(){cap.innerHTML=(s.title?'<h1>'+esc(s.title)+'</h1>':'')+(s.sub?'<p>'+esc(s.sub)+'</p>':'');cap.style.transition='opacity .6s';cap.style.opacity=1},user?120:0)}
  if(user)H.pause=Date.now()+14000;
}
function heroLoop(){
  clearInterval(H.t);
  H.t=setInterval(function(){if(!V.$('#hero')){clearInterval(H.t);return}if(Date.now()<H.pause||document.hidden)return;if(H.slides.length>1)heroShow(H.i+1)},7500);
}
V.heroMount=function(root){
  H.pause=0;
  V.$$('[data-mid]',root).forEach(function(el){V.media.url(el.dataset.mid).then(function(u){if(u){el.src=u;if(el.tagName==='VIDEO'&&el.closest('.on')){var p=el.play();if(p&&p.catch)p.catch(function(){})}}})});
  V.$$('iframe[data-yt]',root).forEach(function(f){var id=f.dataset.yt;f.src='https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1&mute=1&controls=0&loop=1&playlist='+id+'&modestbranding=1&playsinline=1&rel=0&disablekb=1'});
  heroShow(H.i);heroLoop();
  var sw=V.$('#hero');if(sw){var x0=null;sw.addEventListener('touchstart',function(e){x0=e.touches[0].clientX},{passive:true});sw.addEventListener('touchend',function(e){if(x0==null)return;var dx=e.changedTouches[0].clientX-x0;if(Math.abs(dx)>50)heroShow(H.i+(dx<0?1:-1),true);x0=null},{passive:true})}
};
V.actions['hero-next']=function(){heroShow(H.i+1,true)};
V.actions['hero-prev']=function(){heroShow(H.i-1,true)};
V.actions['hero-go']=function(el){heroShow(+el.dataset.i,true)};

/* ---------- search + menu ---------- */
V.toolsHtml=function(ph){
  return '<div class="tools glass" id="tools"><div class="sbox" id="sbox"><button data-act="search-toggle" aria-label="Search events">'+I('search',20)+'</button><input id="q" type="search" placeholder="'+esc(ph||'Search events')+'" data-input="search" autocomplete="off" aria-label="Search events"></div>'
   +'<button class="tbtn" data-act="menu-toggle" aria-label="Open menu" aria-expanded="false">'+I('menu',22)+'</button>'
   +'<nav class="menu glass" id="tmenu" aria-label="Quick links"><a href="#vote">'+'<span class="ico">'+I('vote',18)+'</span>Vote Now</a><a href="#tickets"><span class="ico">'+I('ticket',18)+'</span>Ticket</a><a class="wa" href="#whatsapp"><span class="ico">'+I('whatsapp',18)+'</span>WhatsApp Vote</a><a href="#why"><span class="ico">'+I('sparkles',18)+'</span>Why Choose Us</a></nav></div>';
};
V.closeMenus=function(){var m=V.$('#tmenu');if(m){m.classList.remove('open');var b=V.$('[data-act="menu-toggle"]');if(b)b.setAttribute('aria-expanded','false')}};
V.actions['menu-toggle']=function(el,e){e.stopPropagation();var m=V.$('#tmenu');var o=!m.classList.contains('open');m.classList.toggle('open',o);el.setAttribute('aria-expanded',o)};
V.actions['search-toggle']=function(){var b=V.$('#sbox'),q=V.$('#q');if(b.classList.contains('open')&&!q.value){b.classList.remove('open');return}b.classList.add('open');setTimeout(function(){q.focus()},120)};
document.addEventListener('focusout',function(e){if(e.target.id==='q'&&!e.target.value){setTimeout(function(){var b=V.$('#sbox');if(b&&document.activeElement!==V.$('#q'))b.classList.remove('open')},150)}});
document.addEventListener('click',function(e){if(!e.target.closest('#sbox')){var q=V.$('#q'),b=V.$('#sbox');if(q&&b&&!q.value)b.classList.remove('open')}});

/* ---------- events area ---------- */
var P={page:0,q:''};
function match(e,q){return !q||(e.title+' '+e.venue).toLowerCase().indexOf(q.toLowerCase())>-1}
function split(q){
  var all=V.publicEvents().filter(function(e){return match(e,q)});
  var order={live:0,upcoming:1,paused:2,ended:3};
  all.sort(function(a,b){return order[V.state(a)]-order[V.state(b)]||a.end-b.end});
  var rail=all.filter(function(e){return V.state(e)==='live'});
  var rest=all.filter(function(e){return rail.indexOf(e)<0});
  if(!rail.length){rail=rest.splice(0,3)}
  return {rail:rail,rest:rest,all:all};
}
function pagerHtml(rest){
  var size=3,pages=Math.max(1,Math.ceil(rest.length/size));P.page=Math.min(P.page,pages-1);
  if(!rest.length)return '';
  var slice=rest.slice(P.page*size,P.page*size+size);
  return '<h3 class="sm b mut" style="margin:22px 0 12px;text-transform:uppercase;letter-spacing:.08em">More events</h3><div class="pager" id="pager-grid">'+slice.map(function(e){return V.eventCard(e,true)}).join('')+'</div>'
  +'<div class="pager-ctl"><button class="cbtn" data-act="pg-prev" aria-label="Previous events" '+(P.page===0?'disabled':'')+'>'+I('left',22)+'</button><button class="cbtn" data-act="how-vote" aria-label="How voting works">'+I('info',20)+'</button><a class="btn a" href="#vote">'+I('vote',18)+'Vote Now</a><button class="cbtn" data-act="pg-next" aria-label="Next events" '+(P.page>=pages-1?'disabled':'')+'>'+I('right',22)+'</button></div>'
  +'<div class="dots" style="margin-top:12px;color:var(--ink)">'+V.dots(pages,P.page)+'</div>';
}
function eventsArea(q){
  var s=split(q);
  if(!s.all.length)return V.empty('search','No events found',q?'Try a different name.':'Events will appear here once organisers publish them.');
  return '<div class="rail" id="rail">'+s.rail.map(function(e){return V.eventCard(e)}).join('')+'</div><div class="dots" id="rail-dots" style="color:var(--ink);margin-top:2px">'+V.dots(s.rail.length,0)+'</div>'+pagerHtml(s.rest);
}
V.inputs.search=function(el){P.q=el.value;P.page=0;var a=V.$('#ev-area');if(a){a.innerHTML=eventsArea(P.q);bindRail()}if(V.searchHook)V.searchHook(P.q)};
V.actions['pg-next']=function(){P.page++;var a=V.$('#ev-area');a.innerHTML=eventsArea(P.q);bindRail()};
V.actions['pg-prev']=function(){P.page=Math.max(0,P.page-1);var a=V.$('#ev-area');a.innerHTML=eventsArea(P.q);bindRail()};
function bindRail(){
  var r=V.$('#rail');if(!r)return;
  r.addEventListener('scroll',function(){var c=r.children,mid=r.scrollLeft+r.clientWidth/2,best=0,bd=1e9;for(var i=0;i<c.length;i++){var d=Math.abs(c[i].offsetLeft-r.offsetLeft+c[i].offsetWidth/2-mid);if(d<bd){bd=d;best=i}}V.$$('#rail-dots i').forEach(function(x,k){x.classList.toggle('on',k===best)})},{passive:true});
}
V.actions['how-vote']=function(){
  V.sheet('<h3>How voting works</h3><div class="steps" style="margin:14px 0 18px"><div class="step"><div><b>Find your nominee.</b><div class="sm mut">Open an event or type the nominee code.</div></div></div><div class="step"><div><b>Pick your votes.</b><div class="sm mut">Choose a bundle. One vote costs as set by the organiser.</div></div></div><div class="step"><div><b>Pay with Mobile Money or card.</b><div class="sm mut">Approve the prompt on your phone.</div></div></div><div class="step"><div><b>Done.</b><div class="sm mut">Your votes count instantly and you get a receipt.</div></div></div></div><button class="btn p block" data-act="sheet-close">Got it</button>');
};

/* ---------- quick vote ---------- */
V.forms.quick=function(f){
  var inp=V.$('input',f),box=V.$('.inp',f),n=V.byCode(inp.value);
  var er=V.$('.errtxt',f.parentNode);
  if(!n){box.classList.add('err','shake');setTimeout(function(){box.classList.remove('shake')},420);if(er)er.textContent=inp.value?'We could not find that nominee code. Check and try again.':'Enter a nominee code first.';return}
  box.classList.remove('err');if(er)er.textContent='';V.openVote(n.id);
};
V.quickVoteHtml=function(){
  return '<div class="glass quick" style="flex-wrap:wrap"><form class="row grow" style="min-width:0;flex-wrap:nowrap" data-form="quick" novalidate><label class="inp" style="flex:1;min-width:0"><span class="sr">Nominee code</span>'+I('hash',18)+'<input id="qcode" placeholder="Enter nominee code" autocomplete="off" autocapitalize="characters" maxlength="12" style="text-transform:uppercase"></label><button class="btn a lg" type="submit" style="height:50px">'+I('vote',18)+'Vote</button></form><div class="errtxt xs" style="width:100%;padding:0 6px" aria-live="polite"></div></div>';
};
V.promoHtml=function(){
  return '<section class="promo"><h2>Run your own awards. Start for free.</h2><p>Create an account as an organiser to collect nominations, sell votes and tickets, and get paid to your mobile money.</p><div class="row" style="margin-top:18px"><a class="btn a lg" href="#organizer">'+I('rocket',18)+'Start for free</a></div><div class="cgrid">'+V.contactLinks()+'</div></section>';
};
V.footHtml=function(){return '<div class="foot"><div class="row" style="gap:14px;flex-wrap:wrap;justify-content:center"><a href="#about">About</a><a href="#why">Why choose us</a><a data-act="legal" data-k="terms" href="javascript:void 0">Terms</a><a data-act="legal" data-k="privacy" href="javascript:void 0">Privacy</a><a data-act="legal" data-k="refund" href="javascript:void 0">Refunds</a><a href="#login">Staff sign in</a></div><div>© '+new Date().getFullYear()+' '+esc(V.db.settings.brand)+' · Accra, Ghana</div></div>'};
var LEGAL={terms:['Terms of use','Votongy provides an online platform for nominations, voting and ticketing. Organisers are responsible for the events they publish. Votes are final once payment is confirmed. We may pause or remove any event that breaks the law or these terms.'],privacy:['Privacy','We collect only what we need to run an event: your name and phone number for payment prompts, and nomination details you submit. We never sell your data. Payment details are handled by our payment partner and are not stored on Votongy.'],refund:['Refund policy','Votes are non-refundable once counted. If a payment is taken but the votes are not recorded, contact us within 7 days with your receipt reference and we will fix or refund it.']};
V.actions.legal=function(el){var l=LEGAL[el.dataset.k];V.sheet('<h3>'+l[0]+'</h3><p class="mut" style="margin:10px 0 18px">'+l[1]+'</p><button class="btn p block" data-act="sheet-close">Close</button>')};

/* ---------- home ---------- */
V.route('home',function(){
  P.page=0;P.q='';
  return {html:V.heroHtml()+'<div class="wrap">'
   +'<section class="sec" style="padding-top:6px"><div class="sec-head"><h2>All Events<small>'+V.publicEvents().length+' events on Votongy</small></h2>'+V.toolsHtml()+'</div><div id="ev-area">'+eventsArea('')+'</div></section>'
   +'<section class="sec">'+V.quickVoteHtml()+'</section>'
   +'<section class="sec">'+V.installCard()+'</section>'
   +'<section class="sec">'+V.promoHtml()+'</section>'
   +V.footHtml()+'<div style="height:calc(var(--nav-h) + 24px)"></div></div>',
   mount:function(root){V.heroMount(root);bindRail()}};
});
})();
