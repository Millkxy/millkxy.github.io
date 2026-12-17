/* Runs only when the site was opened from the home-screen icon. There is no browser back button there. */
(function(){
  if(!(navigator.standalone===true||matchMedia('(display-mode:standalone)').matches)) return;
  document.documentElement.classList.add('app');
  var ios=navigator.standalone===true;
  /* our own pages stay in the app window: each one has a "back to home" button */
  function tidy(){ document.querySelectorAll('a[target="_blank"]').forEach(function(a){ if(a.origin===location.origin&&/\.html$/.test(a.pathname)) a.removeAttribute('target'); }); }
  tidy();
  if(!ios) return;
  /* iPhone/iPad: a PDF opened in the app window has no way back, so offer the share sheet (save, print, send) */
  addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('a'); if(!a||!/\.pdf$/i.test(a.pathname)) return;
    if(!a.hasAttribute('download')){ a.target='_blank'; return; }
    if(!navigator.canShare) return;
    e.preventDefault(); if(a.dataset.busy) return; a.dataset.busy='1'; a.style.opacity='.6';
    var url=a.href;
    (a._pdf&&a._pdf.url===url?Promise.resolve(a._pdf.file):fetch(url).then(function(r){ if(!r.ok) throw Error(r.status); return r.blob(); }).then(function(b){ var f=new File([b],a.download||'T.T. Tools.pdf',{type:'application/pdf'}); a._pdf={url:url,file:f}; return f; }))
    .then(function(f){ return navigator.share({files:[f]}); })
    /* AbortError = closed the sheet. NotAllowedError = the download took too long; the file is ready, the next tap works */
    .catch(function(x){ if(x&&x.name!=='AbortError'&&x.name!=='NotAllowedError') window.open(url,'_blank'); })
    .then(function(){ a.dataset.busy=''; a.style.opacity=''; });
  },true);
})();
