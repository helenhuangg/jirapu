import type { Metadata } from "next";
import "../globals.css";
import SiteShell from "@/components/site-shell";
import {getSiteContent} from "@/lib/site-content";

export const metadata: Metadata = {
  title: "꒰১ jirapu ໒꒱",
  description: "Marvel Rivals modder & multi-media artist",
  metadataBase: new URL("https://jirapu.vercel.app"),
  icons: { icon: [{ url: "/favicon.png", type: "image/png" }] },
  openGraph: { title: "Jirapu Kei", description: "Marvel Rivals modder & multi-media artist", type: "website", images: [{url:"/og-image.jpg",width:1728,height:1010,type:"image/jpeg",alt:"Jirapu Kei portfolio artwork"}] },
  twitter: { card: "summary_large_image", images: ["/og-image.jpg"] },
};
// Public assets are served by Vercel's static CDN, not guaranteed to exist
// in the serverless function's local filesystem. Reference our verified assets
// directly instead of accidentally switching to the fallback artwork.
const trailAssets = ["Object", ...Array.from({length:15},(_,i)=>`Object-${i+1}`)].map(name=>`/cursor-trail/${name}.png`);

export default async function RootLayout({children}: Readonly<{children: React.ReactNode}>) {
  const {music,footer}=await getSiteContent();
  return <html lang="en"><body><SiteShell playlistUrl={music.playlistUrl} defaultVolume={music.defaultVolume} timezone={footer.timezone} trailAssets={trailAssets}>{children}</SiteShell></body></html>;
}
