import { useState } from 'react';

import { ESSENTIAL_ART } from '@/components/essential-art';
import { ESSENTIALS } from '@/data/essentials';

import { emptyL, remove, save, useCollection, type EssentialDoc, type EssentialLinkDoc, type EssentialSectionDoc, type L, type WithId } from '../model';
import { Check, Drawer, errorText, LField, TextField, toast } from '../ui';

/** Where a section's button can go (pages of the app). */
const TARGETS: { to: string; label: string; button: L }[] = [
  { to: '/offers', label: 'عروض الوكالات', button: { ar: 'عروض الوكالات', fr: 'Offres des agences', en: 'Agency offers' } },
  { to: '/planner', label: 'خطّط رحلتك', button: { ar: 'خطّط رحلتك', fr: 'Préparer le voyage', en: 'Plan your trip' } },
  { to: '/map', label: 'الخريطة', button: { ar: 'الخريطة', fr: 'La carte', en: 'The map' } },
  { to: '/timeline', label: 'عصور الرسوم', button: { ar: 'الخط الزمني', fr: 'La frise chronologique', en: 'The timeline' } },
  { to: '/news', label: 'الأخبار والمواعيد', button: { ar: 'الأخبار والمواعيد', fr: 'Actualités et dates', en: 'News and dates' } },
];
const URL_BUTTON: L = { ar: 'اعرف المزيد', fr: 'En savoir plus', en: 'Learn more' };
const isUrl = (v: string) => /^https:\/\/\S+$/.test(v);
const hasText = (l?: L) => !!l && !!(l.ar.trim() || l.fr.trim() || (l.en ?? '').trim());
const artUrl = (id: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(ESSENTIAL_ART[id as keyof typeof ESSENTIAL_ART])}`;
const withEn = (l: L): L => ({ ar: l.ar, fr: l.fr, en: l.en ?? '' });

/** The app's built-in text, as a starting point for a page the dashboard has not edited yet. */
function bundled(id: string): EssentialDoc {
  const e = ESSENTIALS.find((x) => x.id === id)!;
  return {
    title: withEn(e.title),
    teaser: withEn(e.teaser),
    sections: e.sections.map((s) => ({
      title: withEn(s.title),
      ...(s.text ? { text: withEn(s.text) } : {}),
      ...(s.points ? { points: s.points.map(withEn) } : {}),
      ...(s.link ? { link: { label: withEn(s.link.label), to: s.link.to } } : {}),
    })),
    ...(e.note ? { note: withEn(e.note) } : {}),
    published: false,
  };
}

/** Firestore refuses undefined values: keep only what is filled in. */
function clean(d: EssentialDoc): EssentialDoc {
  return {
    title: d.title,
    teaser: d.teaser,
    published: d.published,
    sections: d.sections.map((s) => {
      const points = (s.points ?? []).filter(hasText);
      return {
        title: s.title,
        ...(hasText(s.text) ? { text: s.text } : {}),
        ...(points.length ? { points } : {}),
        ...(s.link && s.link.to !== 'url:' ? { link: s.link } : {}),
      };
    }),
    ...(hasText(d.note) ? { note: d.note } : {}),
  };
}

export function EssentialsPage(_: { me: string }) {
  const { rows, error } = useCollection<EssentialDoc>('essentials');
  const [edit, setEdit] = useState<string | null>(null);
  const doc = (id: string) => rows?.find((r) => r.id === id);

  return (
    <div className="stack" style={{ gap: 20 }}>
      <div className="page-head">
        <div>
          <h1>الأساسيات</h1>
          <p>البطاقات الأربع في الصفحة الرئيسية للتطبيق. الرسم ثابت في التطبيق، والنص كله يُعدَّل من هنا. راجع التأشيرة ومواعيد الرحلات قبل كل موسم.</p>
        </div>
      </div>
      {error && <p className="notice error">{errorText(error)}</p>}
      <section className="ess-grid">
        {rows === null && <p className="muted">جارٍ التحميل…</p>}
        {rows !== null &&
          ESSENTIALS.map((e) => {
            const d = doc(e.id);
            return (
              <button key={e.id} className="ess-card" onClick={() => setEdit(e.id)}>
                <img src={artUrl(e.id)} alt="" />
                <strong>{d?.title.ar || e.title.ar}</strong>
                <span className="small muted">{d?.teaser.ar || e.teaser.ar}</span>
                {d?.published ? <span className="pill good">نص اللوحة منشور</span> : d ? <span className="pill">مسودة · التطبيق يعرض النص المضمّن</span> : <span className="pill">النص المضمّن في التطبيق</span>}
              </button>
            );
          })}
      </section>
      {edit && <EssentialEditor id={edit} existing={doc(edit) ?? null} onClose={() => setEdit(null)} />}
    </div>
  );
}

function EssentialEditor({ id, existing, onClose }: { id: string; existing: WithId<EssentialDoc> | null; onClose: () => void }) {
  const [d, setD] = useState<EssentialDoc>(() => {
    if (!existing) return { ...bundled(id), published: true };
    const { id: _id, updatedAt: _u, ...rest } = existing as WithId<EssentialDoc> & { updatedAt?: unknown };
    return rest;
  });
  const [saving, setSaving] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const set = <K extends keyof EssentialDoc>(k: K, v: EssentialDoc[K]) => setD((p) => ({ ...p, [k]: v }));
  const setSec = (i: number, s: EssentialSectionDoc) => set('sections', d.sections.map((x, j) => (j === i ? s : x)));
  const move = (i: number, by: number) => {
    const next = [...d.sections];
    const [it] = next.splice(i, 1);
    next.splice(i + by, 0, it);
    set('sections', next);
  };

  const problem = (() => {
    if (!d.title.ar.trim() || !d.title.fr.trim()) return 'العنوان بالعربية والفرنسية مطلوب';
    if (d.sections.length === 0) return 'أضف فقرة واحدة على الأقل';
    if (d.sections.length > 12) return '12 فقرة على الأكثر';
    for (const [i, s] of d.sections.entries()) {
      if (!s.title.ar.trim()) return `عنوان الفقرة ${i + 1} بالعربية مطلوب`;
      if (!hasText(s.text) && !(s.points ?? []).some(hasText)) return `الفقرة ${i + 1} تحتاج نصًا أو نقطة واحدة على الأقل`;
      if (s.link && s.link.to.startsWith('http') && !isUrl(s.link.to)) return `رابط زر الفقرة ${i + 1} يجب أن يبدأ بـ https://`;
      if (s.link?.to === 'url:') return `اكتب رابط زر الفقرة ${i + 1}`;
    }
    return null;
  })();

  const submit = async () => {
    setSaving(true);
    try {
      await save('essentials', id, clean(d));
      toast(d.published ? 'حُفظت الصفحة وستظهر في التطبيق' : 'حُفظت كمسودة، والتطبيق يعرض النص المضمّن');
      onClose();
    } catch (e) {
      toast(errorText(e));
      setSaving(false);
    }
  };

  const reset = async () => {
    if (!existing) return;
    if (!confirmReset) return setConfirmReset(true);
    try {
      await remove('essentials', id);
      toast('عاد التطبيق إلى النص المضمّن فيه');
      onClose();
    } catch (e) {
      toast(errorText(e));
    }
  };

  return (
    <Drawer
      title={`الأساسيات: ${d.title.ar || '—'}`}
      onClose={onClose}
      footer={
        <>
          <button className="btn primary" disabled={saving || !!problem} onClick={submit}>حفظ</button>
          <button className="btn" onClick={onClose}>إلغاء</button>
          <span className="spacer" />
          {problem && <span className="small" style={{ color: 'var(--bad)' }}>{problem}</span>}
          {existing && <button className="btn danger" onClick={reset}>{confirmReset ? 'تأكيد: حذف نص اللوحة' : 'العودة إلى النص المضمّن'}</button>}
        </>
      }
    >
      {!existing && <p className="notice">هذا هو النص المضمّن في التطبيق حاليًا. عدّله ثم احفظ، فيظهر نصك بدلًا منه.</p>}
      <div className="ess-body">
        <Preview id={id} d={d} />
        <div className="stack" style={{ flex: 1, minWidth: 0 }}>
          <Check label="منشور: التطبيق يعرض هذا النص" checked={d.published} onChange={(v) => set('published', v)} />
          <LField label="العنوان" value={d.title} onChange={(v) => set('title', v)} />
          <LField label="سطر تحت العنوان" value={d.teaser} onChange={(v) => set('teaser', v)} />

          <h3 style={{ margin: '10px 0 0' }}>الفقرات ({d.sections.length})</h3>
          {d.sections.map((s, i) => (
            <section key={i} className="card stack slide-card">
              <div className="row">
                <strong>الفقرة {i + 1}</strong>
                <span className="spacer" />
                <button className="btn ghost" disabled={i === 0} onClick={() => move(i, -1)} aria-label="تقديم الفقرة">↑</button>
                <button className="btn ghost" disabled={i === d.sections.length - 1} onClick={() => move(i, 1)} aria-label="تأخير الفقرة">↓</button>
                <button className="btn ghost" disabled={d.sections.length === 1} onClick={() => set('sections', d.sections.filter((_, j) => j !== i))} aria-label="حذف الفقرة">✕</button>
              </div>
              <LField label="عنوان الفقرة" value={s.title} onChange={(v) => setSec(i, { ...s, title: v })} />
              <LField label="النص (اختياري)" value={s.text ?? emptyL()} onChange={(v) => setSec(i, { ...s, text: v })} multiline />
              <span className="small" style={{ fontWeight: 600, color: 'var(--muted)' }}>النقاط ({(s.points ?? []).length})</span>
              {(s.points ?? []).map((p, k) => (
                <div key={k} className="row" style={{ alignItems: 'flex-start' }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <LField label={`النقطة ${k + 1}`} value={p} onChange={(v) => setSec(i, { ...s, points: (s.points ?? []).map((x, j) => (j === k ? v : x)) })} />
                  </div>
                  <button className="btn ghost" onClick={() => setSec(i, { ...s, points: (s.points ?? []).filter((_, j) => j !== k) })} aria-label={`حذف النقطة ${k + 1}`}>✕</button>
                </div>
              ))}
              <button className="btn" style={{ alignSelf: 'flex-start' }} onClick={() => setSec(i, { ...s, points: [...(s.points ?? []), emptyL()] })}>+ نقطة</button>
              <LinkEditor value={s.link} onChange={(link) => setSec(i, { ...s, link })} />
            </section>
          ))}
          {d.sections.length < 12 && (
            <button className="btn" onClick={() => set('sections', [...d.sections, { title: emptyL(), points: [emptyL()] }])}>+ فقرة</button>
          )}
          <LField label="ملاحظة في آخر الصفحة (اختياري، مثل: تأكد قبل الحجز)" value={d.note ?? emptyL()} onChange={(v) => set('note', v)} multiline />
        </div>
      </div>
    </Drawer>
  );
}

