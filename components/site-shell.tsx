"use client";
import Link from "next/link";
import {usePathname} from "next/navigation";
import MusicPlayer from "./music-player";
import {useEffect,useState} from "react";

const links = [["home","/"],["commissions","/commissions"],["gallery","/gallery"],["about","/about"]] as const;
export default function SiteShell({children,playlistId}:{children:React.ReactNode;playlistId:string}) {
  const path=usePathname();
  const [now,setNow]=useState("");
  useEffect(()=>{
    const update=()=>setNow(new Intl.DateTimeFormat(undefined,{hour:"numeric",minute:"2-digit",timeZoneName:"short"}).format(new Date()));
    update();
    const interval=setInterval(update,30000);
    return ()=>clearInterval(interval);
  },[]);
  return <div className="site-shell relative isolate overflow-hidden">
    <div className="site-viewport">
    <header className="site-header">
      <nav aria-label="Main navigation" className="flex items-center justify-center">
        {links.map(([label,href])=><Link key={href} href={href} aria-current={path===href?"page":undefined} className={path===href?"active":""}>{label}</Link>)}
      </nav>
    </header>
    {children}
    <div className="page-fade" aria-hidden="true" />
    <MusicPlayer playlistId={playlistId} />
    </div>
    <footer className="site-footer">
      <div>{now||"Location/Time"}</div>
      <div>Made with lots of love by <strong>Helen</strong></div>
    </footer>
  </div>
}
