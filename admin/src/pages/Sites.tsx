import { useEffect, useState } from 'react';

import { PANOS_HOST } from '../firebase';
import { SITES } from '@/data/sites';

import { APP_SITE_IDS, emptyL, importBundledSites, save, useCollection, type Hotspot, type L, type SceneDoc, type SceneLinkDoc, type SiteDoc, type WithId } from '../model';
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

const L0 = (l?: L): L => ({ ar: l?.ar ?? '', fr: l?.fr ?? '', en: l?.en ?? '' });

/** Firestore refuses undefined values: keep only the optional fields that are filled in. */
function cleanSite(d: SiteDoc): SiteDoc {
  const { sceneName, era, scenes, links, narration, ...rest } = d;
  return {
    ...rest,
    ...(sceneName && isFilled(sceneName) ? { sceneName } : {}),
    ...(era && isFilled(era) ? { era } : {}),
    ...(links ? { links } : {}),
    ...(narration && narration.ar.trim() ? { narration } : {}),
    scenes: (scenes ?? []).map((sc) => ({
      id: sc.id,
      name: sc.name,
      hotspots: sc.hotspots,
      ...(sc.links ? { links: sc.links } : {}),
      ...(sc.narration && sc.narration.ar.trim() ? { narration: sc.narration } : {}),
    })),
  };
}