function LinkEditor({ value, onChange }: { value?: EssentialLinkDoc; onChange: (v: EssentialLinkDoc | undefined) => void }) {
  const kind = !value ? 'none' : value.to.startsWith('http') || value.to === 'url:' ? 'url' : value.to;
  const pick = (k: string) => {
    if (k === 'none') return onChange(undefined);
    if (k === 'url') return onChange({ label: URL_BUTTON, to: 'url:' });
    const t = TARGETS.find((x) => x.to === k)!;
    onChange({ label: t.button, to: t.to });
  };
  return (
    <div className="stack" style={{ gap: 8 }}>
      <label className="field">
        <span>زر في آخر الفقرة</span>
        <select value={kind} onChange={(e) => pick(e.target.value)}>
          <option value="none">بلا زر</option>
          {TARGETS.map((t) => (
            <option key={t.to} value={t.to}>يفتح: {t.label}</option>
          ))}
          <option value="url">يفتح رابطًا خارجيًا (مثل موقع السفارة)</option>
        </select>
      </label>
      {value && kind === 'url' && (
        <TextField label="الرابط" type="url" dir="ltr" placeholder="https://…" value={value.to === 'url:' ? '' : value.to} onChange={(v) => onChange({ ...value, to: v.trim() || 'url:' })} />
      )}
      {value && <LField label="نص الزر" value={value.label} onChange={(label) => onChange({ ...value, label })} />}
    </div>
  );
}

/** How the page reads on a phone (Arabic). */
function Preview({ id, d }: { id: string; d: EssentialDoc }) {
  return (
    <div className="ess-phone" aria-hidden>
      <img src={artUrl(id)} alt="" />
      <b className="ess-title">{d.title.ar || 'العنوان'}</b>
      <p className="ess-teaser">{d.teaser.ar}</p>
      {d.sections.map((s, i) => (
        <div key={i} className="ess-sec">
          <b>{s.title.ar || '—'}</b>
          {s.text?.ar && <p>{s.text.ar}</p>}
          {(s.points ?? []).filter((p) => p.ar).length > 0 && (
            <ul>
              {(s.points ?? []).filter((p) => p.ar).map((p, k) => (
                <li key={k}>{p.ar}</li>
              ))}
            </ul>
          )}
          {s.link && <span className="phone-btn">{s.link.label.ar}</span>}
        </div>
      ))}
      {d.note?.ar && <p className="ess-note">{d.note.ar}</p>}
    </div>
  );
}
