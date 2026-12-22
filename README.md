# Jirapu Kei

A Figma-based personal site with a striped paper canvas, interactive stickers, and a custom retro music-player shell connected to a Spotify playlist.

## Local preview

```sh
npm install
npm run dev
```

Open http://localhost:3000.

## Stack

- Next.js App Router, TypeScript, Tailwind CSS
- Supabase-ready site settings (optional; see `supabase/schema.sql`)
- Vercel deployment compatible
- Spotify embedded playlist with the iFrame API

The home page uses individually exported Figma artwork. The other routes are intentionally blank. Sticker dragging is session-local and keyboard accessible (arrow keys to move, Home to reset).

## Spotify

Set `NEXT_PUBLIC_SPOTIFY_PLAYLIST_ID` in `.env.local` to change the playlist. Spotify may require login or restrict playback to previews, depending on the listener. Some controls are not exposed by the iFrame API; those open the native Spotify embed instead. The design's initial song label is decorative until playback begins.

## Supabase

Run `supabase/schema.sql` in a Supabase project and add the public URL and publishable key (see `.env.example`). The website reads the playlist ID from the public settings table and falls back to its configured ID without credentials. Do not place private service keys in any browser-visible environment variable.

## Vercel

Import the GitHub repo into Vercel; select the Next.js preset and configure any optional environment variables. No database connection is required to preview the front end.

## Artwork / font

Original artwork from the supplied Figma design, individually exported as transparent PNG layers. The design uses local Allo where installed; an Arial fallback is included. A licensed webfont can be added if provided.
