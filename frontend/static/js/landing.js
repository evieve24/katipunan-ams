/* Katipunan AMS - Landing screen particles and entrance
   Extracted from frontend/templates/index.html. */

(function(){
  var container=document.getElementById('lpParticles');
  if(container){
    for(var i=0;i<20;i++){
      var p=document.createElement('div');
      p.className='lp-particle';
      var size=Math.random()*4+1.5;
      p.style.cssText='width:'+size+'px;height:'+size+'px;left:'+(Math.random()*100)+'%;bottom:'+(Math.random()*20)+'%;animation-duration:'+(Math.random()*10+8)+'s;animation-delay:'+(Math.random()*8)+'s;opacity:'+(Math.random()*0.5+0.2)+';';
      container.appendChild(p);
    }
  }
}());

function enterSystem(){
  clearLandingAutoProceed();
  var ls=document.getElementById('landingScreen');
  ls.classList.add('fade-out');
  setTimeout(function(){
    ls.style.display='none';
    if(typeof initPostLanding==='function') initPostLanding();
    else {
      // Always show the auth-method choice screen first
      showLockTypeChooser();
    }
  },950);
}

var landingAutoTimer=null;
var landingAutoStartTimer=null;
function clearLandingAutoProceed(){
  if(landingAutoTimer){clearTimeout(landingAutoTimer);landingAutoTimer=null;}
  if(landingAutoStartTimer){clearTimeout(landingAutoStartTimer);landingAutoStartTimer=null;}
}
function startLandingAutoProceed(){
  landingAutoStartTimer=null;
  var note=document.getElementById('lpAutoNote');
  var ls=document.getElementById('landingScreen');
  if(!note||!ls||ls.style.display==='none'||ls.classList.contains('fade-out'))return;
  var seconds=5;
  function tick(){
    if(!ls||ls.style.display==='none'||ls.classList.contains('fade-out')){
      landingAutoTimer=null;
      return;
    }
    if(seconds<=0){landingAutoTimer=null;enterSystem();return;}
    note.textContent='AUTO PROCEEDING IN '+seconds+' SECOND'+(seconds===1?'':'S')+'.';
    seconds-=1;
    landingAutoTimer=setTimeout(tick,1000);
  }
  tick();
}

// After a successful sign-in the page reloads; skip the landing screen once.
window.addEventListener('DOMContentLoaded', function(){
  if(sessionStorage.getItem('kat_force_login')==='1'){
    sessionStorage.removeItem('kat_force_login');
    clearLandingAutoProceed();
    var fl=document.getElementById('landingScreen');
    if(fl){fl.classList.add('fade-out');fl.style.display='none';}
    if(typeof initPostLanding==='function') initPostLanding();
    return;
  }
  if(sessionStorage.getItem('kat_skip_landing')==='1'){
    sessionStorage.removeItem('kat_skip_landing');
    clearLandingAutoProceed();
    var ls=document.getElementById('landingScreen');
    if(ls){ls.classList.add('fade-out');ls.style.display='none';}
    if(typeof initPostLanding==='function') initPostLanding();
    return;
  }
  // Let the entrance animation finish, then show a full 5-second countdown.
  landingAutoStartTimer=setTimeout(startLandingAutoProceed,2800);
});

