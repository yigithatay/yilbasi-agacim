-- Yılbaşı Ağacım: iki faktörlü doğrulamayı veritabanında da zorunlu tutar.
-- 01 ve 03'ten sonra, SQL Editor'e yapıştırıp Run'a bas. Tekrar çalıştırmak veri silmez.
--
-- Neden gerekli: koddan önce de geçerli bir oturum açılıyor. Kod ekranı yalnızca görüntüyü
-- kapatır; şifreyi çalan biri API'ye doğrudan istek atabilir. Bu kural o yolu da kapatır.

-- İki faktörü açmamış kişide her zaman true. Açmış kişide yalnızca kod girilmişse (aal2) true.
-- security definer: auth.mfa_factors tablosunu kullanıcılar okuyamadığı için gerekli.
create or replace function public.iki_faktor_tamam()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select coalesce((select auth.jwt()) ->> 'aal', 'aal1') = 'aal2'
      or not exists (
        select 1 from auth.mfa_factors
        where user_id = (select auth.uid()) and status = 'verified'
      );
$$;
revoke all on function public.iki_faktor_tamam() from public, anon;
grant execute on function public.iki_faktor_tamam() to authenticated;

-- "as restrictive": var olan "kendi satırın" kurallarına EK şart. İkisi birden sağlanmalı.
do $$
declare t text;
begin
  foreach t in array array['goals', 'steps', 'checkins', 'profiles'] loop
    execute format('drop policy if exists "iki faktor" on public.%I', t);
    execute format(
      'create policy "iki faktor" on public.%I as restrictive for all to authenticated
         using ((select public.iki_faktor_tamam()))
         with check ((select public.iki_faktor_tamam()))', t);
  end loop;
end $$;

drop policy if exists "iki faktor" on storage.objects;
create policy "iki faktor" on storage.objects as restrictive for all to authenticated
  using (bucket_id <> 'photos' or (select public.iki_faktor_tamam()))
  with check (bucket_id <> 'photos' or (select public.iki_faktor_tamam()));
