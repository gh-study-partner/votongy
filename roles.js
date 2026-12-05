/* Organiser and Finance dashboards */
(function(){
var V=window.V,esc=V.esc,I=V.icon;
var S=V.dashViews.superadmin;

/* ----- Organiser ----- */
var O=V.dashViews.organizer={};
O.overview=function(u){
  var s=V.sumsFor(u.id),evs=V.db.events.filter(function(e){return e.organizerId===u.id}),ids=evs.map(function(e){return e.id});
  var chart=V.daily(14,function(t){return ids.indexOf(t.eventId)>-1});
  var pendN=V.db.nominees.filter(function(n){return ids.indexOf(n.eventId)>-1&&n.status==='pending'}).length;
  return '<div class="greet"><h2>'+V.greeting()+', '+esc(u.name.split(' ')[0])+'</h2><p>'+esc(u.org||'Your organisation')+' · '+(pendN?pendN+' nomination'+(pendN>1?'s':'')+' waiting for you':'All caught up')+'</p></div>'
  +'<div class="kpis">'+V.kpi('calendar','My events',evs.length)+V.kpi('vote','Votes received',V.num(s.votes))+V.kpi('banknote','Gross sales',V.money(s.gross))+V.kpi('wallet','Available to withdraw',V.money(s.available),'After '+V.db.settings.commission+'% commission')+'</div>'
  +'<div class="split"><div class="card"><h3 style="margin-bottom:8px">Sales, last 14 days</h3>'+V.lineChart(chart,'rev',function(v){return Math.round(v)})+'</div><div class="card"><div class="row between" style="margin-bottom:12px"><h3>My events</h3><a class="btn g sm" href="#dash-events">Manage</a></div>'+(evs.length?'<div class="stack" style="gap:8px">'+evs.slice(0,5).map(function(e){return '<div class="row"><div class="grow"><b class="sm">'+esc(e.title)+'</b><div class="xs mut">'+V.num(V.votesOf(e.id))+' votes</div></div>'+V.statusChip(V.state(e))+'</div>'}).join('')+'</div>':V.empty('calendar','No events yet','Create your first event.','<button class="btn p sm" data-act="ev-new">Create event</button>'))+'</div></div>';
};
O.events=S.events;O.nominees=S.nominees;O.profile=S.profile;
O.earnings=function(u){
  var s=V.sumsFor(u.id),evs=V.db.events.filter(function(e){return e.organizerId===u.id});
  return '<div class="kpis">'+V.kpi('banknote','Gross sales',V.money(s.gross))+V.kpi('users','Your share',V.money(s.net),(100-V.db.settings.commission)+'% of sales')+V.kpi('send','Paid out',V.money(s.paid))+V.kpi('clock','In approval',V.money(s.held))+V.kpi('wallet','Available',V.money(s.available))+'</div>'
  +'<div class="toolbar"><h3>Payouts</h3><button class="btn p" data-act="po-new">'+I('plus',17)+'Request payout</button></div><div class="card">'+V.payoutsTable(u,{org:u.id})+'</div>'
  +'<div class="card"><h3 style="margin-bottom:12px">Revenue by event</h3>'+(evs.length?V.barChart(evs.map(function(e){return {label:e.title,v:V.db.tx.filter(function(t){return t.eventId===e.id&&t.status==='success'}).reduce(function(a,t){return a+t.amount},0)}}),V.money):V.empty('calendar','No events yet'))+'</div>';
};

/* ----- Finance ----- */
var F=V.dashViews.finance={};
F.overview=function(u){
  var s=V.sums(),ready=V.db.payouts.filter(function(p){return p.status==='approved'});
  return '<div class="greet"><h2>'+V.greeting()+', '+esc(u.name.split(' ')[0])+'</h2><p>'+(ready.length?ready.length+' approved payout'+(ready.length>1?'s are':' is')+' ready to be paid.':'No payouts are waiting.')+'</p></div>'
  +'<div class="kpis">'+V.kpi('banknote','Gross revenue',V.money(s.gross))+V.kpi('percent','Commission',V.money(s.commission))+V.kpi('users','Owed to organisers',V.money(s.net))+V.kpi('send','Paid out',V.money(s.paid))+V.kpi('wallet','Available',V.money(s.available))+'</div>'
  +'<div class="split"><div class="card"><h3 style="margin-bottom:8px">Revenue, last 14 days</h3>'+V.lineChart(V.daily(14),'rev',function(v){return v>=1000?(v/1000).toFixed(v%1000?1:0)+'k':Math.round(v)})+'</div><div class="card"><div class="row between" style="margin-bottom:12px"><h3>Ready to pay</h3><a class="btn g sm" href="#dash-payouts">All payouts</a></div>'+(ready.length?'<div class="stack" style="gap:8px">'+ready.map(function(p){return '<div class="row"><div class="grow"><b class="sm">'+V.money(p.amount)+'</b><div class="xs mut">'+esc((V.user(p.organizerId)||{}).name||'')+' · '+esc(p.method)+'</div></div><button class="btn a sm" data-act="po-pay" data-id="'+p.id+'">Pay</button></div>'}).join('')+'</div>':V.empty('checkCircle','Nothing to pay','Approved payouts show here.'))+'</div></div>';
};
F.payouts=function(u){
  var l=V.db.payouts;
  return '<div class="card flat" style="background:var(--info-bg);border-color:transparent"><div class="row" style="gap:12px;align-items:flex-start">'+I('shield',22)+'<div class="sm"><b>You cannot move money on your own.</b> Every payout needs approval from both a Super Admin and an Admin. Once both approve, the <b>Mark as paid</b> button unlocks for you.</div></div></div>'
  +'<div class="toolbar"><div class="row wrap"><span class="chip warn">'+l.filter(function(p){return p.status==='pending'}).length+' awaiting approval</span><span class="chip ok">'+l.filter(function(p){return p.status==='approved'}).length+' ready to pay</span></div><button class="btn p" data-act="po-new">'+I('plus',17)+'New payout request</button></div><div class="card">'+V.payoutsTable(u)+'</div>';
};
F.transactions=function(){return V.txView()};
F.profile=S.profile;
})();
