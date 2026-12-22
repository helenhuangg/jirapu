import type { Metadata } from "next";
import "./globals.css";
import SiteShell from "@/components/site-shell";
import {getPlaylistId} from "@/lib/supabase";

export const metadata: Metadata = {
  title: "Jirapu Kei",
  description: "Marvel Rivals modder & multi-media artist",
};
export default async function RootLayout({children}: Readonly<{children: React.ReactNode}>) {
  const playlistId=await getPlaylistId();
  return <html lang="en"><body><SiteShell playlistId={playlistId}>{children}</SiteShell></body></html>;
}
