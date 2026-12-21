import { useState } from 'react';

import { SEED_OFFERS } from '@/data/offer-seeds';
import { emptyL, remove, save, useCollection, type AgencyDoc, type L, type OfferDoc, type PriceTier, type SiteDoc, type TripDay, type WithId } from '../model';
import { Check, Drawer, errorText, isFilled, LField, NumberField, toast } from '../ui';

const price = new Intl.NumberFormat('ar-DZ-u-nu-latn');

const blank = (agencyId = ''): OfferDoc => ({
  agencyId,
  agencyName: '',
  title: emptyL(),
  description: emptyL(),
  days: 3,
  priceDzd: null,
  sites: [],
  season: { ar: 'من أكتوبر إلى أبريل', fr: 'D’octobre à avril', en: 'October to April' },
  active: true,
  order: 10,
});

/** All offers for admins; for an agency account, only its own (`mine`). */
export function OffersPage({ agency: mine }: { me: string; agency?: WithId<AgencyDoc> }) {
  const { rows, error } = useCollection<OfferDoc>('offers', mine ? ['agencyId', mine.id] : undefined);
  const allAgencies = useCollection<AgencyDoc>('agencies', mine ? null : undefined).rows;
  const agencies = mine ? [mine] : allAgencies;
  const sites = useCollection<SiteDoc>('sites', mine ? ['published', true] : undefined).rows;
  const [edit, setEdit] = useState<WithId<OfferDoc> | 'new' | null>(null);
  const [agencyFilter, setAgencyFilter] = useState('');

  const agency = (id: string) => agencies?.find((a) => a.id === id);
  // trips written in the app from an agency's own program, not yet in Firestore
  const ready = SEED_OFFERS.filter((o) => !rows?.some((r) => r.id === o.id) && agencies?.some((a) => a.id === o.agencyId));
  const [importing, setImporting] = useState(false);
  const importReady = async () => {
    setImporting(true);
    try {
      for (const { id, ...o } of ready) {
        // saved hidden: an admin reads it over, then shows it in the app
        await save('offers', id, cleanOffer({ ...o, agencyName: agency(o.agencyId)?.name ?? '', active: false }));
      }
      toast(`استُوردت ${ready.length} رحلة مخفية. افتحها وراجعها ثم فعّل «معروضة في التطبيق».`);
    } catch (e) {
      toast(errorText(e));
    }
    setImporting(false);
  };
  const list = [...(rows ?? [])].filter((o) => !agencyFilter || o.agencyId === agencyFilter).sort((a, b) => a.order - b.order);

  return (
    <div className="stack" style={{ gap: 20 }}>
      <div className="page-head">
        <div>
          <h1>{mine ? 'رحلاتي' : 'باقات الرحلات'}</h1>
          <p>
            {mine
              ? mine.verified
                ? 'رحلاتك كما تظهر في التطبيق. وكالتك موثّقة: ما تحفظه يُنشر مباشرة.'
                : 'رحلاتك في التطبيق. الرحلة الجديدة أو المعدّلة تُخفى حتى توافق عليها إدارة روح التاسيلي.'
              : 'رحلات تعرضها الوكالات في التطبيق. الحجز يتم بالتواصل المباشر مع الوكالة.'}
          </p>
        </div>
        <div className="row">
          {!mine && rows && ready.length > 0 && (
            <button className="btn" disabled={importing} onClick={importReady} title={ready.map((o) => o.title.ar).join('، ')}>
              استيراد الرحلات الجاهزة ({ready.length})
            </button>
          )}
          <button className="btn primary" disabled={!agencies?.length} onClick={() => setEdit('new')}>+ باقة جديدة</button>
        </div>
      </div>
      {error && <p className="notice error">{errorText(error)}</p>}
      {agencies?.length === 0 && <p className="notice">أضف وكالة أولًا من صفحة «الوكالات السياحية»، ثم أضف باقاتها هنا.</p>}

      {!mine && (
      <label className="field" style={{ maxWidth: 280 }}>
        <span>الوكالة</span>
        <select value={agencyFilter} onChange={(e) => setAgencyFilter(e.target.value)}>
          <option value="">كل الوكالات</option>
          {agencies?.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
        </select>
      </label>
      )}
      {!mine && rows?.some((o) => o.byAgency && !o.active) && (
        <p className="notice">في القائمة رحلات أضافتها وكالات وتنتظر موافقتك. افتحها وفعّل «معروضة في التطبيق» لنشرها.</p>
      )}

      <section className="card">
        <table className="list">
          <thead>
            <tr><th>الباقة</th><th>الوكالة</th><th>المدة</th><th>السعر</th><th>الحالة</th></tr>
          </thead>
          <tbody>
            {rows === null && <tr><td colSpan={5} className="muted">جارٍ التحميل…</td></tr>}
            {rows?.length === 0 && <tr><td colSpan={5} className="muted">لا توجد باقات بعد.</td></tr>}
            {list.map((o) => {
              const a = agency(o.agencyId);
              const shown = o.active && a?.active;
              return (
                <tr key={o.id} className="clickable" onClick={() => setEdit(o)}>
                  <td>
                    <strong>{o.title.ar}</strong>
                    <div className="small muted">{o.sites.map((s) => sites?.find((x) => x.id === s)?.name.ar ?? s).join('، ') || '—'}</div>
                  </td>
                  <td>{a?.name ?? <span className="pill bad">وكالة محذوفة</span>}</td>
                  <td className="num">
                    {o.days} أيام
                    {o.modes?.length ? <div className="small muted">{MODES.filter((m) => o.modes?.includes(m.id)).map((m) => m.short).join(' + ')}</div> : null}
                  </td>
                  <td className="num">{priceLabel(o)}</td>
                  <td>
                    {shown ? (
                      <span className="pill good">معروضة</span>
                    ) : o.byAgency && !o.active ? (
                      <span className="pill accent">بانتظار الموافقة</span>
                    ) : (
                      <span className="pill bad">{o.active ? 'الوكالة موقوفة' : 'مخفية'}</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      {edit && agencies && (
        <OfferEditor
          offer={edit === 'new' ? null : edit}
          agencies={agencies}
          sites={sites ?? []}
          defaultAgency={agencyFilter || agencies[0]?.id}
          asAgency={mine}
          onClose={() => setEdit(null)}
        />
      )}
    </div>
  );
}

function OfferEditor(props: {
  offer: WithId<OfferDoc> | null;
  agencies: WithId<AgencyDoc>[];
  sites: WithId<SiteDoc>[];
  defaultAgency?: string;
  /** the signed-in agency, when an agency account edits its own offer */
  asAgency?: WithId<AgencyDoc>;
  onClose: () => void;
}) {
  const { offer, agencies, sites, onClose, asAgency } = props;
  const canPublish = !asAgency || asAgency.verified;
  const [d, setD] = useState<OfferDoc>(() => {
    if (!offer) return blank(props.defaultAgency);
    const { id: _id, updatedAt: _u, ...rest } = offer;
    return rest;
  });
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const set = <K extends keyof OfferDoc>(k: K, v: OfferDoc[K]) => setD((p) => ({ ...p, [k]: v }));
  const setDay = (i: number, v: TripDay) => set('program', (d.program ?? []).map((x, j) => (j === i ? v : x)));
  const toggleSite = (id: string) => set('sites', d.sites.includes(id) ? d.sites.filter((s) => s !== id) : [...d.sites, id]);

  const problem = !d.agencyId
    ? 'اختر الوكالة'
    : !isFilled(d.title)
      ? 'العنوان مطلوب بالعربية والفرنسية'
      : !(d.days >= 1)
        ? 'المدة يوم واحد على الأقل'
        : null;

  const submit = async () => {
    setSaving(true);
    try {
      const agencyName = agencies.find((a) => a.id === d.agencyId)?.name ?? '';
      const base = cleanOffer({ ...d, agencyName });
      const data = asAgency ? { ...base, byAgency: true, active: canPublish && d.active } : base;
      await save('offers', offer?.id ?? null, data);
      toast('حُفظت الباقة');
      onClose();
    } catch (e) {
      toast(errorText(e));
      setSaving(false);
    }
  };

  const del = async () => {
    if (!offer) return;
    if (!confirmDelete) return setConfirmDelete(true);
    try {
      await remove('offers', offer.id);
      toast('حُذفت الباقة');
      onClose();
    } catch (e) {
      toast(errorText(e));
    }
  };

  return (
    <Drawer
      title={offer ? `تعديل: ${offer.title.ar}` : 'باقة جديدة'}
      onClose={onClose}
      footer={
        <>
          <button className="btn primary" disabled={saving || !!problem} onClick={submit}>حفظ</button>
          <button className="btn" onClick={onClose}>إلغاء</button>
          <span className="spacer" />
          {problem && <span className="small" style={{ color: 'var(--bad)' }}>{problem}</span>}
          {offer && <button className="btn danger" onClick={del}>{confirmDelete ? 'تأكيد الحذف النهائي' : 'حذف'}</button>}
        </>
      }
    >
      <div className="row">
        {canPublish ? (
          <Check label="معروضة في التطبيق" checked={d.active} onChange={(v) => set('active', v)} />
        ) : (
          <p className="notice" style={{ margin: 0 }}>تُحفظ الرحلة مخفية، وتظهر في التطبيق بعد موافقة إدارة روح التاسيلي.</p>
        )}
      </div>
      <div className="grid k2">
        <label className="field">
          <span>الوكالة</span>
          <select value={d.agencyId} disabled={!!asAgency} onChange={(e) => set('agencyId', e.target.value)}>
            <option value="">— اختر —</option>
            {agencies.map((a) => <option key={a.id} value={a.id}>{a.name}{a.active ? '' : ' (موقوفة)'}</option>)}
          </select>
        </label>
        <NumberField label="الترتيب في القائمة" value={d.order} onChange={(v) => set('order', v ?? 10)} />
        <NumberField label="المدة (أيام)" value={d.days} min={1} onChange={(v) => set('days', v ?? 1)} />
      </div>
      <div className="stack" style={{ gap: 6 }}>
        <span className="small" style={{ fontWeight: 600, color: 'var(--muted)' }}>نوع الرحلة (يمكن اختيار الاثنين)</span>
        <div className="row" style={{ gap: 18, flexWrap: 'wrap' }}>
          {MODES.map((m) => (
            <Check
              key={m.id}
              label={m.label}
              checked={!!d.modes?.includes(m.id)}
              onChange={(v) => setD((p) => ({ ...p, modes: MODES.map((x) => x.id).filter((x) => (x === m.id ? v : !!p.modes?.includes(x))) }))}
            />
          ))}
        </div>
        <span className="small muted">يظهر في بطاقة الرحلة، ويستطيع الزائر تصفية الرحلات حسب النوع.</span>
      </div>
      <LField label="عنوان الباقة" value={d.title} onChange={(v) => set('title', v)} />
      <LField label="الوصف وما تشمله الباقة" value={d.description} onChange={(v) => set('description', v)} multiline />
      <LField label="الموسم" value={d.season} onChange={(v) => set('season', v)} />
      <div className="stack" style={{ gap: 6 }}>
        <span className="small" style={{ fontWeight: 600, color: 'var(--muted)' }}>المواقع التي تزورها الرحلة</span>
        <div className="chips">
          {[...sites].sort((a, b) => a.order - b.order).map((s) => (
            <button key={s.id} type="button" className="chip" aria-pressed={d.sites.includes(s.id)} onClick={() => toggleSite(s.id)}>
              {s.name.ar}
            </button>
          ))}
          {sites.length === 0 && <span className="small muted">استورد المواقع أولًا من صفحة «المواقع والجولات».</span>}
        </div>
      </div>

      <h3 style={{ margin: '12px 0 0' }}>البرنامج الكامل (صفحة الرحلة في التطبيق)</h3>
      <p className="small muted" style={{ margin: 0 }}>اختياري. حين يُكتب برنامج الأيام يظهر في بطاقة الرحلة زر «البرنامج الكامل».</p>
      <label className="field">
        <span>صورة الغلاف: اسم صورة في التطبيق (مثل tadrart، sefar، admer) أو رابط https</span>
        <input dir="ltr" value={d.cover ?? ''} onChange={(e) => set('cover', e.target.value)} />
      </label>

      <div className="stack" style={{ gap: 10 }}>
        <div className="row">
          <span className="small" style={{ fontWeight: 600 }}>الأيام ({d.program?.length ?? 0})</span>
          <span className="spacer" />
          <button className="btn" onClick={() => set('program', [...(d.program ?? []), { title: emptyL(), text: emptyL(), night: emptyL() }])}>+ يوم</button>
        </div>
        {(d.program ?? []).map((day, i, all) => (
          <div className="card stack" key={i} style={{ gap: 8 }}>
            <div className="row">
              <strong>اليوم {i + 1}</strong>
              <span className="spacer" />
              <button className="btn" disabled={i === 0} onClick={() => set('program', move(all, i, -1))}>↑</button>
              <button className="btn" disabled={i === all.length - 1} onClick={() => set('program', move(all, i, 1))}>↓</button>
              <button className="btn danger" onClick={() => set('program', all.filter((_, j) => j !== i))}>حذف</button>
            </div>
            <LField label="عنوان اليوم" value={day.title} onChange={(v) => setDay(i, { ...day, title: v })} />
            <LField label="ما يحدث فيه" value={day.text} onChange={(v) => setDay(i, { ...day, text: v })} multiline />
            <LField label="المبيت (مثل: تخييم · الليلة 1)" value={day.night ?? emptyL()} onChange={(v) => setDay(i, { ...day, night: v })} />
          </div>
        ))}
      </div>

      <div className="card stack" style={{ gap: 8 }}>
        <strong>السعر</strong>
        <Check
          label="السعر عند الطلب: لا يُعرض أي سعر للزوار"
          checked={!!d.priceOnRequest}
          onChange={(v) => setD((p) => ({ ...p, priceOnRequest: v }))}
        />
        {d.priceOnRequest ? (
          <p className="small muted" style={{ margin: 0 }}>
            يظهر في التطبيق «السعر عند الطلب»، ويطلب الزائر السعر بطلب حجز أو على واتساب. لا يُحفظ أي سعر في الرحلة لأن صفحتها عامة؛ أرسل
            السعر لكل زبون من «عروض الأسعار».
          </p>
        ) : (
          <>
        <div style={{ maxWidth: 320 }}>
          <NumberField label="سعر واحد للشخص (دج)" value={d.priceDzd} min={0} step={500} onChange={(v) => set('priceDzd', v)} />
        </div>
        <div className="row">
          <span className="small" style={{ fontWeight: 600 }}>أو السعر حسب عدد الأشخاص (حين لا يُكتب السعر بالدينار)</span>
          <span className="spacer" />
          <select value={d.currency ?? 'EUR'} onChange={(e) => set('currency', e.target.value as OfferDoc['currency'])}>
            <option value="EUR">€ يورو</option>
            <option value="USD">$ دولار</option>
            <option value="DZD">دج دينار</option>
          </select>
          <button className="btn" onClick={() => set('priceTiers', [...(d.priceTiers ?? []), { people: 2, perPerson: 0 }])}>+ سعر</button>
        </div>
        {(d.priceTiers ?? []).map((p, i, all) => (
          <div className="row" key={i} style={{ alignItems: 'end' }}>
            <div style={{ width: 140 }}><NumberField label="عدد الأشخاص" value={p.people} min={1} onChange={(v) => set('priceTiers', all.map((x, j) => (j === i ? { ...x, people: v ?? 1 } : x)))} /></div>
            <div style={{ width: 160 }}><NumberField label="السعر للشخص" value={p.perPerson} min={0} onChange={(v) => set('priceTiers', all.map((x, j) => (j === i ? { ...x, perPerson: v ?? 0 } : x)))} /></div>
            <button className="btn danger" onClick={() => set('priceTiers', all.filter((_, j) => j !== i))}>حذف</button>
          </div>
        ))}
        {!d.priceDzd && !(d.priceTiers ?? []).some((p) => p.perPerson > 0) && (
          <p className="small muted" style={{ margin: 0 }}>بلا سعر، يظهر في التطبيق «السعر عند الطلب».</p>
        )}
          </>
        )}
      </div>

      <LinesField label="محطات الرحلة (سطر لكل محطة)" value={d.stops} onChange={(v) => set('stops', v)} />
      <LinesField label="يشمل السعر (سطر لكل بند)" value={d.includes} onChange={(v) => set('includes', v)} />
      <LinesField label="لا يشمل (سطر لكل بند)" value={d.excludes} onChange={(v) => set('excludes', v)} />
      <LinesField label="ماذا تحضر معك (سطر لكل غرض)" value={d.bring} onChange={(v) => set('bring', v)} />
      <LField label="المواعيد" value={d.dates ?? emptyL()} onChange={(v) => set('dates', v)} multiline />
      <LField label="طريقة الدفع" value={d.payment ?? emptyL()} onChange={(v) => set('payment', v)} multiline />
    </Drawer>
  );
}

/** The list's price column: one dinar price, the lowest tier, or on request. */
const MODES: { id: 'car' | 'camel'; label: string; short: string }[] = [
  { id: 'car', label: 'بالسيارات (4×4)', short: '4×4' },
  { id: 'camel', label: 'مشيًا مع الجمال', short: 'مشي مع الجمال' },
];

function priceLabel(o: OfferDoc) {
  if (o.priceOnRequest) return 'عند الطلب';
  if (o.priceDzd) return `${price.format(o.priceDzd)} دج`;
  const tiers = (o.priceTiers ?? []).filter((p) => p.perPerson > 0);
  if (!tiers.length) return 'عند الطلب';
  const sign = { EUR: '€', USD: '$', DZD: 'دج' }[o.currency ?? 'EUR'];
  return `من ${price.format(Math.min(...tiers.map((p) => p.perPerson)))} ${sign}`;
}

const move = <T,>(list: T[], i: number, by: number) => {
  const out = [...list];
  const [x] = out.splice(i, 1);
  out.splice(i + by, 0, x);
  return out;
};

const filled = (l?: L) => !!l && !!(l.ar.trim() || l.fr.trim());

/** Drops the empty optional fields, so Firestore keeps no blank program parts. */
function cleanOffer(o: OfferDoc): OfferDoc {
  const { cover, stops, program, includes, excludes, bring, priceTiers, currency, dates, payment, priceOnRequest, modes, ...rest } = o;
  const list = (v?: L[]) => (v ?? []).filter(filled);
  const days = (program ?? []).filter((d) => filled(d.title) || filled(d.text)).map((d) => (filled(d.night) ? d : { title: d.title, text: d.text }));
  // on request: no price at all on the public trip
  const tiers: PriceTier[] = priceOnRequest ? [] : (priceTiers ?? []).filter((p) => p.people > 0 && p.perPerson > 0);
  return {
    ...rest,
    ...(priceOnRequest ? { priceDzd: null, priceOnRequest: true } : {}),
    ...(modes?.length ? { modes } : {}),
    ...(cover?.trim() ? { cover: cover.trim() } : {}),
    ...(list(stops).length ? { stops: list(stops) } : {}),
    ...(days.length ? { program: days } : {}),
    ...(list(includes).length ? { includes: list(includes) } : {}),
    ...(list(excludes).length ? { excludes: list(excludes) } : {}),
    ...(list(bring).length ? { bring: list(bring) } : {}),
    ...(tiers.length ? { priceTiers: tiers, currency: currency ?? 'EUR' } : {}),
    ...(filled(dates) ? { dates } : {}),
    ...(filled(payment) ? { payment } : {}),
  };
}

/**
 * A list in three languages, one item per line: line 1 in Arabic goes with line 1 in French and English.
 * Typed as text so a whole list can be pasted at once.
 */
function LinesField({ label, value, onChange }: { label: string; value?: L[]; onChange: (v: L[]) => void }) {
  const items = value ?? [];
  const col = (k: 'ar' | 'fr' | 'en') => items.map((x) => x[k] ?? '').join('\n');
  const setCol = (k: 'ar' | 'fr' | 'en', text: string) => {
    const lines = text.split('\n');
    const n = Math.max(lines.length, ...(['ar', 'fr', 'en'] as const).filter((c) => c !== k).map((c) => (col(c) ? col(c).split('\n').length : 0)));
    onChange(Array.from({ length: n }, (_, i) => ({ ar: items[i]?.ar ?? '', fr: items[i]?.fr ?? '', en: items[i]?.en ?? '', [k]: lines[i] ?? '' })));
  };
  return (
    <div className="stack" style={{ gap: 4 }}>
      <span className="small" style={{ fontWeight: 600, color: 'var(--muted)' }}>{label}</span>
      <div className="lpair">
        <textarea aria-label={`${label} (عربي)`} placeholder="بالعربية" rows={4} value={col('ar')} onChange={(e) => setCol('ar', e.target.value)} />
        <textarea aria-label={`${label} (français)`} placeholder="En français" className="fr" dir="ltr" rows={4} value={col('fr')} onChange={(e) => setCol('fr', e.target.value)} />
        <textarea aria-label={`${label} (English)`} placeholder="In English (اختياري)" className="fr en" dir="ltr" rows={4} value={col('en')} onChange={(e) => setCol('en', e.target.value)} />
      </div>
    </div>
  );
}
