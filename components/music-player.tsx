"use client";
import { useEffect, useRef, useState } from "react";
import type {MusicTrack} from "@/lib/content-defaults";
import { playSfx } from "@/lib/sfx";

type Playback = {
  isPaused: boolean;
  isBuffering: boolean;
  duration: number;
  position: number;
  playingURI: string;
};
type Controller = {
  addListener: (event: string, callback: (e: { data: Playback }) => void) => void;
  play: () => void;
  pause: () => void;
  resume: () => void;
  restart: () => void;
  loadUri: (uri: string) => void;
  loadEntity?: (uri: string) => void;
  destroy: () => void;
};
type SpotifyApi = {
  createController: (
    element: HTMLElement,
    options: { uri: string; width: string; height: number; theme: string },
    callback: (controller: Controller) => void
  ) => void;
};
declare global {
  interface Window {
    onSpotifyIframeApiReady?: (api: SpotifyApi) => void;
    spotifyIframeApi?: SpotifyApi;
  }
}
function clock(ms: number) {
  const seconds = Math.floor(Math.max(0, ms) / 1000);
  return `${Math.floor(seconds / 60).toString().padStart(2, "0")}:${(seconds % 60).toString().padStart(2, "0")}`;
}
function shuffleRest(current: number, normalOrder:number[]) {
  const rest = normalOrder.filter(i => i !== current);
  for (let i = rest.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [rest[i], rest[j]] = [rest[j], rest[i]];
  }
  return [current, ...rest];
}

