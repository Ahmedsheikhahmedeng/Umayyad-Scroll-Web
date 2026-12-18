// Measure the arch once per layout. Only the tour layer changes on scroll.
export function tourFrame(history,film){
  const frame=history.querySelector('.arch');
  const reel=film.querySelector('.reel');
  const door=frame.querySelector('.door-frame');
  const handoff=.80;
  let edges,rx,ry;
  function measure(width,height,extra){
    const box=frame.getBoundingClientRect();
    const page=history.getBoundingClientRect();
    const left=box.left-page.left,top=box.top-page.top-extra;
    edges=[top,width-left-box.width,height-top-box.height,left];
    rx=box.width*.5;
    ry=box.height*.45;
  }
  function draw(p){
    const ease=(from,to)=>{
      const t=Math.min(1,Math.max(0,(p-from)/(to-from)));
      return t*t*(3-2*t);
    };
    // Freeze the camera until the leaves align with the open gate in the film.
    if(door.parentNode!==reel)reel.append(door);
    const swing=ease(.28,.78);
    door.hidden=p>=handoff;
    door.style.setProperty('--swing',74*swing+'deg');
    door.style.setProperty('--closed',1-swing);
    door.style.opacity=1-ease(.72,handoff);
    const inset=1-ease(.58,.96);
    const bounds=edges.map(v=>v*inset+'px').join(' ');
    const x=rx*inset+'px',y=ry*inset+'px';
    history.style.setProperty('--copy',1-ease(.45,.6));
    film.style.clipPath=inset?'inset('+bounds+' round '+x+' '+x+' 0 0 / '+y+' '+y+' 0 0)':'none';
    reel.style.inset=inset?bounds:'';
    film.style.setProperty('--controls',ease(.9,1));
  }
  function reset(){
    frame.append(door);
    door.hidden=false;
    door.removeAttribute('style');
    history.style.removeProperty('--copy');
    reel.style.removeProperty('inset');
  }
  const camera=p=>Math.max(0,(p-handoff)/(1-handoff))**1.35;
  return {measure,draw,reset,camera};
}
