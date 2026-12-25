// İsim, soyisim, yaş ve iş alanları. Hem kayıt ekranında hem profil sayfasında kullanılır.
const GIRDI = 'mt-1 w-full rounded-lg border border-slate-400 px-3 py-2 text-base'

export default function ProfilAlanlari({ deger, degistir }) {
  const alan = (ad) => ({
    name: ad,
    required: true,
    value: deger[ad],
    onChange: (e) => degistir({ ...deger, [ad]: e.target.value }),
    className: GIRDI,
  })

  return (
    <>
      <div className="grid grid-cols-2 gap-3">
        <label className="block">
          <span className="text-sm font-medium">İsim</span>
          <input {...alan('first_name')} maxLength={50} autoComplete="given-name" />
        </label>
        <label className="block">
          <span className="text-sm font-medium">Soyisim</span>
          <input {...alan('last_name')} maxLength={50} autoComplete="family-name" />
        </label>
      </div>
      <div className="grid grid-cols-[5rem_1fr] gap-3">
        <label className="block">
          <span className="text-sm font-medium">Yaş</span>
          <input {...alan('age')} type="number" inputMode="numeric" min={1} max={120} step={1} />
        </label>
        <label className="block">
          <span className="text-sm font-medium">İş</span>
          <input {...alan('job')} maxLength={80} placeholder="Örn. öğrenci" autoComplete="organization-title" />
        </label>
      </div>
    </>
  )
}