export default function MusicPlayer({ playlistId,tracks }: { playlistId: string;tracks:MusicTrack[] }) {
  const normalOrder=tracks.map((_,i)=>i);
  const uriFor=(i:number)=>`spotify:track:${tracks[i].id}`;
  const embedHost = useRef<HTMLDivElement>(null);
  const playerRef = useRef<HTMLElement>(null);
  const [touchExpanded, setTouchExpanded] = useState(false);
  const [requested, setRequested] = useState(false);
  useEffect(() => {
    // Defer third-party scripts/iframe on small or touch screens until someone uses the player.
    if (!window.matchMedia("(max-width: 700px), (hover: none) and (pointer: coarse)").matches) setRequested(true);
  }, []);
  useEffect(() => {
    const dismiss = (event: PointerEvent) => {
      if (event.target instanceof Node && !playerRef.current?.contains(event.target)) setTouchExpanded(false);
    };
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, []);
  const controller = useRef<Controller | null>(null);
  const currentIndex = useRef(0);
  const order = useRef<number[]>([...normalOrder]);
  const repeatEnabled = useRef(false);
  const shuffleEnabled = useRef(false);
  const pendingPlay = useRef(false);
  const isReady = useRef(false);
  const previousPlayback = useRef<Playback | null>(null);
  const ended = useRef(false);
  const advanceOnEnd = useRef<() => void>(() => {});
  const [index, setIndex] = useState(0);
  const [ready, setReady] = useState(false);
  const [playback, setPlayback] = useState<Playback | null>(null);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState(false);
  const [status, setStatus] = useState("");
  const isPlaying = !!playback && !playback.isPaused;
  const track = tracks[index];

  function selectTrack(next: number, play: boolean) {
    const c = controller.current;
    if (!c) {
      setStatus("Spotify is still connecting.");
      return;
    }
    currentIndex.current = next;
    previousPlayback.current = null;
    ended.current = false;
    pendingPlay.current = play;
    setIndex(next);
    setPlayback(null);
    setStatus("");
    const uri = uriFor(next);
    if (c.loadEntity) c.loadEntity(uri);
    else c.loadUri(uri);
    // Call from the originating user gesture; the ready event retries on a newly loaded embed.
    if (play) c.play();
  }
  function step(direction: 1 | -1, forcePlay?: boolean) {
    const playlist = order.current;
    const position = playlist.indexOf(currentIndex.current);
    const next = playlist[(position + direction + playlist.length) % playlist.length];
    selectTrack(next, forcePlay ?? (!!previousPlayback.current && !previousPlayback.current.isPaused));
  }
  advanceOnEnd.current = () => {
    if (repeatEnabled.current) {
      ended.current = false;
      previousPlayback.current = null;
      controller.current?.restart();
      controller.current?.play();
    } else step(1, true);
  };

  useEffect(() => {
    if (!requested) return;
    let active = true;
    const install = (api: SpotifyApi) => {
      if (!active || !embedHost.current || controller.current) return;
      window.spotifyIframeApi = api;
      const mount = document.createElement("div");
      embedHost.current.replaceChildren(mount);
      api.createController(mount, { uri: uriFor(currentIndex.current), width: "300", height: 152, theme: "0" }, c => {
        if (!active) { c.destroy(); return; }
        controller.current = c;
        c.addListener("ready", () => {
          if (!active) return;
          isReady.current = true;
          setReady(true);
          setStatus("");
          if (pendingPlay.current) c.play();
        });
        c.addListener("playback_update", event => {
          if (!active) return;
          const data = event.data;
          if (data.playingURI && data.playingURI.startsWith("spotify:track:") && data.playingURI !== uriFor(currentIndex.current)) return;
          const previous = previousPlayback.current;
          previousPlayback.current = data;
          setPlayback(data);
          if (!data.isPaused) {
            pendingPlay.current = false;
            setStatus("");
            ended.current = false;
          }
          const atEnd = data.duration > 0 && data.position >= data.duration - 350;
          const wrappedAtEnd = data.isPaused && previous && !previous.isPaused && previous.duration > 0 &&
            previous.position >= previous.duration - 900 && data.position < 500;
          if (data.isPaused && (atEnd || wrappedAtEnd) && previous && !previous.isPaused && !ended.current) {
            ended.current = true;
            advanceOnEnd.current();
          }
        });
      });
    };
    window.onSpotifyIframeApiReady = install;
    if (window.spotifyIframeApi) install(window.spotifyIframeApi);
    else if (!document.getElementById("spotify-iframe-api")) {
      const script = document.createElement("script");
      script.id = "spotify-iframe-api";
      script.src = "https://open.spotify.com/embed/iframe-api/v1";
      script.async = true;
      script.onerror = () => { if (active) setStatus("Spotify unavailable. Open the song on Spotify."); };
      document.head.appendChild(script);
    }
    const timeout = setTimeout(() => {
      if (active && !isReady.current) setStatus("Spotify unavailable. Open the song on Spotify.");
    }, 15000);
    return () => {
      active = false;
      clearTimeout(timeout);
      controller.current?.destroy();
      controller.current = null;
      isReady.current = false;
    };
  }, [requested]);

  function togglePlay() {
    playSfx("play");
    if (!controller.current || !isReady.current) {
      pendingPlay.current = true;
      setRequested(true);
      setStatus("Connecting to Spotify…");
      return;
    }
    setStatus("");
    if (isPlaying) {
      pendingPlay.current = false;
      controller.current.pause();
    } else {
      pendingPlay.current = true;
      controller.current.play();
    }
  }
  function toggleShuffle() {
    const enabled = !shuffleEnabled.current;
    shuffleEnabled.current = enabled;
    order.current = enabled ? shuffleRest(currentIndex.current,normalOrder) : [...normalOrder];
    setShuffle(enabled);
  }
  function toggleRepeat() {
    repeatEnabled.current = !repeatEnabled.current;
    setRepeat(repeatEnabled.current);
  }
  const percent = playback?.duration
    ? Math.max(0, Math.min(100, playback.position / playback.duration * 100))
    : 0;

  return <aside ref={playerRef} className="player-wrap" aria-label="Music player">
    {/* The supported Spotify Embed interface provides the actual stream; our controls select tracks. */}
    <div className="spotify-engine" ref={embedHost} aria-hidden="true" inert />
    <div className="music-shell" data-expanded={touchExpanded} onPointerDown={event => {
      if (event.pointerType !== "mouse") { setTouchExpanded(true); setRequested(true); }
    }}>
      <div className="control-wheel">
        <img src="/assets/wheel.png" className="wheel-art" alt="" draggable={false} />
        <button disabled className="volume-up wheel-control" aria-label="Volume up (use device volume)" title="Use your device volume">+</button>
        <button disabled className="volume-down wheel-control" aria-label="Volume down (use device volume)" title="Use your device volume">−</button>
        <button className="prev wheel-control" disabled={!ready} aria-label="Previous track" onClick={() => { playSfx("select"); step(-1); }}><img src="/assets/previous.png" alt="" /></button>
        <button className="next wheel-control" disabled={!ready} aria-label="Next track" onClick={() => { playSfx("select"); step(1); }}><img src="/assets/next.png" alt="" /></button>
        <button className="play-wheel wheel-control" aria-label={isPlaying ? "Pause" : "Play"} onClick={togglePlay}>
          <img src="/assets/button.png" alt="" /><span className={isPlaying ? "pause-mark" : "play-mark"} aria-hidden="true" />
        </button>
      </div>
      <div className="music-screen">
        <a className="track-title" href={`https://open.spotify.com/track/${track.id}`}
          target="_blank" rel="noreferrer" title={`${track.title} — ${track.artist} · Open on Spotify`}
          aria-label={`${track.title} by ${track.artist}, open on Spotify`}>{track.title}</a>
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
          <span className="track-time">{clock(playback?.position ?? 0)}</span>
          <button onClick={toggleRepeat} aria-label={repeat ? "Disable repeat" : "Repeat current track"}
            aria-pressed={repeat} className={repeat ? "music-mode-active" : ""}><img src="/assets/repeat.png" alt="" /></button>
        </div>
      </div>
    </div>
    <div className="player-status" aria-live="polite">{status}{status && <a href={`https://open.spotify.com/playlist/${playlistId}`} target="_blank" rel="noreferrer"> Open Spotify ↗</a>}</div>
  </aside>;
}
