import {cache} from "react";
import {projectId,dataset} from "@/sanity/env";
import {defaultHome,defaultCommissions,defaultAbout,defaultPhotos,defaultMusic,defaultFooter,spotifyId,safeLink,type CameraPhoto,type MusicTrack,homeStickerSlots,type HomeSticker,defaultCommissionArt,defaultGallery,type GalleryImage} from "./content-defaults";
import {musicQueue} from "./music-queue";
import {getPlaylistId} from "./supabase";

const query = `{
  "home": *[_type=="homeContent" && _id=="homeContent"][0]{...,"stickerArt": {
    "stickerTreble": stickerTreble.asset->url, "stickerStarBig": stickerStarBig.asset->url,
    "stickerStarSmall": stickerStarSmall.asset->url, "stickerNote": stickerNote.asset->url,
    "stickerCharacter": stickerCharacter.asset->url
  }},
  "commissions": *[_type=="commissionContent" && _id=="commissionContent"][0]{..., "characterImageUrl": characterArt.asset->url},
  "about": *[_type=="aboutContent" && _id=="aboutContent"][0]{...,photos[]{_key,alt,hotspot,"src":asset->url}},
  "gallery": *[_type=="galleryContent" && _id=="galleryContent"][0]{images[]{_key,alt,"src":asset->url,"width":asset->metadata.dimensions.width,"height":asset->metadata.dimensions.height}},
  "music": *[_type=="musicContent" && _id=="musicContent"][0],
  "footer": *[_type=="footerContent" && _id=="footerContent"][0]
}`;
type RawContent={
  home?:(Partial<typeof defaultHome>&{stickerArt?:Partial<Record<(typeof homeStickerSlots)[number]["field"],string|null>>});
  commissions?:Partial<typeof defaultCommissions>&{characterImageUrl?:string|null};
  about?:Partial<typeof defaultAbout>&{photos?:{_key:string;src:string;alt:string;hotspot?:{x:number;y:number}}[]};
  gallery?:{images?:{_key:string;src:string;alt?:string;width:number;height:number}[]};
  music?:Partial<typeof defaultMusic>;
  footer?:Partial<typeof defaultFooter>;
};

function resizedImage(url:unknown,maxDimension:number):string|undefined {
  if(typeof url!=="string"||!url.startsWith(`https://cdn.sanity.io/images/${projectId}/${dataset}/`))return;
  // Bound both dimensions so a huge uploaded image cannot overwhelm mobile GPUs.
  const image=new URL(url);
  image.searchParams.set("w",String(maxDimension));
  image.searchParams.set("h",String(maxDimension));
  image.searchParams.set("fit","max");
  image.searchParams.set("auto","format");
  return image.href;
}
export const getSiteContent=cache(async()=>{
  let data:RawContent={};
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
  const homeStickers:HomeSticker[]=homeStickerSlots.map(({id,field,label,src,width,height})=>{
    const artwork=data.home?.stickerArt?.[field];
    const custom=resizedImage(artwork,id==="character"?1000:600);
    return {id,label,src:custom??src,mobileSrc:resizedImage(artwork,id==="character"?560:320),width,height};
  });
  const commissionArt={src:resizedImage(data.commissions?.characterImageUrl,1000)??defaultCommissionArt.src,alt:defaultCommissionArt.alt};
  const about={...defaultAbout,...data.about};
  const photos:CameraPhoto[]=data.about?.photos?.filter(p=>p.src?.startsWith("https://cdn.sanity.io/images/")).map(p=>({key:p._key,src:p.src+"?w=900&auto=format&fit=max",alt:p.alt||"Camera photo",position:p.hotspot?`${p.hotspot.x*100}% ${p.hotspot.y*100}%`:undefined}))??[];
  const gallery:GalleryImage[]=data.gallery
    ?(data.gallery.images??[]).flatMap(image=>{
      const src=resizedImage(image.src,1400);
      if(!src||!Number.isFinite(image.width)||!Number.isFinite(image.height)||image.width<=0||image.height<=0)return [];
      return [{key:image._key,src,smallSrc:resizedImage(image.src,700),alt:image.alt||"Gallery artwork",width:image.width,height:image.height}];
    })
    :defaultGallery;
  const playlistId=spotifyId(data.music?.playlistUrl,"playlist")??await getPlaylistId();
  const tracks:MusicTrack[]=data.music?.tracks?.flatMap(t=>{const id=spotifyId(t.url,"track");return id?[{id,title:t.title||"Spotify track",artist:t.artist||""}]:[];})??[];
  const footer={...defaultFooter,...data.footer};
  if(footer.timezone!=="local"){try{new Intl.DateTimeFormat("en",{timeZone:footer.timezone});}catch{footer.timezone="local";}}
  return {home,homeStickers,commissions,commissionArt,about,gallery,photos:photos.length?photos:defaultPhotos,playlistId,tracks:tracks.length?tracks:[...musicQueue],footer};
});
