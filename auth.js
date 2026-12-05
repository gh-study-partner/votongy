(function(){
var V=window.V,esc=V.esc,I=V.icon;
function art(title,sub,bul){
  return '<aside class="auth-art"><a class="lg" href="#home" aria-label="Back to Votongy"><img src="assets/logo.png" alt="Votongy"></a><div><div class="rule"></div><h2>'+title+'</h2><p>'+sub+'</p><ul>'+bul.map(function(b){return '<li>'+I('checkCircle',18)+b+'</li>'}).join('')+'</ul></div><div class="sec">'+I('lock',15)+'Secure sign-in · Mobile-money settlements</div></aside>';
}
function pw(id,ph,auto){return '<label class="inp"><span class="sr">Password</span>'+I('lock',18)+'<input id="'+id+'" type="password" placeholder="'+ph+'" autocomplete="'+auto+'" required><button type="button" class="iconbtn" style="margin-right:-8px" data-act="pw-toggle" aria-label="Show password">'+I('eye',18)+'</button></label>'}
V.actions['pw-toggle']=function(el){var i=V.$('input',el.parentNode);var show=i.type==='password';i.type=show?'text':'password';el.innerHTML=I(show?'eyeOff':'eye',18)};

/* ---------- Sign in (all roles) ---------- */
V.route('login',function(){
  var u=V.me();if(u){setTimeout(function(){V.go('dash-overview')});return ''}
  return '<div class="auth">'+art('The home of Ghanaian awards and events.','Voting, ticketing and mobile-money settlements. Run your whole campaign from one dashboard.',['Live results and vote tracking','Fast, approved payouts','Roles for organisers, finance and admins'])
  +'<section class="auth-form"><form class="auth-box" data-form="login" novalidate><a class="auth-mlogo" href="#home"><img src="assets/logo.png" alt="Votongy"></a><div><h1>Sign in</h1><p class="mut" style="margin-top:6px">Manage your awards, tickets and settlements.</p></div>'
  +'<div class="field"><label for="lid">Username or email</label><label class="inp">'+I('user',18)+'<input id="lid" placeholder="name@example.com" autocomplete="username" autocapitalize="none" required></label></div>'
  +'<div class="field"><div class="row between"><label for="lpw">Password</label><a class="sm b" href="javascript:void 0" data-act="forgot">Forgot password?</a></div>'+pw('lpw','Enter your password','current-password')+'</div>'
  +'<div class="errtxt" id="lerr" aria-live="polite"></div><button class="btn p lg block" type="submit" id="lbtn">Sign in '+I('arrowRight',18)+'</button>'
  +'<p class="center xs mut" style="display:flex;gap:6px;justify-content:center;align-items:center">'+I('lock',13)+'Secured sign-in</p>'
  +(V.db.settings.allowSignups?'<p class="center sm mut">Don\'t have an account? <a class="b" href="#organizer">Sign up as an organiser</a></p>':'')+'</form></section></div>';
});
V.forms.login=function(f){
  var b=V.$('#lbtn'),er=V.$('#lerr');b.disabled=true;er.textContent='';
  V.login(V.$('#lid').value,V.$('#lpw').value).then(function(r){
    b.disabled=false;if(r.err){er.textContent=r.err;V.$('#lpw').closest('.inp').classList.add('err','shake');return}
    V.toast('Welcome back, '+r.user.name.split(' ')[0]);V.refreshHeader();V.go('dash-overview');
  });
};
V.actions.forgot=function(){V.sheet('<h3>Reset your password</h3><p class="mut" style="margin:8px 0 16px">For security, a Votongy admin resets passwords. Contact us and we will issue a temporary password.</p><div class="stack"><a class="btn wa block" target="_blank" rel="noopener" href="'+V.waLink('Hello Votongy, please reset my account password. My email: ')+'">'+I('whatsapp',18)+'WhatsApp support</a><a class="btn o block" href="mailto:'+esc(V.db.settings.emails[0])+'?subject=Password%20reset">'+I('mail',18)+'Email support</a></div>')};

/* ---------- Organiser sign up ---------- */
V.route('organizer',function(){
  var u=V.me();if(u){setTimeout(function(){V.go('dash-overview')});return ''}
  if(!V.db.settings.allowSignups)return '<div class="wrap page">'+V.empty('lock','Sign-ups are closed','New organiser accounts are paused for now.','<a class="btn p" href="#login">Sign in</a>')+'</div>';
  return '<div class="auth">'+art('Run awards people talk about.','Create a free organiser account. Collect nominations, sell votes and tickets, and get paid to mobile money.',['Free to start, no setup fee','Unique nominee codes made for you','Flyers, results and payouts in one place'])
  +'<section class="auth-form"><form class="auth-box" data-form="signup" novalidate><a class="auth-mlogo" href="#home"><img src="assets/logo.png" alt="Votongy"></a><div><h1>Sign up to Votongy</h1><p class="mut" style="margin-top:6px">Create your organiser account to get your dashboard.</p></div>'
  +'<div class="field"><label for="sn">Full name</label><label class="inp">'+I('user',18)+'<input id="sn" placeholder="Enter your full name" autocomplete="name" required></label></div>'
  +'<div class="field"><label for="so">Organisation (optional)</label><label class="inp">'+I('building',18)+'<input id="so" placeholder="School, company or group" autocomplete="organization"></label></div>'
  +'<div class="field"><label for="se">Email</label><label class="inp">'+I('mail',18)+'<input id="se" type="email" placeholder="Enter your email" autocomplete="email" autocapitalize="none" required></label></div>'
  +'<div class="field"><label for="sp">Phone number</label><label class="inp">'+I('smartphone',18)+'<input id="sp" type="tel" placeholder="Enter phone number" autocomplete="tel" required></label></div>'
  +'<div class="field"><label for="sh">How did you hear about us?</label><label class="inp"><select id="sh"><option value="">Choose one</option><option>WhatsApp</option><option>Facebook</option><option>Instagram</option><option>TikTok</option><option>Friend or colleague</option><option>Event I attended</option><option>Other</option></select>'+I('down',16)+'</label></div>'
  +'<div class="field"><label for="sw">Password</label>'+pw('sw','Enter your password (min. 6 characters)','new-password')+'</div>'
  +'<div class="errtxt" id="serr" aria-live="polite"></div><button class="btn p lg block" type="submit" id="sbtn">Sign up</button>'
  +'<p class="center sm mut">Already have an account? <a class="b" href="#login">Sign in</a></p></form></section></div>';
});
V.forms.signup=function(){
  var v=function(i){return V.$('#'+i).value.trim()},er=V.$('#serr'),f={name:v('sn'),org:v('so'),email:v('se'),phone:v('sp'),heard:v('sh'),pass:V.$('#sw').value};
  if(f.name.length<2)return er.textContent='Enter your full name.';
  if(!/.+@.+\..+/.test(f.email))return er.textContent='Enter a valid email address.';
  if(!/^(\+?233|0)\d{9}$/.test(f.phone.replace(/\s/g,'')))return er.textContent='Enter a valid Ghana phone number.';
  if(f.pass.length<6)return er.textContent='Password must be at least 6 characters.';
  er.textContent='';V.$('#sbtn').disabled=true;
  V.signup(f).then(function(r){V.$('#sbtn').disabled=false;if(r.err)return er.textContent=r.err;V.toast('Account created. Awaiting approval.');V.refreshHeader();V.go('dash-overview')});
};
})();
