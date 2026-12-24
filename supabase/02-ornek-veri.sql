-- Bir hesaba örnek hayaller ekler. Önce o hesapla kayıt ol (panelde
-- Authentication > Users > Add user da olur), sonra aşağıdaki e-postayı değiştir.
-- DİKKAT: O hesabın mevcut hayallerini, adımlarını ve giriş günlerini siler.

do $$
declare
  hedef_eposta text := 'BURAYA_EPOSTA_YAZ';
  bugun date := (now() at time zone 'Europe/Istanbul')::date;
  u uuid;
  g uuid;
begin
  select id into u from auth.users where email = lower(hedef_eposta);
  if u is null then
    raise exception 'Bu e-postayla bir hesap yok: %', hedef_eposta;
  end if;

  delete from public.goals where user_id = u;      -- adımlar da birlikte silinir
  delete from public.checkins where user_id = u;

  -- Yolu seçilmiş, 3 adımı bitmiş, sürpriz görevi açılmış hayal
  insert into public.goals (user_id, title, category, answers, chosen_option)
  values (u, 'Japonya''ya gitmek', 'seyahat',
    '{"neden":"Küçüklüğümden beri hayalim","ne_zaman":"2027-12-31","haftada_gun":2,"denedin_mi":false,"butce_gerekli":true,"tek_mi":"birlikte"}',
    'once-biriktir')
  returning id into g;

  insert into public.steps (user_id, goal_id, step_order, title, due_date, done_at, is_surprise) values
    (u, g, 1, 'Hedef bütçeyi yaz',              bugun - 4,  now() - interval '4 days', false),
    (u, g, 2, 'Ayrı bir birikim hesabı aç',     bugun - 2,  now() - interval '2 days', false),
    (u, g, 3, 'İlk ayın birikimini ayır',       bugun,      now(),                     false),
    (u, g, 4, 'Japonca 3 kelime öğren',         bugun + 1,  null,                      true),
    (u, g, 5, 'Uçak bileti fiyatlarını izle',   bugun + 30, null,                      false),
    (u, g, 6, 'Bütçenin yarısına ulaş',         bugun + 180, null,                     false),
    (u, g, 7, 'Biletini al',                    bugun + 300, null,                     false);

  -- Yeni eklenmiş, sorular ve yol henüz boş
  insert into public.goals (user_id, title, category)
  values (u, 'İlk 5 kilometremi koşmak', 'spor');

  -- 3 günlük seri, bugün dahil
  insert into public.checkins (user_id, date)
  values (u, bugun - 2), (u, bugun - 1), (u, bugun);
end $$;
