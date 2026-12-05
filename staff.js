/* Super Admin + Admin dashboards (same screens, admin has fewer powers) */
(function(){
var V=window.V,esc=V.esc,I=V.icon;
var views=V.dashViews.superadmin={};V.dashViews.admin=views;
function isStaff(u){return u.role==='superadmin'||u.role==='admin'}
function evRev(id){return V.db.tx.filter(function(t){return t.eventId===id&&t.status==='success'}).reduce(function(s,t){return s+t.amount},0)}
function thumb(e){return '<span style="width:44px;height:44px;border-radius:12px;overflow:hidden;flex:none;display:block">'+(e.flyerImg?'<img src="'+esc(e.flyerImg)+'" alt="" style="width:100%;height:100%;object-fit:cover">':'<span style="display:block;width:100%;height:100%;background:linear-gradient(145deg,'+V.grads[e.grad%6][0]+','+V.grads[e.grad%6][1]+')"></span>')+'</span>'}
function tempPw(){return Math.random().toString(36).slice(2,6)+Math.random().toString(36).slice(2,6).toUpperCase()}

/* ---------- Overview ---------- */
views.overview=function(u){
  var s=V.sums(),db=V.db;
  var pO=db.users.filter(function(x){return x.status==='pending'}).length,pE=db.events.filter(function(e){return e.status==='pending'}).length,pN=db.nominees.filter(function(n){return n.status==='pending'}).length,pP=db.payouts.filter(function(p){return p.status==='pending'}).length;
  var top=V.publicEvents().map(function(e){return {label:e.title,v:V.votesOf(e.id)}}).sort(function(a,b){return b.v-a.v}).slice(0,5);
  var todo=[['building',pO,'organiser account'+(pO===1?'':'s')+' to approve','#dash-organizers'],['calendar',pE,'event'+(pE===1?'':'s')+' awaiting approval','#dash-events'],['list',pN,'nomination'+(pN===1?'':'s')+' to review','#dash-nominees'],['wallet',pP,'payout request'+(pP===1?'':'s')+' to approve','#dash-finance']].filter(function(t){return t[1]});
  return '<div class="greet"><h2>'+V.greeting()+', '+esc(u.name.split(' ')[0])+'</h2><p>'+(todo.length?'You have '+todo.reduce(function(a,t){return a+t[1]},0)+' items waiting for review.':'Everything is up to date. Nice work.')+'</p></div>'
  +'<div class="kpis">'+V.kpi('banknote','Gross revenue',V.money(s.gross))+V.kpi('percent','Platform commission',V.money(s.commission),V.db.settings.commission+'% of sales')+V.kpi('vote','Votes cast',V.num(s.votes))+V.kpi('calendar','Live events',V.publicEvents().filter(function(e){return V.state(e)==='live'}).length)+'</div>'
  +'<div class="split"><div class="card"><div class="row between" style="margin-bottom:8px"><h3>Revenue, last 14 days</h3><span class="chip">'+V.money(V.daily(14).reduce(function(a,d){return a+d.rev},0))+'</span></div>'+V.lineChart(V.daily(14),'rev',function(v){return v>=1000?(v/1000).toFixed(v%1000?1:0)+'k':Math.round(v)})+'</div>'
  +'<div class="stack"><div class="card"><h3 style="margin-bottom:12px">Needs your attention</h3>'+(todo.length?'<div class="stack" style="gap:8px">'+todo.map(function(t){return '<a class="att" href="'+t[3]+'"><span class="ico" style="width:36px;height:36px;border-radius:11px;background:var(--info-bg);color:var(--link);display:grid;place-items:center">'+I(t[0],18)+'</span><div class="grow"><b>'+t[1]+'</b> <span class="sm mut">'+t[2]+'</span></div>'+I('right',16)+'</a>'}).join('')+'</div>':'<p class="mut sm">Nothing pending.</p>')+'</div>'
  +'<div class="card"><h3 style="margin-bottom:12px">Top events by votes</h3>'+V.barChart(top)+'</div></div></div>';
};

/* ---------- Events ---------- */
var EF={q:'',s:'all'};
function canEv(u,e){return isStaff(u)||e.organizerId===u.id}
V.eventsTable=function(u){
  var list=V.db.events.filter(function(e){return canEv(u,e)&&(EF.s==='all'||(EF.s==='pending'?e.status==='pending':V.state(e)===EF.s))&&(!EF.q||e.title.toLowerCase().indexOf(EF.q.toLowerCase())>-1)});
  if(!list.length)return V.empty('calendar','No events','Create an event to get started.');
  return '<div class="tw"><table class="tbl"><thead><tr><th>Event</th><th>Organiser</th><th>Status</th><th>Votes</th><th>Revenue</th><th></th></tr></thead><tbody>'+list.map(function(e){var st=V.state(e),o=V.user(e.organizerId)||{};
   return '<tr><td><div class="tcell">'+thumb(e)+'<div><b>'+esc(e.title)+'</b><div class="xs mut">'+V.fmtDate(e.start)+' – '+V.fmtDate(e.end)+'</div></div></div></td><td class="sm">'+esc(o.name||'-')+'</td><td>'+V.statusChip(st)+'</td><td class="num">'+V.num(V.votesOf(e.id))+'</td><td class="num">'+V.money(evRev(e.id))+'</td><td><div class="acts">'
   +(e.status==='pending'&&isStaff(u)?'<button class="btn p sm" data-act="ev-approve" data-id="'+e.id+'">'+I('check',14)+'Approve</button><button class="btn d sm" data-act="ev-reject" data-id="'+e.id+'">Reject</button>':'')
   +(isStaff(u)&&(e.status==='approved'||e.status==='paused')?'<button class="iconbtn" data-act="ev-pause" data-id="'+e.id+'" title="'+(e.status==='paused'?'Resume':'Pause')+'" aria-label="'+(e.status==='paused'?'Resume':'Pause')+' voting">'+I(e.status==='paused'?'play':'pause',18)+'</button>':'')
   +(e.status==='approved'||e.status==='paused'?'<a class="iconbtn" href="#event-'+esc(e.slug)+'" aria-label="View public page">'+I('eye',18)+'</a>':'')
   +'<button class="iconbtn" data-act="ev-edit" data-id="'+e.id+'" aria-label="Edit event">'+I('edit',18)+'</button><button class="iconbtn" data-act="ev-del" data-id="'+e.id+'" aria-label="Delete event" style="color:var(--bad)">'+I('trash',18)+'</button></div></td></tr>'}).join('')+'</tbody></table></div>';
};
views.events=function(u){
  EF={q:'',s:'all'};
  return '<div class="toolbar"><label class="inp">'+I('search',17)+'<input placeholder="Search events" data-input="evq"></label><div class="row wrap"><div class="tabs" id="evtabs">'+[['all','All'],['pending','Pending'],['live','Live'],['upcoming','Upcoming'],['ended','Ended']].map(function(x){return '<button class="'+(x[0]==='all'?'on':'')+'" data-act="evs" data-s="'+x[0]+'">'+x[1]+'</button>'}).join('')+'</div><button class="btn p" data-act="ev-new">'+I('plus',17)+(isStaff(u)?'Create event':'New event')+'</button></div></div><div class="card" id="evbox">'+V.eventsTable(u)+'</div>';
};
V.inputs.evq=function(el){EF.q=el.value;V.$('#evbox').innerHTML=V.eventsTable(V.me())};
V.actions.evs=function(el){EF.s=el.dataset.s;V.$$('#evtabs button').forEach(function(b){b.classList.toggle('on',b===el)});V.$('#evbox').innerHTML=V.eventsTable(V.me())};
V.actions['ev-new']=function(){V.eventForm(V.me())};
V.actions['ev-edit']=function(el){var e=V.event(el.dataset.id);if(canEv(V.me(),e))V.eventForm(V.me(),e)};
V.actions['ev-approve']=function(el){var e=V.event(el.dataset.id);e.status='approved';V.log('Approved event '+e.title);V.save();V.toast('Event approved and live');V.rerender()};
V.actions['ev-reject']=function(el){var e=V.event(el.dataset.id);e.status='rejected';V.log('Rejected event '+e.title);V.save();V.toast('Event rejected');V.rerender()};
V.actions['ev-pause']=function(el){var e=V.event(el.dataset.id);e.status=e.status==='paused'?'approved':'paused';V.log((e.status==='paused'?'Paused ':'Resumed ')+e.title);V.save();V.toast(e.status==='paused'?'Voting paused':'Voting resumed');V.rerender()};
V.actions['ev-del']=function(el){var e=V.event(el.dataset.id);if(!canEv(V.me(),e))return;V.confirm('Delete this event?','"'+e.title+'" and all its nominees will be removed. Transaction records are kept.','Delete',function(){V.db.events=V.db.events.filter(function(x){return x.id!==e.id});V.db.nominees=V.db.nominees.filter(function(n){return n.eventId!==e.id});V.log('Deleted event '+e.title);V.save();V.toast('Event deleted');V.rerender()},true)};

/* ---------- Nominations (shared with organiser) ---------- */
var NF={e:'all',t:'pending'};
function myEvents(u){return V.db.events.filter(function(e){return canEv(u,e)})}
V.nomsTable=function(u){
  var ids=myEvents(u).map(function(e){return e.id});
  var list=V.db.nominees.filter(function(n){return ids.indexOf(n.eventId)>-1&&(NF.e==='all'||n.eventId===NF.e)&&(NF.t==='all'||n.status===NF.t)});
  if(!list.length)return V.empty('list',NF.t==='pending'?'No nominations to review':'No nominees yet','New nominations appear here.');
  return '<div class="tw"><table class="tbl"><thead><tr><th>Nominee</th><th>Event / category</th><th>Code</th><th>Votes</th><th>Status</th><th></th></tr></thead><tbody>'+list.map(function(n){var e=V.event(n.eventId)||{cats:[],title:'-'},c=e.cats.find(function(x){return x.id===n.catId});
   return '<tr><td><div class="tcell"><span class="avatar">'+(n.photo?'<img src="'+esc(n.photo)+'" alt="">':esc(V.initials(n.name)))+'</span><div><b>'+esc(n.name)+'</b>'+(n.nominator?'<div class="xs mut">By '+esc(n.nominator)+'</div>':'')+'</div></div></td><td class="sm">'+esc(e.title)+'<div class="xs mut">'+esc(c?c.name:'')+'</div></td><td>'+(n.code?'<b>'+esc(n.code)+'</b>':'<span class="xs mut">Auto on approval</span>')+'</td><td class="num">'+V.num(n.votes)+'</td><td>'+V.statusChip(n.status)+'</td><td><div class="acts">'
   +(n.status==='pending'?'<button class="btn p sm" data-act="nm-ok" data-id="'+n.id+'">'+I('check',14)+'Approve</button><button class="btn d sm" data-act="nm-no" data-id="'+n.id+'">Reject</button>':'')
   +(n.code?'<button class="iconbtn" data-act="nm-copy" data-c="'+esc(n.code)+'" aria-label="Copy code">'+I('copy',17)+'</button>':'')
   +'<button class="iconbtn" data-act="nm-del" data-id="'+n.id+'" aria-label="Remove nominee" style="color:var(--bad)">'+I('trash',17)+'</button></div></td></tr>'}).join('')+'</tbody></table></div>';
};
V.nomsView=function(u){
  NF={e:'all',t:'pending'};var evs=myEvents(u);
  return '<div class="toolbar"><div class="row wrap"><label class="inp" style="min-width:220px"><select data-change="nf-e" aria-label="Filter by event"><option value="all">All events</option>'+evs.map(function(e){return '<option value="'+e.id+'">'+esc(e.title)+'</option>'}).join('')+'</select>'+I('down',16)+'</label><div class="tabs" id="nftabs">'+[['pending','Pending'],['approved','Approved'],['rejected','Rejected'],['all','All']].map(function(x){return '<button class="'+(x[0]==='pending'?'on':'')+'" data-act="nf-t" data-t="'+x[0]+'">'+x[1]+'</button>'}).join('')+'</div></div><button class="btn p" data-act="nm-new">'+I('plus',17)+'Add nominee</button></div><div class="card" id="nmbox">'+V.nomsTable(u)+'</div>';
};
views.nominees=function(u){return V.nomsView(u)};
V.inputs['nf-e']=function(el){NF.e=el.value;V.$('#nmbox').innerHTML=V.nomsTable(V.me())};
V.actions['nf-t']=function(el){NF.t=el.dataset.t;V.$$('#nftabs button').forEach(function(b){b.classList.toggle('on',b===el)});V.$('#nmbox').innerHTML=V.nomsTable(V.me())};
V.actions['nm-ok']=function(el){var n=V.approveNominee(el.dataset.id);V.toast(n.name+' approved. Code '+n.code);V.rerender()};
V.actions['nm-no']=function(el){var n=V.nominee(el.dataset.id);n.status='rejected';V.log('Rejected nominee '+n.name);V.save();V.toast('Nomination rejected');V.rerender()};
V.actions['nm-copy']=function(el){V.copy(el.dataset.c,'Code '+el.dataset.c+' copied')};
V.actions['nm-del']=function(el){var n=V.nominee(el.dataset.id);V.confirm('Remove nominee?',n.name+' will be removed with their '+V.num(n.votes)+' votes.','Remove',function(){V.db.nominees=V.db.nominees.filter(function(x){return x.id!==n.id});V.log('Removed nominee '+n.name);V.save();V.toast('Nominee removed');V.rerender()},true)};
V.actions['nm-new']=function(){
  var u=V.me(),evs=myEvents(u);if(!evs.length)return V.toast('Create an event first','bad');
  var s=V.sheet(''),eid=evs[0].id,photo='';
  function draw(){var e=V.event(eid);s.set('<div class="row between"><h3>Add nominee</h3><button class="iconbtn" data-act="sheet-close" aria-label="Close">'+I('x',20)+'</button></div><p class="sm mut" style="margin:4px 0 12px">A unique nominee code is created automatically.</p><div class="stack">'
   +'<div class="field"><label for="ae">Event</label><label class="inp"><select id="ae">'+evs.map(function(x){return '<option value="'+x.id+'" '+(x.id===eid?'selected':'')+'>'+esc(x.title)+'</option>'}).join('')+'</select>'+I('down',16)+'</label></div>'
   +'<div class="field"><label for="ac">Category</label><label class="inp"><select id="ac">'+e.cats.map(function(c){return '<option value="'+c.id+'">'+esc(c.name)+'</option>'}).join('')+'</select>'+I('down',16)+'</label></div>'
   +'<div class="field"><label for="an">Nominee name</label><label class="inp">'+I('user',18)+'<input id="an" placeholder="Full name"></label></div><div class="field"><label for="ap">Phone (optional)</label><label class="inp">'+I('phone',18)+'<input id="ap" type="tel"></label></div>'
   +'<label class="upl" for="aph">'+(photo?'<img src="'+esc(photo)+'" alt="">':I('camera',26))+'<b>'+(photo?'Change photo':'Upload photo')+'</b></label><input id="aph" type="file" accept="image/*" hidden><div class="errtxt" id="aerr"></div><button class="btn p lg block" id="asv">Add nominee</button></div>');
   var g=function(i){return V.$('#'+i,s.body)};
   g('ae').onchange=function(){eid=this.value;draw()};
   g('aph').onchange=function(){var f=this.files[0];if(!f)return;V.imgData(f,480,.8).then(function(d){photo=d;var nm=g('an').value;draw();g('an').value=nm})};
   g('asv').onclick=function(){var nm=g('an').value.trim();if(nm.length<2)return g('aerr').textContent='Enter the nominee\'s name.';var n={id:V.uid('n'),eventId:eid,catId:g('ac').value,name:nm,phone:g('ap').value,photo:photo,bio:'',status:'approved',votes:0,created:Date.now()};n.code=V.genCode(V.event(eid));V.db.nominees.push(n);V.log('Added nominee '+nm+' ('+n.code+')');V.save();s.close();V.toast('Added. Code '+n.code);V.rerender()};
  }
  draw();
};

/* ---------- Organisers ---------- */
function canUser(a,t){if(a.id===t.id)return false;if(a.role==='superadmin')return true;if(a.role==='admin')return t.role==='organizer'||t.role==='finance';return false}
function userRow(u,x){
  return '<tr><td><div class="tcell">'+V.avatar(x)+'<div><b>'+esc(x.name)+'</b><div class="xs mut">'+esc(x.org||V.roleLabel[x.role])+'</div></div></div></td><td class="sm">'+esc(x.email)+'<div class="xs mut">'+esc(x.phone||'')+'</div></td><td>'+V.statusChip(x.status)+'</td><td class="sm mut">'+V.fmtDate(x.created,true)+'</td><td><div class="acts">'
  +(canUser(u,x)?(x.status==='pending'?'<button class="btn p sm" data-act="us-ok" data-id="'+x.id+'">'+I('check',14)+'Approve</button>':'')
   +(x.status==='active'?'<button class="btn g sm" data-act="us-susp" data-id="'+x.id+'">Suspend</button>':'')+(x.status==='suspended'?'<button class="btn g sm" data-act="us-ok" data-id="'+x.id+'">Reactivate</button>':'')
   +'<button class="iconbtn" data-act="us-reset" data-id="'+x.id+'" title="Reset password" aria-label="Reset password">'+I('key',18)+'</button>'
   +(x.status!=='terminated'?'<button class="iconbtn" data-act="us-term" data-id="'+x.id+'" title="Terminate dashboard" aria-label="Terminate account" style="color:var(--bad)">'+I('ban',18)+'</button>':'<button class="btn g sm" data-act="us-ok" data-id="'+x.id+'">Restore</button>'):'<span class="xs mut">No access</span>')+'</div></td></tr>';
}
function usersTable(u,list,empty){return list.length?'<div class="tw"><table class="tbl"><thead><tr><th>Account</th><th>Contact</th><th>Status</th><th>Joined</th><th></th></tr></thead><tbody>'+list.map(function(x){return userRow(u,x)}).join('')+'</tbody></table></div>':V.empty('users',empty)}
views.organizers=function(u){
  var l=V.db.users.filter(function(x){return x.role==='organizer'}).sort(function(a,b){return (a.status==='pending'?0:1)-(b.status==='pending'?0:1)});
  return '<div class="card">'+usersTable(u,l,'No organisers yet')+'</div>';
};
function setStatus(id,st,msg){var x=V.user(id);x.status=st;V.log(msg+': '+x.name);V.save();V.toast(msg);V.rerender()}
V.actions['us-ok']=function(el){setStatus(el.dataset.id,'active','Account activated')};
V.actions['us-susp']=function(el){setStatus(el.dataset.id,'suspended','Account suspended')};
V.actions['us-term']=function(el){var x=V.user(el.dataset.id);V.confirm('Terminate '+x.name+'?','Their dashboard access is removed immediately. You can restore it later.','Terminate',function(){setStatus(x.id,'terminated','Dashboard terminated')},true)};
V.actions['us-reset']=function(el){var x=V.user(el.dataset.id),t=tempPw();V.setPassword(x.id,t).then(function(){V.log('Reset password: '+x.name);var sh=V.sheet('<h3>Password reset</h3><p class="mut" style="margin:8px 0 14px">Share this temporary password with <b>'+esc(x.name)+'</b>. Ask them to change it after signing in.</p><div class="card flat center" style="background:var(--surface2)"><div class="b" style="font-size:26px;letter-spacing:.08em" id="tpw">'+t+'</div></div><div class="row" style="margin-top:16px"><button class="btn p grow" id="cpw">'+I('copy',16)+'Copy</button><button class="btn o" data-act="sheet-close">Done</button></div>');V.$('#cpw',sh.el).onclick=function(){V.copy(t,'Password copied')}})};

/* ---------- Team & accounts ---------- */
views.staff=function(u){
  var l=V.db.users.filter(function(x){return x.role!=='organizer'});
  return '<div class="toolbar"><p class="mut sm" style="max-width:520px">'+(u.role==='superadmin'?'Create and manage Super Admin, Admin and Finance accounts.':'You can manage Finance accounts. Only a Super Admin can manage Admin accounts.')+'</p><button class="btn p" data-act="us-new">'+I('userPlus',17)+'New account</button></div><div class="card">'+usersTable(u,l,'No team accounts')+'</div>';
};
V.actions['us-new']=function(){
  var u=V.me(),roles=u.role==='superadmin'?[['finance','Finance'],['admin','Admin'],['superadmin','Super Admin']]:[['finance','Finance']],pw=tempPw();
  var s=V.sheet('<div class="row between"><h3>New account</h3><button class="iconbtn" data-act="sheet-close" aria-label="Close">'+I('x',20)+'</button></div><div class="stack" style="margin-top:12px"><div class="field"><label for="nr">Role</label><label class="inp"><select id="nr">'+roles.map(function(r){return '<option value="'+r[0]+'">'+r[1]+'</option>'}).join('')+'</select>'+I('down',16)+'</label></div><div class="field"><label for="nn2">Full name</label><label class="inp">'+I('user',18)+'<input id="nn2"></label></div><div class="field"><label for="ne">Email or username</label><label class="inp">'+I('mail',18)+'<input id="ne" autocapitalize="none"></label></div><div class="field"><label for="nph">Phone</label><label class="inp">'+I('phone',18)+'<input id="nph" type="tel"></label></div><div class="field"><label for="npw">Temporary password</label><label class="inp">'+I('key',18)+'<input id="npw" value="'+pw+'"></label></div><div class="errtxt" id="nerr2"></div><button class="btn p lg block" id="nsv">Create account</button></div>');
  V.$('#nsv',s.el).onclick=function(){var g=function(i){return V.$('#'+i,s.el).value.trim()},er=V.$('#nerr2',s.el);
    if(g('nn2').length<2||g('ne').length<3)return er.textContent='Enter a name and an email or username.';if(g('npw').length<4)return er.textContent='Password must be at least 4 characters.';
    if(V.db.users.some(function(x){return x.username.toLowerCase()===g('ne').toLowerCase()||x.email.toLowerCase()===g('ne').toLowerCase()}))return er.textContent='That email or username is already used.';
    V.hash(g('npw')).then(function(h){V.db.users.push({id:V.uid('u'),username:g('ne').toLowerCase(),email:g('ne').toLowerCase(),name:g('nn2'),phone:g('nph'),role:g('nr'),status:'active',pass:h,created:Date.now()});V.log('Created '+g('nr')+' account: '+g('nn2'));V.save();s.close();V.toast('Account created');V.rerender()})};
};

/* ---------- Finance & payouts (approval workflow) ---------- */
V.payoutsTable=function(u,opts){
  opts=opts||{};var list=V.db.payouts.filter(function(p){return !opts.org||p.organizerId===opts.org}).sort(function(a,b){return b.ts-a.ts});
  if(!list.length)return V.empty('wallet','No payouts yet','Payout requests appear here.');
  return '<div class="tw"><table class="tbl"><thead><tr><th>Reference</th><th>Organiser</th><th>Amount</th><th>Approvals</th><th>Status</th><th></th></tr></thead><tbody>'+list.map(function(p){var o=V.user(p.organizerId)||{},ev=V.event(p.eventId);
   var both=p.approvals.superadmin&&p.approvals.admin;
   return '<tr><td><b>'+p.ref+'</b><div class="xs mut">'+esc(p.note||'')+'</div></td><td class="sm">'+esc(o.name||'-')+(ev?'<div class="xs mut">'+esc(ev.title)+'</div>':'')+'</td><td class="num"><b>'+V.money(p.amount)+'</b><div class="xs mut">'+esc(p.method)+'</div></td>'
   +'<td><div class="approv"><span class="apr '+(p.approvals.superadmin?'y':'')+'">'+I(p.approvals.superadmin?'check':'clock',12)+'Super Admin</span><span class="apr '+(p.approvals.admin?'y':'')+'">'+I(p.approvals.admin?'check':'clock',12)+'Admin</span></div></td><td>'+V.statusChip(p.status)+'</td><td><div class="acts">'
   +(p.status==='pending'&&(u.role==='superadmin'||u.role==='admin')&&!p.approvals[u.role]?'<button class="btn p sm" data-act="po-ok" data-id="'+p.id+'">'+I('check',14)+'Approve funds</button>':'')
   +(p.status==='pending'&&(u.role==='superadmin'||u.role==='admin')?'<button class="btn d sm" data-act="po-no" data-id="'+p.id+'">Reject</button>':'')
   +(p.status==='approved'&&(u.role==='finance'||u.role==='superadmin')?'<button class="btn a sm" data-act="po-pay" data-id="'+p.id+'">'+I('send',14)+'Mark as paid</button>':'')
   +(p.status==='pending'&&u.role==='finance'?'<span class="xs mut">Needs both approvals</span>':'')+'</div></td></tr>'}).join('')+'</tbody></table></div>';
};
views.finance=function(u){
  var s=V.sums();
  return '<div class="kpis">'+V.kpi('banknote','Gross revenue',V.money(s.gross))+V.kpi('percent','Commission earned',V.money(s.commission))+V.kpi('users','Owed to organisers',V.money(s.net))+V.kpi('send','Paid out',V.money(s.paid))+V.kpi('clock','Pending / approved',V.money(s.pending))+V.kpi('wallet','Available balance',V.money(s.available))+'</div>'
  +'<div class="card flat" style="background:var(--info-bg);border-color:transparent"><div class="row" style="gap:12px;align-items:flex-start">'+I('shield',22)+'<div class="sm"><b>Two-person rule.</b> No money moves until both a Super Admin and an Admin approve the payout. Finance can then mark it as paid.</div></div></div>'
  +'<div class="toolbar"><h3>Payout requests</h3><button class="btn p" data-act="po-new">'+I('plus',17)+'New payout</button></div><div class="card">'+V.payoutsTable(u)+'</div>';
};
V.actions['po-ok']=function(el){var u=V.me(),p=V.db.payouts.find(function(x){return x.id===el.dataset.id});p.approvals[u.role]=true;if(p.approvals.superadmin&&p.approvals.admin){p.status='approved';V.toast('Fully approved. Finance can now pay it.')}else V.toast('Your approval is recorded. Waiting for the other admin.');V.log('Approved payout '+p.ref+' as '+u.role);V.save();V.rerender()};
V.actions['po-no']=function(el){var p=V.db.payouts.find(function(x){return x.id===el.dataset.id});p.status='rejected';V.log('Rejected payout '+p.ref);V.save();V.toast('Payout rejected');V.rerender()};
V.actions['po-pay']=function(el){var p=V.db.payouts.find(function(x){return x.id===el.dataset.id});V.confirm('Mark as paid?',V.money(p.amount)+' to '+p.method+'. Confirm that the transfer has been sent.','Mark as paid',function(){p.status='paid';p.paidTs=Date.now();V.log('Paid out '+p.ref);V.save();V.toast('Payout marked as paid');V.rerender()})};
V.actions['po-new']=function(){
  var u=V.me(),orgs=u.role==='organizer'?[u]:V.db.users.filter(function(x){return x.role==='organizer'&&x.status==='active'});
  var s=V.sheet('');var oid=orgs[0]&&orgs[0].id;
  function draw(){var av=V.sumsFor(oid).available;s.set('<div class="row between"><h3>'+(u.role==='organizer'?'Request payout':'New payout')+'</h3><button class="iconbtn" data-act="sheet-close" aria-label="Close">'+I('x',20)+'</button></div><div class="stack" style="margin-top:12px">'
   +(u.role==='organizer'?'':'<div class="field"><label for="po1">Organiser</label><label class="inp"><select id="po1">'+orgs.map(function(o){return '<option value="'+o.id+'" '+(o.id===oid?'selected':'')+'>'+esc(o.name)+'</option>'}).join('')+'</select>'+I('down',16)+'</label></div>')
   +'<div class="card flat" style="background:var(--info-bg);border-color:transparent"><div class="xs mut b">Available balance</div><div class="b num" style="font-size:24px">'+V.money(av)+'</div></div>'
   +'<div class="field"><label for="po2">Amount (GH₵)</label><label class="inp"><input id="po2" type="number" min="1" max="'+Math.floor(av)+'" step="0.01"></label></div><div class="field"><label for="po3">Send to (Mobile Money or bank)</label><label class="inp">'+I('phone',18)+'<input id="po3" value="MTN MoMo '+esc((V.user(oid)||{}).phone||'')+'"></label></div><div class="field"><label for="po4">Note</label><label class="inp"><input id="po4" placeholder="What is this payout for?"></label></div><div class="errtxt" id="poe"></div><button class="btn p lg block" id="posv">Submit for approval</button></div>');
   var sel=V.$('#po1',s.body);if(sel)sel.onchange=function(){oid=this.value;draw()};
   V.$('#posv',s.body).onclick=function(){var a=parseFloat(V.$('#po2',s.body).value),er=V.$('#poe',s.body);if(!(a>0))return er.textContent='Enter an amount.';if(a>av)return er.textContent='That is more than the available balance.';
    var p={id:V.uid('p'),ref:V.ref('PO'),organizerId:oid,amount:a,status:'pending',requestedBy:u.id,approvals:{superadmin:u.role==='superadmin',admin:u.role==='admin'},method:V.$('#po3',s.body).value,note:V.$('#po4',s.body).value,ts:Date.now()};V.db.payouts.unshift(p);V.log('Payout request '+p.ref+' '+V.money(a));V.save();s.close();V.toast('Submitted. Needs Super Admin and Admin approval.');V.rerender()};
  }
  if(!oid)return V.toast('No active organisers','bad');draw();
};

/* ---------- Transactions / Audit / Profile ---------- */
views.transactions=function(){return V.txView()};
views.audit=function(){
  return '<div class="card">'+(V.db.audit.length?'<div class="tw"><table class="tbl"><thead><tr><th>When</th><th>Who</th><th>Action</th></tr></thead><tbody>'+V.db.audit.slice(0,120).map(function(a){return '<tr><td class="sm mut" style="white-space:nowrap">'+V.fmtTime(a.ts)+'</td><td class="sm"><b>'+esc(a.actor)+'</b></td><td class="sm">'+esc(a.msg)+'</td></tr>'}).join('')+'</tbody></table></div>':V.empty('history','No activity yet'))+'</div>';
};
views.profile=function(u){return V.profileView(u)};

/* ---------- Website & content ---------- */
views.website=function(u){
  var s=V.db.settings,sl=s.hero||[];
  return {html:'<div class="card"><div class="row between wrap" style="margin-bottom:6px"><div><h3>Home background</h3><p class="sm mut">Videos and pictures play behind the home page as a slideshow. Add, reorder or remove them any time.</p></div><button class="btn p" data-act="hero-add">'+I('plus',17)+'Add media</button></div><div class="stack" id="herolist" style="margin-top:12px">'
   +(sl.length?sl.map(function(h,i){return '<div class="media-item"><div class="th" data-th="'+i+'">'+(h.type==='image'&&h.src?'<img src="'+esc(h.src)+'" alt="">':h.type==='video'&&h.src?'<video src="'+esc(h.src)+'" muted preload="metadata"></video>':h.type==='youtube'?'<img src="https://img.youtube.com/vi/'+esc(h.yt)+'/hqdefault.jpg" alt="">':I(h.type==='image'?'image':'video',22))+'</div><div class="grow"><b class="sm">'+esc(h.title||'(no caption)')+'</b><div class="xs mut">'+({video:'Video',image:'Picture',youtube:'YouTube video'}[h.type])+(h.sub?' · '+esc(h.sub.slice(0,50)):'')+'</div></div><div class="row" style="gap:2px"><button class="iconbtn" data-act="hero-up" data-i="'+i+'" aria-label="Move up" '+(i===0?'disabled style="opacity:.3"':'')+'>'+I('up',18)+'</button><button class="iconbtn" data-act="hero-dn" data-i="'+i+'" aria-label="Move down" '+(i===sl.length-1?'disabled style="opacity:.3"':'')+'>'+I('down',18)+'</button><button class="iconbtn" data-act="hero-edit" data-i="'+i+'" aria-label="Edit caption">'+I('edit',18)+'</button><button class="iconbtn" data-act="hero-del" data-i="'+i+'" aria-label="Remove" style="color:var(--bad)">'+I('trash',18)+'</button></div></div>'}).join(''):V.empty('film','No background media','Add a video or picture for the home page.'))+'</div></div>'
   +'<form class="card stack" data-form="site"><h3>Contacts & brand</h3><div class="grid2"><div class="field"><label for="s1">WhatsApp vote number</label><label class="inp">'+I('whatsapp',18)+'<input id="s1" type="tel" value="'+esc(s.whatsapp)+'"></label><span class="hint">Used for all WhatsApp voting links and the automatic message.</span></div><div class="field"><label for="s2">Brand name</label><label class="inp"><input id="s2" value="'+esc(s.brand)+'"></label></div></div>'
   +'<div class="grid2"><div class="field"><label for="s3">Phone numbers (one per line)</label><div class="inp ta"><textarea id="s3">'+esc(s.phones.join('\n'))+'</textarea></div></div><div class="field"><label for="s4">Email addresses (one per line)</label><div class="inp ta"><textarea id="s4">'+esc(s.emails.join('\n'))+'</textarea></div></div></div>'
   +'<div class="field"><label for="s5">Tagline</label><label class="inp"><input id="s5" value="'+esc(s.tagline)+'"></label></div>'
   +'<div class="grid2"><div class="field"><label for="s6">Vote bundles (comma separated)</label><label class="inp"><input id="s6" value="'+esc(s.voteBundles.join(', '))+'"></label></div><div class="field"><label for="s7">Platform commission (%)</label><label class="inp"><input id="s7" type="number" min="0" max="50" step="0.5" value="'+s.commission+'" '+(u.role==='superadmin'?'':'disabled')+'></label>'+(u.role==='superadmin'?'':'<span class="hint">Only a Super Admin can change commission.</span>')+'</div></div>'
   +'<div class="row between card flat"><div><b class="sm">Show captions on the home background</b></div><button type="button" class="switch'+(s.showHeroText!==false?' on':'')+'" id="s8" role="switch" aria-label="Show captions"></button></div>'
   +'<div class="row between card flat"><div><b class="sm">Allow new organiser sign-ups</b></div><button type="button" class="switch'+(s.allowSignups?' on':'')+'" id="s9" role="switch" aria-label="Allow sign-ups"></button></div>'
   +'<button class="btn p" type="submit" style="align-self:flex-start">Save changes</button></form>',
   mount:function(root){V.$$('#s8,#s9',root).forEach(function(b){b.onclick=function(){b.classList.toggle('on')}});V.$$('[data-th]',root).forEach(function(el){var h=sl[+el.dataset.th];if(h.mediaId){V.media.url(h.mediaId).then(function(u){if(u)el.innerHTML=h.type==='image'?'<img src="'+u+'" alt="">':'<video src="'+u+'" muted preload="metadata"></video>'})}})}};
};
V.forms.site=function(){
  var s=V.db.settings,g=function(i){return V.$('#'+i).value.trim()},lines=function(i){return g(i).split('\n').map(function(x){return x.trim()}).filter(Boolean)};
  var b=g('s6').split(',').map(function(x){return parseInt(x)}).filter(function(x){return x>0});
  if(!/^(\+?233|0)\d{9}$/.test(g('s1').replace(/\s/g,'')))return V.toast('Enter a valid WhatsApp number','bad');
  s.whatsapp=g('s1').replace(/\s/g,'');s.brand=g('s2')||'Votongy';s.phones=lines('s3');s.emails=lines('s4');s.tagline=g('s5');if(b.length)s.voteBundles=b;if(!V.$('#s7').disabled)s.commission=parseFloat(g('s7'))||0;s.showHeroText=V.$('#s8').classList.contains('on');s.allowSignups=V.$('#s9').classList.contains('on');
  V.log('Updated website settings');V.save();V.toast('Website updated');V.rerender();
};
function moveHero(i,d){var a=V.db.settings.hero,j=i+d;if(j<0||j>=a.length)return;var t=a[i];a[i]=a[j];a[j]=t;V.save();V.rerender()}
V.actions['hero-up']=function(el){moveHero(+el.dataset.i,-1)};V.actions['hero-dn']=function(el){moveHero(+el.dataset.i,1)};
V.actions['hero-del']=function(el){var i=+el.dataset.i,h=V.db.settings.hero[i];V.confirm('Remove this media?','It will disappear from the home page.','Remove',function(){if(h.mediaId)V.media.del(h.mediaId);V.db.settings.hero.splice(i,1);V.log('Removed home media');V.save();V.toast('Removed');V.rerender()},true)};
V.actions['hero-edit']=function(el){var i=+el.dataset.i,h=V.db.settings.hero[i];var s=V.sheet('<h3>Caption</h3><div class="stack" style="margin-top:12px"><div class="field"><label for="hc1">Headline</label><label class="inp"><input id="hc1" value="'+esc(h.title||'')+'"></label></div><div class="field"><label for="hc2">Sub text</label><label class="inp"><input id="hc2" value="'+esc(h.sub||'')+'"></label></div><button class="btn p block" id="hcs">Save</button></div>');V.$('#hcs',s.el).onclick=function(){h.title=V.$('#hc1',s.el).value;h.sub=V.$('#hc2',s.el).value;V.save();s.close();V.toast('Caption saved');V.rerender()}};
V.actions['hero-add']=function(){
  var mode='file';var s=V.sheet('');
  function draw(){s.set('<div class="row between"><h3>Add background media</h3><button class="iconbtn" data-act="sheet-close" aria-label="Close">'+I('x',20)+'</button></div><div class="tabs" style="margin:12px 0" id="hm"><button class="'+(mode==='file'?'on':'')+'" data-m="file">Upload file</button><button class="'+(mode==='link'?'on':'')+'" data-m="link">YouTube or link</button></div><div class="stack">'
   +(mode==='file'?'<label class="upl" for="hf">'+I('upload',28)+'<b id="hfn">Choose a picture or video</b><span class="xs">JPG, PNG, WebP, MP4 or WebM. Short looping clips (under 20 MB) work best.</span></label><input id="hf" type="file" accept="image/*,video/mp4,video/webm" hidden>'
   :'<div class="field"><label for="hl">YouTube link or direct video / image link</label><label class="inp">'+I('link',18)+'<input id="hl" placeholder="https://youtu.be/..." autocapitalize="none"></label><span class="hint">YouTube plays muted and looping behind the page.</span></div>')
   +'<div class="field"><label for="ht">Headline (optional)</label><label class="inp"><input id="ht" placeholder="Shown over the media"></label></div><div class="field"><label for="hs">Sub text (optional)</label><label class="inp"><input id="hs"></label></div><div class="errtxt" id="her"></div><button class="btn p lg block" id="hsv">Add to home page</button></div>');
   V.$$('#hm button',s.body).forEach(function(b){b.onclick=function(){mode=b.dataset.m;draw()}});
   var f=V.$('#hf',s.body);if(f)f.onchange=function(){V.$('#hfn',s.body).textContent=f.files[0]?f.files[0].name:'Choose a picture or video'};
   V.$('#hsv',s.body).onclick=function(){
    var er=V.$('#her',s.body),title=V.$('#ht',s.body).value,sub=V.$('#hs',s.body).value,slide={id:V.uid('h'),title:title,sub:sub};
    function done(){V.db.settings.hero.push(slide);V.log('Added home media');if(V.save()){s.close();V.toast('Added to the home page');V.rerender()}}
    if(mode==='file'){var file=f.files[0];if(!file)return er.textContent='Choose a file first.';if(file.size>60*1024*1024)return er.textContent='File is too large. Keep it under 60 MB.';
      var vid=/^video\//.test(file.type);slide.type=vid?'video':'image';V.$('#hsv',s.body).disabled=true;V.media.put(file).then(function(id){slide.mediaId=id;done()}).catch(function(){er.textContent='Could not store this file in your browser.'})}
    else{var l=V.$('#hl',s.body).value.trim(),y=V.ytId(l);if(!l)return er.textContent='Paste a link.';if(y){slide.type='youtube';slide.yt=y}else if(/\.(mp4|webm)(\?|$)/i.test(l)){slide.type='video';slide.src=l}else if(/\.(jpe?g|png|webp|gif)(\?|$)/i.test(l)){slide.type='image';slide.src=l}else return er.textContent='Use a YouTube link or a link ending in .mp4, .webm, .jpg or .png.';done()}
   };
  }
  draw();
};

/* ---------- System (Super Admin only) ---------- */
views.system=function(u){
  var s=V.db.settings,size=0;try{size=(localStorage.getItem('votongy.db.v3')||'').length}catch(e){}
  return '<div class="kpis">'+V.kpi('database','Data stored',(size/1024).toFixed(0)+' KB')+V.kpi('users','Accounts',V.db.users.length)+V.kpi('receipt','Transactions',V.db.tx.length)+V.kpi('server','Mode','Demo')+'</div>'
  +'<div class="card stack"><div class="row between"><div><h3>Maintenance mode</h3><p class="sm mut">Pauses the public site and all voting for visitors. Staff can still sign in.</p></div><button class="switch'+(s.maintenance?' on':'')+'" data-act="maint" role="switch" aria-checked="'+!!s.maintenance+'" aria-label="Maintenance mode"></button></div></div>'
  +'<div class="card stack"><h3>Backup & restore</h3><p class="sm mut">Download all site data as a file, or restore from a backup.</p><div class="row wrap"><button class="btn p" data-act="backup">'+I('download',17)+'Download backup</button><label class="btn o" for="rst">'+I('upload',17)+'Restore backup</label><input id="rst" type="file" accept="application/json" hidden data-change="restore"></div></div>'
  +'<div class="card stack danger"><h3 style="color:var(--bad)">Danger zone</h3><p class="sm mut">Resets the whole site to the demo data. This cannot be undone.</p><button class="btn d" data-act="resetdemo" style="align-self:flex-start">'+I('refresh',17)+'Reset to demo data</button></div>';
};
V.actions.maint=function(el){var s=V.db.settings;s.maintenance=!s.maintenance;V.log('Maintenance '+(s.maintenance?'on':'off'));V.save();V.toast('Maintenance '+(s.maintenance?'enabled':'disabled'));V.rerender()};
V.actions.backup=function(){V.download('votongy-backup-'+new Date().toISOString().slice(0,10)+'.json',JSON.stringify(V.db,null,1),'application/json')};
V.inputs.restore=function(el){var f=el.files[0];if(!f)return;var r=new FileReader();r.onload=function(){try{var d=JSON.parse(r.result);if(!d.settings||!d.users||!d.events)throw 0;V.confirm('Restore this backup?','Current data will be replaced.','Restore',function(){V.db=d;V.save();V.toast('Backup restored');V.refreshHeader();V.rerender()})}catch(e){V.toast('That is not a valid backup file','bad')}};r.readAsText(f)};
V.actions.resetdemo=function(){V.confirm('Reset everything?','All events, accounts and settings return to the demo data.','Reset',function(){V.resetDemo().then(function(){V.logout();V.toast('Demo data restored');V.go('home')})},true)};
})();