function SiteEditor({ site, onClose }: { site: WithId<SiteDoc>; onClose: () => void }) {
  const { id, updatedAt: _u, ...initial } = site;
  // a site saved before scenes existed starts from the app's own scenes
  const bundled = SITES.find((x) => x.id === id);
  const [d, setD] = useState<SiteDoc>(() => ({
    ...initial,
    sceneName: L0(initial.sceneName ?? bundled?.sceneName),
    era: L0(initial.era ?? bundled?.era),
    links: initial.links ?? bundled?.links,
    narration: L0(initial.narration ?? bundled?.narration),
    scenes: (initial.scenes ?? bundled?.scenes ?? []).map((sc) => ({ id: sc.id, name: L0(sc.name), hotspots: sc.hotspots ?? [], links: sc.links, narration: L0(sc.narration) })),
  }));
  const photos = usePublishedPanos();
  const scenes = d.scenes ?? [];
  const setScene = (i: number, sc: SceneDoc) => set('scenes', scenes.map((x, j) => (j === i ? sc : x)));
  const sceneOptions = [{ id, label: `1 · ${d.sceneName?.ar || 'المدخل'}` }, ...scenes.map((sc, i) => ({ id: sc.id, label: `${i + 2} · ${sc.name.ar || sc.id}` }))];
  const nextSceneId = () => {
    let n = 2;
    while (scenes.some((sc) => sc.id === `${id}-${n}`)) n++;
    return `${id}-${n}`;
  };
  const [saving, setSaving] = useState(false);
  const set = <K extends keyof SiteDoc>(k: K, v: SiteDoc[K]) => setD((p) => ({ ...p, [k]: v }));
  const setSpot = (i: number, h: Hotspot) => set('hotspots', d.hotspots.map((x, j) => (j === i ? h : x)));

  const problems = [
    !isFilled(d.name) && 'الاسم ناقص بإحدى اللغتين',
    !isFilled(d.description) && 'الوصف ناقص بإحدى اللغتين',
    d.hotspots.some((h) => !isFilled(h.title)) && 'عنوان نقطة معلومات ناقص',
    d.hotspots.some((h) => Math.abs(h.yaw) > 180 || Math.abs(h.pitch) > 90) && 'زاوية خارج المجال',
    scenes.some((sc) => !sc.name.ar.trim()) && 'اسم مشهد ناقص بالعربية',
    scenes.some((sc) => sc.hotspots.some((h) => !isFilled(h.title))) && 'عنوان نقطة معلومات في أحد المشاهد ناقص',
  ].filter(Boolean) as string[];

  const submit = async () => {
    setSaving(true);
    try {
      await save('sites', id, cleanSite(d));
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
      <LField label="الحقبة (تظهر في صفحة الموقع، مثل: الرؤوس المستديرة)" value={d.era ?? emptyL()} onChange={(v) => set('era', v)} />

      <div className="section-title">مشاهد الجولة ({scenes.length + 1})</div>
      <p className="small muted" style={{ margin: 0 }}>
        يظهر كل مشهد صورة مصغّرة في شريط أسفل الجولة. صورة كل مشهد ملف باسم رمزه في <code dir="ltr">hosting/panos/</code> (مثل <code dir="ltr">{id}-2.jpg</code>)، يُنشر بالأمر <code dir="ltr">npm run panos:publish</code>.
      </p>
      <div className="scene-card stack">
        <div className="row">
          <ScenePhoto url={photos?.[id]} />
          <div className="stack" style={{ flex: 1, minWidth: 0 }}>
            <strong>المشهد 1 · <code dir="ltr">{id}</code></strong>
            <LField label="اسم المشهد (افتراضيًا: المدخل)" value={d.sceneName ?? emptyL()} onChange={(v) => set('sceneName', v)} />
          </div>
        </div>
        <LField label="التعليق الصوتي (يقرؤه الهاتف بزر التشغيل؛ افتراضيًا: الوصف)" value={d.narration ?? emptyL()} onChange={(v) => set('narration', v)} multiline />
        <LinksEditor value={d.links} self={id} scenes={sceneOptions} onChange={(v) => set('links', v)} />
      </div>

      <div className="row">
        <div className="section-title">نقاط المعلومات في المشهد 1</div>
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

      {scenes.map((sc, i) => (
        <div className="scene-card stack" key={sc.id}>
          <div className="row">
            <ScenePhoto url={photos?.[sc.id]} missing={photos !== null && !photos[sc.id]} />
            <div className="stack" style={{ flex: 1, minWidth: 0 }}>
              <div className="row">
                <strong>المشهد {i + 2} · <code dir="ltr">{sc.id}</code></strong>
                <span className="spacer" />
                <button className="btn ghost" disabled={i === 0} onClick={() => set('scenes', move(scenes, i, -1))} aria-label="تقديم المشهد">↑</button>
                <button className="btn ghost" disabled={i === scenes.length - 1} onClick={() => set('scenes', move(scenes, i, 1))} aria-label="تأخير المشهد">↓</button>
                <button className="btn danger" onClick={() => set('scenes', scenes.filter((_, j) => j !== i))}>حذف</button>
              </div>
              <LField label="اسم المشهد" value={sc.name} onChange={(v) => setScene(i, { ...sc, name: v })} />
            </div>
          </div>
          <LField label="التعليق الصوتي (اختياري)" value={sc.narration ?? emptyL()} onChange={(v) => setScene(i, { ...sc, narration: v })} multiline />
          <LinksEditor value={sc.links} self={sc.id} scenes={sceneOptions} onChange={(v) => setScene(i, { ...sc, links: v })} />
          <div className="row">
            <span className="small" style={{ fontWeight: 600 }}>نقاط المعلومات ({sc.hotspots.length})</span>
            <span className="spacer" />
            <button className="btn" onClick={() => setScene(i, { ...sc, hotspots: [...sc.hotspots, { yaw: 0, pitch: 0, title: emptyL(), text: emptyL() }] })}>+ نقطة</button>
          </div>
          {sc.hotspots.map((h, k) => {
            const setH = (nh: Hotspot) => setScene(i, { ...sc, hotspots: sc.hotspots.map((x, j) => (j === k ? nh : x)) });
            return (
              <div className="hotspot stack" key={k}>
                <div className="row">
                  <strong>النقطة {k + 1}</strong>
                  <span className="spacer" />
                  <div style={{ width: 110 }}><NumberField label="yaw" value={h.yaw} min={-180} max={180} onChange={(v) => setH({ ...h, yaw: v ?? 0 })} /></div>
                  <div style={{ width: 110 }}><NumberField label="pitch" value={h.pitch} min={-90} max={90} onChange={(v) => setH({ ...h, pitch: v ?? 0 })} /></div>
                  <button className="btn danger" style={{ alignSelf: 'end' }} onClick={() => setScene(i, { ...sc, hotspots: sc.hotspots.filter((_, j) => j !== k) })}>حذف</button>
                </div>
                <LField label="العنوان" value={h.title} onChange={(v) => setH({ ...h, title: v })} />
                <LField label="النص" value={h.text} onChange={(v) => setH({ ...h, text: v })} multiline />
              </div>
            );
          })}
        </div>
      ))}
      {scenes.length < 11 && (
        <button className="btn" onClick={() => set('scenes', [...scenes, { id: nextSceneId(), name: emptyL(), hotspots: [] }])}>+ مشهد</button>
      )}
    </Drawer>
  );
}

function move<T>(list: T[], i: number, by: number): T[] {
  const next = [...list];
  const [it] = next.splice(i, 1);
  next.splice(i + by, 0, it);
  return next;
}

/** Thumbnails of the published 360 photos, by scene id (null while loading or unreachable). */
function usePublishedPanos() {
  const [photos, setPhotos] = useState<Record<string, string> | null>(null);
  useEffect(() => {
    fetch(`${PANOS_HOST}/panos/manifest.json`, { cache: 'no-store' })
      .then((r) => r.json())
      .then((m: { panos: Record<string, { path: string; thumb?: string }> }) =>
        setPhotos(Object.fromEntries(Object.entries(m.panos).map(([k, v]) => [k, `${PANOS_HOST}/${v.thumb ?? v.path}`]))),
      )
      .catch(() => setPhotos(null));
  }, []);
  return photos;
}

function ScenePhoto({ url, missing }: { url?: string; missing?: boolean }) {
  return (
    <div className="scene-photo">
      {url ? <img src={url} alt="" /> : <span className="small">{missing ? 'لم تُنشر صورته بعد' : '…'}</span>}
    </div>
  );
}

/**
 * Arrows of one scene. "Automatic" draws one ahead to the next scene and one behind to the previous.
 * Set by hand, each arrow has a direction (yaw, pitch: from placement mode in the tour) and a target scene.
 */
function LinksEditor({ value, self, scenes, onChange }: { value?: SceneLinkDoc[]; self: string; scenes: { id: string; label: string }[]; onChange: (v: SceneLinkDoc[] | undefined) => void }) {
  const others = scenes.filter((s) => s.id !== self);
  if (others.length === 0) return null;
  const auto = value === undefined;
  const setLink = (i: number, l: SceneLinkDoc) => onChange((value ?? []).map((x, j) => (j === i ? l : x)));
  return (
    <div className="stack" style={{ gap: 8 }}>
      <div className="row">
        <span className="small" style={{ fontWeight: 600 }}>أسهم الانتقال</span>
        <span className="spacer" />
        <Check label="تلقائية (للمشهد التالي والسابق)" checked={auto} onChange={(v) => onChange(v ? undefined : [])} />
      </div>
      {!auto && (
        <>
          {(value ?? []).map((l, i) => (
            <div className="row" key={i} style={{ alignItems: 'end' }}>
              <div style={{ width: 100 }}><NumberField label="yaw" value={l.yaw} min={-180} max={180} onChange={(v) => setLink(i, { ...l, yaw: v ?? 0 })} /></div>
              <div style={{ width: 100 }}><NumberField label="pitch" value={l.pitch} min={-90} max={90} onChange={(v) => setLink(i, { ...l, pitch: v ?? 0 })} /></div>
              <label className="field" style={{ flex: 1, minWidth: 140 }}>
                <span>يقود إلى</span>
                <select value={l.to} onChange={(e) => setLink(i, { ...l, to: e.target.value })}>
                  {others.map((o) => (
                    <option key={o.id} value={o.id}>{o.label}</option>
                  ))}
                </select>
              </label>
              <button className="btn danger" onClick={() => onChange((value ?? []).filter((_, j) => j !== i))}>حذف</button>
            </div>
          ))}
          <button className="btn" style={{ alignSelf: 'flex-start' }} onClick={() => onChange([...(value ?? []), { yaw: 0, pitch: -30, to: others[0].id }])}>+ سهم</button>
        </>
      )}
    </div>
  );
}
