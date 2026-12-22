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

The home page uses individually exported Figma artwork. The commissions route contains the Figma pricing and terms of service design. Gallery and about are intentionally blank. Sticker dragging is session-local and keyboard accessible (arrow keys to move, Home to reset).

## Spotify

The player uses individual Spotify track embeds, an editable queue in `lib/music-queue.ts`, and the official iFrame API. The queue is a snapshot of the public 23-track playlist, so future playlist edits need updating the queue (later via Sanity). Playback availability and preview length depend on the listener and Spotify. Shuffle and repeat are managed in the site's queue. Volume is controlled by the device because the embed API does not expose volume commands. The song title links back to Spotify.

## Supabase

Run `supabase/schema.sql` in a Supabase project and add the public URL and publishable key (see `.env.example`). The website reads the playlist ID from the public settings table and falls back to its configured ID without credentials. Do not place private service keys in any browser-visible environment variable.

## Vercel

Import the GitHub repo into Vercel; select the Next.js preset and configure any optional environment variables. No database connection is required to preview the front end.

## Artwork / font

Original artwork from the supplied Figma design, individually exported as transparent PNG layers. The design uses local Allo where installed; an Arial fallback is included. A licensed webfont can be added if provided.
