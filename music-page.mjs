import {TRACKS} from './music.mjs';
import {createStereo} from './stereo.mjs';
import {loadHostedTracks} from './library.mjs';
const $=s=>document.querySelector(s);
const stereo=createStereo({root:$('#stereo'),tracks:TRACKS,onState:({playing,track})=>{const button=$('#sound-toggle');button.setAttribute('aria-pressed',String(playing));button.querySelector('span').textContent=playing?'Pause music':'Play music';button.setAttribute('aria-label',playing?'Pause music':'Play '+(track?.title||'music'));}});
$('#sound-toggle').addEventListener('click',()=>stereo.state().playing?stereo.pause():stereo.play());
loadHostedTracks().then(tracks=>stereo.addHostedTracks(tracks));
