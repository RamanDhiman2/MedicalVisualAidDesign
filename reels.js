(()=>{
/* Sample videos play muted while on screen; only one has sound at a time */
const reels=[...document.querySelectorAll(".reel video")];
/* thumbnails load only when the section is near */
const posters=new IntersectionObserver(es=>es.forEach(({target:v,isIntersecting})=>{if(isIntersecting){v.poster=v.dataset.poster;posters.unobserve(v)}}),{rootMargin:"600px"});
const reelsSeen=new IntersectionObserver(es=>es.forEach(({target:v,isIntersecting})=>{
  v.seen=isIntersecting;
  if(!isIntersecting)v.pause();
  else if(!v.stopped)v.play().catch(()=>{});
}),{threshold:.4});
reels.forEach(v=>{
  const b=v.nextElementSibling;
  v.muted=true;
  posters.observe(v);
  b.addEventListener("click",()=>{v.muted=!v.muted;if(!v.muted){v.volume=v.volume||1;v.play()}});
  v.addEventListener("volumechange",()=>{
    const on=!v.muted&&v.volume>0;
    b.textContent=on?"🔊 Sound on":"🔇 Tap for sound";
    if(on)reels.forEach(o=>{if(o!==v)o.muted=true});
  });
  v.addEventListener("pause",()=>{if(v.seen)v.stopped=true}); // paused by the viewer: do not restart on scroll
  v.addEventListener("play",()=>{v.stopped=false});
  if(!matchMedia("(prefers-reduced-motion:reduce)").matches)reelsSeen.observe(v);
});
})();
