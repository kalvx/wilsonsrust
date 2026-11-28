export const HOSTED_LIBRARY='https://wilsonsrust-music-library.kalpacino.chatgpt.site';
export async function loadHostedTracks(){
  if(typeof fetch!=='function')return [];
  try{
    const response=await fetch(HOSTED_LIBRARY+'/api/tracks',{credentials:'omit',signal:AbortSignal.timeout(6000)});
    if(!response.ok)return [];
    const data=await response.json();if(!Array.isArray(data.tracks))return [];
    return data.tracks.filter(t=>{try{return typeof t.id==='string'&&typeof t.title==='string'&&new URL(t.src).origin===HOSTED_LIBRARY&&new URL(t.src).pathname.startsWith('/media/');}catch{return false;}});
  }catch{return [];}
}
