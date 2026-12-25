/* The song of the laboratory: the guitar intro of “Back in Black” by AC/DC, from its first second up to the moment before the singing, then it fades out and the player closes itself.
   It plays in YouTube's own player, from the official audio upload of the record company: a still album cover, no film. Nothing of the recording lies on this site, and nothing is asked from YouTube before the visitor has touched the page.
   YouTube wants its player in sight, at least 200 by 200 pixels large and covered by nothing. */
import {$,clamp,el,icon,own,set,state,watch} from './core.js';
/* seconds: the fade begins, silence. The voice comes in at 26.6 */
const ID='9vWNauaZAgg',FADE=24,END=25.8;
let box=null,ctl=null,maker=null,ears=()=>{},sorry=()=>{},beat=0,now={playing:false,at:0};
const loud=()=>Math.min(100,state.volume*140);
const script=()=>maker??=new Promise((ok,no)=>{window.onYouTubeIframeAPIReady=()=>ok(window.YT);const s=document.createElement('script');s.src='https://www.youtube.com/iframe_api';s.async=true;s.onerror=()=>{maker=null;s.remove();no()};document.head.append(s)});
export const music={
  /* inside previews that cannot open other sites there is no song */can:own,get on(){return !!box},get now(){return now},change(f){ears=f},trouble(f){sorry=f},
  start(){if(box||!own)return false;now={playing:false,at:0};
    const b=box=el(`<section id="song" class="ui" aria-label="Music: the intro of Back in Black by AC/DC"><div><i></i></div><button aria-label="Stop the music" title="Stop the music">${icon.close}</button></section>`),fail=()=>{if(box===b){music.stop();sorry()}};$('button',b).onclick=()=>set({song:false});document.body.append(b);ears(true);
    script().then(YT=>{if(box!==b)return;let idle=performance.now(),p=new YT.Player($('i',b),{host:'https://www.youtube-nocookie.com',width:200,height:200,videoId:ID,playerVars:{autoplay:1,start:0,end:Math.ceil(END),controls:0,disablekb:1,fs:0,playsinline:1,rel:0,iv_load_policy:3},events:{onError:fail,
      onStateChange:({data})=>{if(box===b&&data===YT.PlayerState.ENDED)music.stop()},
      onReady(){if(box!==b)return p.destroy();ctl=p;p.unMute();p.setVolume(loud());p.playVideo();
        beat=setInterval(()=>{const at=p.getCurrentTime()||0,playing=p.getPlayerState()===YT.PlayerState.PLAYING;now={playing,at:at*1000};if(playing)idle=performance.now();
          /* it also closes when it was paused, or never started, for half a minute */if(at>=END||performance.now()-idle>30000)music.stop();else p.setVolume(loud()*clamp((END-at)/(END-FADE)))},80)}}})}).catch(fail);return true},
  stop(){clearInterval(beat);if(!box)return;const b=box,p=ctl;box=ctl=null;now={playing:false,at:0};try{p?.pauseVideo()}catch{}b.classList.add('off');setTimeout(()=>{try{p?.destroy()}catch{}b.remove()},260);ears(false)}};
watch(o=>{if(o.song===false)music.stop()});
