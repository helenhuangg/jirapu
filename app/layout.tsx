import type { Metadata } from "next";
import {existsSync} from "node:fs";
import {join} from "node:path";
import "./globals.css";
import SiteShell from "@/components/site-shell";
import {getPlaylistId} from "@/lib/supabase";

export const metadata: Metadata = {
  title: "Jirapu Kei",
  description: "Marvel Rivals modder & multi-media artist",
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
  const playlistId=await getPlaylistId();
  return <html lang="en"><body><SiteShell playlistId={playlistId} trailAssets={trailAssets}>{children}</SiteShell></body></html>;
}
