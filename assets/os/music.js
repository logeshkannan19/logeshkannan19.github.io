/* The song of the laboratory: “Back in Black” by AC/DC, sound only, in Spotify's own small player. Nothing of the recording lies on this site, and nothing is asked from Spotify before the visitor has touched the page.
   Who is logged in to Spotify hears the whole song, everybody else the part that Spotify gives away. */
import {$,el,icon,own,set,watch} from './core.js';
const URI='spotify:track:08mG3Y1vljYA6bvDt4Wqkj';
let box=null,ctl=null,maker=null,ears=()=>{},end=0,now={playing:false,at:0,of:0};
const script=()=>maker??=new Promise((ok,no)=>{window.onSpotifyIframeApiReady=ok;const s=document.createElement('script');s.src='https://open.spotify.com/embed/iframe-api/v1';s.async=true;s.onerror=()=>{maker=null;s.remove();no()};document.head.append(s)});
export const music={
  /* inside previews that cannot open other sites there is no song */can:own,get on(){return !!box},get now(){return now},change(f){ears=f},
  start(){if(box||!own)return false;now={playing:false,at:0,of:0};
    const b=box=el(`<section id="song" class="ui" aria-label="Music: Back in Black by AC/DC"><div></div><button aria-label="Stop the music" title="Stop the music">${icon.close}</button></section>`);$('button',b).onclick=()=>set({song:false});document.body.append(b);ears(true);
    script().then(api=>{if(box!==b)return;api.createController($('div',b),{uri:URI,width:'100%',height:80},c=>{if(box!==b)return c.destroy();ctl=c;c.addListener('ready',()=>c.play());
      c.addListener('playback_update',({data:d})=>{if(box!==b)return;const last=now;now={playing:!d.isPaused,at:d.position,of:d.duration};/* it closes by itself when the song, or the part of it that Spotify gives away, is over. After the short part no word comes that it stopped */clearTimeout(end);if(d.duration>0&&d.position>=d.duration-600)end=setTimeout(()=>{if(box===b)music.stop()},1600);if(d.isPaused&&last.at>1000&&(d.position>=d.duration-600||d.position<300&&last.at>d.duration-2500))music.stop()})})}).catch(()=>{if(box===b)music.stop()});return true},
  stop(){clearTimeout(end);if(!box)return;const b=box,c=ctl;box=ctl=null;now={playing:false,at:0,of:0};try{c?.pause()}catch{}b.classList.add('off');setTimeout(()=>{try{c?.destroy()}catch{}b.remove()},260);ears(false)}};
watch(o=>{if(o.song===false)music.stop()});
