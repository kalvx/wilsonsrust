export function mergeHostedTracks(library,tracks){
  for(const track of tracks){const found=library.findIndex(t=>t.id===track.id||(t.title.toLowerCase()===track.title.toLowerCase()&&t.artist===track.artist));if(found>=0)library[found]={...track,local:false};else library.push({...track,local:false});}
}
export function formatTime(seconds){
  if(!Number.isFinite(seconds)||seconds<0)return '0:00';
  return Math.floor(seconds/60)+':'+String(Math.floor(seconds%60)).padStart(2,'0');
}
export function nextTrackIndex(index,count,{direction=1,repeat='off',shuffle=false,ended=false,random=Math.random}={}){
  if(count<1)return -1;
  if(ended&&repeat==='one')return index;
  if(shuffle&&count>1){const n=Math.min(count-2,Math.floor(random()*(count-1)));return n>=index?n+1:n;}
  const n=index+direction;
  if(n>=0&&n<count)return n;
  if(ended&&repeat==='off')return -1;
  return (n+count)%count;
}
export function createStereo({root,tracks,audio=new Audio(),onState=()=>{},urlAPI=URL,mediaSession=globalThis.navigator?.mediaSession}={}){
  const $=s=>root.querySelector(s),library=tracks.map(t=>({...t}));
  let index=0,repeat='off',shuffle=false,generation=0,destroyed=false;
  const objectURLs=[],listeners=[],audioListeners=[];
  const state=()=>({index,track:library[index],playing:!audio.paused,repeat,shuffle,count:library.length});
  const status=text=>{$('#stereo-status').textContent=text;};
  function bind(target,type,fn){target.addEventListener(type,fn);listeners.push([target,type,fn]);}
  function onAudio(type,fn){audio.addEventListener(type,fn);audioListeners.push([type,fn]);}
  function renderLibrary(){
    const term=$('#music-search').value.trim().toLowerCase(),list=$('#track-list');
    list.replaceChildren();
    library.forEach((track,i)=>{
      if(![track.title,track.artist,track.edition].join(' ').toLowerCase().includes(term))return;
      const row=root.ownerDocument.createElement('li'),button=root.ownerDocument.createElement('button');
      button.type='button';button.dataset.track=String(i);button.setAttribute('aria-current',String(i===index));
      const title=root.ownerDocument.createElement('span'),detail=root.ownerDocument.createElement('small'),time=root.ownerDocument.createElement('span');
      title.textContent=track.title;detail.textContent=track.local?'Local · this tab only':track.edition;title.append(detail);
      time.textContent=formatTime(track.duration);time.className='track-duration';button.append(title,time);row.append(button);list.append(row);
    });
    $('#music-empty').hidden=!!list.children.length;
    $('#library-count').textContent=library.length+' selections';
  }
  function update(){
    const track=library[index],playing=!audio.paused;
    $('#now-title').textContent=track?.title||'Choose a selection';
    $('#now-edition').textContent=track?(track.local?'Local file · private playback':track.edition):'';
    $('#now-artist').textContent=track?.artist||'';
    $('#stereo-play').textContent=playing?'Pause':'Play';$('#stereo-play').setAttribute('aria-label',playing?'Pause music':'Play '+(track?.title||'music'));
    root.classList.toggle('is-playing',playing);$('.stereo-indicator').textContent=playing?'NOW PLAYING':'NOW QUEUED';
    root.querySelectorAll('[data-track]').forEach(b=>b.setAttribute('aria-current',String(Number(b.dataset.track)===index)));
    if(mediaSession)mediaSession.playbackState=playing?'playing':'paused';
    onState(state());
  }
  function progress(){
    const duration=Number.isFinite(audio.duration)?audio.duration:library[index]?.duration||0,current=audio.currentTime||0;
    $('#stereo-seek').max=String(duration||1);$('#stereo-seek').value=String(Math.min(current,duration));
    $('#stereo-seek').disabled=!duration;
    $('#stereo-seek').setAttribute('aria-valuetext',formatTime(current)+' of '+formatTime(duration));
    $('#elapsed').textContent=formatTime(current);$('#duration').textContent=formatTime(duration);
  }
  function metadata(){
    const track=library[index];
    if(mediaSession&&globalThis.MediaMetadata&&track)mediaSession.metadata=new MediaMetadata({title:track.title,artist:track.artist,album:'wilsonsrust · listening room'});
  }
  async function play(){
    if(!library.length||destroyed)return;
    const token=generation;
    if(!audio.getAttribute('src'))audio.src=library[index].src;
    status('Loading selection…');
    try{await audio.play();if(token===generation&&!destroyed){status(library[index].local?'Playing a private local file.':'Playing from the recording archive.');update();}}
    catch(error){if(token!==generation||destroyed||error?.name==='AbortError')return;status('Could not play this selection. Try Play again or choose another track.');update();}
  }
  function pause(){generation++;audio.pause();status('Paused.');update();}
  async function select(i,autoplay=true){
    if(!Number.isInteger(i)||i<0||i>=library.length||destroyed)return;
    generation++;audio.pause();index=i;audio.src=library[index].src;audio.currentTime=0;
    metadata();update();progress();status('Ready to play.');
    if(autoplay)await play();
  }
  async function step(direction,ended=false){
    if(direction===-1&&!ended&&audio.currentTime>3){audio.currentTime=0;progress();return;}
    const next=nextTrackIndex(index,library.length,{direction,repeat,shuffle,ended});
    if(next<0){audio.pause();status('End of the playlist. Choose a track to listen again.');update();return;}
    await select(next,true);
  }
  async function addFiles(files){
    const accepted=Array.from(files||[]).filter(f=>/\.(mp3|wav|m4a|aac|ogg|opus|flac|webm)$/i.test(f.name));
    let added=0;
    for(const file of accepted){
      const id='local:'+file.name+':'+file.size+':'+file.lastModified;
      if(library.some(t=>t.id===id))continue;
      const src=urlAPI.createObjectURL(file);objectURLs.push(src);
      library.push({id,title:file.name.replace(/\.[^.]+$/,''),artist:'Local selection',src,duration:0,edition:'Local · this tab only',local:true});added++;
    }
    renderLibrary();update();
    status(added?added+' local song'+(added===1?'':'s')+' added. These files stay in this tab and are not published.':'No new supported audio files found.');
    return added;
  }
  audio.preload='none';audio.volume=.6;audio.loop=false;
  $('#stereo-volume').value='60';$('#volume-value').textContent='60%';
  bind($('#stereo-play'),'click',()=>audio.paused?play():pause());
  bind($('#stereo-prev'),'click',()=>step(-1));bind($('#stereo-next'),'click',()=>step(1));
  bind($('#stereo-repeat'),'click',()=>{repeat=repeat==='off'?'all':repeat==='all'?'one':'off';$('#stereo-repeat').textContent='Repeat: '+repeat;$('#stereo-repeat').setAttribute('aria-pressed',String(repeat!=='off'));});
  bind($('#stereo-shuffle'),'click',()=>{shuffle=!shuffle;$('#stereo-shuffle').setAttribute('aria-pressed',String(shuffle));});
  bind($('#stereo-seek'),'input',()=>{if(Number.isFinite(audio.duration)&&audio.duration>0){audio.currentTime=Math.max(0,Math.min(audio.duration,Number($('#stereo-seek').value)));progress();}});
  bind($('#stereo-volume'),'input',()=>{audio.volume=Number($('#stereo-volume').value)/100;$('#volume-value').textContent=Math.round(audio.volume*100)+'%';});
  bind($('#music-search'),'input',renderLibrary);
  bind($('#track-list'),'click',e=>{const b=e.target.closest('[data-track]');if(b)select(Number(b.dataset.track));});
  for(const id of ['#music-files','#music-folder'])bind($(id),'change',async e=>{await addFiles(e.target.files);e.target.value='';});
  onAudio('play',update);onAudio('pause',update);onAudio('timeupdate',progress);
  onAudio('loadedmetadata',()=>{if(Number.isFinite(audio.duration)){library[index].duration=audio.duration;renderLibrary();}progress();});
  onAudio('ended',()=>step(1,true));
  onAudio('error',()=>{audio.pause();status('This audio could not be loaded or is not supported by this browser. Choose another selection.');update();});
  if(mediaSession)for(const [action,fn] of Object.entries({play,pause,previoustrack:()=>step(-1),nexttrack:()=>step(1),seekto:details=>{if(Number.isFinite(details.seekTime)&&Number.isFinite(audio.duration)){audio.currentTime=Math.max(0,Math.min(audio.duration,details.seekTime));progress();}}}))try{mediaSession.setActionHandler(action,fn);}catch{}
  renderLibrary();update();progress();status('Basty (1) is queued. Press Play to listen.');
  function addHostedTracks(tracks){mergeHostedTracks(library,tracks);renderLibrary();update();}
  return {play,pause,select,step,addFiles,addHostedTracks,state,destroy(){destroyed=true;generation++;audio.pause();audio.removeAttribute('src');audio.load();for(const [target,type,fn]of listeners)target.removeEventListener(type,fn);for(const [type,fn]of audioListeners)audio.removeEventListener(type,fn);for(const url of objectURLs)urlAPI.revokeObjectURL(url);}};
}
export function createMiniPlayer({button,title,tracks,audio=new Audio()}){
  const library=tracks.map(t=>({...t}));let index=0;
  audio.preload='none';audio.volume=.6;audio.loop=false;
  function update(){const playing=!audio.paused;button.textContent=playing?'Pause':'Play';button.setAttribute('aria-pressed',String(playing));button.setAttribute('aria-label',(playing?'Pause ':'Play ')+(library[index]?.title||'music'));title.textContent=library[index]?.title||'Recording archive';}
  async function play(){if(!audio.getAttribute('src'))audio.src=library[index].src;try{await audio.play();update();}catch{button.textContent='Retry';button.setAttribute('aria-label','Retry music playback');}}
  button.addEventListener('click',()=>{if(audio.paused)return play();audio.pause();update();});
  audio.addEventListener('play',update);audio.addEventListener('pause',update);
  audio.addEventListener('ended',()=>{if(index+1<library.length){index++;audio.src=library[index].src;return play();}audio.pause();index=0;audio.removeAttribute('src');update();});
  audio.addEventListener('error',()=>{audio.pause();button.textContent='Retry';title.textContent='Open the full stereo to choose another song';});
  update();return {addTracks(tracks){mergeHostedTracks(library,tracks);}};
}
