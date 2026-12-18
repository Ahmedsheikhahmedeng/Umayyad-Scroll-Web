import {ui} from './locale.js';
import {createGuide} from './guide.js';
import {duration} from './tour-data.mjs';
const portrait = matchMedia('(max-aspect-ratio: 9/10)');

const file = i => i === 0
  ? ('media/umayyad-'+(portrait.matches?'mobile':'desktop')+'.mp4')
  : (portrait.matches?'media/tour-small.mp4':'media/umayyad-tour-desktop.mp4');

const clamp = v => Math.max(0,Math.min(1,v));
const ease = v => { const t=clamp(v);return t*t*(3-2*t) };

// Preview tiles from the same footage keep the chapter legible if a byte
// range takes longer to arrive than the visitor takes to cross a scene.
function previewLayer(video, index, refresh) {
  const canvas=document.createElement('canvas');
  canvas.setAttribute('aria-hidden','true');
  canvas.hidden=true;
  video.after(canvas);
  const ctx=canvas.getContext('2d');
  const sheet=new Image();
  const columns=index?6:5, rows=index?5:3;
  let path, frame=0, last=-1, enabled=false, detailTimer;
  // A stationary visitor on a slow connection can read inscriptions while
  // waiting for the MP4. Continuous scrubbing only uses the small sheet.
  function sharpen(at){
    const still=new Image();
    still.onload=()=>{
      if(!enabled || path!=='tour-portrait' || frame!==at || !ctx)return;
      canvas.width=still.naturalWidth;
      canvas.height=still.naturalHeight;
      ctx.drawImage(still,0,0);
      last=at;
      canvas.hidden=false;
      refresh();
    };
    still.src='media/preview/portrait-tour/'+at+'.webp';
  }
  function paint(){
    if (!enabled || last===frame || !sheet.complete || !sheet.naturalWidth || !ctx) return;
    const w=sheet.naturalWidth/columns, h=sheet.naturalHeight/rows;
    if(canvas.width!==w || canvas.height!==h){
      canvas.width=w;
      canvas.height=h;
    }
    ctx.drawImage(sheet,w*(frame%columns),h*Math.floor(frame/columns),w,h,0,0,w,h);
    last=frame;
    canvas.hidden=false;
  }
  sheet.onload=()=>{paint();refresh()};
  return {
    get time(){return canvas.hidden?null:frame+.5},
    preload(){
      const next=index ? (portrait.matches?'tour-portrait':'tour') : (portrait.matches?'portrait':'plan');
      if(path===next) return;
      path=next;
      last=-1;
      sheet.fetchPriority='high';
      sheet.src='media/preview/'+path+'.webp';
    },
    display(time){
      frame=Math.min(columns*rows-1, Math.floor(time));
      enabled=true;
      clearTimeout(detailTimer);
      if(path==='tour-portrait' && (last!==frame || canvas.width<900)){
        detailTimer=setTimeout(sharpen,260,frame);
      }
      paint();
      if(last===frame)canvas.hidden=false;
    },
    clear(){
      clearTimeout(detailTimer);
      enabled=false;
      canvas.hidden=true;
    }
  };
}

