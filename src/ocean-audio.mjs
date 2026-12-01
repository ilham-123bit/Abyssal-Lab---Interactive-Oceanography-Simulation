const audioUrl=name=>new URL('../assets/audio/'+name,import.meta.url).href;
const normalVolume=.94;
let music,narration,effect,narratedKey;
let narrationVersion=0;
function createAudio(channel,source){
 const player=new Audio();
 player.dataset.channel=channel;
 player.preload='none';
 if(source)player.src=source;
 document.body.append(player);
 return player;
}

export function musicOn(){return Boolean(music&&!music.paused&&!music.ended)}
export function pauseMusic(){music?.pause()}
export async function toggleMusic(){
 if(!music){
   music=createAudio('ocean',audioUrl('spectral-tides.m4a?v=quiet-current'));
   music.loop=true;music.preload='none';
 }
 if(musicOn()){pauseMusic();return false}
 music.volume=narration&&!narration.paused?.35:normalVolume;
 await music.play();
 return true;
}
function releaseMusic(){
 if(music)music.volume=normalVolume;
}
export function stopNarration(){
 narrationVersion++;
 narratedKey=undefined;
 if(narration)narration.pause();
 releaseMusic();
}
export async function playNarration(key,{repeat=false}={}){
 if(narratedKey===key&&!repeat)return;
 stopNarration();
 const version=narrationVersion;
 if(!narration){
   narration=createAudio('narration');
   narration.preload='none';
   narration.addEventListener('ended',releaseMusic);
   narration.addEventListener('error',releaseMusic);
 }
 narratedKey=key;
 narration.src=audioUrl('voice/'+key+'.m4a');
 narration.volume=.96;
 if(music)music.volume=.35;
 try{await narration.play()}catch(error){
   if(version!==narrationVersion)return;
   narratedKey=undefined;
   releaseMusic();
   throw error;
 }
}
export async function playScan(species){
 if(!effect)effect=createAudio('scan');
 effect.pause();
 effect.src=audioUrl('creature-'+species+'.m4a');
 effect.volume=.66;
 await effect.play();
}
