-- Yılbaşı Ağacım: tablolar, güvenlik kuralları (RLS) ve fotoğraf deposu.
-- Supabase panelinde SQL Editor'e yapıştırıp Run'a bas. Tekrar çalıştırmak veri silmez.

-- 1) TABLOLAR ---------------------------------------------------------------

create table if not exists public.goals (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title         text not null check (char_length(trim(title)) between 1 and 120),
  category      text not null check (category in ('spor', 'egitim', 'para', 'seyahat')),
  dream_photo   text,   -- depodaki dosya yolu, bağlantı değil: <user_id>/<dosya>.jpg
  real_photo    text,   -- yıl sonu fotoğrafının yolu, aynı biçimde
  answers       jsonb not null default '{}'::jsonb check (jsonb_typeof(answers) = 'object'),
  chosen_option text,   -- kullanıcı yol seçene kadar boş
  created_at    timestamptz not null default now(),
  -- steps tablosundaki çift anahtar buna bağlanıyor
  unique (id, user_id),
  -- Kimse satırına başkasının klasöründeki bir fotoğrafı yazamaz
  check (dream_photo is null or starts_with(dream_photo, user_id::text || '/')),
  check (real_photo  is null or starts_with(real_photo,  user_id::text || '/'))
);

create table if not exists public.steps (
  id          uuid primary key default gen_random_uuid(),
  goal_id     uuid not null,
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  step_order  int  not null check (step_order >= 1),
  title       text not null check (char_length(trim(title)) between 1 and 200),
  due_date    date,
  done_at     timestamptz,   -- boşsa adım tamamlanmamış demek
  is_surprise boolean not null default false,
  -- Adım yalnız aynı kullanıcının hayaline bağlanabilir
  foreign key (goal_id, user_id) references public.goals (id, user_id) on delete cascade
);

create table if not exists public.checkins (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  date    date not null default (now() at time zone 'Europe/Istanbul')::date,
  primary key (user_id, date)   -- aynı gün iki kez sayılmaz
);

create index if not exists goals_user_idx on public.goals (user_id);
create index if not exists steps_goal_idx on public.steps (goal_id, step_order);
create index if not exists steps_user_idx on public.steps (user_id);

-- 2) YETKİLER ----------------------------------------------------------------
-- Yeni Supabase projelerinde tablolar API'ye kendiliğinden açılmıyor, bu yüzden
-- yetkiyi açıkça veriyoruz. Giriş yapmamış ziyaretçi (anon) hiçbir şey alamaz.

revoke all on public.goals, public.steps, public.checkins from anon, authenticated;
grant select, insert, update, delete on public.goals, public.steps to authenticated;
grant select, insert, delete on public.checkins to authenticated;

-- 3) ROW LEVEL SECURITY: herkes yalnız kendi satırlarını görür ve değiştirir ---

alter table public.goals    enable row level security;
alter table public.steps    enable row level security;
alter table public.checkins enable row level security;

drop policy if exists "kendi hayalleri" on public.goals;
create policy "kendi hayalleri" on public.goals
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "kendi adimlari" on public.steps;
create policy "kendi adimlari" on public.steps
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "kendi girisleri" on public.checkins;
create policy "kendi girisleri" on public.checkins
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- 4) FOTOĞRAF DEPOSU: gizli, en çok 5 MB, yalnız JPG/PNG/WebP ------------------
-- SVG bilerek yok: içinde kod taşıyabilir.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos', 'photos', false, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Dosya yolunun ilk klasörü kullanıcının kendi id'si olmak zorunda.
drop policy if exists "kendi fotografini gor" on storage.objects;
create policy "kendi fotografini gor" on storage.objects
  for select to authenticated
  using (bucket_id = 'photos' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "kendi klasorune yukle" on storage.objects;
create policy "kendi klasorune yukle" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'photos' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "kendi fotografini sil" on storage.objects;
create policy "kendi fotografini sil" on storage.objects
  for delete to authenticated
  using (bucket_id = 'photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
