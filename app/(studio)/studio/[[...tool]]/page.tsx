"use client";
import {NextStudio} from "next-sanity/studio";
import {config} from "@/sanity.config";
export default function StudioPage(){
  if(!config)return <main style={{fontFamily:"system-ui",padding:40}}><h1>Connect Jirapu to Sanity</h1><p>Set NEXT_PUBLIC_SANITY_PROJECT_ID and NEXT_PUBLIC_SANITY_DATASET in Vercel, then redeploy to activate Studio.</p></main>;
  return <NextStudio config={config}/>;
}
