// When the network or decoder falls behind, use frames from the same cut.
// The overview has one frame per second. Portrait scrolling can also use
// three-second strips at 10 fps, with only the current strip and a neighbor
// retained. Full-resolution video takes over again when the seek completes.
export function previewLayer(video,index,duration,refresh){
  const canvas=document.createElement('canvas');
  canvas.setAttribute('aria-hidden','true');
  canvas.hidden=true;
  video.after(canvas);
  const ctx=canvas.getContext('2d');
  const columns=index?6:5;
  const strips=new Map();
  let overview,path,portrait=false,enabled=false,detailTimer;
  let target=0,shown=-1;

  function draw(image,cols,rows,cell,at){
    const w=image.naturalWidth/cols,h=image.naturalHeight/rows;
    if(shown===at && canvas.width===w && !canvas.hidden)return;
    if(canvas.width!==w || canvas.height!==h){
      canvas.width=w;
      canvas.height=h;
    }
    ctx.drawImage(image,w*(cell%cols),h*Math.floor(cell/cols),w,h,0,0,w,h);
    shown=at;
    canvas.hidden=false;
  }
  const sample=()=>Math.min(duration*10-1,Math.round(target*10));
  function paint(){
    if(!enabled || !ctx)return;
    const frame=sample();
    const strip=strips.get(Math.floor(frame/30));
    if(strip?.ready){
      draw(strip.image,columns,30/columns,frame%30,frame/10);
    }else if(overview?.ready){
      const second=Math.min(duration-1,Math.floor(target));
      if(!canvas.hidden && Math.abs(shown-target)<Math.abs(second+.5-target))return;
      draw(overview.image,columns,duration/columns,second,second+.5);
    }
  }
  function load(url,priority){
    const image=new Image();
    const item={image,ready:false};
    image.fetchPriority=priority;
    image.decoding='async';
    image.src='media/preview/'+url+'.webp';
    image.decode().then(()=>{
      item.ready=true;
      if(enabled){paint();refresh()}
    }).catch(()=>{}); // The native MP4 still works if a preview is unavailable.
    return item;
  }
  function warm(time,forward){
    if(!portrait)return;
    const n=Math.min(duration/3-1,Math.floor((time+.05)/3));
    const next=n+(forward?1:-1);
    for(const key of strips.keys())if(key!==n && key!==next)strips.delete(key);
    for(const key of navigator.connection?.saveData?[n]:[n,next]){
      if(key<0 || key>=duration/3 || strips.has(key))continue;
      strips.set(key,load('scroll/'+(index?'tour':'plan')+'-'+key,'high'));
    }
  }
  function sharpen(second){
    const still=new Image();
    still.onload=()=>{
      if(!enabled || path!=='tour-portrait' || Math.floor(target)!==second || !ctx)return;
      if(Math.abs(shown-target)<Math.abs(second+.5-target))return;
      draw(still,1,1,0,second+.5);
      refresh();
    };
    still.src='media/preview/portrait-tour/'+second+'.webp';
  }
  return {
    get time(){return canvas.hidden?null:shown},
    preload(mobile){
      const next=index ? (mobile?'tour-portrait':'tour') : (mobile?'portrait':'plan');
      if(path===next)return;
      path=next;
      portrait=mobile;
      strips.clear();
      overview=load(path,'high');
    },
    warm,
    display(time){
      target=time;
      enabled=true;
      paint();
      clearTimeout(detailTimer);
      if(path==='tour-portrait' && time<duration){
        detailTimer=setTimeout(sharpen,260,Math.floor(time));
      }
    },
    clear(){
      clearTimeout(detailTimer);
      enabled=false;
      canvas.hidden=true;
    }
  };
}
