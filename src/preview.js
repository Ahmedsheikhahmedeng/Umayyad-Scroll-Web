// Mobile scrubbing draws decoded video frames at their original size. The
// stills are for desktop seeks and for recovery from a failed media load.
export function previewLayer(video, index, refresh) {
  const canvas=document.createElement('canvas');
  canvas.setAttribute('aria-hidden','true');
  canvas.hidden=true;
  video.after(canvas);
  const ctx=canvas.getContext('2d');
  const sheet=new Image();
  const columns=index?6:5, rows=index?5:3;
  let path, frame=0, shown=0, last=-1, enabled=false, detailTimer;
  // A stationary visitor on a slow connection can read inscriptions while
  // waiting for the MP4. Continuous scrubbing only uses the small sheet.
  function sharpen(at){
    const still=new Image();
    still.onload=()=>{
      if(!enabled || path!=='tour-portrait' || frame!==at || !ctx)return;
      canvas.width=still.naturalWidth;
      canvas.height=still.naturalHeight;
      ctx.drawImage(still,0,0);
      shown=at+.5;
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
    shown=frame+.5;
    last=frame;
    canvas.hidden=false;
  }
  sheet.onload=()=>{paint();refresh()};
  return {
    get time(){return canvas.hidden?null:shown},
    draw(sample,time){
      if(canvas.width!==sample.displayWidth || canvas.height!==sample.displayHeight){
        canvas.width=sample.displayWidth;
        canvas.height=sample.displayHeight;
      }
      ctx.drawImage(sample,0,0);
      shown=time;
      last=-1;
      canvas.hidden=false;
      refresh();
    },
    preload(mobile){
      const next=index ? (mobile?'tour-portrait':'tour') : (mobile?'portrait':'plan');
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
