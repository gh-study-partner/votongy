(function(){
var V=window.V;
V.ready.then(function(){
  V.mountShell();V.refreshHeader();V.render();
  if('serviceWorker' in navigator&&location.protocol.indexOf('http')===0){try{navigator.serviceWorker.register('sw.js').catch(function(){})}catch(e){}}
}).catch(function(e){document.getElementById('shell').innerHTML='<p style="padding:24px">Could not start Votongy: '+(e&&e.message)+'</p>'});
})();
