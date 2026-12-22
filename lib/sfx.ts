// One lightweight, reusable audio channel for the site's interaction sounds.
// Keep the effects separate from Spotify's playback and never autoplay on load.
const files = {
  play: "play-sfx.mp3",
  blop: "blop-sfx.mp3",
  pop: "pop-sfx.mp3",
  select: "select-sfx.mp3",
  "video-game": "video-game-sfx.mp3",
} as const;

type Sound = keyof typeof files;
const sounds = new Map<Sound, HTMLAudioElement>();
let active: HTMLAudioElement | undefined;

function getSound(name: Sound) {
  let sound = sounds.get(name);
  if (!sound) {
    sound = new Audio();
    sound.preload = "auto";
    sound.volume = 0.65;
    sound.src = `/sfx/${files[name]}`;
    sounds.set(name, sound);
  }
  return sound;
}

export function preloadSfx(names:Sound[]=Object.keys(files) as Sound[]) {
  if (typeof Audio === "undefined") return;
  for (const name of names) getSound(name);
}

export function playSfx(name: Sound) {
  if (typeof Audio === "undefined") return;
  const sound = getSound(name);
  // Restart instead of layering effects when someone interacts rapidly.
  if (active && active !== sound) active.pause();
  sound.pause();
  sound.currentTime = 0;
  active = sound;
  // A browser may block hover-triggered playback before a user gesture.
  // Failing silently preserves the interaction itself.
  void sound.play().catch(() => {});
}
