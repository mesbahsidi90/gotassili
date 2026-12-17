import { useEffect, useState } from 'react';

import { PANOS_HOST } from '../firebase';
import { APP_SITE_IDS, emptyL, importBundledSites, save, useCollection, type Hotspot, type SiteDoc, type WithId } from '../model';
import { Check, Drawer, errorText, isFilled, LField, NumberField, toast } from '../ui';

type Manifest = { updated: string; panos: Record<string, { path: string; bytes: number }> };

export function SitesPage(_: { me: string }) {
  const { rows, error } = useCollection<SiteDoc>('sites');
  const [edit, setEdit] = useState<WithId<SiteDoc> | null>(null);
  const [manifest, setManifest] = useState<Manifest | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch(`${PANOS_HOST}/panos/manifest.json`, { cache: 'no-store' }).then((r) => r.json()).then(setManifest, () => {});
  }, []);

  const missing = rows ? APP_SITE_IDS.filter((id) => !rows.some((r) => r.id === id)) : [];
  const sorted = [...(rows ?? [])].sort((a, b) => a.order - b.order);

  const runImport = async () => {
    setBusy(true);
    try {
      const n = await importBundledSites(rows?.map((r) => r.id) ?? []);
      toast(`استُورد ${n} موقع من التطبيق`);
    } catch (e) {
      toast(errorText(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="stack" style={{ gap: 20 }}>
      <div className="page-head">
        <div>
          <h1>المواقع والجولات</h1>
          <p>نصوص المواقع ونقاط المعلومات داخل جولات 360. تصل التعديلات إلى التطبيق عند فتحه التالي.</p>
        </div>
      </div>

      {error && <p className="notice error">{errorText(error)}</p>}

      {missing.length > 0 && (
        <div className="notice row">
          <span>
            {rows?.length === 0 ? 'لا يوجد محتوى بعد في قاعدة البيانات.' : `${missing.length} من مواقع التطبيق غير موجودة في قاعدة البيانات.`} استورد المحتوى الحالي من
            التطبيق لتبدأ التعديل عليه.
          </span>
          <span className="spacer" />
          <button className="btn primary" disabled={busy} onClick={runImport}>
            استيراد المحتوى من التطبيق
          </button>
        </div>
      )}

      <section className="card">
        <table className="list">
          <thead>
            <tr>
              <th>الترتيب</th>
              <th>الموقع</th>
              <th>نقاط المعلومات</th>
              <th>صورة 360</th>
              <th>الحالة</th>
            </tr>
          </thead>
          <tbody>
            {rows === null && (
              <tr><td colSpan={5} className="muted">جارٍ التحميل…</td></tr>
            )}
            {sorted.map((s) => {
              const pano = manifest?.panos[s.id];
              const todo = [s.durationFromDjanet, s.difficulty].some((l) => /\[/.test(l.ar + l.fr));
              return (
                <tr key={s.id} className="clickable" onClick={() => setEdit(s)}>
                  <td className="num">{s.order}</td>
                  <td>
                    <strong>{s.name.ar}</strong> <span className="muted small" dir="ltr">· {s.name.fr}</span>
                    <div className="small muted">{s.place.ar}</div>
                  </td>
                  <td className="num">{s.hotspots.length}</td>
                  <td>
                    {pano ? (
                      <span className="pill good" title={pano.path}>منشورة · {(pano.bytes / 1048576).toFixed(1)} MB</span>
                    ) : (
                      <span className="pill">صورة مؤقتة</span>
                    )}
                  </td>
                  <td>
                    <div className="row" style={{ gap: 6 }}>
                      {s.published ? <span className="pill good">منشور</span> : <span className="pill bad">مخفي</span>}
                      {todo && <span className="pill accent">معلومات ناقصة</span>}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      <p className="small muted">
        صور 360 الحقيقية تُنشر من الحاسوب بالأمر <code dir="ltr">npm run panos:publish</code> (انظر hosting/panos/README.md). إضافة موقع جديد تتطلب إصدارًا جديدًا
        من التطبيق لأن صورته المؤقتة وموقعه على الخريطة مضمّنان فيه.
      </p>

      {edit && <SiteEditor site={edit} onClose={() => setEdit(null)} />}
    </div>
  );
}

function SiteEditor({ site, onClose }: { site: WithId<SiteDoc>; onClose: () => void }) {
  const { id, updatedAt: _u, ...initial } = site;
  const [d, setD] = useState<SiteDoc>(initial);
  const [saving, setSaving] = useState(false);
  const set = <K extends keyof SiteDoc>(k: K, v: SiteDoc[K]) => setD((p) => ({ ...p, [k]: v }));
  const setSpot = (i: number, h: Hotspot) => set('hotspots', d.hotspots.map((x, j) => (j === i ? h : x)));

  const problems = [
    !isFilled(d.name) && 'الاسم ناقص بإحدى اللغتين',
    !isFilled(d.description) && 'الوصف ناقص بإحدى اللغتين',
    d.hotspots.some((h) => !isFilled(h.title)) && 'عنوان نقطة معلومات ناقص',
    d.hotspots.some((h) => Math.abs(h.yaw) > 180 || Math.abs(h.pitch) > 90) && 'زاوية خارج المجال',
  ].filter(Boolean) as string[];

  const submit = async () => {
    setSaving(true);
    try {
      await save('sites', id, d);
      toast('حُفظ الموقع');
      onClose();
    } catch (e) {
      toast(errorText(e));
      setSaving(false);
    }
  };

  return (
    <Drawer
      title={`تعديل: ${site.name.ar}`}
      onClose={onClose}
      footer={
        <>
          <button className="btn primary" disabled={saving || problems.length > 0} onClick={submit}>حفظ</button>
          <button className="btn" onClick={onClose}>إلغاء</button>
          <span className="spacer" />
          {problems.length > 0 && <span className="small" style={{ color: 'var(--bad)' }}>{problems[0]}</span>}
        </>
      }
    >
      <div className="row">
        <Check label="منشور في التطبيق" checked={d.published} onChange={(v) => set('published', v)} />
        <span className="spacer" />
        <div style={{ width: 120 }}>
          <NumberField label="الترتيب" value={d.order} min={1} onChange={(v) => set('order', v ?? 1)} />
        </div>
      </div>
      <LField label="الاسم" value={d.name} onChange={(v) => set('name', v)} />
      <LField label="المكان" value={d.place} onChange={(v) => set('place', v)} />
      <LField label="التصنيف" value={d.tag} onChange={(v) => set('tag', v)} />
      <LField label="الوصف" value={d.description} onChange={(v) => set('description', v)} multiline />
      <LField label="المدة من جانت" value={d.durationFromDjanet} onChange={(v) => set('durationFromDjanet', v)} />
      <LField label="الصعوبة" value={d.difficulty} onChange={(v) => set('difficulty', v)} />

      <div className="row">
        <div className="section-title">نقاط المعلومات في جولة 360</div>
        <span className="spacer" />
        <button
          className="btn"
          onClick={() => set('hotspots', [...d.hotspots, { yaw: 0, pitch: 0, title: emptyL(), text: emptyL() }])}
        >
          + إضافة نقطة
        </button>
      </div>
      <p className="small muted" style={{ margin: 0 }}>
        احصل على الزاويتين من زر «تحديد المواضع» داخل الجولة في نسخة التطوير: yaw من −180 إلى 180 (يمين/يسار) و pitch من −90 إلى 90 (أعلى/أسفل).
      </p>
      {d.hotspots.map((h, i) => (
        <div className="hotspot stack" key={i}>
          <div className="row">
            <strong>النقطة {i + 1}</strong>
            <span className="spacer" />
            <div style={{ width: 110 }}><NumberField label="yaw" value={h.yaw} min={-180} max={180} onChange={(v) => setSpot(i, { ...h, yaw: v ?? 0 })} /></div>
            <div style={{ width: 110 }}><NumberField label="pitch" value={h.pitch} min={-90} max={90} onChange={(v) => setSpot(i, { ...h, pitch: v ?? 0 })} /></div>
            <button className="btn danger" style={{ alignSelf: 'end' }} onClick={() => set('hotspots', d.hotspots.filter((_, j) => j !== i))}>حذف</button>
          </div>
          <LField label="العنوان" value={h.title} onChange={(v) => setSpot(i, { ...h, title: v })} />
          <LField label="النص" value={h.text} onChange={(v) => setSpot(i, { ...h, text: v })} multiline />
        </div>
      ))}
    </Drawer>
  );
}
