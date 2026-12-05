(function(){
var V=window.V,esc=V.esc,I=V.icon;

/* ---------- Events list ---------- */
var F={q:'',f:'all'};
function list(){
  var all=V.publicEvents().filter(function(e){var st=V.state(e);return (F.f==='all'||st===F.f)&&(!F.q||(e.title+' '+e.venue).toLowerCase().indexOf(F.q.toLowerCase())>-1)});
  var order={live:0,upcoming:1,paused:2,ended:3};all.sort(function(a,b){return order[V.state(a)]-order[V.state(b)]});
  return all.length?'<div class="pager" style="grid-template-columns:repeat(auto-fill,minmax(280px,1fr))">'+all.map(function(e){return V.eventCard(e)}).join('')+'</div>':V.empty('calendar','No events match','Try another filter or search.');
}
V.route('events',function(){
  F.q='';F.f='all';
  var pills=[['all','All'],['live','Live now'],['upcoming','Upcoming'],['ended','Ended']];
  return {html:'<div class="wrap page"><div class="sec-head"><div class="ph" style="margin:0"><h1>Events</h1></div>'+V.toolsHtml()+'</div>'
   +'<div class="pills" id="fpills">'+pills.map(function(p){return '<button class="pill'+(p[0]==='all'?' on':'')+'" data-act="ev-filter" data-f="'+p[0]+'">'+p[1]+'</button>'}).join('')+'</div>'
   +'<div id="ev-list" style="margin-top:14px">'+list()+'</div>'+V.footHtml()+'</div>',
   mount:function(){V.searchHook=function(q){F.q=q;V.$('#ev-list').innerHTML=list()}}};
});
V.actions['ev-filter']=function(el){F.f=el.dataset.f;V.$$('#fpills .pill').forEach(function(p){p.classList.toggle('on',p===el)});V.$('#ev-list').innerHTML=list()};

/* ---------- Event detail ---------- */
var D={cat:'all',tab:'nominees'};
function nomCard(n,e,st){
  var votable=st==='live';
  return '<div class="nom"><div class="pic">'+(n.photo?'<img src="'+esc(n.photo)+'" alt="'+esc(n.name)+'" loading="lazy">':esc(V.initials(n.name)))+'</div><b>'+esc(n.name)+'</b><span class="code">'+esc(n.code)+'</span>'+(e.showResults?'<span class="votes num">'+V.num(n.votes)+' votes</span>':'<span class="votes">Votes hidden</span>')
   +'<div class="btns">'+(votable?'<button class="btn p sm" data-act="vote" data-n="'+n.id+'">'+I('vote',15)+'Vote</button><a class="btn wa sm" style="flex:0 0 40px" target="_blank" rel="noopener" aria-label="Vote for '+esc(n.name)+' on WhatsApp" href="'+V.waLink('Hello Votongy! I want to vote.\nEvent: '+e.title+'\nNominee: '+n.name+'\nNominee code: '+n.code+'\nNumber of votes: ')+'">'+I('whatsapp',17)+'</a>':'<span class="chip">'+V.stateLabel[st]+'</span>')+'</div></div>';
}
function nomGrid(e){
  var st=V.state(e),ns=V.nomineesOf(e.id).filter(function(n){return D.cat==='all'||n.catId===D.cat});
  ns.sort(function(a,b){return b.votes-a.votes});
  if(!ns.length)return V.empty('users','No nominees yet','Nominees appear here once they are approved.');
  var h='';
  if(D.cat==='all'){e.cats.forEach(function(c){var arr=ns.filter(function(n){return n.catId===c.id});if(arr.length)h+='<h3 style="margin:20px 0 12px;font-size:17px">'+esc(c.name)+'</h3><div class="nom-grid">'+arr.map(function(n){return nomCard(n,e,st)}).join('')+'</div>'})}
  else h='<div class="nom-grid" style="margin-top:14px">'+ns.map(function(n){return nomCard(n,e,st)}).join('')+'</div>';
  return h;
}
V.route('event',function(slug){
  var e=V.event(slug);if(!e||['approved','paused'].indexOf(e.status)<0)return '<div class="wrap page">'+V.empty('search','Event not found','It may have been removed.','<a class="btn p" href="#events">Browse events</a>')+'</div>';
  D.cat='all';D.tab='nominees';
  var st=V.state(e),org=V.user(e.organizerId);
  return {html:'<div class="wrap page"><a class="crumb" href="#events">'+I('arrowLeft',16)+'All events</a>'
   +'<div class="split" style="grid-template-columns:minmax(0,1fr);gap:18px"><div style="display:grid;gap:18px;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));align-items:start"><div class="ecard" style="box-shadow:var(--shadow)">'+V.flyer(e)+'</div>'
   +'<div class="stack"><div><span class="chip '+(st==='live'?'ok':'')+'">'+V.stateLabel[st]+'</span></div><h1 style="font-size:clamp(26px,5vw,38px);font-weight:800">'+esc(e.title)+'</h1>'
   +'<div class="emeta" style="font-size:14px"><span>'+I('calendar',16)+V.fmtDate(e.start,true)+' to '+V.fmtDate(e.end,true)+'</span><span>'+I('pin',16)+esc(e.venue)+'</span><span>'+I('building',16)+esc(org?org.org||org.name:'')+'</span></div>'
   +'<div class="row wrap"><div class="card flat" style="padding:12px 16px;flex:1;min-width:120px"><div class="xs mut b">Total votes</div><div class="b num" style="font-size:22px">'+V.num(V.votesOf(e.id))+'</div></div><div class="card flat" style="padding:12px 16px;flex:1;min-width:120px"><div class="xs mut b">Price per vote</div><div class="b num" style="font-size:22px">'+V.money(e.price)+'</div></div>'+(st==='live'?'<div class="card flat" style="padding:12px 16px;flex:1;min-width:120px"><div class="xs mut b">Closes in</div><div class="b" style="font-size:18px;margin-top:3px">'+V.until(e.end)+'</div></div>':'')+'</div>'
   +'<div class="row wrap">'+(e.nominationOpen&&st!=='ended'?'<a class="btn a" href="#nominate-'+esc(e.slug)+'">'+I('file',17)+'File nomination</a>':'')+'<a class="btn o" href="#results-'+esc(e.slug)+'">'+I('trophy',17)+'Results</a>'+(e.ticket?'<a class="btn o" href="#tickets-'+esc(e.slug)+'">'+I('ticket',17)+'Tickets</a>':'')+'<button class="btn g" data-act="share" data-s="'+esc(e.slug)+'" aria-label="Share event">'+I('share',17)+'Share</button></div></div></div>'
   +'<div><div class="tabs" id="dtabs"><button class="on" data-act="dtab" data-t="nominees">Nominees</button><button data-act="dtab" data-t="about">About</button></div>'
   +'<div id="dpane" style="margin-top:14px">'+pane(e)+'</div></div></div>'+V.footHtml()+'</div>',mount:function(){}};
});
function pane(e){
  if(D.tab==='about')return '<div class="card"><h3>About this event</h3><p class="mut" style="margin-top:8px">'+esc(e.desc)+'</p><dl class="kv" style="margin-top:16px"><dt>Venue</dt><dd>'+esc(e.venue)+'</dd><dt>Voting opens</dt><dd>'+V.fmtDate(e.start,true)+'</dd><dt>Voting closes</dt><dd>'+V.fmtDate(e.end,true)+'</dd><dt>Categories</dt><dd>'+e.cats.map(function(c){return esc(c.name)}).join(', ')+'</dd></dl></div>';
  return '<div class="pills"><button class="pill '+(D.cat==='all'?'on':'')+'" data-act="dcat" data-c="all">All</button>'+e.cats.map(function(c){return '<button class="pill '+(D.cat===c.id?'on':'')+'" data-act="dcat" data-c="'+c.id+'">'+esc(c.name)+'</button>'}).join('')+'</div>'+nomGrid(e);
}
function cur(){return V.event(V.parse().arg)}
V.actions.dtab=function(el){D.tab=el.dataset.t;V.$$('#dtabs button').forEach(function(b){b.classList.toggle('on',b===el)});V.$('#dpane').innerHTML=pane(cur())};
V.actions.dcat=function(el){D.cat=el.dataset.c;V.$('#dpane').innerHTML=pane(cur())};
V.actions.share=function(el){var e=V.event(el.dataset.s),url=location.href.split('#')[0]+'#event-'+e.slug;var txt='Vote in '+e.title+' on Votongy: '+url;
  if(navigator.share){navigator.share({title:e.title,text:txt,url:url}).catch(function(){})}else V.copy(url,'Event link copied')};

/* ---------- Results ---------- */
V.route('results',function(slug){
  if(slug){
    var e=V.event(slug);if(!e)return '<div class="wrap page">'+V.empty('trophy','Event not found')+'</div>';
    var st=V.state(e),hidden=!e.showResults&&st!=='ended';
    var body=hidden?V.empty('lock','Results are hidden','The organiser will reveal results when voting ends.'):e.cats.map(function(c){
      var ns=V.nomineesOf(e.id).filter(function(n){return n.catId===c.id}).sort(function(a,b){return b.votes-a.votes}),tot=ns.reduce(function(s,n){return s+n.votes},0)||1;
      return '<div class="card"><div class="row between"><h3>'+esc(c.name)+'</h3><span class="chip">'+V.num(ns.reduce(function(s,n){return s+n.votes},0))+' votes</span></div>'+ns.map(function(n,i){
        return '<div class="lb"><span class="rank '+(i<3?'r'+(i+1):'')+'">'+(i+1)+'</span><span class="avatar">'+(n.photo?'<img src="'+esc(n.photo)+'" alt="">':esc(V.initials(n.name)))+'</span><div class="grow"><div class="row between sm"><b>'+esc(n.name)+'</b><span class="num mut">'+V.num(n.votes)+' · '+Math.round(n.votes/tot*100)+'%</span></div><div class="bar" style="margin-top:6px"><i style="width:'+(n.votes/Math.max(1,ns[0].votes)*100)+'%"></i></div></div></div>'}).join('')+'</div>'}).join('');
    return '<div class="wrap page"><a class="crumb" href="#results">'+I('arrowLeft',16)+'All results</a><div class="ph"><h1>'+esc(e.title)+'</h1><p>'+(st==='ended'?'Final results.':'Live results, updated as votes come in.')+'</p></div><div class="stack" style="gap:16px">'+body+'</div>'+V.footHtml()+'</div>';
  }
  var evs=V.publicEvents().sort(function(a,b){return V.votesOf(b.id)-V.votesOf(a.id)});
  return '<div class="wrap page"><div class="ph"><h1>Results</h1><p>Follow the race live. Tap an event to see every category.</p></div><div class="stack">'+evs.map(function(e){
    var top=V.nomineesOf(e.id).sort(function(a,b){return b.votes-a.votes})[0],st=V.state(e);
    return '<a class="card row" style="color:inherit;gap:14px" href="#results-'+esc(e.slug)+'"><div style="width:64px;height:64px;border-radius:16px;overflow:hidden;flex:none;position:relative">'+(e.flyerImg?'<img src="'+esc(e.flyerImg)+'" alt="" style="width:100%;height:100%;object-fit:cover">':'<div style="width:100%;height:100%;background:linear-gradient(145deg,'+V.grads[e.grad%6][0]+','+V.grads[e.grad%6][1]+')"></div>')+'</div><div class="grow"><b>'+esc(e.title)+'</b><div class="sm mut">'+V.num(V.votesOf(e.id))+' votes'+(top&&e.showResults?' · Leading: '+esc(top.name):'')+'</div></div><span class="chip '+(st==='live'?'ok':'')+'">'+V.stateLabel[st]+'</span>'+I('right',18)+'</a>'}).join('')+'</div>'+V.footHtml()+'</div>';
});
})();
