-- Yılbaşı Ağacım: gelecekteki kendine mektuplar.
-- 01, 03 ve 04'ten sonra, SQL Editor'e yapıştırıp Run'a bas. Tekrar çalıştırmak veri silmez.

create table if not exists public.letters (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title      text check (char_length(title) <= 60),   -- zarfın üstündeki not, boş olabilir
  body       text not null check (char_length(trim(body)) between 1 and 2000),
  written_on date not null,
  opens_on   date not null,
  created_at timestamptz not null default now()
);
create index if not exists letters_user_id on public.letters (user_id);

-- Mühürlenen mektup değiştirilemez, bu yüzden update yetkisi bilerek yok.
revoke all on public.letters from anon, authenticated;
grant select, insert, delete on public.letters to authenticated;

-- Herkes yalnız kendi mektuplarını görür.
alter table public.letters enable row level security;

drop policy if exists "kendi mektuplari" on public.letters;
create policy "kendi mektuplari" on public.letters
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- İki faktörü açmış kişide kod girilmeden mektuplar da okunmaz (04-iki-faktor.sql ile aynı kural).
drop policy if exists "iki faktor" on public.letters;
create policy "iki faktor" on public.letters as restrictive for all to authenticated
  using ((select public.iki_faktor_tamam()))
  with check ((select public.iki_faktor_tamam()));
