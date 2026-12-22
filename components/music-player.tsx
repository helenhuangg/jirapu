"use client";
import {useEffect,useRef,useState} from "react";

type Playback={isPaused:boolean;isBuffering:boolean;duration:number;position:number;playingURI:string};
type Controller={addListener:(event:string,callback:(e:{data:Playback})=>void)=>void;play:()=>void;pause:()=>void;resume:()=>void;togglePlay:()=>void;restart:()=>void;destroy:()=>void;seek:(seconds:number)=>void};
type SpotifyApi={createController:(element:HTMLElement,options:{uri:string;width:string;height:number;theme:string},callback:(controller:Controller)=>void)=>void};
declare global {interface Window{onSpotifyIframeApiReady?:(api:SpotifyApi)=>void;spotifyIframeApi?:SpotifyApi}}
function clock(ms:number){const seconds=Math.floor(Math.max(0,ms)/1000);return `${Math.floor(seconds/60).toString().padStart(2,"0")}:${(seconds%60).toString().padStart(2,"0")}`}

export default function MusicPlayer({playlistId:PLAYLIST_ID}:{playlistId:string}){
  const SPOTIFY_URI=`spotify:playlist:${PLAYLIST_ID}`;
  const embedHost=useRef<HTMLDivElement>(null);
  const controller=useRef<Controller|null>(null);
  const [ready,setReady]=useState(false);
  const [fallback,setFallback]=useState(false);
  const [open,setOpen]=useState(false);
  const [playback,setPlayback]=useState<Playback|null>(null);
  const [message,setMessage]=useState("");
  const [trackTitle,setTrackTitle]=useState("Press play");
  const [trackUri,setTrackUri]=useState("");
  const isPlaying=!!playback&&!playback.isPaused;
  useEffect(()=>{
    let active=true;
    const install=(api:SpotifyApi)=>{
      if(!active||!embedHost.current||controller.current)return;
      window.spotifyIframeApi=api;
      const mount=document.createElement("div");
      embedHost.current.replaceChildren(mount);
      api.createController(mount,{uri:SPOTIFY_URI,width:"100%",height:352,theme:"0"},c=>{
        if(!active){c.destroy();return}
        controller.current=c;
        c.addListener("ready",()=>{if(active){setReady(true);setFallback(false)}});
        c.addListener("playback_update",e=>{if(active){setPlayback(e.data);if(/^spotify:track:/.test(e.data.playingURI))setTrackUri(e.data.playingURI);}});
        c.addListener("playback_started",e=>{if(active&&/^spotify:track:/.test(e.data.playingURI))setTrackUri(e.data.playingURI);});
      });
    };
    window.onSpotifyIframeApiReady=install;
    if(window.spotifyIframeApi)install(window.spotifyIframeApi);
    else if(!document.getElementById("spotify-iframe-api")){
      const script=document.createElement("script");script.id="spotify-iframe-api";
      script.src="https://open.spotify.com/embed/iframe-api/v1";script.async=true;
      script.onerror=()=>{if(active)setFallback(true)};
      document.head.appendChild(script);
    }
    const timeout=setTimeout(()=>{if(active&&!controller.current)setFallback(true)},10000);
    return ()=>{active=false;clearTimeout(timeout);controller.current?.destroy();controller.current=null;};
  },[SPOTIFY_URI]);
  useEffect(()=>{
    if(!trackUri)return;
    const abort=new AbortController();
    setTrackTitle("Loading track…");
    fetch(`/api/spotify-track?uri=${encodeURIComponent(trackUri)}`,{signal:abort.signal})
      .then(response=>{if(!response.ok)throw new Error("Track unavailable");return response.json()})
      .then(data=>{if(!abort.signal.aborted)setTrackTitle(data.title||"Spotify track")})
      .catch(()=>{if(!abort.signal.aborted)setTrackTitle("Spotify track")});
    return ()=>abort.abort();
  },[trackUri]);
  function showSpotify(reason=""){setMessage(reason);setOpen(true)}
  function togglePlay(){
    if(!ready){showSpotify("Use the Spotify player below to start listening.");return}
    controller.current?.togglePlay();

  }
  function nativeControl(reason:string){showSpotify(reason)}
  const percent=playback?.duration?Math.max(0,Math.min(100,playback.position/playback.duration*100)):0;
  return <aside className="player-wrap" aria-label="Music player">
    <div className={`spotify-popover ${open?"is-open":""}`} aria-hidden={!open} inert={!open}>
      <div className="spotify-top"><strong>Spotify playlist</strong><button aria-label="Close playlist" onClick={()=>setOpen(false)}>×</button></div>
      {message&&<p className="spotify-message">{message}</p>}
      <div className="embed-slot">
        <div ref={embedHost} className={fallback?"embed-host hidden":"embed-host"}/>
        {fallback&&<iframe title="Spotify playlist" src={`https://open.spotify.com/embed/playlist/${PLAYLIST_ID}?utm_source=generator`} width="100%" height="352" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"/>}
      </div>
      <a className="spotify-link" href={`https://open.spotify.com/playlist/${PLAYLIST_ID}`} target="_blank" rel="noreferrer">Open playlist on Spotify ↗</a>
    </div>
    <div className="music-shell">
      <div className="music-screen">
        <button className="track-title" type="button" onClick={()=>showSpotify()} aria-label="Open Spotify playlist">{trackTitle}</button>
        <div className="music-progress" role="progressbar" aria-label="Playback progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(percent)}>
          <div className="progress-track" aria-hidden="true">
            <div className="progress-fill" style={{width:`${percent}%`}}/>
            <span className="progress-dot" style={{left:`${percent}%`}}/>
          </div>
        </div>
        <div className="music-meta">
          <button onClick={()=>nativeControl("Shuffle is available in Spotify.")} aria-label="Open Spotify for shuffle"><img src="/assets/shuffle.png" alt=""/></button>
          <span className="track-time">{clock(playback?.position??0)}</span>
          <button onClick={()=>{if(ready)controller.current?.restart();else nativeControl("Start playback in Spotify first.")}} aria-label="Replay current track"><img src="/assets/repeat.png" alt=""/></button>
        </div>
      </div>
      <div className="control-wheel">
        <img src="/assets/wheel.png" className="wheel-art" alt="" draggable={false}/>
        <button className="volume-up wheel-control" aria-label="Open Spotify for volume up" onClick={()=>nativeControl("Adjust the volume with Spotify or your device.")}>+</button>
        <button className="volume-down wheel-control" aria-label="Open Spotify for volume down" onClick={()=>nativeControl("Adjust the volume with Spotify or your device.")}>−</button>
        <button className="prev wheel-control" aria-label="Open Spotify for previous track" onClick={()=>nativeControl("Choose the previous track in the Spotify playlist.")}><img src="/assets/previous.png" alt=""/></button>
        <button className="next wheel-control" aria-label="Open Spotify for next track" onClick={()=>nativeControl("Choose the next track in the Spotify playlist.")}><img src="/assets/next.png" alt=""/></button>
        <button className="play-wheel wheel-control" aria-label={isPlaying?"Pause":"Play"} onClick={togglePlay}>
          <img src="/assets/button.png" alt=""/>
          <span className={isPlaying?"pause-mark":"play-mark"} aria-hidden="true"/>
        </button>
      </div>
    </div>
  </aside>
}
