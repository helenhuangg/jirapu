import {defineType,defineField,defineArrayMember} from "sanity";
import {defaultHome,defaultCommissions,defaultAbout,defaultMusic,defaultFooter,spotifyId,homeStickerSlots} from "../lib/content-defaults";

const keyed=<T extends object>(items:T[],type:string)=>items.map((item,i)=>({...item,_key:type+"-"+i,_type:type}));
const link=(name:string,title:string,description?:string)=>defineField({name,title,description,type:"url",validation:Rule=>Rule.uri({scheme:["http","https"]})});
const short=(name:string,title:string,max=100)=>defineField({name,title,type:"string",validation:Rule=>Rule.required().max(max)});
function entries(name:string,title:string){
  return defineField({name,title,type:"array",of:[defineArrayMember({name:"entry",type:"object",fields:[
    short("title","Heading",180),
    defineField({name:"lines",title:"Paragraphs / lines",type:"array",of:[defineArrayMember({type:"text"})]})
  ],preview:{select:{title:"title"}}})],validation:Rule=>Rule.required().min(1)});
}

const stickerImage=(name:string,title:string,fieldset?:string)=>defineField({
  name,title,type:"image",fieldset,
  description:"Optional. Upload a transparent PNG or WebP for best results. The original artwork is shown if this field is empty.",
  options:{accept:"image/png,image/webp,image/jpeg"},
});
const timezones=Array.from(new Set(["UTC","America/Chicago","America/New_York","America/Los_Angeles","Asia/Seoul","Asia/Tokyo",...Intl.supportedValuesOf("timeZone")])).sort();
export const schemaTypes=[
  defineType({name:"homeContent",title:"Home",type:"document",initialValue:{bio:defaultHome.bio},fieldsets:[{name:"stickers",title:"Home sticker artwork",options:{collapsible:true,collapsed:false}}],fields:[
    short("bio","Mini bio",100),
    link("discordUrl","Discord link"),link("kofiUrl","Ko-fi link"),link("flowerUrl","Flower icon link"),
    ...homeStickerSlots.map(slot=>stickerImage(slot.field,slot.title,"stickers"))
  ],preview:{prepare:()=>({title:"Home"})}}),
  defineType({name:"commissionContent",title:"Commissions",type:"document",initialValue:{...defaultCommissions,queueUrl:undefined,pricing:keyed(defaultCommissions.pricing,"entry"),terms:keyed(defaultCommissions.terms,"entry")},fields:[
    short("heading","Page heading",55),
    short("statusLabel","Status label",35),
    defineField({name:"status",title:"Commission status",type:"string",options:{list:[{title:"Opened",value:"opened"},{title:"Closed",value:"closed"},{title:"Waitlist",value:"waitlist"}],layout:"dropdown"},validation:Rule=>Rule.required()}),
    link("queueUrl","Queue / application form link","The arrow links here."),
    short("speech","Character speech bubble",120),
    stickerImage("characterArt","Commission character illustration"),
    short("pricingTitle","Pricing card title",60),entries("pricing","Pricing entries"),
    short("termsTitle","Terms card title",60),entries("terms","Terms of service entries")
  ],preview:{prepare:()=>({title:"Commissions"})}}),
  defineType({name:"aboutContent",title:"About",type:"document",initialValue:{...defaultAbout,sections:keyed(defaultAbout.sections,"section")},fields:[
    short("heading","Description heading",100),short("pronouns","Pronouns",50),
    defineField({name:"sections",title:"Description sections",type:"array",of:[defineArrayMember({type:"object",name:"section",fields:[short("label","Section title",80),defineField({name:"text",title:"Description",type:"text",rows:4,validation:Rule=>Rule.required()})]})],validation:Rule=>Rule.required()}),
    defineField({name:"photos",title:"Camera photos",description:"Upload and reorder your photos. If empty, the original three illustrations are shown.",type:"array",of:[defineArrayMember({type:"image",options:{hotspot:true},fields:[defineField({name:"alt",title:"Photo description",type:"string",validation:Rule=>Rule.required()})]})]})
  ],preview:{prepare:()=>({title:"About"})}}),
  defineType({name:"galleryContent",title:"Gallery",type:"document",fields:[
    defineField({name:"images",title:"Gallery images",type:"array",description:"Upload artwork and reorder the images. Original image proportions are preserved in the masonry layout.",of:[
      defineArrayMember({type:"image",options:{accept:"image/png,image/webp,image/jpeg,image/gif"},fields:[
        defineField({name:"alt",title:"Image description",type:"string",validation:Rule=>Rule.required()})
      ]})
    ]})
  ],preview:{prepare:()=>({title:"Gallery"})}}),
  defineType({name:"musicContent",title:"Music player",type:"document",initialValue:{...defaultMusic,tracks:keyed(defaultMusic.tracks,"track")},fields:[
    defineField({name:"playlistUrl",title:"Spotify playlist URL",description:"Paste a public playlist link. Update the ordered tracks below when you change playlists.",type:"url",validation:Rule=>Rule.required().custom(value=>spotifyId(value,"playlist")?true:"Enter an open.spotify.com playlist URL.")}),
    defineField({name:"tracks",title:"Track queue",description:"Tracks play in this order. Paste each Spotify song link and its displayed title, then drag to reorder.",type:"array",of:[defineArrayMember({name:"track",type:"object",fields:[
      defineField({name:"url",title:"Spotify track URL",type:"url",validation:Rule=>Rule.required().custom(value=>spotifyId(value,"track")?true:"Enter an open.spotify.com track URL.")}),
      short("title","Song title",150),short("artist","Artist",150)
    ],preview:{select:{title:"title",subtitle:"artist"}}})],validation:Rule=>Rule.required().min(1)})
  ],preview:{prepare:()=>({title:"Music player"})}}),
  defineType({name:"footerContent",title:"Footer",type:"document",initialValue:defaultFooter,fields:[
    defineField({name:"timezone",title:"Clock timezone",type:"string",options:{list:[{title:"Visitor’s local timezone",value:"local"},...timezones.map(value=>({title:value.replaceAll("_"," "),value}))]},validation:Rule=>Rule.required()})
  ],preview:{prepare:()=>({title:"Footer"})}})
];
