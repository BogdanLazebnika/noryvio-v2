(() => {
  'use strict';
  const g=document.querySelector('.gallery-v2'); if(!g)return;
  const track=g.querySelector('.gallery-track'), slides=[...track.querySelectorAll('.gallery-slide')], thumbs=[...g.querySelectorAll('[data-slide]')], dialog=document.querySelector('#photoDialog'), large=dialog.querySelector('#largePhoto');
  const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  let index=0, target=null, settleTimer, pointerStart=null, suppressUntil=0, modalStart=null;
  const normalized=i=>(i+slides.length)%slides.length;
  function paint(i){index=normalized(i); thumbs.forEach((b,n)=>b.setAttribute('aria-pressed',String(n===index))); const label=thumbs[index].getAttribute('aria-label');g.querySelector('.gallery-counter').textContent=`${String(index+1).padStart(2,'0')} / ${String(slides.length).padStart(2,'0')}`;g.querySelector('.gallery-caption').textContent=label;if(dialog.open){large.src=slides[index].querySelector('img').src;large.alt=slides[index].querySelector('img').alt;dialog.querySelector('.modal-count').textContent=`${index+1} / ${slides.length}`;dialog.querySelector('.modal-caption').textContent=label;}}
  function go(i,instant=false){const next=normalized(i); const wrap=Math.abs(next-index)>1;target=next;paint(next);track.scrollTo({left:next*track.clientWidth,behavior:instant||wrap||reduce()?'instant':'smooth'});clearTimeout(settleTimer);settleTimer=setTimeout(settle,500);}
  function settle(){target=null;paint(Math.round(track.scrollLeft/Math.max(track.clientWidth,1)));}
  track.addEventListener('scroll',()=>{if(target===null)paint(Math.round(track.scrollLeft/Math.max(track.clientWidth,1)));clearTimeout(settleTimer);settleTimer=setTimeout(settle,120);},{passive:true});
  track.addEventListener('scrollend',settle);
  thumbs.forEach((b,i)=>b.addEventListener('click',()=>go(i)));
  g.querySelectorAll('[data-gallery-step]').forEach(b=>b.addEventListener('click',()=>go(index+Number(b.dataset.galleryStep))));
  track.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();go(e.key==='Home'?0:e.key==='End'?slides.length-1:index+(e.key==='ArrowLeft'?-1:1));}});
  track.addEventListener('pointerdown',e=>{pointerStart={x:e.clientX,y:e.clientY};target=null;},{passive:true});
  track.addEventListener('pointerup',e=>{if(pointerStart&&Math.hypot(e.clientX-pointerStart.x,e.clientY-pointerStart.y)>12)suppressUntil=performance.now()+350;pointerStart=null;},{passive:true});
  track.addEventListener('pointercancel',()=>{pointerStart=null;suppressUntil=performance.now()+350;},{passive:true});
  function show(){if(dialog.open)return;dialog.showModal();paint(index);dialog.querySelector('#closePhoto').focus();}
  slides.forEach((b,i)=>b.addEventListener('click',()=>{if(performance.now()<suppressUntil)return;go(i,true);show();}));
  g.querySelector('.gallery-expand').addEventListener('click',show);
  dialog.querySelector('#closePhoto').addEventListener('click',()=>dialog.close());
  dialog.querySelectorAll('[data-modal-step]').forEach(b=>b.addEventListener('click',()=>go(index+Number(b.dataset.modalStep),true)));
  dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();go(index+(e.key==='ArrowLeft'?-1:1),true);}});
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
  dialog.querySelector('.modal-stage').addEventListener('touchstart',e=>{if(e.touches.length===1)modalStart={x:e.touches[0].clientX,y:e.touches[0].clientY};},{passive:true});
  dialog.querySelector('.modal-stage').addEventListener('touchend',e=>{if(!modalStart)return;const t=e.changedTouches[0],dx=t.clientX-modalStart.x,dy=t.clientY-modalStart.y;if(Math.abs(dx)>42&&Math.abs(dx)>Math.abs(dy)*1.4)go(index+(dx<0?1:-1),true);modalStart=null;},{passive:true});
  dialog.addEventListener('close',()=>{go(index,true);g.querySelector('.gallery-expand').focus({preventScroll:true});});
  let width=track.clientWidth;new ResizeObserver(()=>{if(track.clientWidth!==width){width=track.clientWidth;go(index,true);}}).observe(track);
  paint(0);
})();
