// Read the same AVC samples used for playback. Scrubbing a paused <video>
// through currentTime can trigger a network seek and a decoder reset on every
// touch event. Here we keep a small moving window of decoded frames instead.
const tracks=MOBILE_VIDEO_INDEX;
const fps=30;
export function mobileFilm(index,url,paint,source){
  if(!window.VideoDecoder || !window.EncodedVideoChunk || !window.ReadableStream ||
     location.protocol==='file:' || navigator.connection?.saveData)return null;
  const {sizes,start,gop,codec,description}=tracks[index];
  const offsets=[start];
  for(const size of sizes)offsets.push(offsets.at(-1)+size);
  const bytes=new Uint8Array(offsets.at(-1));
  const abort=new AbortController();
  let received=0,available=-1,blob,closed=false;
  let priority,span,watchdog;
  let decoder,last=-1,desired=0,shown=-1,forward=true,raf=0,sleep=0,active=false;
  const frames=new Map();
  const group=n=>n-n%gop;
  const covers=(range,n)=>range && n>=range.first && n<=range.end;
  const loaded=n=>n<=available || covers(span,n);
  const pending=new Set();

  function release(){
    clearTimeout(sleep);
    clearTimeout(watchdog);
    if(decoder && decoder.state!=='closed')decoder.close();
    decoder=null;
    for(const frame of frames.values())frame.close();
    frames.clear();
    pending.clear();
    last=-1;
  }
  function stop(){
    priority?.abort();
    priority=null;
    active=false;
    cancelAnimationFrame(raf);
    raf=0;
    shown=-1;
    clearTimeout(sleep);
    sleep=setTimeout(release,500);
  }
  function destroy(){
    closed=true;
    abort.abort();
    stop();
    release();
    if(blob)URL.revokeObjectURL(blob);
  }
  function fallback(){
    if(closed)return;
    destroy();
    source(url,true);
  }
  function schedule(){
    if(active && !raf && !closed)raf=requestAnimationFrame(update);
  }
  async function download(){
    const response=await fetch(url,{signal:abort.signal});
    if(!response.ok || !response.body)throw Error('Video unavailable');
    const reader=response.body.getReader();
    while(!closed){
      const {done,value}=await reader.read();
      if(done)break;
      bytes.set(value,received);
      received+=value.length;
      while(available+1<sizes.length && offsets[available+2]<=received)available++;
      if(desired>shown && available>shown)schedule();
    }
    if(closed)return;
    if(received!==bytes.length)throw Error('Incomplete movie');
    // Native play, pause and accessible controls reuse the same download.
    blob=URL.createObjectURL(new Blob([bytes],{type:'video/mp4'}));
    source(blob,false);
  }
  // A jump ahead of the download only needs the independent group at the
  // landing point. Allow one extra request, and only after the finger rests.
  async function settle(){
    if(!active || closed || loaded(desired) || desired-available<6)return;
    priority?.abort();
    const request=priority=new AbortController();
    const first=group(desired), end=Math.min(sizes.length,first+gop)-1;
    const start=offsets[first],stop=offsets[end+1];
    try{
      const response=await fetch(url,{signal:request.signal,headers:{Range:'bytes='+start+'-'+(stop-1)}});
      if(response.status!==206){request.abort();return}
      const data=await response.arrayBuffer();
      if(closed || request!==priority || data.byteLength!==stop-start)return;
      bytes.set(new Uint8Array(data),start);
      span={first,end};
      schedule();
    }catch{} // The sequential download still supplies the requested samples.
  }
  function output(frame){
    const n=Math.round(frame.timestamp*fps/1e6);
    pending.delete(n);
    if(!pending.size)clearTimeout(watchdog);
    if(closed || !active){frame.close();return}
    frames.get(n)?.close();
    frames.set(n,frame);
    // Holding too many decoder surfaces stalls hardware decoders on phones.
    if(frames.size>10){
      let farthest=n;
      for(const key of frames.keys()){
        if(Math.abs(key-desired)>Math.abs(farthest-desired))farthest=key;
      }
      frames.get(farthest).close();
      frames.delete(farthest);
    }
    schedule();
  }
  function decode(target){
    if(!decoder){
      decoder=new VideoDecoder({output,error:fallback});
      decoder.configure({codec,description:new Uint8Array(description),optimizeForLatency:true});
    }
    if(pending.size || frames.has(target))return;
    const first=group(target);
    const from=last>=first && last<target ? last+1 : first;
    const to=Math.min(target<=available?available:span.end,target+(forward?2:0));
    // Some hardware decoders buffer output even in low-latency mode.
    // Don't let a lost output lock the scrubber indefinitely.
    watchdog=setTimeout(()=>{
      if(active && pending.size)fallback();
      else release();
    },550);
    for(let n=from;n<=to;n++){
      pending.add(n);
      decoder.decode(new EncodedVideoChunk({
        type:n%gop?'delta':'key',timestamp:Math.round(n*1e6/fps),
        data:bytes.subarray(offsets[n],offsets[n+1])
      }));
      last=n;
    }
  }
  function update(){
    raf=0;
    if(!active || shown===desired)return;
    const target=loaded(desired)?desired:available;
    if(target<0 || (shown>target && desired>target))return;
    try{
      let nearest=shown;
      for(const n of frames.keys()){
        if(nearest<0 || Math.abs(target-n)<Math.abs(target-nearest))nearest=n;
      }
      if(nearest!==shown && (shown>=0 || Math.abs(nearest-target)<gop)){
        paint(frames.get(nearest),nearest/fps);
        shown=nearest;
      }
      if(shown!==target)decode(target);
      else if(forward && target<available)decode(target+1);
    }catch{fallback()}
  }
  download().catch(fallback);
  return {
    move(time){
      clearTimeout(sleep);
      const n=Math.min(sizes.length-1,Math.floor(time*fps));
      if(n!==desired)forward=n>desired;
      desired=n;
      active=true;
      // Queue immediately so decoded frames can reach the next display tick.
      if(loaded(n) && n!==shown){
        try{decode(n)}catch{fallback();return}
      }
      schedule();
    },
    stop,destroy,settle,
    play(){if(!blob)fallback();else stop()}
  };
}
