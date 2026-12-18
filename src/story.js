import {tourFrame} from './tour-frame.js';
import {startFilm} from './films.js';
import {duration} from './tour-data.mjs';

const clamp=v=>Math.max(0,Math.min(1,v));
// The tour has already played this much when it fills the screen.
const lead=.72;

// The history sits between two independent stretches of film scroll.
// Distances come from the same CSS that positions the chapter anchors.
export function createStory(root,gsap,jump,reduced){
  const screen=root.querySelector('.gate-screen');
  const history=root.querySelector('.history');
  const chapter=root.querySelector('#tarihce');
  const entrance=root.querySelector('.entrance');
  const walk=root.querySelector('#walk');
  const panels=Array.from(root.querySelectorAll('.story-film'));
  const gate=panels[1];
  const frame=tourFrame(history,gate);
  let start,height,stride,firstEnd,bridge,second,finish,previous=-1,inside=-1;
  let seekingStart=false;
  const origin=i=>i?second-(reduced.matches?0:lead*stride):start;
  function goToTime(i,time){
    // Seeking to the first frames from the player keeps its controls in reach.
    if(i)seekingStart=time<lead;
    jump(Math.round(origin(i)+time*stride));
  }
  const flow={
    move(i,time){
      if(!reduced.matches)goToTime(i,time);
    },
    notes(i,on){players[1-i].notes(on)},
    active(i){return i===inside}
  };
  const players=panels.map(el=>startFilm(el,gsap,flow));
  function measure(){
    start=Math.round(root.getBoundingClientRect().top+scrollY);
    height=panels[0].offsetHeight;
    stride=walk.offsetHeight/duration[1];
    second=start+walk.offsetTop;
    firstEnd=start+chapter.offsetTop-height;
    const extra=Math.max(0,history.offsetHeight-height);
    frame.measure(screen.clientWidth,height,extra);
    history.style.setProperty('--pin',-extra+'px');
    bridge=start+entrance.offsetTop;
    finish=start+root.offsetHeight-height;
    previous=-1;
  }
  function cross(p){
    if(previous===p)return;
    previous=p;
    history.inert=p>.46;
    gate.inert=p<.96;
    frame.draw(p);
  }
  function update(y){
    if(reduced.matches){
      inside=[start,second].findIndex(top=>Math.abs(y-top)<height*.5);
      if(previous!==-2){
        history.inert=false;
        frame.reset();
        seekingStart=false;
      }
      panels.forEach((panel,i)=>{
        if(Math.abs(origin(i)-y)<height*.92)players[i].prepare();
        if(inside!==i)players[i].stop();
        if(previous!==-2){panel.inert=false;panel.removeAttribute('style')}
      });
      previous=-2;
      return inside!==-1;
    }
    if(y<Math.round(origin(1)) || y>=second)seekingStart=false;
    const p=seekingStart?1:clamp((y-bridge)/(second-bridge));
    inside=y>=start-height*.25 && y<=firstEnd+height*.25 ? 0
      : p>=.96 && y<=finish+height*.25 ? 1 : -1;
    cross(p);
    players.forEach((player,i)=>{
      const near=i ? y>=bridge-height*.85 && y<=finish+height : y>=start-height*.92 && y<firstEnd+height;
      if(player.running){
        if(inside===i && Math.abs(origin(i)+player.time*stride-y)<3)return;
        player.stop();
      }
      if(!near)return;
      if(i && p<1){
        player.scrub(lead*frame.camera(p));
        return;
      }
      const delta=Math.round(y-origin(i));
      player.scrub(delta>=Math.round(stride*duration[i])?duration[i]:Math.max(0,delta/stride));
    });
    return (y>=start && y<=firstEnd) || (p>.76 && y<=finish);
  }
  // Pass a scene between language editions without coupling the page to
  // the translated height of the history section.
  function transfer(url){
    if(previous>0 && previous<1){
      url.hash='walk';
      url.searchParams.set('crossing',previous.toFixed(4));
      if(!players[1].visible)url.searchParams.set('notes','off');
      return true;
    }
    if(inside<0)return false;
    const player=players[inside];
    url.hash=inside?'walk':'architecture';
    url.searchParams.set('moment',Math.round(player.time*30));
    if(!player.visible)url.searchParams.set('notes','off');
    return true;
  }
  function restore(){
    if(!['#walk','#architecture'].includes(location.hash) || location.search!==initialSearch)return;
    const i=Number(location.hash==='#walk');
    const time=clamp(Number(params.get('moment'))/30/duration[i]||0)*duration[i];
    measure();
    if(params.get('notes')==='off')players.forEach(player=>player.notes(false));
    if(params.has('crossing')&&!reduced.matches){
      const p=clamp(Number(params.get('crossing'))||0);
      jump(Math.round(bridge+p*(second-bridge)));
    }else{
      if(reduced.matches)jump(origin(i));
      else goToTime(i,time);
      players[i].scrub(time);
    }
    update(scrollY);
  }
  // Let the browser finish its initial hash jump and lay out the translated
  // text before positioning the camera inside the gate or either film.
  const initialSearch=location.search;
  const params=new URLSearchParams(initialSearch);
  if(params.has('moment') || params.has('crossing')){
    const position=()=>document.fonts.ready.then(()=>requestAnimationFrame(()=>requestAnimationFrame(restore)));
    if(document.readyState==='complete')position();
    else window.addEventListener('load',position,{once:true});
  }
  return {measure,update,transfer,stop(){players.forEach(player=>player.stop())}};
}
