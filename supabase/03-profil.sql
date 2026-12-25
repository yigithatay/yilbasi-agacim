-- Yılbaşı Ağacım: profil tablosu (isim, soyisim, yaş, iş).
-- Supabase panelinde SQL Editor'e yapıştırıp Run'a bas. Tekrar çalıştırmak veri silmez.

create table if not exists public.profiles (
  user_id    uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  first_name text not null check (char_length(trim(first_name)) between 1 and 50),
  last_name  text not null check (char_length(trim(last_name)) between 1 and 50),
  age        int  not null check (age between 1 and 120),
  job        text not null check (char_length(trim(job)) between 1 and 80)
);

-- Giriş yapmamış ziyaretçi (anon) hiçbir şey alamaz.
revoke all on public.profiles from anon, authenticated;
grant select, insert, update on public.profiles to authenticated;

-- Herkes yalnız kendi profilini görür ve değiştirir.
alter table public.profiles enable row level security;

drop policy if exists "kendi profili" on public.profiles;
create policy "kendi profili" on public.profiles
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
