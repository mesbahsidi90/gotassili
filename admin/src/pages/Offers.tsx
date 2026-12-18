import { useState } from 'react';

import { emptyL, remove, save, useCollection, type AgencyDoc, type OfferDoc, type SiteDoc, type WithId } from '../model';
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
        <button className="btn primary" disabled={!agencies?.length} onClick={() => setEdit('new')}>+ باقة جديدة</button>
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
                  <td className="num">{o.days} أيام</td>
                  <td className="num">{o.priceDzd ? `${price.format(o.priceDzd)} دج` : 'حسب الطلب'}</td>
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
      const data = asAgency ? { ...d, agencyName, byAgency: true, active: canPublish && d.active } : { ...d, agencyName };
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
        <NumberField label="السعر للشخص (دج) — اتركه فارغًا: حسب الطلب" value={d.priceDzd} min={0} step={500} onChange={(v) => set('priceDzd', v)} />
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
    </Drawer>
  );
}
