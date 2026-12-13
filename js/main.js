(function(){
  var body=document.body, intro=document.getElementById('intro');
  function split(el){
    var words=el.textContent.trim().split(/\s+/), n=0; el.textContent='';
    words.forEach(function(w,wi){
      var word=document.createElement('span'); word.className='word'; word.setAttribute('aria-hidden','true');
      for(var i=0;i<w.length;i++){var s=document.createElement('span');s.textContent=w[i];s.style.setProperty('--i',n++);word.appendChild(s);}
      el.appendChild(word);
      if(wi<words.length-1) el.appendChild(document.createTextNode(' '));
    });
  }
  split(document.getElementById('introName'));
  split(document.getElementById('heroName'));

  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var done=false, timer, raf, count=document.getElementById('count'), DURATION=2700;
  function reveal(){
    if(done) return; done=true; clearTimeout(timer); cancelAnimationFrame(raf); count.textContent='100';
    intro.classList.add('is-leaving'); body.classList.remove('is-intro');
    setTimeout(function(){ body.classList.add('is-in'); }, reduce?0:420);
    setTimeout(function(){ intro.remove(); }, reduce?0:1050);
  }
  function start(){
    intro.classList.add('is-playing');
    var t0=performance.now();
    (function tick(now){
      var p=Math.min(1,(now-t0)/DURATION), e=1-Math.pow(1-p,3);
      count.textContent=String(Math.round(e*100)).padStart(2,'0');
      if(p<1) raf=requestAnimationFrame(tick);
    })(t0);
    timer=setTimeout(reveal, reduce?0:DURATION+200);
  }
  intro.addEventListener('click',reveal);
  document.getElementById('skip').addEventListener('click',reveal);
  window.addEventListener('keydown',function(e){ if(!done&&(e.key==='Escape'||e.key==='Enter'||e.key===' ')) reveal(); });
  if(document.fonts&&document.fonts.ready){document.fonts.ready.then(start);}else{start();}
  var spot=document.getElementById('spot');
  if(window.matchMedia('(hover: hover) and (pointer: fine)').matches && !reduce){
    var x=innerWidth/2,y=innerHeight/2,cx=x,cy=y;
    window.addEventListener('pointermove',function(e){x=e.clientX;y=e.clientY;body.classList.add('has-pointer');});
    (function loop(){cx+=(x-cx)*.12;cy+=(y-cy)*.12;spot.style.transform='translate('+(cx-260)+'px,'+(cy-260)+'px)';requestAnimationFrame(loop);})();
  }
  var lastFocus=null, closing=false;
  function openDialog(d){
    if(!d||d.open) return;
    lastFocus=document.activeElement;
    d.showModal(); body.classList.add('has-dialog');
    if(d.classList.contains('case')) d.scrollTop=0;
    requestAnimationFrame(function(){ requestAnimationFrame(function(){ d.classList.add('is-open'); }); });
  }
  function closeDialog(d){
    if(!d.open||closing) return; closing=true;
    d.classList.remove('is-open');
    setTimeout(function(){ d.close(); body.classList.remove('has-dialog'); closing=false; if(lastFocus) lastFocus.focus(); }, reduce?0:450);
  }
  document.querySelectorAll('[data-open]').forEach(function(b){
    b.addEventListener('click',function(){ openDialog(document.getElementById(b.getAttribute('data-open'))); });
  });
  document.querySelectorAll('dialog').forEach(function(d){
    d.querySelectorAll('[data-close]').forEach(function(b){ b.addEventListener('click',function(){ closeDialog(d); }); });
    d.addEventListener('cancel',function(e){ e.preventDefault(); closeDialog(d); });
    d.addEventListener('click',function(e){ if(e.target===d) closeDialog(d); });
  });
  if(location.hash==='#contact') openDialog(document.getElementById('contact'));

  var reveals=document.querySelectorAll('.reveal');
  if('IntersectionObserver' in window && !reduce){
    var io=new IntersectionObserver(function(entries){
      entries.forEach(function(en){ if(en.isIntersecting){ en.target.classList.add('is-visible'); io.unobserve(en.target); } });
    },{threshold:.15,rootMargin:'0px 0px -8% 0px'});
    reveals.forEach(function(el){ io.observe(el); });
  } else {
    reveals.forEach(function(el){ el.classList.add('is-visible'); });
  }

  var dialog=document.getElementById('contact');
  var toast=dialog.querySelector('.contact__toast');
  dialog.querySelectorAll('[data-copy]').forEach(function(btn){
    btn.addEventListener('click',function(){
      var text=btn.getAttribute('data-copy');
      function done(){
        btn.textContent='Copied'; btn.classList.add('is-copied'); toast.textContent='Copied '+text;
        setTimeout(function(){ btn.textContent='Copy'; btn.classList.remove('is-copied'); }, 1800);
      }
      if(navigator.clipboard&&window.isSecureContext){ navigator.clipboard.writeText(text).then(done,fallback); } else { fallback(); }
      function fallback(){
        var t=document.createElement('textarea'); t.value=text; t.setAttribute('readonly',''); t.style.position='fixed'; t.style.opacity='0';
        dialog.appendChild(t); t.select();
        try{ document.execCommand('copy'); done(); }catch(err){ btn.textContent='Press Ctrl+C'; }
        t.remove();
      }
    });
  });
})();
