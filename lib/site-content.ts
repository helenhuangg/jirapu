import {cache} from "react";
import {defaultHome,defaultCommissions,defaultAbout,defaultPhotos,defaultMusic,defaultFooter,spotifyId,safeLink,type CameraPhoto,type MusicTrack} from "./content-defaults";
import {musicQueue} from "./music-queue";
import {getPlaylistId} from "./supabase";

const query = `{
  "home": *[_type=="homeContent" && _id=="homeContent"][0],
  "commissions": *[_type=="commissionContent" && _id=="commissionContent"][0],
  "about": *[_type=="aboutContent" && _id=="aboutContent"][0]{...,photos[]{_key,alt,hotspot,"src":asset->url}},
  "music": *[_type=="musicContent" && _id=="musicContent"][0],
  "footer": *[_type=="footerContent" && _id=="footerContent"][0]
}`;
type RawContent={
  home?:Partial<typeof defaultHome>;
  commissions?:Partial<typeof defaultCommissions>;
  about?:Partial<typeof defaultAbout>&{photos?:{_key:string;src:string;alt:string;hotspot?:{x:number;y:number}}[]};
  music?:Partial<typeof defaultMusic>;
  footer?:Partial<typeof defaultFooter>;
};

export const getSiteContent=cache(async()=>{
  let data:RawContent={};
  const projectId=process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
  const dataset=process.env.NEXT_PUBLIC_SANITY_DATASET||"production";
  if(projectId&&/^[a-z0-9]+$/.test(projectId)&&/^[a-z0-9_-]+$/.test(dataset)){
    try{
      const url=new URL(`https://${projectId}.api.sanity.io/v2025-02-19/data/query/${dataset}`);
      url.searchParams.set("query",query);
      url.searchParams.set("perspective","published");
      const response=await fetch(url,{next:{revalidate:60}});
      if(response.ok)data=(await response.json()).result??{};
      else console.warn("Sanity public content unavailable:",response.status);
    }catch{console.warn("Sanity public content unavailable; using default content.")}
  }
  const home={...defaultHome,...data.home};
  home.discordUrl=safeLink(home.discordUrl);home.kofiUrl=safeLink(home.kofiUrl);home.flowerUrl=safeLink(home.flowerUrl);
  const commissions={...defaultCommissions,...data.commissions};
  commissions.queueUrl=safeLink(commissions.queueUrl);
  const about={...defaultAbout,...data.about};
  const photos:CameraPhoto[]=data.about?.photos?.filter(p=>p.src?.startsWith("https://cdn.sanity.io/images/")).map(p=>({key:p._key,src:p.src+"?w=900&auto=format&fit=max",alt:p.alt||"Camera photo",position:p.hotspot?`${p.hotspot.x*100}% ${p.hotspot.y*100}%`:undefined}))??[];
  const playlistId=spotifyId(data.music?.playlistUrl,"playlist")??await getPlaylistId();
  const tracks:MusicTrack[]=data.music?.tracks?.flatMap(t=>{const id=spotifyId(t.url,"track");return id?[{id,title:t.title||"Spotify track",artist:t.artist||""}]:[];})??[];
  const footer={...defaultFooter,...data.footer};
  if(footer.timezone!=="local"){try{new Intl.DateTimeFormat("en",{timeZone:footer.timezone});}catch{footer.timezone="local";}}
  return {home,commissions,about,photos:photos.length?photos:defaultPhotos,playlistId,tracks:tracks.length?tracks:[...musicQueue],footer};
});
