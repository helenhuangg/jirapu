"use client";
import {useEffect,useRef,useState} from "react";
import {playSfx} from "@/lib/sfx";

type Sound={title?:string;permalink_url?:string;duration?:number;user?:{username?:string}};
type WidgetEvent={currentPosition?:number;relativePosition?:number};
type Widget={
  bind:(event:string,callback:(data:WidgetEvent)=>void)=>void;
  unbind:(event:string)=>void;
  play:()=>void;pause:()=>void;seekTo:(ms:number)=>void;
  setVolume:(volume:number)=>void;skip:(index:number)=>void;next:()=>void;prev:()=>void;
  getSounds:(callback:(sounds:Sound[])=>void)=>void;
  getCurrentSound:(callback:(sound:Sound)=>void)=>void;
  getCurrentSoundIndex:(callback:(index:number)=>void)=>void;
  getDuration:(callback:(duration:number)=>void)=>void;
};
type WidgetFactory=((iframe:HTMLIFrameElement)=>Widget)&{Events:Record<"READY"|"PLAY"|"PAUSE"|"FINISH"|"ERROR"|"PLAY_PROGRESS",string>};
declare global {interface Window {SC?:{Widget:WidgetFactory}}}

function clock(ms:number){
  const s=Math.floor(Math.max(0,ms)/1000);
  return `${Math.floor(s/60).toString().padStart(2,"0")}:${(s%60).toString().padStart(2,"0")}`;
}
function randomOrder(current:number,count:number){
  const rest=Array.from({length:count},(_,i)=>i).filter(i=>i!==current);
  for(let i=rest.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[rest[i],rest[j]]=[rest[j],rest[i]];}
  return [current,...rest];
}

