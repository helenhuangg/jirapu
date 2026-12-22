-- Optional public-facing website settings. Run in your Supabase SQL editor.
create table if not exists public.site_settings (
  id integer primary key check (id = 1),
  spotify_playlist_id text not null check (spotify_playlist_id ~ '^[A-Za-z0-9]{22}$')
);
alter table public.site_settings enable row level security;
drop policy if exists "Anyone can read public site settings" on public.site_settings;
create policy "Anyone can read public site settings"
  on public.site_settings for select to anon, authenticated using (true);
grant select on public.site_settings to anon, authenticated;
insert into public.site_settings (id, spotify_playlist_id)
values (1, '6Utm2c1hM4dF2HStLTLRZQ') on conflict (id) do nothing;
