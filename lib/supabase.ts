/**
 * Optional read-only public content integration. Uses Supabase PostgREST,
 * so the static preview does not require credentials or an SDK.
 */
export async function getPlaylistId(): Promise<string> {
  const fallback=process.env.NEXT_PUBLIC_SPOTIFY_PLAYLIST_ID||"6Utm2c1hM4dF2HStLTLRZQ";
  const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if(!url||!key)return fallback;
  try {
    const response=await fetch(`${url.replace(/\/$/,"")}/rest/v1/site_settings?select=spotify_playlist_id&id=eq.1`,{
      headers:{apikey:key,Authorization:`Bearer ${key}`},next:{revalidate:300}
    });
    if(!response.ok)return fallback;
    const rows: {spotify_playlist_id?: string}[]=await response.json();
    const value=rows[0]?.spotify_playlist_id;
    return value&&/^[A-Za-z0-9]{22}$/.test(value)?value:fallback;
  } catch {return fallback}
}
