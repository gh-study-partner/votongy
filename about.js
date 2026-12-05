(function(){
var V=window.V,esc=V.esc,I=V.icon;
var WHY=[['shield','Payments you can trust','Pay with MTN MoMo, Telecel Cash, AirtelTigo Money or card. Every payment is confirmed before a vote counts.'],
['zap','Instant, live tallies','Votes land the second payment clears. Results update live for fans and organisers.'],
['whatsapp','Vote on WhatsApp','Fans who live in their chats can vote with one tap and a pre-filled message.'],
['fingerprint','Fair and transparent','Unique nominee codes, full transaction records and audit logs keep every award honest.'],
['wallet','Fast payouts','Organisers see their balance in real time. Payouts are approved by two admins and sent to mobile money.'],
['headset','Real people on call','Questions on voting night? Call or WhatsApp our team and get help quickly.']];
var FAQ=[['Do I need an account to vote?','No. Choose a nominee, pick your votes and pay. You get a receipt straight away.'],
['How do I find a nominee code?','Every approved nominee gets a unique code such as UEW101. It is on their card and on flyers shared by the organiser.'],
['Can I vote more than once?','Yes. Votes are bought in bundles, so you can support your favourite as many times as you like while voting is open.'],
['I paid but my votes are missing.','Keep your receipt reference and contact us within 7 days. We will check and fix it.'],
['How do I run my own awards?','Tap Organiser, create a free account and submit your event. Our team approves it and you can start taking nominations.']];
V.route('about',function(){return page()});
V.route('why',function(){return page(true)});
function page(scrollWhy){
  var s=V.db.settings;
  return {html:'<div class="wrap page"><div class="ph"><h1>About '+esc(s.brand)+'</h1><p>Votongy is a Ghanaian platform that helps schools, media houses and communities run awards, pageants and polls with voting, ticketing and mobile-money payouts in one place.</p></div>'
   +'<div class="grid3" style="margin-bottom:6px">'+[['12k+','Votes cast'],['40+','Events hosted'],['4','Payment methods']].map(function(x){return '<div class="card center"><div class="b" style="font-size:28px;color:var(--link)">'+x[0]+'</div><div class="sm mut">'+x[1]+'</div></div>'}).join('')+'</div>'
   +'<section class="sec" id="why"><div class="sec-head"><h2>Why choose us</h2></div><div class="feat">'+WHY.map(function(w){return '<div class="card"><div class="ico">'+I(w[0],24)+'</div><h3>'+w[1]+'</h3><p class="mut sm" style="margin-top:6px">'+w[2]+'</p></div>'}).join('')+'</div></section>'
   +'<section class="sec"><div class="sec-head"><h2>How it works</h2></div><div class="steps"><div class="step"><div><b>Organiser creates the event</b><div class="sm mut">Add categories, a flyer and the price per vote.</div></div></div><div class="step"><div><b>Nominations come in</b><div class="sm mut">Fans file nominations. Approved nominees get a unique code.</div></div></div><div class="step"><div><b>Voting opens</b><div class="sm mut">Fans vote on the web, the app or WhatsApp.</div></div></div><div class="step"><div><b>Results and payout</b><div class="sm mut">Winners are revealed and the organiser is paid after approval.</div></div></div></div></section>'
   +'<section class="sec"><div class="sec-head"><h2>Questions</h2></div><div class="stack" style="gap:8px">'+FAQ.map(function(f){return '<details class="card flat" style="padding:14px 16px"><summary style="cursor:pointer;font-weight:700;list-style:none;display:flex;justify-content:space-between;gap:10px;align-items:center">'+f[0]+I('down',16)+'</summary><p class="mut sm" style="margin-top:8px">'+f[1]+'</p></details>'}).join('')+'</div></section>'
   +'<section class="sec">'+V.installCard()+'</section><section class="sec">'+V.promoHtml()+'</section>'+V.footHtml()+'</div>',
   mount:function(){if(scrollWhy)setTimeout(function(){var w=V.$('#why');if(w)w.scrollIntoView({behavior:'smooth',block:'start'})},60)}};
}
})();
