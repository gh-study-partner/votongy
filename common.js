(function(){
var V=window.V,esc=V.esc,I=V.icon;
V.dashViews={};  // role -> {section: fn(user,arg) -> html | {html,mount}}
var NAV={
 superadmin:[['overview','dashboard','Overview'],['events','calendar','Events & votes'],['nominees','list','Nominations'],['organizers','building','Organisers'],['finance','wallet','Finance & payouts'],['transactions','receipt','Transactions'],['website','globe','Website & content'],['staff','users','Team & accounts'],['system','server','System'],['audit','history','Audit log'],['profile','user','My profile']],
 organizer:[['overview','dashboard','Overview'],['events','calendar','My events'],['nominees','list','Nominations'],['earnings','wallet','Earnings & payouts'],['profile','user','My profile']],
 finance:[['overview','dashboard','Overview'],['payouts','banknote','Payouts'],['transactions','receipt','Transactions'],['profile','user','My profile']]
};
NAV.admin=NAV.superadmin.filter(function(n){return n[0]!=='system'});
V.greeting=function(){var h=new Date().getHours();return h<12?'Good morning':h<17?'Good afternoon':'Good evening'};
V.roleLabel={superadmin:'Super Admin',admin:'Admin',organizer:'Organiser',finance:'Finance'};
function ago(ts){var m=Math.round((Date.now()-ts)/60000);if(m<1)return 'just now';if(m<60)return m+'m ago';var h=Math.round(m/60);if(h<24)return h+'h ago';return Math.round(h/24)+'d ago'}
V.ago=ago;
V.statusChip=function(s){var m={approved:'ok',active:'ok',paid:'ok',success:'ok',live:'ok',pending:'warn',paused:'warn',upcoming:'',suspended:'warn',rejected:'bad',terminated:'bad',ended:'',draft:''};return '<span class="chip '+(m[s]||'')+'">'+esc(V.stateLabel[s]||s.charAt(0).toUpperCase()+s.slice(1))+'</span>'};
V.kpi=function(icon,label,val,delta){return '<div class="kpi"><div class="k"><span class="ico">'+I(icon,16)+'</span>'+label+'</div><div class="v num">'+val+'</div>'+(delta?'<div class="d">'+delta+'</div>':'')+'</div>'};
V.card=function(title,body,right){return '<section class="card"><div class="row between" style="margin-bottom:12px"><h3>'+title+'</h3>'+(right||'')+'</div>'+body+'</section>'};

V.route('dash',function(arg){
  var u=V.me();
  if(!u){setTimeout(function(){V.go('login')});return ''}
  var sec=arg||'overview',role=u.role,nav=NAV[role],sub='';
  var i=sec.indexOf('-');if(i>0){sub=sec.slice(i+1);sec=sec.slice(0,i)}
  if(!nav.some(function(n){return n[0]===sec}))sec='overview';
  var views=V.dashViews[role]||{},fn=views[sec];
  var gated=role==='organizer'&&u.status!=='active'&&sec!=='profile';
  var out=gated?gatedHtml(u):(fn?fn(u,sub):'');
  var body=(out&&out.html)||out||'';
  var title=(nav.filter(function(n){return n[0]===sec})[0]||[])[2];
  var pend=0;if(role==='superadmin'||role==='admin'){pend=V.db.users.filter(function(x){return x.status==='pending'}).length+V.db.events.filter(function(e){return e.status==='pending'}).length+V.db.nominees.filter(function(n){return n.status==='pending'}).length}
  var html='<div class="dash"><aside class="side" id="side"><div class="brand"><a href="#home"><img src="assets/logo.png" alt="Votongy"></a></div><span class="chip role" style="margin-bottom:8px">'+V.roleLabel[role]+'</span>'
   +nav.map(function(n){var c=n[0]==='nominees'&&pend?'<span class="cnt">'+V.db.nominees.filter(function(x){return x.status==='pending'}).length+'</span>':'';return '<a class="nl'+(n[0]===sec?' on':'')+'" href="#dash-'+n[0]+'">'+I(n[1],19)+n[2]+c+'</a>'}).join('')
   +'<div class="sp"></div><hr><a class="nl" href="#home">'+I('globe',19)+'View public site</a><a class="nl" href="javascript:void 0" data-act="logout">'+I('logout',19)+'Sign out</a></aside><div class="dnav-scrim" id="dscrim" data-act="dnav"></div>'
   +'<div class="main"><div class="topbar"><button class="iconbtn menu-btn" data-act="dnav" aria-label="Open navigation">'+I('menu',22)+'</button><h1 class="grow">'+esc(title||'')+'</h1>'+(pend&&(role==='superadmin'||role==='admin')?'<a class="chip warn" href="#dash-nominees" style="height:32px">'+I('bell',14)+pend+' to review</a>':'')+'<a class="me" href="#dash-profile">'+V.avatar(u)+'<span class="nm sm b">'+esc(u.name.split(' ')[0])+'</span></a></div><div class="dbody" id="dbody">'+body+'</div></div></div>';
  return {html:html,mount:function(root){if(out&&out.mount)out.mount(root);window.scrollTo(0,0)}};
});
function gatedHtml(u){
  var m={pending:['clock','Your account is awaiting approval','Our team reviews new organisers within 24 hours. You will get access to your dashboard as soon as you are approved.'],suspended:['ban','Your account is suspended','Contact support to restore access.']}[u.status];
  return '<div class="card" style="max-width:560px;margin:30px auto;text-align:center">'+V.empty(m[0],m[1],m[2],'<div class="row" style="justify-content:center;flex-wrap:wrap"><a class="btn wa" target="_blank" rel="noopener" href="'+V.waLink('Hello Votongy, I signed up as an organiser ('+u.email+'). Please approve my account.')+'">'+I('whatsapp',18)+'Message support</a><a class="btn o" href="tel:+'+V.intl(V.db.settings.phones[0])+'">'+I('phone',18)+'Call us</a></div>')+'</div>';
}
V.actions.dnav=function(){V.$('#side').classList.toggle('open');V.$('#dscrim').classList.toggle('on')};
V.actions.logout=function(){V.logout();V.refreshHeader();V.toast('Signed out');V.go('home')};

/* ---------- shared: profile ---------- */
function profile(u){
  return '<div class="greet"><h2>'+V.greeting()+', '+esc(u.name.split(' ')[0])+'</h2><p>'+V.roleLabel[u.role]+' · '+esc(u.email)+'</p></div>'
  +'<div class="split"><form class="card stack" data-form="profile"><h3>Your details</h3><div class="row" style="gap:18px"><div class="profile-pic">'+V.avatar(u)+'<label for="pfp" aria-label="Upload profile picture">'+I('camera',16)+'</label><input id="pfp" type="file" accept="image/*" hidden data-change="pfp"></div><div class="sm mut">Upload a clear photo. It shows in your dashboard and header.</div></div>'
  +'<div class="field"><label for="pn">Full name</label><label class="inp">'+I('user',18)+'<input id="pn" value="'+esc(u.name)+'"></label></div><div class="field"><label for="pp">Phone</label><label class="inp">'+I('phone',18)+'<input id="pp" type="tel" value="'+esc(u.phone||'')+'"></label></div>'
  +(u.role==='organizer'?'<div class="field"><label for="po">Organisation</label><label class="inp">'+I('building',18)+'<input id="po" value="'+esc(u.org||'')+'"></label></div>':'')
  +'<div class="field"><label>Email / username</label><div class="inp" style="opacity:.7">'+I('mail',18)+'<span>'+esc(u.email)+'</span></div></div><button class="btn p" type="submit" style="align-self:flex-start">Save changes</button></form>'
  +'<form class="card stack" data-form="chpw" style="align-self:start"><h3>Change password</h3><div class="field"><label for="op">Current password</label><label class="inp">'+I('lock',18)+'<input id="op" type="password" autocomplete="current-password"></label></div><div class="field"><label for="np1">New password</label><label class="inp">'+I('key',18)+'<input id="np1" type="password" autocomplete="new-password"></label></div><div class="errtxt" id="pwerr"></div><button class="btn p" type="submit" style="align-self:flex-start">Update password</button></form></div>';
}
V.profileView=profile;
V.forms.profile=function(){var u=V.me();u.name=V.$('#pn').value.trim()||u.name;u.phone=V.$('#pp').value.trim();var o=V.$('#po');if(o)u.org=o.value.trim();V.log('Updated profile');V.save();V.toast('Profile saved');V.rerender()};
V.inputs.pfp=function(el){var f=el.files[0];if(!f)return;V.imgData(f,256,.85).then(function(d){var u=V.me();u.avatar=d;if(V.save()){V.refreshHeader();V.toast('Profile picture updated');V.rerender()}})};
V.forms.chpw=function(){var u=V.me(),er=V.$('#pwerr'),o=V.$('#op').value,n=V.$('#np1').value;V.hash(o).then(function(h){if(h!==u.pass)return er.textContent='Current password is incorrect.';if(n.length<4)return er.textContent='New password must be at least 4 characters.';V.setPassword(u.id,n).then(function(){V.log('Changed password');V.toast('Password updated');V.$('#op').value='';V.$('#np1').value=''})})};

/* ---------- shared: transactions ---------- */
var TF={t:'all',q:''};
V.txView=function(scope){
  var evIds=scope?V.db.events.filter(function(e){return e.organizerId===scope}).map(function(e){return e.id}):null;
  function rows(){return V.db.tx.filter(function(t){return (!evIds||evIds.indexOf(t.eventId)>-1)&&(TF.t==='all'||t.type===TF.t)&&(!TF.q||(t.ref+' '+t.phone+' '+(V.event(t.eventId)||{}).title).toLowerCase().indexOf(TF.q.toLowerCase())>-1)})}
  function table(){var r=rows().slice(0,150);if(!r.length)return V.empty('receipt','No transactions','Nothing matches this filter.');
    return '<div class="tw"><table class="tbl"><thead><tr><th>Reference</th><th>Type</th><th>Event</th><th>Detail</th><th>Method</th><th>Amount</th><th>When</th></tr></thead><tbody>'+r.map(function(t){var e=V.event(t.eventId)||{title:'-'},n=t.nomineeId&&V.nominee(t.nomineeId);return '<tr><td><b>'+t.ref+'</b></td><td>'+(t.type==='vote'?'<span class="chip">Vote</span>':'<span class="chip warn">Ticket</span>')+'</td><td>'+esc(e.title)+'</td><td>'+(n?esc(n.name)+' · '+t.qty+' votes':t.qty+' ticket(s)')+'</td><td>'+esc(t.network)+'</td><td class="num"><b>'+V.money(t.amount)+'</b></td><td class="sm mut">'+ago(t.ts)+'</td></tr>'}).join('')+'</tbody></table></div>'}
  V._txTable=table;V._txRows=rows;
  return '<div class="toolbar"><label class="inp">'+I('search',17)+'<input placeholder="Search reference, phone or event" data-input="txq"></label><div class="row"><div class="tabs">'+[['all','All'],['vote','Votes'],['ticket','Tickets']].map(function(x){return '<button class="'+(TF.t===x[0]?'on':'')+'" data-act="txf" data-t="'+x[0]+'">'+x[1]+'</button>'}).join('')+'</div><button class="btn o sm" data-act="txcsv">'+I('download',15)+'Export CSV</button></div></div><div class="card" id="txbox">'+table()+'</div>';
};
V.inputs.txq=function(el){TF.q=el.value;V.$('#txbox').innerHTML=V._txTable()};
V.actions.txf=function(el){TF.t=el.dataset.t;V.$$('.tabs button').forEach(function(b){b.classList.toggle('on',b===el)});V.$('#txbox').innerHTML=V._txTable()};
V.actions.txcsv=function(){var r=V._txRows();V.download('votongy-transactions.csv',V.csv([['Reference','Type','Event','Qty','Amount GHS','Method','Phone','Date']].concat(r.map(function(t){return [t.ref,t.type,(V.event(t.eventId)||{}).title,t.qty,t.amount,t.network,t.phone,new Date(t.ts).toISOString()]}))),'text/csv')};

/* ---------- shared: event form (create/edit) ---------- */
function dtl(ts){var d=new Date(ts-new Date(ts).getTimezoneOffset()*60000);return d.toISOString().slice(0,16)}
V.eventForm=function(u,ev){
  var staff=u.role==='superadmin'||u.role==='admin',isNew=!ev;
  if(ev)ev=JSON.parse(JSON.stringify(ev));
  ev=ev||{title:'',venue:'',desc:'',start:Date.now(),end:Date.now()+30*86400000,price:V.db.settings.pricePerVote,nominationOpen:true,showResults:true,cats:[{name:'Category 1'}],grad:Math.floor(Math.random()*6)};
  var orgs=V.db.users.filter(function(x){return x.role==='organizer'&&x.status==='active'});
  var s=V.sheet('',{wide:true});
  var flyer=ev.flyerImg||'';
  function draw(){
   s.set('<div class="row between"><h3>'+(isNew?'Create event':'Edit event')+'</h3><button class="iconbtn" data-act="sheet-close" aria-label="Close">'+I('x',20)+'</button></div><form class="stack" id="evf" style="margin-top:12px" novalidate>'
   +'<div class="field"><label for="et">Event title</label><label class="inp"><input id="et" value="'+esc(ev.title)+'" placeholder="e.g. Campus Excellence Awards 2027"></label></div>'
   +(staff&&isNew?'<div class="field"><label for="eo">Organiser</label><label class="inp"><select id="eo">'+orgs.map(function(o){return '<option value="'+o.id+'">'+esc(o.name+(o.org?' · '+o.org:''))+'</option>'}).join('')+'</select>'+I('down',16)+'</label></div>':'')
   +'<div class="field"><label for="ev">Venue</label><label class="inp">'+I('pin',18)+'<input id="ev" value="'+esc(ev.venue)+'" placeholder="Where is it happening?"></label></div>'
   +'<div class="field"><label for="ed">Description</label><div class="inp ta"><textarea id="ed" placeholder="Tell voters what this event is about">'+esc(ev.desc)+'</textarea></div></div>'
   +'<div class="grid2"><div class="field"><label for="es">Voting opens</label><label class="inp"><input id="es" type="datetime-local" value="'+dtl(ev.start)+'"></label></div><div class="field"><label for="ee">Voting closes</label><label class="inp"><input id="ee" type="datetime-local" value="'+dtl(ev.end)+'"></label></div></div>'
   +'<div class="grid2"><div class="field"><label for="ep">Price per vote (GH₵)</label><label class="inp"><input id="ep" type="number" step="0.1" min="0.1" value="'+ev.price+'"></label></div><div class="field"><label for="et2">Ticket price (GH₵, optional)</label><label class="inp"><input id="et2" type="number" step="1" min="0" value="'+(ev.ticket?ev.ticket.price:'')+'" placeholder="Leave empty for no tickets"></label></div></div>'
   +'<div class="field"><label for="ec">Categories (one per line)</label><div class="inp ta"><textarea id="ec" placeholder="Best Lecturer&#10;Student Leader">'+esc(ev.cats.map(function(c){return c.name}).join('\n'))+'</textarea></div></div>'
   +'<label class="upl" for="ef">'+(flyer?'<img src="'+esc(flyer)+'" alt="Flyer preview">':I('image',28))+'<b>'+(flyer?'Change flyer':'Upload flyer')+'</b><span class="xs">Portrait or landscape image. Optional: we make one if empty.</span></label><input id="ef" type="file" accept="image/*" hidden>'
   +'<div class="row between card flat"><div><b class="sm">Accept nominations</b><div class="xs mut">Let the public file nominees.</div></div><button type="button" class="switch'+(ev.nominationOpen?' on':'')+'" id="enom" role="switch" aria-checked="'+!!ev.nominationOpen+'" aria-label="Accept nominations"></button></div>'
   +'<div class="row between card flat"><div><b class="sm">Show live results</b><div class="xs mut">Hide vote counts until voting ends.</div></div><button type="button" class="switch'+(ev.showResults?' on':'')+'" id="eres" role="switch" aria-checked="'+!!ev.showResults+'" aria-label="Show live results"></button></div>'
   +'<div class="errtxt" id="eerr"></div><button class="btn p lg block" type="submit">'+(isNew?(staff?'Create event':'Submit for approval'):'Save changes')+'</button></form>');
   var g=function(i){return V.$('#'+i,s.body)};
   ['enom','eres'].forEach(function(id){g(id).onclick=function(){this.classList.toggle('on');this.setAttribute('aria-checked',this.classList.contains('on'))}});
   g('ef').onchange=function(){var f=this.files[0];if(!f)return;keep();V.imgData(f,900,.8).then(function(d){flyer=d;draw()})};
   function keep(){ev.title=g('et').value;ev.venue=g('ev').value;ev.desc=g('ed').value;ev.price=parseFloat(g('ep').value)||1;var s1=new Date(g('es').value).getTime(),e1=new Date(g('ee').value).getTime();if(s1)ev.start=s1;if(e1)ev.end=e1;var t2=g('et2').value;ev.ticket=t2!==''?{price:parseFloat(t2),total:ev.ticket?ev.ticket.total:500}:null;ev.cats=g('ec').value.split('\n').map(function(x){return x.trim()}).filter(Boolean).map(function(n){return {name:n}});ev.nominationOpen=g('enom').classList.contains('on');ev.showResults=g('eres').classList.contains('on')}
   V.$('#evf',s.body).onsubmit=function(e){e.preventDefault();keep();var er=g('eerr');
    if(ev.title.trim().length<3)return er.textContent='Give the event a title.';if(!ev.cats.length)return er.textContent='Add at least one category.';if(ev.end<=ev.start)return er.textContent='Voting must close after it opens.';
    var oid=staff&&isNew?g('eo')&&g('eo').value:u.id;
    if(isNew){var e2={id:V.uid('ev'),slug:'',organizerId:oid||u.id,title:ev.title.trim(),venue:ev.venue.trim()||'To be announced',desc:ev.desc.trim()||'No description yet.',start:ev.start,end:ev.end,price:ev.price,ticket:ev.ticket,nominationOpen:ev.nominationOpen,showResults:ev.showResults,grad:ev.grad,flyerImg:flyer,status:staff?'approved':'pending',created:Date.now()};
      e2.slug=V.slug(e2.title);while(V.db.events.some(function(x){return x.slug===e2.slug}))e2.slug+='-'+Math.floor(Math.random()*90+10);
      e2.prefix=V.uniquePrefix(e2.title);e2.cats=ev.cats.map(function(c){return {id:V.uid('c'),name:c.name}});V.db.events.push(e2);V.log('Created event '+e2.title);}
    else{var o=V.event(ev.id);o.title=ev.title.trim();o.venue=ev.venue.trim();o.desc=ev.desc.trim();o.start=ev.start;o.end=ev.end;o.price=ev.price;o.ticket=ev.ticket;o.nominationOpen=ev.nominationOpen;o.showResults=ev.showResults;o.flyerImg=flyer;
      ev.cats.forEach(function(c){if(!o.cats.some(function(x){return x.name===c.name}))o.cats.push({id:V.uid('c'),name:c.name})});V.log('Edited event '+o.title)}
    if(V.save()){s.close();V.toast(isNew?(staff?'Event created':'Submitted for approval'):'Event updated');V.rerender()}};
  }
  draw();
};
})();
