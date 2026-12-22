import type { Metadata } from "next";
import {existsSync} from "node:fs";
import {join} from "node:path";
import "../globals.css";
import SiteShell from "@/components/site-shell";
import {getSiteContent} from "@/lib/site-content";

export const metadata: Metadata = {
  title: "Jirapu Kei",
  description: "Marvel Rivals modder & multi-media artist",
  metadataBase: new URL("https://jirapu.vercel.app"),
  icons: { icon: [{ url: "/favicon.png", type: "image/png" }] },
  openGraph: { title: "Jirapu Kei", description: "Marvel Rivals modder & multi-media artist", type: "website", images: [{url:"/og-image.jpg",width:1728,height:1010,type:"image/jpeg",alt:"Jirapu Kei portfolio artwork"}] },
  twitter: { card: "summary_large_image", images: ["/og-image.jpg"] },
};
const objectNames = ["Object", ...Array.from({length: 15}, (_, i) => `Object-${i + 1}`)];
const customTrail = objectNames.flatMap(name => {
  const file = [`${name}.webp`, `${name}.png`].find(file => existsSync(join(process.cwd(), "public", "cursor-trail", file)));
  return file ? [`/cursor-trail/${file}`] : [];
});
const trailAssets = customTrail.length ? customTrail : [
  "/assets/flower.png", "/assets/star-big.png", "/assets/note.png",
  "/assets/star-small.png", "/assets/treble.png",
];

export default async function RootLayout({children}: Readonly<{children: React.ReactNode}>) {
  const {playlistId,tracks,footer}=await getSiteContent();
  return <html lang="en"><body><SiteShell playlistId={playlistId} tracks={tracks} timezone={footer.timezone} trailAssets={trailAssets}>{children}</SiteShell></body></html>;
}