// Both the standalone player and the walk use the same local film clock.
// In the walk, only the shared scroll driver can move the document.
export function startFilm(root,gsap,flow=null) {
  const index=Number(root.dataset.film);
  const end=duration[index];
  const player=root.querySelector('video');
  const stage=root.querySelector('.stage');
  // Keep the poster under the video while the compositor receives the
  // first frame. A leader should never appear before its subject.
  const poster=root.querySelector('.reel img');
  const reveal=()=>requestAnimationFrame(()=>stage.classList.add('framed'));
  function decodePoster(){poster.decode().then(reveal,()=>{
    if(poster.naturalWidth || player.readyState>=2 || player.error)reveal();
    else {
      player.addEventListener('loadeddata',reveal,{once:true});
      player.addEventListener('error',reveal,{once:true});
    }
  })}
  const play=root.querySelector('.time-play');
  const full=root.querySelector('.enlarge');
  const range=root.querySelector('input');
  const next=root.querySelector('.film-next');
  const warning=root.querySelector('.media-warning');
  const guide=createGuide(stage,gsap);
  const solo=root.querySelector('.solo');
  const soloPath=solo?.getAttribute('href');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const preview=previewLayer(player,index,render);
  const transcript=root.querySelector('.transcript');
  const listing=[...transcript.querySelectorAll('[data-cue]')];
  root.querySelector('.open-script').onclick=()=>{
    state(false);
    const current=listing.findLastIndex(link=>Number(link.dataset.cue)<=time);
    listing.forEach((link,i)=>{
      if(i===current)link.setAttribute('aria-current','step');
      else link.removeAttribute('aria-current');
    });
    transcript.showModal();
    transcript.scrollTop=0;
  };
  transcript.querySelector('.dismiss').onclick=()=>transcript.close();
  transcript.addEventListener('click',e=>{
    const link=e.target.closest('[data-cue]');
    if(!link)return;
    transcript.close();
    const at=Number(link.dataset.cue);
    showFirstNote=at===0;
    seek(at+.06);
    range.focus({preventScroll:true});
  });
  let distance=1,time=0,displayed=-1,running=false,animation=0,lastFrame=-1,prepared=false;
  let showFirstNote=false;
  let vertical,requestedY=0,loaded=false,pan=0,frameOffset=0;
  const limit=t=>clamp(t/end)*end;
  function render(){
    const visible=preview.time??(displayed<0?0:displayed);
    // Follow the minaret in the model, and the name on the shrine as the
    // camera turns. Move the leader by exactly the same number of pixels.
    const shift=index
      ? pan*ease((visible-25.7)/2.55)*(1-.18*ease((visible-28.5)/1.5))
      : pan*ease((visible-12.6)/2.1);
    if(shift!==frameOffset){
      frameOffset=shift;
      player.parentElement.style.setProperty('--frame-position','calc(50% - '+shift+'px) 50%');
    }
    guide.render(index,time,player,vertical,visible,shift);
    if(flow){
      if(time>1.5)showFirstNote=false;
      const opening=reduced.matches||!guide.visible||showFirstNote ? 0 : 1-ease((time-.72)/.78);
      stage.style.setProperty('--opening',opening);
      stage.classList.toggle('preface',opening>.02);
      const href=soloPath+'?frame='+Math.round(time*30)+(guide.visible?'':'&notes=off');
      if(solo.getAttribute('href')!==href)solo.setAttribute('href',href);
    }
    const done=time>=end-.025;
    stage.classList.toggle('started',time>.04 || running);
    stage.classList.toggle('finished',done);
    next.hidden=!done;
  }
  function syncScroll(){
    if(flow){flow.move(index,time);return}
    if(reduced.matches){requestedY=0;return}
    requestedY=Math.round(time/end*distance);
    if(Math.abs(scrollY-requestedY)>.5) window.scrollTo({top:requestedY,behavior:'instant'});
  }
  function requestFrame(){
    if(running || !loaded || player.seeking || player.error) return;
    const target=Math.min(end-1/60,time);
    if(Math.abs(player.currentTime-target)>.012) player.currentTime=target;
    else if(player.readyState>=2){
      displayed=player.currentTime;
      preview.clear();
      player.classList.add('ready');
      render();
    }
  }
  function clock(){
    if(!running) return;
    const frame=Math.floor(player.currentTime*30);
    if(frame!==lastFrame && player.readyState>=2 && !player.seeking){
      lastFrame=frame;
      displayed=time=player.currentTime;
      player.classList.add('ready');
      preview.clear();
      syncScroll();
      render();
    }
    animation=requestAnimationFrame(clock);
  }
  function state(on){
    running=on;
    play.classList.toggle('playing',on);
    play.title=on?ui.pause:ui.play;
    play.setAttribute('aria-label',play.title);
    cancelAnimationFrame(animation);
    if(on){lastFrame=-1;clock()}
    else player.pause();
  }
  function seek(at,scroll=true){
    if(!prepared)layout();
    if(running)state(false);
    time=limit(at);
    if(scroll)syncScroll();
    if(Math.abs(displayed-time)>.55 || player.error)preview.display(time);
    else if(Math.abs(displayed-time)<.15)preview.clear();
    requestFrame();
    render();
  }
  function toggle(){
    if(!prepared)layout();
    if(running){
      state(false);
      seek(player.currentTime);
      return;
    }
    if(player.error)return;
    if(time>=end-.025)seek(0);
    if(flow)syncScroll();
    player.currentTime=time;
    state(true);
    player.play().catch(()=>{if(player.paused)state(false)});
  }
  function layout(){
    if(!prepared){prepared=true;decodePoster()}
    if(!flow)distance=Math.max(1,document.documentElement.scrollHeight-innerHeight);
    vertical=!index && portrait.matches;
    const filmWidth=stage.clientHeight*(index?1:9/16);
    const travel=filmWidth*(index ? .16 : .042);
    pan=portrait.matches?Math.max(0,Math.min((filmWidth-stage.clientWidth)/2,travel)):0;
    const path=file(index);
    const changing=player.getAttribute('src')!==path;
    guide.clear();
    if(changing){
      loaded=false;
      displayed=-1;
      player.classList.remove('ready');
      preview.clear();
      preview.preload();
      warning.hidden=true;
      play.disabled=false;
      player.src=path;
      if(running){
        player.currentTime=time;
        player.play().catch(()=>state(false));
      }
    }
    if(!flow)syncScroll();
    render();
  }
  player.addEventListener('loadedmetadata',()=>{loaded=true;requestFrame()});
  function frameReady(){
    if(player.seeking || player.readyState<2)return;
    displayed=player.currentTime;
    player.classList.add('ready');
    if(Math.abs(time-displayed)<.15 || running)preview.clear();
    if(!running)requestFrame();
    render();
  }
  player.addEventListener('loadeddata',frameReady);
  player.addEventListener('seeked',frameReady);
  player.addEventListener('ended',()=>{state(false);seek(end)});
  player.addEventListener('error',()=>{
    if(!player.error)return;
    state(false);
    play.disabled=true;
    warning.hidden=false;
    preview.display(time);
    render();
  });
  if(!flow)window.addEventListener('scroll',()=>{
    if(reduced.matches)return;
    const y=Math.max(0,Math.min(scrollY,distance));
    if(Math.abs(y-requestedY)<1)return;
    requestedY=y;
    seek(y/distance*end,false);
  },{passive:true});
  window.addEventListener('wheel',()=>{if(running)state(false)},{passive:true});
  window.addEventListener('touchmove',()=>{if(running)state(false)},{passive:true});
  const reflow=()=>{if(prepared)layout()};
  window.addEventListener('resize',reflow);
  reduced.addEventListener('change',reflow);
  window.addEventListener('pagehide',()=>state(false));
  document.addEventListener('visibilitychange',()=>{if(document.hidden)state(false)});
  portrait.addEventListener('change',reflow);
  range.addEventListener('input',()=>seek(range.valueAsNumber/30));
  play.onclick=toggle;
  stage.addEventListener('click',e=>{
    if(!e.target.closest('a,button,input,.console,.scene-caption,.tour-top,.tour-bottom'))toggle();
  });
  if(!document.fullscreenEnabled)full.hidden=true;
  full.onclick=async()=>{
    try{
      if(document.fullscreenElement)await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    }catch{full.hidden=true}
  };
  document.addEventListener('fullscreenchange',()=>{
    full.title=document.fullscreenElement?ui.exit:ui.fullscreen;
    full.setAttribute('aria-label',full.title);
    layout();
  });
  window.addEventListener('keydown',e=>{
    if(flow && (!flow.active(index) || document.querySelector('dialog[open]') || e.target.closest('input,select,textarea') && e.target!==range))return;
    if(transcript.open || e.ctrlKey || e.metaKey || e.altKey)return;
    if(!flow && e.key==='Escape' && !document.fullscreenElement){root.querySelector('.film-home').click();return}
    if(e.key.toLowerCase()==='f' && !full.hidden){full.click();return}
    if(e.key===' ' && !e.target.closest('a,button')){e.preventDefault();toggle()}
    if(e.target===range)return;
    if(e.key==='ArrowLeft' || e.key==='ArrowRight'){
      e.preventDefault();
      seek(time+(e.key==='ArrowLeft'?-1:1));
    }
  });
  if(flow){
    root.querySelector('.annotations').addEventListener('click',()=>{render();flow.notes(index,guide.visible)});
    return {
      get time(){return time},
      get running(){return running},
      get visible(){return guide.visible},
      prepare(){if(!prepared)layout()},
      scrub(at){if(!prepared || Math.abs(time-at)>.002)seek(at,false)},
      stop(){if(running)state(false)},
      notes(on){guide.setVisible(on);if(prepared)render()}
    };
  }
  const params=new URLSearchParams(location.search);
  time=limit((Number(params.get('frame'))||0)/30);
  history.scrollRestoration='manual';
  layout();
  seek(time);
  if(params.get('notes')==='off')guide.setVisible(false);
  const language=root.querySelector('.language');
  language.addEventListener('click',()=>{
    try{localStorage.setItem('umayyad-language',language.hreflang)}catch{}
    const url=new URL(language.href);
    url.searchParams.delete('notes');
    url.searchParams.set('frame',Math.round(time*30));
    if(!guide.visible)url.searchParams.set('notes','off');
    language.href=url.href;
  });
  if(!reduced.matches){
    gsap.from(root.querySelector('.tour-top'),{y:-15,opacity:0,duration:.62,ease:'power3.out'});
    gsap.from(root.querySelector('.tour-bottom'),{y:12,opacity:0,duration:.62,ease:'power3.out'});
  }
}
