(function(){
var V=window.V,esc=V.esc,I=V.icon;
var NETS=[['MTN MoMo','MTN','#F2B705','#3a2b00'],['Telecel Cash','TC','#E60000','#fff'],['AirtelTigo','AT','#0050B3','#fff'],['Card','CD','#0B1E5B','#fff']];
function netsHtml(sel){return '<div class="nets" role="radiogroup" aria-label="Payment method">'+NETS.map(function(n,i){return '<button type="button" role="radio" aria-checked="'+(i===sel)+'" class="net'+(i===sel?' on':'')+'" data-act="net" data-i="'+i+'"><i style="background:'+n[2]+';color:'+n[3]+'">'+n[1]+'</i>'+n[0]+'</button>'}).join('')+'</div>'}
V.actions.net=function(el){var box=el.closest('.nets');V.$$('.net',box).forEach(function(b){var on=b===el;b.classList.toggle('on',on);b.setAttribute('aria-checked',on)});box.dataset.sel=el.dataset.i;var lab=V.$('#phlab');if(lab)lab.textContent=+el.dataset.i===3?'Email for receipt':'Mobile money number'};

/* ---------- vote sheet ---------- */
V.openVote=function(nid){
  var n=V.nominee(nid),e=V.event(n.eventId),st=V.state(e);
  if(st!=='live'){V.sheet('<h3>Voting is '+V.stateLabel[st].toLowerCase()+'</h3><p class="mut" style="margin:8px 0 16px">'+esc(e.title)+' is not accepting votes right now.</p><button class="btn p block" data-act="sheet-close">OK</button>');return}
  var qty=V.db.settings.voteBundles[2]||10;
  var s=V.sheet('');
  function draw(){
    var amt=Math.round(qty*e.price*100)/100;
    s.set('<div class="row" style="gap:14px;margin-bottom:14px"><span class="avatar" style="width:60px;height:60px;font-size:20px">'+(n.photo?'<img src="'+esc(n.photo)+'" alt="">':esc(V.initials(n.name)))+'</span><div class="grow"><h3>'+esc(n.name)+'</h3><div class="sm mut">'+esc(e.title)+' · <b>'+esc(n.code)+'</b></div></div><button class="iconbtn" data-act="sheet-close" aria-label="Close">'+I('x',20)+'</button></div>'
    +'<div class="lbl" style="margin-bottom:8px">Number of votes</div><div class="bundles">'+V.db.settings.voteBundles.map(function(b){return '<button type="button" class="bundle'+(b===qty?' on':'')+'" data-act="qty" data-q="'+b+'">'+b+'<small>'+V.money(b*e.price)+'</small></button>'}).join('')+'</div>'
    +'<div class="field" style="margin-top:12px"><label for="cq">Or enter your own number</label><div class="inp">'+I('hash',18)+'<input id="cq" type="number" inputmode="numeric" min="1" max="10000" value="'+qty+'" data-input="cq"></div></div>'
    +'<div class="lbl" style="margin:16px 0 8px">Pay with</div><div id="netbox">'+netsHtml(0)+'</div>'
    +'<div class="field" style="margin-top:12px"><label for="vph" id="phlab">Mobile money number</label><div class="inp">'+I('phone',18)+'<input id="vph" type="tel" inputmode="tel" placeholder="024 000 0000" autocomplete="tel"></div><div class="errtxt" id="verr"></div></div>'
    +'<div style="margin:14px 0"><div class="sumrow"><span>'+qty+' votes × '+V.money(e.price)+'</span><span class="num">'+V.money(amt)+'</span></div><div class="sumrow"><span>Total to pay</span><span class="num" id="vtot">'+V.money(amt)+'</span></div></div>'
    +'<button class="btn a lg block" id="payb">'+I('lock',18)+'Pay '+V.money(amt)+'</button>'
    +'<a class="btn wa block" style="margin-top:10px" target="_blank" rel="noopener" href="'+V.waLink('Hello Votongy! I want to vote.\nEvent: '+e.title+'\nNominee: '+n.name+'\nNominee code: '+n.code+'\nNumber of votes: '+qty)+'">'+I('whatsapp',18)+'Vote on WhatsApp instead</a>'
    +'<p class="xs mut center" style="margin-top:10px">Secured payments. Votes are counted instantly.</p>');
    V.$('#payb',s.body).onclick=pay;
  }
  s.el.addEventListener('click',function(ev){var b=ev.target.closest('[data-act="qty"]');if(b){qty=+b.dataset.q;draw()}});
  s.el.addEventListener('input',function(ev){if(ev.target.id==='cq'){qty=Math.max(1,Math.min(10000,parseInt(ev.target.value)||1));var a=Math.round(qty*e.price*100)/100;V.$('#vtot',s.body).textContent=V.money(a);V.$('#payb',s.body).innerHTML=I('lock',18)+'Pay '+V.money(a);V.$$('.bundle',s.body).forEach(function(x){x.classList.toggle('on',+x.dataset.q===qty)})}});
  function pay(){
    var ph=V.$('#vph',s.body).value.replace(/\s/g,''),sel=+((V.$('#netbox .nets',s.body)||{dataset:{}}).dataset.sel||0),card=sel===3;
    var er=V.$('#verr',s.body);
    if(!card&&!/^(\+?233|0)\d{9}$/.test(ph)){er.textContent='Enter a valid Ghana mobile number, like 024 000 0000.';V.$('#vph',s.body).parentNode.classList.add('err','shake');return}
    if(card&&!/.+@.+\..+/.test(ph)){er.textContent='Enter a valid email for your receipt.';V.$('#vph',s.body).parentNode.classList.add('err','shake');return}
    var amt=Math.round(qty*e.price*100)/100;
    s.set('<div class="success"><div class="spin"></div><h3>'+(card?'Opening secure card form':'Check your phone')+'</h3><p class="mut" style="margin-top:6px">'+(card?'Confirming your card payment…':'Approve the '+NETS[sel][0]+' prompt for <b>'+V.money(amt)+'</b>. This takes a few seconds.')+'</p><p class="xs mut" style="margin-top:14px">Demo mode: payment is simulated.</p></div>');
    setTimeout(function(){
      var t=V.castVote({nomineeId:n.id,qty:qty,network:NETS[sel][0],phone:ph});V.log('Vote '+t.ref+' for '+n.name);V.bump();
      s.set('<div class="success"><div class="tick">'+I('check',42)+'</div><h3>Vote counted!</h3><p class="mut" style="margin-top:6px">Thank you. <b>'+qty+'</b> vote'+(qty>1?'s':'')+' added for <b>'+esc(n.name)+'</b>.</p>'
       +'<div class="card flat" style="text-align:left;margin:16px 0"><div class="sumrow"><span>Receipt</span><b>'+t.ref+'</b></div><div class="sumrow"><span>Event</span><span>'+esc(e.title)+'</span></div><div class="sumrow"><span>Paid with</span><span>'+t.network+'</span></div><div class="sumrow"><span>Amount</span><span class="num">'+V.money(t.amount)+'</span></div></div>'
       +'<div class="row" style="justify-content:center"><button class="btn p" id="again">Vote again</button><a class="btn o" href="#results-'+esc(e.slug)+'" data-act="sheet-close">See results</a></div></div>');
      V.$('#again',s.body).onclick=function(){draw()};
    },2400);
  }
  draw();
};
V.actions.vote=function(el){V.openVote(el.dataset.n)};

/* ---------- Vote hub ---------- */
var VH={q:'',e:'all'};
function hubList(){
  var live=V.publicEvents().filter(function(e){return V.state(e)==='live'});
  var ns=V.db.nominees.filter(function(n){var e=V.event(n.eventId);return n.status==='approved'&&e&&live.indexOf(e)>-1&&(VH.e==='all'||e.id===VH.e)&&(!VH.q||(n.name+' '+n.code).toLowerCase().indexOf(VH.q.toLowerCase())>-1)});
  ns.sort(function(a,b){return b.votes-a.votes});ns=ns.slice(0,36);
  if(!ns.length)return V.empty('search','No nominees found','Try another name or code.');
  return '<div class="nom-grid">'+ns.map(function(n){var e=V.event(n.eventId);return '<div class="nom"><div class="pic">'+(n.photo?'<img src="'+esc(n.photo)+'" alt="">':esc(V.initials(n.name)))+'</div><b>'+esc(n.name)+'</b><span class="code">'+esc(n.code)+'</span><span class="votes">'+esc(e.title)+'</span><div class="btns"><button class="btn p sm" data-act="vote" data-n="'+n.id+'">'+I('vote',15)+'Vote</button></div></div>'}).join('')+'</div>';
}
V.route('vote',function(){
  VH={q:'',e:'all'};
  var live=V.publicEvents().filter(function(e){return V.state(e)==='live'});
  return {html:'<div class="wrap page"><div class="ph"><h1>Vote now</h1><p>Search a nominee by name or code, or pick a live event.</p></div>'
   +'<div class="glass quick" style="margin-bottom:16px"><label class="inp grow">'+I('search',18)+'<span class="sr">Search nominees</span><input placeholder="Nominee name or code" data-input="hubq" autocomplete="off"></label></div>'
   +'<div class="pills" id="hubpills"><button class="pill on" data-act="hub-e" data-e="all">All live events</button>'+live.map(function(e){return '<button class="pill" data-act="hub-e" data-e="'+e.id+'">'+esc(e.title)+'</button>'}).join('')+'</div>'
   +'<div id="hub" style="margin-top:12px">'+hubList()+'</div>'+V.footHtml()+'</div>',mount:function(){}};
});
V.inputs.hubq=function(el){VH.q=el.value;V.$('#hub').innerHTML=hubList()};
V.actions['hub-e']=function(el){VH.e=el.dataset.e;V.$$('#hubpills .pill').forEach(function(p){p.classList.toggle('on',p===el)});V.$('#hub').innerHTML=hubList()};

/* ---------- WhatsApp vote ---------- */
var W={e:'',n:'',q:10};
function waMsg(){var e=V.event(W.e),n=V.nominee(W.n);if(!n)return 'Hello Votongy! I would like to vote.\nNominee code: \nNumber of votes: '+W.q;return 'Hello Votongy! I want to vote.\nEvent: '+e.title+'\nNominee: '+n.name+'\nNominee code: '+n.code+'\nNumber of votes: '+W.q}
function waBox(){
  var live=V.publicEvents().filter(function(e){return V.state(e)==='live'});
  var ns=W.e?V.nomineesOf(W.e):[];
  return '<div class="field"><label for="wae">Event</label><div class="inp"><select id="wae" data-change="wa-e"><option value="">Choose an event</option>'+live.map(function(e){return '<option value="'+e.id+'" '+(W.e===e.id?'selected':'')+'>'+esc(e.title)+'</option>'}).join('')+'</select>'+I('down',16)+'</div></div>'
   +'<div class="field"><label for="wan">Nominee</label><div class="inp"><select id="wan" data-change="wa-n" '+(W.e?'':'disabled')+'><option value="">Choose a nominee</option>'+ns.map(function(n){return '<option value="'+n.id+'" '+(W.n===n.id?'selected':'')+'>'+esc(n.name)+' ('+esc(n.code)+')</option>'}).join('')+'</select>'+I('down',16)+'</div></div>'
   +'<div class="field"><label for="waq">Number of votes</label><div class="inp">'+I('hash',18)+'<input id="waq" type="number" min="1" value="'+W.q+'" data-input="wa-q"></div></div>'
   +'<div class="card flat" style="background:var(--surface2)"><div class="xs mut b" style="margin-bottom:6px">Message that will be sent</div><pre id="wamsg" style="margin:0;white-space:pre-wrap;font:inherit;font-size:14px">'+esc(waMsg())+'</pre></div>'
   +'<a class="btn wa lg block" id="walink" target="_blank" rel="noopener" href="'+V.waLink(waMsg())+'">'+I('whatsapp',20)+'Open WhatsApp</a>';
}
V.route('whatsapp',function(){
  W={e:'',n:'',q:10};var s=V.db.settings;
  return {html:'<div class="wrap page"><div class="ph"><h1>WhatsApp Vote</h1><p>Vote from your chats. Pick a nominee, tap the button and send the ready-made message to <b>'+esc(V.prettyPhone(s.whatsapp))+'</b>.</p></div>'
   +'<div class="split"><div class="card stack" id="wabox">'+waBox()+'</div><div class="stack"><div class="steps"><div class="step"><div><b>Choose your nominee</b><div class="sm mut">Or just open WhatsApp and type the nominee code.</div></div></div><div class="step"><div><b>Send the message</b><div class="sm mut">It is filled in for you. Add your number of votes.</div></div></div><div class="step"><div><b>Pay when we reply</b><div class="sm mut">We send a payment link. Votes count after payment.</div></div></div></div>'
   +'<a class="cl" style="background:var(--surface);border-color:var(--line);color:var(--ink)" href="'+V.tel(s.whatsapp)+'"><span class="ico" style="background:var(--info-bg);color:var(--link)">'+I('phone',18)+'</span><span><small class="mut">Call or WhatsApp</small><b>'+esc(V.prettyPhone(s.whatsapp))+'</b></span></a></div></div>'+V.footHtml()+'</div>'};
});
function waRedraw(){V.$('#wabox').innerHTML=waBox()}
V.inputs['wa-e']=function(el){W.e=el.value;W.n='';waRedraw()};
V.inputs['wa-n']=function(el){W.n=el.value;waRedraw()};
V.inputs['wa-q']=function(el){W.q=Math.max(1,parseInt(el.value)||1);V.$('#wamsg').textContent=waMsg();V.$('#walink').href=V.waLink(waMsg())};

/* ---------- Tickets ---------- */
V.route('tickets',function(slug){
  var evs=V.publicEvents().filter(function(e){return e.ticket&&V.state(e)!=='ended'});
  return '<div class="wrap page"><div class="ph"><h1>Tickets</h1><p>Get your pass to the night. Pay with Mobile Money and receive your ticket code instantly.</p></div>'+(evs.length?'<div class="stack">'+evs.map(function(e){return '<div class="card row" style="gap:14px;flex-wrap:wrap"><div style="width:72px;height:72px;border-radius:18px;overflow:hidden;flex:none">'+(e.flyerImg?'<img src="'+esc(e.flyerImg)+'" alt="" style="width:100%;height:100%;object-fit:cover">':'<div style="width:100%;height:100%;background:linear-gradient(145deg,'+V.grads[e.grad%6][0]+','+V.grads[e.grad%6][1]+')"></div>')+'</div><div class="grow" style="min-width:180px"><b>'+esc(e.title)+'</b><div class="sm mut">'+V.fmtDate(e.start,true)+' · '+esc(e.venue)+'</div><div class="b num" style="margin-top:4px">'+V.money(e.ticket.price)+'</div></div><button class="btn p" data-act="buy" data-e="'+e.id+'">'+I('ticket',17)+'Buy ticket</button></div>'}).join('')+'</div>':V.empty('ticket','No tickets on sale','Check back soon.'))+V.footHtml()+'</div>';
});
V.actions.buy=function(el){
  var e=V.event(el.dataset.e),qty=1;var s=V.sheet('');
  function draw(){var amt=e.ticket.price*qty;s.set('<div class="row between"><h3>Buy ticket</h3><button class="iconbtn" data-act="sheet-close" aria-label="Close">'+I('x',20)+'</button></div><p class="mut sm" style="margin:4px 0 14px">'+esc(e.title)+'</p>'
   +'<div class="stack"><div class="field"><label for="tn">Full name</label><div class="inp">'+I('user',18)+'<input id="tn" autocomplete="name" placeholder="Your name"></div></div><div class="field"><label for="tp">Mobile money number</label><div class="inp">'+I('phone',18)+'<input id="tp" type="tel" placeholder="024 000 0000"></div></div>'
   +'<div class="row between"><span class="lbl">Tickets</span><div class="row"><button class="iconbtn" data-act="tq" data-d="-1" aria-label="Fewer">'+I('left',18)+'</button><b class="num" style="min-width:24px;text-align:center">'+qty+'</b><button class="iconbtn" data-act="tq" data-d="1" aria-label="More">'+I('right',18)+'</button></div></div><div id="tnet">'+netsHtml(0)+'</div><div class="errtxt" id="terr"></div>'
   +'<div class="sumrow"><span>Total</span><b class="num">'+V.money(amt)+'</b></div><button class="btn a lg block" id="tpay">Pay '+V.money(amt)+'</button></div>');
   V.$('#tpay',s.body).onclick=function(){var nm=V.$('#tn',s.body).value.trim(),ph=V.$('#tp',s.body).value.replace(/\s/g,'');if(!nm||!/^(\+?233|0)\d{9}$/.test(ph)){V.$('#terr',s.body).textContent='Enter your name and a valid mobile number.';return}
    s.set('<div class="success"><div class="spin"></div><h3>Check your phone</h3><p class="mut">Approve the prompt for '+V.money(amt)+'.</p></div>');
    setTimeout(function(){var t=V.buyTicket({eventId:e.id,qty:qty,network:'MTN MoMo',phone:ph,name:nm});V.log('Ticket '+t.ref);
     s.set('<div class="success"><div class="tick">'+I('ticket',40)+'</div><h3>You are in!</h3><p class="mut" style="margin-top:6px">Show this code at the entrance.</p><div style="margin:16px auto;padding:16px;border-radius:18px;background:var(--grad);color:#fff;max-width:300px"><div class="xs" style="opacity:.85">'+esc(e.title)+'</div><div style="font-size:30px;font-weight:800;letter-spacing:.1em;margin:6px 0">'+t.code+'</div><div class="xs" style="opacity:.85">'+esc(nm)+' · '+qty+' ticket'+(qty>1?'s':'')+'</div></div><button class="btn p" data-act="sheet-close">Done</button></div>')},2200)};
  }
  s.el.addEventListener('click',function(ev){var b=ev.target.closest('[data-act="tq"]');if(b){qty=Math.max(1,Math.min(10,qty+ +b.dataset.d));var nm=V.$('#tn',s.body).value,ph=V.$('#tp',s.body).value;draw();V.$('#tn',s.body).value=nm;V.$('#tp',s.body).value=ph}});
  draw();
};

/* ---------- Nomination form ---------- */
var N={step:0,d:{}};
V.route('nominate',function(slug){
  var e=V.event(slug);
  if(!e||!e.nominationOpen||V.state(e)==='ended')return '<div class="wrap page">'+V.empty('file','Nominations are closed','This event is not taking nominations right now.','<a class="btn p" href="#events">Browse events</a>')+'</div>';
  N={step:0,d:{eventId:e.id,catId:e.cats[0].id,photo:''}};
  return {html:'<div class="wrap page" style="max-width:640px"><a class="crumb" href="#event-'+esc(e.slug)+'">'+I('arrowLeft',16)+'Back to event</a><div class="ph"><h1>File a nomination</h1><p>'+esc(e.title)+'</p></div><div class="card" id="nbox"></div>'+V.footHtml()+'</div>',mount:function(){nDraw()}};
});
function nDraw(){
  var e=V.event(N.d.eventId),d=N.d,b=V.$('#nbox');if(!b)return;
  var bar='<div class="stepper">'+[0,1,2].map(function(i){return '<i class="'+(i<=N.step?'on':'')+'"></i>'}).join('')+'</div>';
  if(N.step===0)b.innerHTML=bar+'<h3>1. Choose a category</h3><p class="sm mut" style="margin:4px 0 14px">Where should the nominee compete?</p><div class="stack" style="gap:10px">'+e.cats.map(function(c){return '<button type="button" class="att" style="text-align:left;'+(d.catId===c.id?'border-color:var(--blue);background:var(--info-bg)':'')+'" data-act="n-cat" data-c="'+c.id+'"><div class="grow"><b>'+esc(c.name)+'</b></div>'+(d.catId===c.id?I('checkCircle',20,'')  :'')+'</button>'}).join('')+'</div><button class="btn p lg block" style="margin-top:18px" data-act="n-next">Continue '+I('arrowRight',18)+'</button>';
  if(N.step===1)b.innerHTML=bar+'<h3>2. Tell us about the nominee</h3><div class="stack" style="margin-top:14px"><div class="field"><label for="nn">Nominee full name</label><div class="inp">'+I('user',18)+'<input id="nn" value="'+esc(d.name||'')+'" placeholder="e.g. Ama Serwaa" autocomplete="off"></div></div><div class="field"><label for="np">Nominee phone (optional)</label><div class="inp">'+I('phone',18)+'<input id="np" type="tel" value="'+esc(d.phone||'')+'" placeholder="024 000 0000"></div></div><div class="field"><label for="nb">Why should they win?</label><div class="inp ta"><textarea id="nb" maxlength="400" placeholder="A few lines about their achievements">'+esc(d.bio||'')+'</textarea></div></div>'
   +'<label class="upl" for="nph">'+(d.photo?'<img src="'+esc(d.photo)+'" alt="Nominee photo">':I('camera',28))+'<b>'+(d.photo?'Change photo':'Upload a photo')+'</b><span class="xs">JPG or PNG, clear face shot</span></label><input id="nph" type="file" accept="image/*" hidden data-change="n-photo"><div class="errtxt" id="nerr"></div></div><div class="row" style="margin-top:18px"><button class="btn o" data-act="n-back">Back</button><button class="btn p grow" data-act="n-next">Continue '+I('arrowRight',18)+'</button></div>';
  if(N.step===2)b.innerHTML=bar+'<h3>3. Your details</h3><p class="sm mut" style="margin:4px 0 14px">We use these only to follow up if needed.</p><div class="stack"><div class="field"><label for="yn">Your name</label><div class="inp">'+I('user',18)+'<input id="yn" value="'+esc(d.nominator||'')+'" autocomplete="name"></div></div><div class="field"><label for="yp">Your phone</label><div class="inp">'+I('phone',18)+'<input id="yp" type="tel" value="'+esc(d.nominatorPhone||'')+'" autocomplete="tel"></div></div><div class="errtxt" id="nerr"></div>'
   +'<div class="card flat" style="background:var(--surface2)"><dl class="kv"><dt>Category</dt><dd>'+esc(e.cats.find(function(c){return c.id===d.catId}).name)+'</dd><dt>Nominee</dt><dd>'+esc(d.name)+'</dd></dl></div></div><div class="row" style="margin-top:18px"><button class="btn o" data-act="n-back">Back</button><button class="btn a grow" data-act="n-submit">'+I('send',17)+'Submit nomination</button></div>';
  if(N.step===3)b.innerHTML='<div class="success"><div class="tick">'+I('check',42)+'</div><h3>Nomination received</h3><p class="mut" style="margin-top:6px">The organiser will review it. Once approved, <b>'+esc(d.name)+'</b> gets a unique nominee code automatically.</p><div class="card flat" style="margin:16px 0"><div class="sumrow"><span>Reference</span><b>'+d.ref+'</b></div></div><div class="row" style="justify-content:center"><a class="btn p" href="#event-'+esc(e.slug)+'">Back to event</a><button class="btn o" data-act="n-again">Nominate another</button></div></div>';
}
function nSave(){var g=function(i){var x=V.$('#'+i);return x?x.value.trim():undefined};if(N.step===1){N.d.name=g('nn');N.d.phone=g('np');N.d.bio=g('nb')}if(N.step===2){N.d.nominator=g('yn');N.d.nominatorPhone=g('yp')}}
V.actions['n-cat']=function(el){N.d.catId=el.dataset.c;nDraw()};
V.actions['n-back']=function(){nSave();N.step--;nDraw()};
V.actions['n-next']=function(){nSave();if(N.step===1&&(!N.d.name||N.d.name.length<2)){V.$('#nerr').textContent='Enter the nominee\'s name.';return}N.step++;nDraw()};
V.actions['n-submit']=function(){nSave();if(!N.d.nominator||!/^(\+?233|0)\d{9}$/.test((N.d.nominatorPhone||'').replace(/\s/g,''))){V.$('#nerr').textContent='Enter your name and a valid phone number.';return}var n=V.fileNomination(N.d);N.d.ref=n.ref;V.log('Nomination filed: '+n.name);N.step=3;nDraw()};
V.actions['n-again']=function(){var e=N.d.eventId;N={step:0,d:{eventId:e,catId:V.event(e).cats[0].id,photo:''}};nDraw()};
V.inputs['n-photo']=function(el){var f=el.files[0];if(!f)return;nSave();V.imgData(f,480,.8).then(function(u){N.d.photo=u;nDraw()}).catch(function(){V.toast('Could not read that image','bad')})};
})();
