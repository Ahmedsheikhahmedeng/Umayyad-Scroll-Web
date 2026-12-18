import {ui} from './locale.js';
import {gsap} from 'gsap';
import Lenis from 'lenis';
import {startClock} from './times.js';
import {startFilm} from './films.js';
import {createStory} from './story.js';

const $ = sel=>document.querySelector(sel);
const $$ = sel=>Array.from(document.querySelectorAll(sel));
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const menu=$('#mobile');
const header=$('.bar');
const home=$('.hero');
const navItems=$$('.nav a');
const sections=navItems.map(link=>document.getElementById(link.hash.slice(1)));
let smooth,story, tops=[], previousY=-1, active=-1, needsMeasure=true;
const measure=()=>{needsMeasure=true};

function goTo(y,immediate=false,enter=false) {
  if (smooth) smooth.scrollTo(y,{immediate,duration:enter?2.45:.92,easing:enter?t=>t*t*(3-2*t):t=>1-(1-t)**4});
  else window.scrollTo({top:y,behavior:'instant'});
}
function initScroll(){
  smooth?.destroy();
  smooth = reduced.matches ? null : new Lenis({autoRaf:false,lerp:.115, smoothWheel:true});
  measure();
}
function tick(t){
  if(needsMeasure){
    tops=sections.map(el=>el?el.getBoundingClientRect().top+scrollY:Infinity);
    story?.measure();
    previousY=-1;
    needsMeasure=false;
  }
  smooth?.raf(t*1000);
  const y=scrollY;
  if(y===previousY) return;
  previousY=y;
  header.classList.toggle('scrolled',y>42 || !home);
  if (!home) return;
  header.classList.toggle('over-film',story.update(y));
  const current=tops.findLastIndex(top=>top<=y+innerHeight*.38);
  if(current!==active) {
    active=current;
    navItems.forEach((link,i)=>i===active?link.setAttribute('aria-current','location'):link.removeAttribute('aria-current'));
  }
}

// Each language has its own HTML. Carry the selected view across a language
// switch without tying the tour to the height of the translated page.
function setupLanguage(){
  const link=$('.language');
  const picker=$('#space');
  const views=$$('main > section[id], #tarihce, #photography');
  const destination=new URL(link.href);
  let lastControl;
  document.addEventListener('focusin',event=>{
    if(event.target.closest('main')) lastControl=event.target;
  });
  link.addEventListener('click',event=>{
    if(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    try { localStorage.setItem('umayyad-language',link.hreflang); } catch {}
    // A day or picture control can be visible at the bottom of the previous
    // section. Keep the feature the visitor was using in view.
    const rect=lastControl?.getBoundingClientRect();
    const focused=rect?.height && rect.top<innerHeight && rect.bottom>header.offsetHeight
      ? lastControl.closest('section, #photography') : null;
    const section=focused?.id ? focused : views.findLast(el=>el.getBoundingClientRect().top<=innerHeight*.38);
    const url=new URL(destination);
    if(section && section.id!=='baslangic') url.hash=section.id;
    story?.transfer(url);
    if(picker?.selectedIndex>0) url.searchParams.set('space',picker.value);
    const day=$('.today')?.dataset.offset;
    if(day && day!=='0') url.searchParams.set('day',day);
    link.href=url.href;
  });
  if(!home) return;
  const params=new URLSearchParams(location.search);
  const space=Number(params.get('space'));
  if(Number.isInteger(space) && space>0 && space<picker.length){
    picker.selectedIndex=space;
    picker.dispatchEvent(new Event('change'));
  }

}

function setupNavigation(){
  const toggle=$('.menu-toggle');
  toggle.addEventListener('click',()=>{
    menu.showModal();
    toggle.setAttribute('aria-expanded','true');
  });
  menu.addEventListener('close',()=>toggle.setAttribute('aria-expanded','false'));
  for(const close of $$('.dismiss')) close.onclick=()=>close.closest('dialog').close();
  for (const link of $$('a')) {
    link.addEventListener('click',event=>{
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button!==0) return;
      if(menu.open) menu.close();
      if(!link.getAttribute('href').startsWith('#')) return;
      const target=document.getElementById(link.hash.slice(1));
      if(!target) return;
      event.preventDefault();
      if(location.hash!==link.hash){
        const route=new URL(location.href);
        route.hash=link.hash;
        route.searchParams.delete('moment');
        route.searchParams.delete('crossing');
        route.searchParams.delete('notes');
        history.pushState(null,'',route);
      }
      story?.stop();
      // Match CSS anchor offsets when Lenis scrolls to an absolute coordinate.
      const margin=parseFloat(getComputedStyle(target).scrollMarginTop)||0;
      const y=target.getBoundingClientRect().top+scrollY-margin;
      const focusTarget=target;
      focusTarget.setAttribute('tabindex','-1');
      focusTarget.focus({preventScroll:true});
      if(link.hash==='#walk' && scrollY<y && !reduced.matches){
        // Start the tour in the same frame when it is selected from the menu.
        const approach=$('.entrance').getBoundingClientRect().top+scrollY;
        if(scrollY<approach && !link.closest('.history'))goTo(approach,true);
        goTo(y,false,true);
        return;
      }
      const jump=Math.abs(y-scrollY)>innerHeight*2;
      if(jump && !reduced.matches && document.startViewTransition){
        document.startViewTransition(()=>{
          goTo(y,true);
          tick(performance.now()/1000);
        });
      } else goTo(y,jump);
    });
  }
  if(!home && $('.arsiv')) $('.nav a[href$="#tarihce"]').setAttribute('aria-current','page');
}

