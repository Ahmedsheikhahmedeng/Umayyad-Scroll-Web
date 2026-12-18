import {ui} from './locale.js';
import {duration,locations,scenes} from './tour-data.mjs';

const bounded=(v,min,max)=>Math.max(min,Math.min(v,max));
function sample(track,time) {
  const i=track.findLastIndex(([at])=>at<=time);
  if (i<0) return track[0].slice(1);
  const [at,x,y]=track[i];
  if(i===track.length-1) return [x,y];
  const [end,a,b]=track[i+1];
  const t=(time-at)/(end-at);
  return [x+t*(a-x),y+t*(b-y)];
}

// Coordinates are measured in the *rendered* frame, including the offset
// from object-fit, the portrait crop, and any bars around a contained film.
function getFrame(parent,video,vertical) {
  const bounds=parent.getBoundingClientRect();
  const rect=video.getBoundingClientRect();
  const aspect=vertical?9/16:16/9;
  const fit=getComputedStyle(video).objectFit==='cover'?Math.max:Math.min;
  const h=fit(rect.width/aspect,rect.height), w=h*aspect;
  return {
    x:rect.left-bounds.left+(rect.width-w)/2,
    y:rect.top-bounds.top+(rect.height-h)/2,w,h
  };
}

// Pick a clear area for the full movement of the arrow in this shot.
// The caption can drift slightly without switching sides mid-pan.
function arrange(box,cue,vertical){
  const {frame,width,height,min,max,w,h,edge}=box;
  const track=vertical?cue.portrait:(frame.w>width*1.25 && cue.narrow?cue.narrow:cue.target);
  const toX=px=>bounded(frame.x+frame.w*px/100,22,width-22);
  const toY=py=>bounded(frame.y+frame.h*py/100,Math.min(min-7,Math.max(22,height*.145)),max+5);
  const xs=track.map(p=>toX(p[1])),ys=track.map(p=>toY(p[2]));
  const compact=width<height*.98;
  const inset=edge+(compact?0:width*.013);
  const leftGap=Math.min(...xs)-inset-w, rightGap=width-inset-w-Math.max(...xs);
  let right=cue.side==='right',level=cue.level;
  const above=Math.min(...ys)-min-h,below=max-Math.max(...ys)-h;
  if(compact || (right?rightGap:leftGap)<50){
    if(!compact && Math.max(above,below)<40 && Math.max(leftGap,rightGap)>38){
      right=rightGap>leftGap;
    }else{
      const preferTop=level<.5;
      const useTop=preferTop?above>40 || above>=below:below<40 && above>=below;
      level=useTop?0:1;
    }
  }
  const left=right?width-inset-w:inset;
  return time=>{
    const [px,py]=sample(track,time),x=toX(px),y=toY(py);
    const drift=level===0?Math.max(0,y-min-h-75)*.1:
      level===1?-Math.max(0,max-y-h-75)*.1:(y-height/2)*.12;
    const top=bounded(min+(max-min-h)*level+drift,min,max-h);
    return {x,y,card:{x:left,y:top,w,h}};
  };
}

// The line comes out of the nearest edge, turns once and ends in an
// arrowhead just before the focus ring. SVG units here are CSS pixels.
function connect(thread,spot,x,y,box){
  const vertical=y<box.y || y>box.y+box.h;
  const fromTop=vertical && (x>box.x-24 && x<box.x+box.w+24);
  const dx=x<box.x+box.w/2?-1:1;
  const dy=y<box.y+box.h/2?-1:1;
  const sx=fromTop ? bounded(x,box.x+26,box.x+box.w-26) : box.x+(dx>0?box.w:0);
  const sy=fromTop ? box.y+(dy>0?box.h:0) : box.y+box.h*.5;
  const length=fromTop?Math.abs(y-sy):Math.abs(x-sx);
  const reach=Math.min(72,length*.36);
  const cx=sx+(fromTop?0:dx*reach), cy=sy+(fromTop?dy*reach:0);
  const angle=Math.atan2(y-cy,x-cx);
  const ex=x-Math.cos(angle)*13,ey=y-Math.sin(angle)*13;
  thread.setAttribute('d',`M${sx} ${sy} L${cx} ${cy} L${ex} ${ey}`);
  spot.setAttribute('transform',`translate(${x} ${y}) rotate(${angle*180/Math.PI})`);
}

