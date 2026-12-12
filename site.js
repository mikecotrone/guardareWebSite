document.documentElement.classList.add('js');
var rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (rm) { document.querySelectorAll('video').forEach(function(v){ v.removeAttribute('autoplay'); v.pause(); }); }
var els = document.querySelectorAll('.card,.section-head,.tl-item,.timeline');
if (rm || !('IntersectionObserver' in window)) {
  els.forEach(function(el){ el.classList.add('vis'); });
} else {
  document.querySelectorAll('.tl-item').forEach(function(el,i){ el.style.transitionDelay = (i*140)+'ms'; });
  document.querySelectorAll('.grid').forEach(function(g){
    g.querySelectorAll('.card').forEach(function(c,i){ c.style.transitionDelay = (i*90)+'ms'; });
  });
  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(e){ if (e.isIntersecting){ e.target.classList.add('vis'); io.unobserve(e.target); } });
  }, {threshold:.12});
  els.forEach(function(el){ io.observe(el); });
}

var plx = [].slice.call(document.querySelectorAll('[data-plx]'));
if (plx.length && !rm && matchMedia('(pointer:fine)').matches) {
  var plxTick = false;
  var plxScroll = function(){
    if (plxTick) return; plxTick = true;
    requestAnimationFrame(function(){
      var y = window.scrollY || window.pageYOffset;
      plx.forEach(function(el){
        el.style.transform = 'translate3d(0,' + (y * parseFloat(el.getAttribute('data-plx'))) + 'px,0)';
      });
      plxTick = false;
    });
  };
  addEventListener('scroll', plxScroll, {passive:true});
  plxScroll();
}

/* click-to-zoom for screenshots */
(function(){
  var shots = [].slice.call(document.querySelectorAll('.shot img'));
  if (!shots.length) return;
  var box = null, last = null;
  function close(){
    if (!box) return;
    document.body.removeChild(box); box = null;
    document.documentElement.classList.remove('zoom-open');
    document.removeEventListener('keydown', onKey);
    if (last) last.focus();
  }
  function onKey(e){ if (e.key === 'Escape' || e.key === 'Esc') close(); }
  function open(img){
    close(); last = img;
    box = document.createElement('div');
    box.className = 'zoom';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', img.alt);
    var btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'zoom-close'; btn.setAttribute('aria-label', 'Close'); btn.innerHTML = '&times;';
    var big = document.createElement('img');
    big.src = img.currentSrc || img.src; big.alt = img.alt;
    box.appendChild(btn); box.appendChild(big);
    box.addEventListener('click', close);
    document.body.appendChild(box);
    document.documentElement.classList.add('zoom-open');
    document.addEventListener('keydown', onKey);
    btn.focus();
  }
  shots.forEach(function(img){
    img.setAttribute('tabindex', '0');
    img.setAttribute('role', 'button');
    img.addEventListener('click', function(){ open(img); });
    img.addEventListener('keydown', function(e){
      if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); open(img); }
    });
  });
})();

/* menu button on phones */
(function(){
  var hdr = document.querySelector('header'), btn = document.querySelector('.nav-toggle');
  if (!hdr || !btn) return;
  function set(o){ hdr.classList.toggle('open', o); btn.setAttribute('aria-expanded', o ? 'true' : 'false'); }
  btn.addEventListener('click', function(e){ e.stopPropagation(); set(!hdr.classList.contains('open')); });
  hdr.querySelectorAll('.nav > ul a').forEach(function(a){ a.addEventListener('click', function(){ set(false); }); });
  document.addEventListener('click', function(e){ if (!hdr.contains(e.target)) set(false); });
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape' || e.key === 'Esc') set(false); });
})();