function setupGallery(){
  const slides=$$('.slide');
  const picker=$('#space');
  const zoom=$('.zoom');
  let index=0;
  $('.gallery').classList.add('interactive');
  function show(n,animate=true){
    index=(n+slides.length)%slides.length;
    slides.forEach((el,i)=>{
      el.hidden=i!==index;
      el.classList.toggle('animated',animate && i===index);
    });
    picker.value=index;
    if(zoom.open){
      const img=slides[index].querySelector('img').cloneNode();
      img.loading='eager';
      $('.zoom-image').replaceChildren(img);
      $('.zoom-caption span').textContent=slides[index].querySelector('h3').textContent;
    }
    measure();
  }
  show(0,false);
  for(const el of $$('.scene-photo')) el.onclick=()=>{
    zoom.showModal();
    show(index,false);
  };
  for(const el of $$('[data-step]')) el.onclick=()=>show(index+Number(el.dataset.step));
  picker.onchange=()=>show(+picker.value);
  for(const container of [$('.gallery'),zoom]){
    container.addEventListener('keydown',e=>{
      if(e.target===picker || !['ArrowLeft','ArrowRight'].includes(e.key)) return;
      e.preventDefault();
      if(e.key==='ArrowLeft') show(index+(ui.ar?1:-1));
      if(e.key==='ArrowRight') show(index+(ui.ar?-1:1));
      if(e.target.closest('.scene-photo')) slides[index].querySelector('button').focus({preventScroll:true});
    });
    let start;
    container.addEventListener('touchstart',e=>{start=e.touches[0]},{passive:true});
    container.addEventListener('touchend',e=>{
      if(!start) return;
      const dx=e.changedTouches[0].clientX-start.clientX;
      const dy=e.changedTouches[0].clientY-start.clientY;
      if(Math.abs(dx)>50 && Math.abs(dx)>Math.abs(dy)*1.5) show(index-Math.sign(dx)*(ui.ar?-1:1));
      start=null;
    },{passive:true});
  }
  zoom.addEventListener('close',()=>slides[index].querySelector('button').focus({preventScroll:true}));
}

function setupSound(){
  const audio=new Audio();
  audio.preload='none';
  audio.loop=true;
  audio.src='media/avlu.mp3';
  audio.volume=.72;
  const buttons=$$('.sound');
  const listen=$('.listen .sound-name');
  const initial=listen?.textContent;
  function state(playing){
    for(const button of buttons){
      button.setAttribute('aria-pressed',String(playing));
      const text=button.querySelector('.sound-name');
      text.textContent=playing?ui.mute:text===listen?initial:ui.sound;
      button.setAttribute('aria-label',text.textContent);
    }
  }
  for(const button of buttons) button.onclick=()=>{
    if(!audio.paused) audio.pause();
    else audio.play().catch(()=>state(false));
  };
  audio.addEventListener('playing',()=>state(true));
  audio.addEventListener('pause',()=>state(false));
  window.addEventListener('pagehide',()=>audio.pause());
}

function setupCover(){
  const mm=gsap.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference)',()=>{
    const cover=$('.cover');
    const heading=$('.heading');
    const idle=gsap.to(cover,{scale:1.025,duration:15,repeat:-1,yoyo:true,ease:'sine.inOut'});
    const observer=new IntersectionObserver(([entry])=>idle.paused(!entry.isIntersecting));
    observer.observe(home);
    let last=-1;
    const drift=()=>{
      if (scrollY===last) return;
      last=scrollY;
      if(scrollY>innerHeight*1.5)return;
      gsap.set(heading,{y:scrollY*.22,opacity:Math.max(0,1-scrollY/(innerHeight*.38))});
      const progress=Math.min(1,scrollY/innerHeight);
      gsap.set(cover.querySelector('img'),{scale:1+progress*.095,yPercent:progress*3});
    };
    gsap.ticker.add(drift);
    return ()=>{
      observer.disconnect();
      gsap.ticker.remove(drift);
      gsap.set(heading,{clearProps:'transform,opacity'});
      gsap.set(cover.querySelector('img'),{clearProps:'transform'});
    };
  });
}

function onPage(){
  const film=$('main[data-film]');
  if(film){
    setupSound();
    startFilm(film,gsap);
    return;
  }
  if(home && ['#tur','#iceri'].includes(location.hash)){
    const frame=Number(new URLSearchParams(location.search).get('frame'))||0;
    const walk=location.hash==='#iceri'||frame>=450;
    const route=new URL($$('.solo')[walk?1:0].href);
    if(frame)route.searchParams.set('frame',walk?Math.max(0,frame-450):frame);
    location.replace(route.href);
    return;
  }
  setupNavigation();
  initScroll();
  reduced.addEventListener('change',initScroll);
  if(home){
    setupGallery();
    story=createStory($('.story'),gsap,y=>goTo(y,true),reduced);
    setupCover();
    setupSound();
  }
  startClock();
  setupLanguage();
  new ResizeObserver(measure).observe(document.body);
  window.addEventListener('resize',measure);
  window.addEventListener('pageshow',measure);
  gsap.ticker.add(tick);
  tick(performance.now()/1000);
}
onPage();
