import {musicQueue} from "./music-queue";
const accessories = {
  title: "Custom Accessories: ~$40-$45",
  lines: ["NOTE: this does not include the accessories ui animation, only the 3D model."],
};
const remesh = {
  title: "Remesh Mod: ~$30-$130",
  lines: ["simple remove parts of model: $30", "hair swap/minor changes: $70-$90", "full model: $100-$130 based on complexity.", "rush fee might apply."],
};
const privacy = {
  title: "Privacy Fee: +10%",
  lines: ["NOTE: i will be allowed to share the pictures of the commission, but will not share the file to public. please notify me at the start of work progress, otherwise i will assume public."],
};
export const pricing = [
  { title: "Paid Request: $20+", lines: ["alternate my existing mods.", "recolor: $20 (NO CHROMA, ONLY DEFAULT)", "model swap to different skin: $30 (same character) ~ $50 (different character)"] },
  { title: "Retexture (Recolor): ~$20-$25", lines: [] },
  accessories, remesh, privacy,
];
export const terms = [
  { title: "Please Send Me:", lines: ["+ reference pictures, or you can browse through rivals skin website. my mods are a combination of multiple skins assets put together to create. if you don’t have any exact ideas in mind, feel free to DM me so i can send suggestions.", "+ deadlines (if there’s any, will come with a small fee if it’s too rushed)", "+ public or private mod note."] },
  accessories, remesh, privacy,
];


export const defaultHome = {bio:"Marvel Rivals Modder & Multi-Media Artist",discordUrl:"",kofiUrl:"",flowerUrl:""};
export const defaultCommissions = {heading:"Terms of Service",statusLabel:"COMMISSION STATUS",status:"opened",queueUrl:"",speech:"Have questions? DM me here!",pricingTitle:"PRICING",pricing,termsTitle:"TOS",terms};
export const defaultAbout = {
  heading:"hi i’m jira/essa!",pronouns:"they/them",
  sections:[{label:"likes",text:"mods mods mods mods"},{label:"dislikes",text:"mods mods mods mods"},{label:"what i do",text:"mods mods mods mods"}],
};
export type CameraPhoto = {key:string;src:string;alt:string;crop?:string;position?:string};
export const defaultPhotos:CameraPhoto[] = [
  {key:"original",src:"/assets/about-photo.png",alt:"Jirapu Kei close-up illustration",crop:"original"},
  {key:"commission",src:"/assets/commission-character.png",alt:"Jirapu Kei chibi illustration",crop:"commission"},
  {key:"character",src:"/assets/character.png",alt:"Jirapu Kei character illustration",crop:"character"},
];
export type MusicTrack={id:string;title:string;artist:string};
export const defaultMusic = {playlistUrl:"https://open.spotify.com/playlist/6Utm2c1hM4dF2HStLTLRZQ",tracks:musicQueue.map(track=>({url:"https://open.spotify.com/track/"+track.id,title:track.title,artist:track.artist}))};
export const defaultFooter={timezone:"local"};
export function spotifyId(url:unknown,type:"track"|"playlist"):string|undefined {
  if(typeof url!=="string")return;
  try {const parsed=new URL(url);const parts=parsed.pathname.split("/").filter(Boolean);const i=parts.indexOf(type);if(parsed.protocol==="https:"&&parsed.hostname==="open.spotify.com"&&i>=0&&/^[a-zA-Z0-9]{22}$/.test(parts[i+1]??""))return parts[i+1];}catch{}
}
export function safeLink(url:unknown):string {
  if(typeof url!=="string")return "";
  try{const parsed=new URL(url);return ["https:","http:"].includes(parsed.protocol)?parsed.href:"";}catch{return ""}
}

// Fixed artwork slots keep the design layout independent of uploaded images.
export const homeStickerSlots=[
  {id:"treble",field:"stickerTreble",title:"Top-left sticker (treble clef)",label:"Top-left sticker",src:"/assets/treble.png",width:168,height:269},
  {id:"star-big",field:"stickerStarBig",title:"Lower-left large sticker (star)",label:"Lower-left large sticker",src:"/assets/star-big.png",width:66,height:68},
  {id:"star-small",field:"stickerStarSmall",title:"Lower-left small sticker (star)",label:"Lower-left small sticker",src:"/assets/star-small.png",width:47,height:48},
  {id:"note",field:"stickerNote",title:"Top-right sticker (music note)",label:"Top-right sticker",src:"/assets/note.png",width:215,height:302},
  {id:"character",field:"stickerCharacter",title:"Lower-right sticker (character)",label:"Lower-right sticker",src:"/assets/character.png",width:534,height:534},
] as const;
export type HomeSticker={id:string;label:string;src:string;mobileSrc?:string;width:number;height:number};
export const defaultCommissionArt={src:"/assets/commission-character.png",alt:"Jirapu Kei character illustration"};

export type GalleryImage={key:string;src:string;alt:string;width:number;height:number;smallSrc?:string};
// Keep the page useful before the first gallery is published.
export const defaultGallery:GalleryImage[]=[
  {key:"portrait",src:"/assets/about-photo.png",alt:"Jirapu Kei portrait illustration",width:251,height:338},
  {key:"character",src:"/assets/character.png",alt:"Jirapu Kei character illustration",width:534,height:534},
  {key:"chibi",src:"/assets/commission-character.png",alt:"Jirapu Kei chibi illustration",width:517,height:517},
];
