/* Votongy data layer.
   DEMO MODE: everything lives in this browser (localStorage + IndexedDB for media).
   All reads/writes go through V.db / V.save() / V.api so a real backend (Supabase etc.)
   can replace this file later without touching the screens. */
(function(){
window.V=window.V||{};
var KEY='votongy.db.v3', SKEY='votongy.session.v3';
var $now=function(){return Date.now()};
var day=86400000;

/* ---------- helpers ---------- */
V.uid=function(p){return (p||'id')+'_'+Math.random().toString(36).slice(2,9)+Date.now().toString(36).slice(-3)};
V.hash=function(s){
  try{ if(window.crypto&&crypto.subtle){ return crypto.subtle.digest('SHA-256',new TextEncoder().encode('votongy:'+s)).then(function(b){return Array.from(new Uint8Array(b)).map(function(x){return x.toString(16).padStart(2,'0')}).join('')}) } }catch(e){}
  var h=5381;s='votongy:'+s;for(var i=0;i<s.length;i++){h=((h<<5)+h+s.charCodeAt(i))|0}
  return Promise.resolve('x'+(h>>>0).toString(16));
};
V.intl=function(n){n=String(n||'').replace(/[^\d]/g,'');if(n.indexOf('233')===0)return n;if(n.charAt(0)==='0')return '233'+n.slice(1);return n};
V.tel=function(n){return 'tel:+'+V.intl(n)};
V.prettyPhone=function(n){var d=V.intl(n);return d.length===12?'+233 '+d.slice(3,5)+' '+d.slice(5,8)+' '+d.slice(8):'+'+d};
V.money=function(n){return 'GH₵'+Number(n||0).toLocaleString('en-GH',{minimumFractionDigits:2,maximumFractionDigits:2})};
V.num=function(n){return Number(n||0).toLocaleString('en-GH')};
V.slug=function(s){return String(s).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')};
V.ref=function(p){return (p||'VT')+'-'+Math.random().toString(36).slice(2,8).toUpperCase()};

/* ---------- seed ---------- */
var GRADS=[['#22D3EE','#1456F0'],['#1456F0','#7C3AED'],['#0B1E5B','#1456F0'],['#7C3AED','#22D3EE'],['#FF8A1F','#7C3AED'],['#0891B2','#1E3A8A']];
function names(list){return list}
function seed(h){
  var t=$now();
  var db={v:3,counter:100,
  settings:{brand:'Votongy',tagline:'Vote. Nominate. Celebrate.',whatsapp:'0554558981',phones:['0554558981','0200000000'],emails:['support@votongy.com'],
    commission:10,pricePerVote:1,voteBundles:[1,5,10,20,50,100],maintenance:false,allowSignups:true,showHeroText:true,
    hero:[
      {id:'h1',type:'video',src:'assets/hero.mp4',title:'Your vote. Your favourite.',sub:'Vote with MTN MoMo, Telecel Cash, AirtelTigo Money or card. No account needed.'},
      {id:'h2',type:'image',src:'assets/hero-wave.jpg',title:'Run awards people talk about.',sub:'Nominations, voting, tickets and payouts from one dashboard.'}
    ]},
  users:[
    {id:'u_super',username:'superadmin',email:'superadmin@votongy.com',name:'Super Admin',role:'superadmin',status:'active',pass:h.p,phone:'0554558981',created:t-90*day},
    {id:'u_admin',username:'admin',email:'admin@votongy.com',name:'Ama Admin',role:'admin',status:'active',pass:h.p,phone:'0200000001',created:t-80*day},
    {id:'u_fin',username:'finance',email:'finance@votongy.com',name:'Yaw Finance',role:'finance',status:'active',pass:h.p,phone:'0200000002',created:t-70*day},
    {id:'u_org',username:'organizer',email:'organizer@votongy.com',name:'Kofi Mensah',org:'Campus Events GH',role:'organizer',status:'active',pass:h.p,phone:'0244000003',created:t-60*day},
    {id:'u_org2',username:'abena',email:'abena@example.com',name:'Abena Owusu',org:'Spotlight Media',role:'organizer',status:'pending',pass:h.p,phone:'0277000004',created:t-1*day}
  ],
  events:[],nominees:[],tx:[],payouts:[],audit:[]};
  function ev(o){o.id=V.uid('ev');o.slug=V.slug(o.title);o.created=t-30*day;o.status=o.status||'approved';o.price=o.price||1;o.nominationOpen=o.nominationOpen!==false;o.showResults=o.showResults!==false;o.grad=o.grad||0;db.events.push(o);o.prefix=o.prefix;return o}
  var e1=ev({title:'UEW Excellence Awards 2026',prefix:'UEW',organizerId:'u_org',venue:'University of Education, Winneba',desc:'Celebrating outstanding lecturers, student leaders and campus personalities across all faculties. Vote for your favourites and help crown this year\'s winners.',start:t-10*day,end:t+40*day,price:1,grad:1,ticket:{price:30,total:500},cats:['Best Lecturer','Student Leader of the Year','Most Influential Student','Best Dressed']});
  var e2=ev({title:'Ghana Campus Music Awards',prefix:'GCM',organizerId:'u_org',venue:'Accra International Conference Centre',desc:'The biggest night for student artistes, producers and DJs from every campus in Ghana.',start:t-5*day,end:t+25*day,price:1,grad:3,ticket:{price:50,total:800},cats:['Artiste of the Year','Best Gospel Act','Best Hiplife Song','DJ of the Year']});
  var e3=ev({title:'Miss Tourism Campus Pageant',prefix:'MTC',organizerId:'u_org',venue:'Cape Coast Cultural Centre',desc:'Beauty, brains and culture. Vote for the queen who will represent campus tourism.',start:t-3*day,end:t+18*day,price:2,grad:4,cats:['Queen of the Year','Best Cultural Display','Miss Congeniality']});
  var e4=ev({title:'SRC Week Popularity Poll',prefix:'SRC',organizerId:'u_org',venue:'Main Campus Auditorium',desc:'Who is the most popular face on campus this SRC week? Cast your vote.',start:t-1*day,end:t+6*day,price:0.5,grad:0,cats:['Most Popular Male','Most Popular Female']});
  var e5=ev({title:'Winneba Youth Choice Awards',prefix:'WYC',organizerId:'u_org',venue:'Winneba Town Hall',desc:'Voting opens soon. Nominations are open now, so put forward someone who deserves the spotlight.',start:t+7*day,end:t+37*day,price:1,grad:5,ticket:{price:20,total:300},cats:['Young Entrepreneur','Community Hero','Creative of the Year']});
  var e6=ev({title:'Tech & Innovation Awards',prefix:'TIA',organizerId:'u_org',venue:'Impact Hub, Accra',desc:'Recognising Ghana\'s builders: startups, student developers and creative technologists.',start:t+14*day,end:t+44*day,price:1,grad:2,cats:['Startup of the Year','Student Developer','Best Mobile App']});
  var e7=ev({title:'Faculty Sports Awards 2025',prefix:'FSA',organizerId:'u_org',venue:'Sports Complex',desc:'The votes are in. See who took home the trophies last season.',start:t-70*day,end:t-12*day,price:1,grad:5,cats:['Footballer of the Year','Athlete of the Year']});
  var e8=ev({title:'Teen Talent Showcase',prefix:'TTS',organizerId:'u_org',status:'pending',venue:'National Theatre',desc:'Awaiting approval.',start:t+20*day,end:t+50*day,price:1,grad:3,cats:['Best Dancer','Best Singer']});
  var P=[['Dr. Kwame Boateng','Prof. Efua Mensah','Dr. Samuel Quaye','Dr. Akosua Frimpong','Mr. Daniel Ofori'],['Esi Nyarko','Kojo Antwi','Naana Boakye','Yaw Darko','Adwoa Sarpong'],['Nana Ama','Kweku Asare','Selina Addo','Fiifi Mends','Gifty Tetteh'],['Kelvin Osei','Mavis Appiah','Joshua Amoah','Linda Gyamfi','Prince Ankrah']];
  var pi=0;
  db.events.forEach(function(e){
    e.cats=e.cats.map(function(c){return {id:V.uid('c'),name:c}});
    e.cats.forEach(function(c){
      var arr=P[pi++%P.length];
      for(var i=0;i<(e.status==='pending'?2:4+(i%2));i++){
        var nm=arr[i%arr.length];
        var n={id:V.uid('n'),eventId:e.id,catId:c.id,name:nm,bio:'',status:'approved',votes:0,phone:'',photo:'',created:t-20*day};
        db.counter++;n.code=e.prefix+db.counter;
        n.votes=e.status==='pending'?0:Math.round((8-i*1.4)*(40+Math.random()*180)+Math.random()*60);
        db.nominees.push(n);
      }
    });
  });
  // one pending nomination to review
  var pe=e1;db.counter++;
  db.nominees.push({id:V.uid('n'),eventId:pe.id,catId:pe.cats[0].id,name:'Dr. Josephine Armah',bio:'Nominated by the Department of Education for mentoring over 200 students.',status:'pending',votes:0,phone:'0244555111',photo:'',code:'',created:t-2*3600000,nominator:'Ruth Ampofo'});
  // transactions across last 14 days
  var live=db.events.filter(function(e){return e.status==='approved'});
  for(var i=0;i<90;i++){
    var e=live[i%live.length],nn=db.nominees.filter(function(n){return n.eventId===e.id&&n.status==='approved'});
    if(!nn.length)continue;var n=nn[i%nn.length];var v=[1,5,10,20,50][i%5];
    db.tx.push({id:V.uid('t'),ref:V.ref('VT'),type:'vote',eventId:e.id,nomineeId:n.id,qty:v,amount:v*e.price,network:['MTN MoMo','Telecel Cash','AirtelTigo','Card'][i%4],phone:'02'+(40000000+i*137),ts:t-(i%14)*day-i*2400000,status:'success'});
  }
  [[e1,12],[e2,22],[e5,6]].forEach(function(p,i){for(var k=0;k<p[1];k++)db.tx.push({id:V.uid('t'),ref:V.ref('TK'),type:'ticket',eventId:p[0].id,qty:1,amount:p[0].ticket.price,network:'MTN MoMo',phone:'024'+(1000000+k*911),ts:t-(k%10)*day,status:'success',code:'TK'+Math.random().toString(36).slice(2,8).toUpperCase()})});
  // payouts (finance flow demo)
  db.payouts.push({id:V.uid('p'),ref:V.ref('PO'),organizerId:'u_org',eventId:e4.id,amount:240,status:'pending',requestedBy:'u_org',approvals:{superadmin:false,admin:false},method:'MTN MoMo 0244000003',note:'SRC week payout',ts:t-3*3600000});
  db.payouts.push({id:V.uid('p'),ref:V.ref('PO'),organizerId:'u_org',eventId:e3.id,amount:520,status:'approved',requestedBy:'u_fin',approvals:{superadmin:true,admin:true},method:'MTN MoMo 0244000003',note:'Pageant first batch',ts:t-2*day});
  db.payouts.push({id:V.uid('p'),ref:V.ref('PO'),organizerId:'u_org',eventId:e7.id,amount:1260,status:'paid',requestedBy:'u_fin',approvals:{superadmin:true,admin:true},method:'Bank 0201234567',note:'Sports awards settlement',ts:t-20*day,paidTs:t-18*day});
  db.audit.push({id:V.uid('a'),ts:t-day,actor:'System',msg:'Platform initialised with demo data'});
  return db;
}

/* ---------- persistence ---------- */
V.db=null;
V.save=function(){try{localStorage.setItem(KEY,JSON.stringify(V.db));return true}catch(e){V.toast&&V.toast('Storage is full. Remove some pictures or videos.','bad');return false}};
V.ready=(function(){
  return V.hash('1234').then(function(p){
    var raw=null;try{raw=localStorage.getItem(KEY)}catch(e){}
    if(raw){try{V.db=JSON.parse(raw)}catch(e){V.db=null}}
    if(!V.db||V.db.v!==3){V.db=seed({p:p});V.save()}
  });
})();
V.resetDemo=function(){return V.hash('1234').then(function(p){V.db=seed({p:p});V.save()})};
V.log=function(msg){var u=V.me();V.db.audit.unshift({id:V.uid('a'),ts:$now(),actor:u?u.name+' ('+u.role+')':'Visitor',msg:msg});V.db.audit=V.db.audit.slice(0,300)};

/* ---------- media (IndexedDB blobs for hero uploads) ---------- */
var _idb=null,_urls={};
function idb(){if(_idb)return _idb;_idb=new Promise(function(res,rej){try{var r=indexedDB.open('votongy-media',1);r.onupgradeneeded=function(){r.result.createObjectStore('m')};r.onsuccess=function(){res(r.result)};r.onerror=function(){rej(r.error)}}catch(e){rej(e)}});return _idb}
V.media={
  put:function(blob){var id=V.uid('m');return idb().then(function(d){return new Promise(function(res,rej){var t=d.transaction('m','readwrite');t.objectStore('m').put(blob,id);t.oncomplete=function(){res(id)};t.onerror=function(){rej(t.error)}})})},
  url:function(id){if(_urls[id])return Promise.resolve(_urls[id]);return idb().then(function(d){return new Promise(function(res){var r=d.transaction('m').objectStore('m').get(id);r.onsuccess=function(){if(r.result){_urls[id]=URL.createObjectURL(r.result);res(_urls[id])}else res('')};r.onerror=function(){res('')}})}).catch(function(){return ''})},
  del:function(id){delete _urls[id];return idb().then(function(d){d.transaction('m','readwrite').objectStore('m').delete(id)}).catch(function(){})}
};
/* resize an image file to a compact data URL */
V.imgData=function(file,max,q){return new Promise(function(res,rej){var fr=new FileReader();fr.onerror=rej;fr.onload=function(){var im=new Image();im.onerror=rej;im.onload=function(){var s=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);c.getContext('2d').drawImage(im,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',q||.82))};im.src=fr.result};fr.readAsDataURL(file)})};

/* ---------- auth ---------- */
V.me=function(){try{var s=JSON.parse(localStorage.getItem(SKEY)||'null');if(!s||!V.db)return null;var u=V.db.users.find(function(x){return x.id===s.uid});return u&&u.status!=='terminated'?u:null}catch(e){return null}};
V.login=function(id,pw){
  id=String(id||'').trim().toLowerCase();
  var u=V.db.users.find(function(x){return x.username.toLowerCase()===id||x.email.toLowerCase()===id});
  if(!u)return Promise.resolve({err:'We could not find that account.'});
  return V.hash(pw).then(function(h){
    if(h!==u.pass)return {err:'Incorrect password. Try again.'};
    if(u.status==='terminated')return {err:'This account has been terminated. Contact support.'};
    if(u.status==='suspended')return {err:'This account is suspended. Contact support.'};
    try{localStorage.setItem(SKEY,JSON.stringify({uid:u.id,ts:$now()}))}catch(e){}
    V.log('Signed in');V.save();return {user:u};
  });
};
V.logout=function(){V.log('Signed out');V.save();try{localStorage.removeItem(SKEY)}catch(e){}};
V.signup=function(f){
  var em=f.email.trim().toLowerCase();
  if(V.db.users.some(function(u){return u.email.toLowerCase()===em||u.username.toLowerCase()===em}))return Promise.resolve({err:'An account with this email already exists.'});
  return V.hash(f.pass).then(function(h){
    var u={id:V.uid('u'),username:em,email:em,name:f.name.trim(),org:f.org||'',phone:f.phone,heard:f.heard,role:'organizer',status:'pending',pass:h,created:$now()};
    V.db.users.push(u);V.log('Organizer signed up: '+u.name);V.save();
    try{localStorage.setItem(SKEY,JSON.stringify({uid:u.id,ts:$now()}))}catch(e){}
    return {user:u};
  });
};
V.setPassword=function(uid,pw){return V.hash(pw).then(function(h){var u=V.db.users.find(function(x){return x.id===uid});u.pass=h;V.save()})};

/* permissions: superadmin = everything; admin ~90% (no admin/superadmin management, no system zone) */
V.can=function(role,p){
  if(role==='superadmin')return true;
  if(role==='admin')return ['staff.manage.lowrole','events','nominees','organizers','finance.view','payouts.approve','website','audit','transactions','profile'].indexOf(p)>-1;
  if(role==='finance')return ['finance.view','payouts.request','payouts.pay','transactions','profile'].indexOf(p)>-1;
  if(role==='organizer')return ['own','profile'].indexOf(p)>-1;
  return false;
};
V.roleHome=function(r){return 'dash-'+(r==='organizer'?'overview':r==='finance'?'overview':'overview')};

/* ---------- queries ---------- */
V.event=function(id){return V.db.events.find(function(e){return e.id===id||e.slug===id})};
V.nominee=function(id){return V.db.nominees.find(function(n){return n.id===id})};
V.user=function(id){return V.db.users.find(function(u){return u.id===id})};
V.byCode=function(c){c=String(c||'').trim().toUpperCase().replace(/\s+/g,'');return V.db.nominees.find(function(n){return n.code&&n.code.toUpperCase()===c&&n.status==='approved'})};
V.state=function(e){
  if(e.status==='pending')return 'pending';if(e.status==='rejected')return 'rejected';if(e.status==='draft')return 'draft';if(e.status==='paused')return 'paused';
  var n=$now();if(n<e.start)return 'upcoming';if(n>e.end)return 'ended';return 'live';
};
V.publicEvents=function(){return V.db.events.filter(function(e){return ['approved','paused'].indexOf(e.status)>-1})};
V.nomineesOf=function(eid,all){return V.db.nominees.filter(function(n){return n.eventId===eid&&(all||n.status==='approved')})};
V.votesOf=function(eid){return V.nomineesOf(eid).reduce(function(s,n){return s+n.votes},0)};
V.stateLabel={live:'Live now',upcoming:'Upcoming',ended:'Ended',paused:'Paused',pending:'Pending approval',rejected:'Rejected',draft:'Draft'};
V.fmtDate=function(ts,long){var d=new Date(ts);return d.toLocaleDateString('en-GB',long?{day:'numeric',month:'long',year:'numeric'}:{day:'numeric',month:'short'})};
V.fmtTime=function(ts){return new Date(ts).toLocaleString('en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})};
V.until=function(ts){var d=ts-$now();if(d<=0)return 'Ended';var D=Math.floor(d/day),H=Math.floor(d%day/3600000);return D>0?D+'d '+H+'h left':H+'h '+Math.floor(d%3600000/60000)+'m left'};
V.grads=GRADS;
V.sums=function(){
  var ok=V.db.tx.filter(function(t){return t.status==='success'});
  var gross=ok.reduce(function(s,t){return s+t.amount},0),pc=V.db.settings.commission/100;
  var paid=V.db.payouts.filter(function(p){return p.status==='paid'}).reduce(function(s,p){return s+p.amount},0);
  var committed=V.db.payouts.filter(function(p){return p.status==='approved'||p.status==='pending'}).reduce(function(s,p){return s+p.amount},0);
  return {gross:gross,commission:gross*pc,net:gross*(1-pc),paid:paid,pending:committed,available:gross*(1-pc)-paid-committed,votes:ok.filter(function(t){return t.type==='vote'}).reduce(function(s,t){return s+t.qty},0),count:ok.length};
};
V.sumsFor=function(orgId){
  var evs=V.db.events.filter(function(e){return e.organizerId===orgId}).map(function(e){return e.id});
  var ok=V.db.tx.filter(function(t){return t.status==='success'&&evs.indexOf(t.eventId)>-1});
  var gross=ok.reduce(function(s,t){return s+t.amount},0),pc=V.db.settings.commission/100;
  var po=V.db.payouts.filter(function(p){return p.organizerId===orgId});
  var paid=po.filter(function(p){return p.status==='paid'}).reduce(function(s,p){return s+p.amount},0);
  var held=po.filter(function(p){return p.status==='pending'||p.status==='approved'}).reduce(function(s,p){return s+p.amount},0);
  return {gross:gross,net:gross*(1-pc),paid:paid,held:held,available:Math.max(0,gross*(1-pc)-paid-held),votes:ok.filter(function(t){return t.type==='vote'}).reduce(function(s,t){return s+t.qty},0)};
};
V.daily=function(days,filter){var out=[];var n=$now();for(var i=days-1;i>=0;i--){var s=new Date(n-i*day);s.setHours(0,0,0,0);var a=s.getTime(),b=a+day;var tt=V.db.tx.filter(function(t){return t.status==='success'&&t.ts>=a&&t.ts<b&&(!filter||filter(t))});out.push({label:s.toLocaleDateString('en-GB',{day:'numeric',month:'short'}),rev:tt.reduce(function(x,t){return x+t.amount},0),votes:tt.filter(function(t){return t.type==='vote'}).reduce(function(x,t){return x+t.qty},0)})}return out};

/* ---------- mutations ---------- */
V.genCode=function(ev){
  var p=ev.prefix||V.slug(ev.title).replace(/-/g,'').slice(0,3).toUpperCase();
  var code;do{V.db.counter++;code=p+V.db.counter}while(V.db.nominees.some(function(n){return n.code===code}));return code;
};
V.uniquePrefix=function(title){
  var base=title.replace(/[^A-Za-z ]/g,'').split(/\s+/).filter(Boolean).map(function(w){return w[0]}).join('').toUpperCase().slice(0,3);if(base.length<3)base=(base+'XVT').slice(0,3);
  var p=base,i=1;while(V.db.events.some(function(e){return e.prefix===p})){p=base.slice(0,2)+String.fromCharCode(64+(i++))}return p;
};
V.approveNominee=function(id){var n=V.nominee(id),e=V.event(n.eventId);n.status='approved';if(!n.code)n.code=V.genCode(e);V.log('Approved nominee '+n.name+' ('+n.code+')');V.save();return n};
V.castVote=function(o){
  var n=V.nominee(o.nomineeId),e=V.event(n.eventId);var amt=Math.round(o.qty*e.price*100)/100;
  var t={id:V.uid('t'),ref:V.ref('VT'),type:'vote',eventId:e.id,nomineeId:n.id,qty:o.qty,amount:amt,network:o.network,phone:o.phone,channel:o.channel||'web',ts:$now(),status:'success'};
  n.votes+=o.qty;V.db.tx.unshift(t);V.save();return t;
};
V.buyTicket=function(o){var e=V.event(o.eventId);var t={id:V.uid('t'),ref:V.ref('TK'),type:'ticket',eventId:e.id,qty:o.qty,amount:e.ticket.price*o.qty,network:o.network,phone:o.phone,name:o.name,ts:$now(),status:'success',code:'TK'+Math.random().toString(36).slice(2,8).toUpperCase()};V.db.tx.unshift(t);V.save();return t};
V.fileNomination=function(o){var n={id:V.uid('n'),eventId:o.eventId,catId:o.catId,name:o.name,bio:o.bio,phone:o.phone,photo:o.photo||'',status:'pending',votes:0,code:'',created:$now(),nominator:o.nominator,nominatorPhone:o.nominatorPhone,ref:V.ref('NM')};V.db.nominees.push(n);V.save();return n};
V.bump=function(){try{window.dispatchEvent(new Event('vt-change'))}catch(e){}};
})();
