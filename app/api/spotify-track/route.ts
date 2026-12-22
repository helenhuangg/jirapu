import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const uri = new URL(request.url).searchParams.get("uri") ?? "";
  const match = /^spotify:track:([a-zA-Z0-9]{22})$/.exec(uri);
  if (!match) return NextResponse.json({error:"Invalid Spotify track URI"},{status:400});
  const target = new URL("https://open.spotify.com/oembed");
  target.searchParams.set("url",`https://open.spotify.com/track/${match[1]}`);
  try {
    const response=await fetch(target,{next:{revalidate:86400},signal:AbortSignal.timeout(7000)});
    if(!response.ok)return NextResponse.json({error:"Track unavailable"},{status:404});
    const data=await response.json();
    return NextResponse.json({title:typeof data.title==="string"?data.title:"Spotify track"});
  } catch {return NextResponse.json({error:"Spotify metadata unavailable"},{status:502});}
}