export default function MusicPlayer({playlistUrl,defaultVolume}:{playlistUrl:string;defaultVolume:number}){
  const embedHost=useRef<HTMLDivElement>(null);
  const playerRef=useRef<HTMLElement>(null);
  const widget=useRef<Widget|null>(null);
  const [requested,setRequested]=useState(false);
  const [touchExpanded,setTouchExpanded]=useState(false);
  const [ready,setReady]=useState(false);
  const [isPlaying,setPlaying]=useState(false);
  const [track,setTrack]=useState<Sound|null>(null);
  const [position,setPosition]=useState(0);
  const [duration,setDuration]=useState(0);
  const [shuffle,setShuffle]=useState(false);
  const [repeat,setRepeat]=useState(false);
  const [status,setStatus]=useState("");
  const [volume,setVolume]=useState(defaultVolume);
  const [volumeFeedback,setVolumeFeedback]=useState("");
  const volumeRef=useRef(defaultVolume);
  const feedbackTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
  const playTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
  const finishTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
  const readyRef=useRef(false);
  const playingRef=useRef(false);
  const pendingPlay=useRef(false);
  const pauseAfterSkip=useRef(false);
  const current=useRef(0);
  const songs=useRef<Sound[]>([]);
  const shuffled=useRef<number[]>([]);
  const shuffleRef=useRef(false);
  const repeatRef=useRef(false);
  const onFinish=useRef<()=>void>(()=>{});

  useEffect(()=>{
    if(!window.matchMedia("(max-width: 700px), (hover: none) and (pointer: coarse)").matches)setRequested(true);
    const dismiss=(event:PointerEvent)=>{
      if(event.target instanceof Node&&!playerRef.current?.contains(event.target))setTouchExpanded(false);
    };
    document.addEventListener("pointerdown",dismiss);
    return ()=>{
      document.removeEventListener("pointerdown",dismiss);
      if(feedbackTimer.current)clearTimeout(feedbackTimer.current);
      if(playTimer.current)clearTimeout(playTimer.current);
      if(finishTimer.current)clearTimeout(finishTimer.current);
    };
  },[]);

  function startPlayback(){
    const w=widget.current;
    if(!w)return;
    pendingPlay.current=true;
    pauseAfterSkip.current=false;
    w.setVolume(volumeRef.current);
    w.play();
    if(playTimer.current)clearTimeout(playTimer.current);
    playTimer.current=setTimeout(()=>{
      if(pendingPlay.current&&!playingRef.current){
        pendingPlay.current=false;
        setStatus("Tap play again if audio was blocked.");
      }
    },3500);
  }
  function selectTrack(next:number,play:boolean){
    const w=widget.current;
    if(!w)return;
    if(finishTimer.current){clearTimeout(finishTimer.current);finishTimer.current=null;}
    current.current=next;
    setPosition(0);setTrack(songs.current[next]??null);setDuration(songs.current[next]?.duration??0);
    pauseAfterSkip.current=!play;
    pendingPlay.current=play;
    w.setVolume(volumeRef.current);
    w.skip(next);
    if(play)startPlayback();
    else {w.pause();playingRef.current=false;setPlaying(false);}
  }
  function step(direction:1|-1,forcePlay?:boolean){
    const count=songs.current.length;
    if(!count||!widget.current)return;
    const order=shuffleRef.current?shuffled.current:Array.from({length:count},(_,i)=>i);
    const at=order.indexOf(current.current);
    const next=order[(Math.max(0,at)+direction+count)%count];
    selectTrack(next,forcePlay??playingRef.current);
  }
  onFinish.current=()=>{
    const finished=current.current;
    if(!repeatRef.current&&!shuffleRef.current&&finished<songs.current.length-1)return; // Native playlist advancement.
    if(finishTimer.current)clearTimeout(finishTimer.current);
    // Allow the widget's own auto-advance to settle before overriding its selection.
    finishTimer.current=setTimeout(()=>{
      if(repeatRef.current)selectTrack(finished,true);
      else{
        const order=shuffleRef.current?shuffled.current:Array.from({length:songs.current.length},(_,i)=>i);
        if(order.length)selectTrack(order[(Math.max(0,order.indexOf(finished))+1)%order.length],true);
      }
    },180);
  };

  useEffect(()=>{
    if(!requested||!embedHost.current)return;
    let active=true;
    let w:Widget|null=null;
    let events:WidgetFactory["Events"]|undefined;
    const iframe=document.createElement("iframe");
    iframe.title="SoundCloud audio player";iframe.width="300";iframe.height="166";iframe.tabIndex=-1;
    iframe.allow="autoplay";iframe.style.border="0";
    // Install the API before inserting the iframe, so READY cannot be missed.
    const install=()=>{
      if(!active||!window.SC?.Widget||!embedHost.current||w)return;
      const api=window.SC.Widget;
      events=api.Events;
      iframe.src="https://w.soundcloud.com/player/?"+new URLSearchParams({url:playlistUrl,auto_play:"false",show_artwork:"false",show_user:"true"});
      embedHost.current.replaceChildren(iframe);
      w=api(iframe);widget.current=w;
      const instance=w;
      const syncSound=()=>{
        instance.getCurrentSoundIndex(i=>{if(active&&Number.isInteger(i))current.current=i;});
        instance.getCurrentSound(sound=>{if(active&&sound){setTrack(sound);setDuration(sound.duration??0);}});
        instance.getDuration(ms=>{if(active&&Number.isFinite(ms))setDuration(ms);});
      };
      instance.bind(events.READY,()=>{
        if(!active)return;
        readyRef.current=true;setReady(true);setStatus("");
        instance.setVolume(volumeRef.current);
        instance.getSounds(list=>{
          if(!active||!Array.isArray(list))return;
          songs.current=list;
          if(shuffleRef.current)shuffled.current=randomOrder(current.current,list.length);
          if(list.length)setTrack(list[current.current]??list[0]);
        });
        syncSound();
        if(pendingPlay.current)startPlayback();
      });
      instance.bind(events.PLAY,()=>{
        if(!active)return;
        instance.setVolume(volumeRef.current);
        if(pauseAfterSkip.current){instance.pause();pauseAfterSkip.current=false;return;}
        pendingPlay.current=false;playingRef.current=true;setPlaying(true);setStatus("");syncSound();
      });
      instance.bind(events.PAUSE,()=>{if(active){playingRef.current=false;setPlaying(false);}});
      instance.bind(events.PLAY_PROGRESS,data=>{
        if(active&&typeof data.currentPosition==="number")setPosition(data.currentPosition);
      });
      instance.bind(events.FINISH,()=>{if(active){playingRef.current=false;setPlaying(false);onFinish.current();}});
      instance.bind(events.ERROR,()=>{if(active){pendingPlay.current=false;playingRef.current=false;setPlaying(false);setStatus("SoundCloud could not play this track.");}});
    };
    let script=document.getElementById("soundcloud-widget-api") as HTMLScriptElement|null;
    const fail=()=>{if(active)setStatus("SoundCloud unavailable.");};
    if(window.SC?.Widget)install();
    else{
      if(!script){
        script=document.createElement("script");script.id="soundcloud-widget-api";script.src="https://w.soundcloud.com/player/api.js";script.async=true;
        script.addEventListener("load",install);script.addEventListener("error",fail);document.head.appendChild(script);
      }else{script.addEventListener("load",install);script.addEventListener("error",fail);}
    }
    const timeout=setTimeout(()=>{if(active&&!readyRef.current)fail();},15000);
    return ()=>{
      active=false;clearTimeout(timeout);
      script?.removeEventListener("load",install);script?.removeEventListener("error",fail);
      if(w&&events)Object.values(events).forEach(event=>w?.unbind(event));
      iframe.remove();widget.current=null;readyRef.current=false;
    };
  },[requested,playlistUrl]);

  function togglePlay(){
    playSfx("play");
    if(!readyRef.current){pendingPlay.current=true;setRequested(true);setStatus("Connecting to SoundCloud…");return;}
    if(playingRef.current){pendingPlay.current=false;widget.current?.pause();}
    else startPlayback();
  }
  function toggleShuffle(){
    shuffleRef.current=!shuffleRef.current;
    if(shuffleRef.current)shuffled.current=randomOrder(current.current,songs.current.length);
    setShuffle(shuffleRef.current);
  }
  function toggleRepeat(){repeatRef.current=!repeatRef.current;setRepeat(repeatRef.current);}
  function adjustVolume(delta:number){
    const next=Math.max(0,Math.min(100,volumeRef.current+delta));
    volumeRef.current=next;setVolume(next);widget.current?.setVolume(next);
    setVolumeFeedback(`Volume ${next}%`);
    if(feedbackTimer.current)clearTimeout(feedbackTimer.current);
    feedbackTimer.current=setTimeout(()=>setVolumeFeedback(""),1200);
  }
  const percent=duration?Math.max(0,Math.min(100,position/duration*100)):0;
  const trackTitle=track?.title||"SoundCloud playlist";

  return <aside ref={playerRef} className="player-wrap" aria-label="Music player">
    <div className="soundcloud-engine" ref={embedHost} aria-hidden="true" inert />
    <div className="music-shell" data-expanded={touchExpanded} onPointerDown={event => {
      if (event.pointerType !== "mouse") { setTouchExpanded(true); setRequested(true); }
    }}>
      <div className="control-wheel">
        <img src="/assets/wheel.png" className="wheel-art" alt="" draggable={false} />
        <button className="volume-up wheel-control" disabled={volume>=100} aria-label={`Volume up, currently ${volume}%`} title={`Volume: ${volume}%`} onClick={()=>adjustVolume(5)}>+</button>
        <button className="volume-down wheel-control" disabled={volume<=0} aria-label={`Volume down, currently ${volume}%`} title={`Volume: ${volume}%`} onClick={()=>adjustVolume(-5)}>−</button>
        <button className="prev wheel-control" disabled={!ready} aria-label="Previous track" onClick={() => { playSfx("select"); step(-1); }}><img src="/assets/previous.png" alt="" /></button>
        <button className="next wheel-control" disabled={!ready} aria-label="Next track" onClick={() => { playSfx("select"); step(1); }}><img src="/assets/next.png" alt="" /></button>
        <button className="play-wheel wheel-control" aria-label={isPlaying ? "Pause" : "Play"} onClick={togglePlay}>
          <img src="/assets/button.png" alt="" /><span className={isPlaying ? "pause-mark" : "play-mark"} aria-hidden="true" />
        </button>
      </div>
      <div className="music-screen">
        <a className="track-title" href={track?.permalink_url || playlistUrl}
          target="_blank" rel="noreferrer" title={`${trackTitle} · Open on SoundCloud`}
          aria-label={`${trackTitle}, open on SoundCloud`}>{trackTitle}</a>
        <div className="music-progress" role="progressbar" aria-label="Playback progress" aria-valuemin={0}
          aria-valuemax={100} aria-valuenow={Math.round(percent)}>
          <div className="progress-track" aria-hidden="true">
            <div className="progress-fill" style={{width:`${percent}%`}} />
            <span className="progress-dot" style={{left:`${percent}%`}} />
          </div>
        </div>
        <div className="music-meta">
          <button onClick={toggleShuffle} aria-label={shuffle ? "Disable shuffle" : "Enable shuffle"}
            aria-pressed={shuffle} className={shuffle ? "music-mode-active" : ""}><img src="/assets/shuffle.png" alt="" /></button>
          <span className="track-time">{clock(position)}</span>
          <button onClick={toggleRepeat} aria-label={repeat ? "Disable repeat" : "Repeat current track"}
            aria-pressed={repeat} className={repeat ? "music-mode-active" : ""}><img src="/assets/repeat.png" alt="" /></button>
        </div>
      </div>
    </div>
    <div className="player-status" aria-live="polite">{volumeFeedback || status}{!volumeFeedback && status && <a href={playlistUrl} target="_blank" rel="noreferrer"> Open SoundCloud ↗</a>}</div>
  </aside>;
}