export function createGuide(parent,gsap){
  const get=sel=>parent.querySelector(sel);
  const toggle=get('.annotations'), layer=get('.guide-layer');
  const card=get('.scene-caption'), title=card.querySelector('h2'), body=card.querySelector('p');
  const spot=get('.spot'),thread=get('.thread'),dot=get('.plan-dot'),place=get('.place');
  const top=get('.tour-top'),bottom=get('.tour-bottom');
  const slider=get('input'),clock=get('.elapsed');
  let current, geometry, lastArgs, lastShown, lastLabel;
  const clear=()=>{geometry=null};
  const observer=new ResizeObserver(()=>{
    clear();
    if(lastArgs && parent.offsetHeight) render(...lastArgs);
  });
  // The tour video grows from the arch inside a fixed stage.
  for(const element of [parent,parent.querySelector('.reel'),top,bottom,card]) observer.observe(element);

  function measure(video,vertical){
    const bounds=parent.getBoundingClientRect();
    const start=top.getBoundingClientRect();
    const end=bottom.getBoundingClientRect();
    const height=bounds.height, width=bounds.width;
    const pad=Math.min(28,.023*height);
    geometry=arrange({width,height,edge:start.left-bounds.left,
      min:start.bottom-bounds.top+pad,max:end.top-bounds.top-pad,
      w:card.offsetWidth,h:card.offsetHeight, frame:getFrame(parent,video,vertical)},current,vertical);
  }
  function render(index,time,video,vertical,shownTime=time,shift=0){
    lastArgs=[index,time,video,vertical,shownTime,shift];
    const second=time;
    const cue=scenes[index].findLast(item=>item.at<=shownTime) || scenes[index][0];
    if(current!==cue){
      current=cue;
      clear();
      const [heading,text,location]=ui.guide[index][scenes[index].indexOf(cue)];
      title.textContent=heading;
      body.textContent=text;
      place.textContent=location;
      if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
        gsap.fromTo(thread,{strokeDashoffset:1},{strokeDashoffset:0,duration:.45,ease:'power3.out',overwrite:true});
        gsap.fromTo(layer,{opacity:0},{opacity:1,duration:.3,ease:'power2.out',overwrite:true});
        gsap.fromTo([title,body],{x:cue.side==='left'?-10:10},{x:0,duration:.36,stagger:.035,ease:'power3.out',overwrite:true});
      }
    }
    const value=Math.round(second*30);
    if(slider.valueAsNumber!==value) slider.value=value;
    slider.style.setProperty('--at',second/duration[index]*100+'%');
    const label=ui.stamp(second);
    if(clock.textContent!==label) clock.textContent=label;
    const description=title.textContent+' · '+label+' / '+ui.stamp(duration[index]);
    if(lastLabel!==description){
      slider.setAttribute('aria-valuetext',description);
      lastLabel=description;
    }
    // Several scroll events can target one decoded frame. Update the scrubber
    // above, but only redraw the map and arrow when their subject moves.
    if(lastShown===shownTime && geometry)return;
    lastShown=shownTime;
    const [mx,my]=sample(locations[index],shownTime);
    dot.setAttribute('transform',`translate(${mx} ${my})`);
    if(layer.hidden) return;
    if(!geometry) measure(video,vertical);
    const {x,y,card:box}=geometry(shownTime);
    card.style.transform=`translate3d(${box.x}px,${box.y}px,0)`;
    connect(thread,spot,x-shift,y,box);
  }
  function setVisible(visible){
    const hide=!visible;
    if(layer.hidden===hide) return;
    layer.hidden=hide;
    toggle.title=layer.hidden?ui.show:ui.hide;
    toggle.setAttribute('aria-pressed',String(!layer.hidden));
    clear();
    if(lastArgs && !layer.hidden) render(...lastArgs);
  }
  toggle.addEventListener('click',()=>setVisible(layer.hidden));
  return {render,clear,setVisible,get visible(){return !layer.hidden}};
}
