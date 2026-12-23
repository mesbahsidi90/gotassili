import { useState } from 'react';

import { SITES } from '@/data/sites';
import { OLD_STORY, STORIES } from '@/data/stories';

import { emptyL, remove, save, useCollection, type L, type StoryDoc, type StorySlideDoc, type WithId } from '../model';
import { APP_PHOTOS, isUrl, photoUrl } from '../photos';
import { Check, Drawer, errorText, LField, NumberField, TextField, toast } from '../ui';

/** Where a slide's button goes (the app knows these pages). */
const TARGETS: { to: string; label: string; button: L }[] = [
  { to: 'offers', label: 'رحلات الوكالات', button: { ar: 'رحلات الوكالات', fr: 'Les circuits', en: 'Agency trips' } },
  { to: 'planner', label: 'خطط رحلتك', button: { ar: 'خطط رحلتك', fr: 'Préparer le voyage', en: 'Plan your trip' } },
  { to: 'map', label: 'الخريطة', button: { ar: 'افتح الخريطة', fr: 'Ouvrir la carte', en: 'Open the map' } },
  { to: 'news', label: 'الأخبار والمواعيد', button: { ar: 'الأخبار والمواعيد', fr: 'Actualités et dates', en: 'News and dates' } },
  { to: 'timeline', label: 'عصور الرسوم', button: { ar: 'عصور الرسوم', fr: 'Les époques', en: 'The eras' } },
];
const SITE_BUTTON: L = { ar: 'اكتشف الموقع', fr: 'Découvrir le site', en: 'Explore the site' };
const URL_BUTTON: L = { ar: 'اعرف المزيد', fr: 'En savoir plus', en: 'Learn more' };

const blankSlide = (): StorySlideDoc => ({ photo: 'hero', title: emptyL(), text: emptyL() });
const blank = (order: number): StoryDoc => ({ label: emptyL(), cover: 'hero', slides: [blankSlide()], order, published: false });

/** Firestore refuses undefined values: keep only the fields that are set. */
function clean(d: StoryDoc): StoryDoc {
  return {
    label: d.label,
    cover: d.cover,
    order: d.order,
    published: d.published,
    slides: d.slides.map((s) => ({
      photo: s.photo.trim(),
      title: s.title,
      text: s.text,
      ...(s.link ? { link: s.link } : {}),
      ...(s.video ? { video: s.video } : {}),
      ...((isUrl(s.photo) || s.video) && s.credit?.trim() ? { credit: s.credit.trim() } : {}),
    })),
  };
}

export function StoriesPage(_: { me: string }) {
  const { rows, error } = useCollection<StoryDoc>('stories');
  const [edit, setEdit] = useState<WithId<StoryDoc> | 'new' | null>(null);
  const [busy, setBusy] = useState(false);
  const list = [...(rows ?? [])].sort((a, b) => a.order - b.order);
  const nextOrder = list.length ? Math.max(...list.map((s) => s.order)) + 1 : 1;
  const published = list.filter((s) => s.published).length;

  const importBundled = async () => {
    setBusy(true);
    try {
      const have = new Set(rows?.map((r) => r.id));
      const todo = STORIES.filter((g) => !have.has(g.id));
      for (const [i, g] of todo.entries()) {
        await save('stories', g.id, clean({ label: g.label, cover: g.cover, slides: g.slides, order: i + 1, published: true }));
      }
      toast(`استُورد ${todo.length} قصص`);
    } catch (e) {
      toast(errorText(e));
    } finally {
      setBusy(false);
    }
  };

  /** The first arrangement (rock art, dunes, Djanet, culture, tips) is still published. */
  const old = rows?.find((r) => r.id === OLD_STORY && r.published && !rows.some((x) => x.id === STORIES[0].id));
  const [sure, setSure] = useState(false);
  const rearrange = async () => {
    if (!old) return;
    if (!sure) return setSure(true);
    setBusy(true);
    try {
      for (const [i, g] of STORIES.entries()) {
        await save('stories', g.id, clean({ label: g.label, cover: g.cover, slides: g.slides, order: i + 1, published: true }));
      }
      const { id, updatedAt: _u, ...rest } = old as WithId<StoryDoc> & { updatedAt?: unknown };
      await save('stories', id, clean({ ...rest, order: STORIES.length + 1, published: false }));
      toast('اعتُمد التقسيم الجديد، وسيظهر في التطبيق');
    } catch (e) {
      toast(errorText(e));
    } finally {
      setBusy(false);
      setSure(false);
    }
  };

  /** Films that came with a newer app and are not in the published tales yet. */
  const tales = rows?.find((r) => r.id === STORIES[0].id);
  const newFilms = tales ? STORIES[0].slides.filter((f) => f.video && !tales.slides.some((x) => x.video?.ar === f.video!.ar)) : [];
  const addFilms = async () => {
    if (!tales) return;
    setBusy(true);
    try {
      const { id, updatedAt: _u, ...rest } = tales as WithId<StoryDoc> & { updatedAt?: unknown };
      await save('stories', id, clean({ ...rest, slides: [...rest.slides, ...newFilms] }));
      toast('أُضيفت الأفلام، وستظهر في التطبيق');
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
          <h1>القصص</h1>
          <p>الدوائر في أعلى الصفحة الرئيسية للتطبيق. كل قصة شرائح بملء الشاشة، تنتقل وحدها كل 6 ثوانٍ تقريبًا.</p>
        </div>
        <button className="btn primary" onClick={() => setEdit('new')}>+ قصة</button>
      </div>
      {error && <p className="notice error">{errorText(error)}</p>}
      {rows !== null && published === 0 && (
        <p className="notice">
          لا توجد قصة منشورة، فيعرض التطبيق القصص الخمس المضمّنة فيه. بمجرد نشر قصة واحدة من هنا، يعرض التطبيق قصص اللوحة فقط.{' '}
          {rows.length === 0 && (
            <button className="btn" disabled={busy} onClick={importBundled}>
              استيراد القصص الحالية ({STORIES.length}) لتعديلها
            </button>
          )}
        </p>
      )}
      {old && (
        <p className="notice">
          التقسيم الجديد جاهز: {STORIES.map((g) => g.label.ar).join('، ')}. تُوزَّع عليه الشرائح الأصلية كلها، وتُستبدل نصوص القصص الحالية بنصوص التطبيق الأصلية، وتُخفى قصة «{old.label.ar}» دون حذفها.{' '}
          <button className="btn" disabled={busy} onClick={rearrange}>{sure ? 'تأكيد: اعتمد التقسيم الآن' : 'اعتماد التقسيم الجديد'}</button>
        </p>
      )}
      {tales && newFilms.length > 0 && (
        <p className="notice">
          أفلام جديدة لم تُضف بعد إلى قصة «{tales.label.ar}»: {newFilms.map((f) => `«${f.title.ar}»`).join('، ')}.{' '}
          <button className="btn" disabled={busy} onClick={addFilms}>إضافة الأفلام</button>
        </p>
      )}
      <section className="story-grid">
        {rows === null && <p className="muted">جارٍ التحميل…</p>}
        {list.map((s) => (
          <button key={s.id} className="story-card" onClick={() => setEdit(s)}>
            <span className={`story-ring${s.published ? '' : ' off'}`}>
              <img src={photoUrl(s.cover)} alt="" />
            </span>
            <strong>{s.label.ar || '—'}</strong>
            <span className="small muted">
              {s.slides.length} شرائح · الترتيب {s.order}
            </span>
            {s.published ? <span className="pill good">منشورة</span> : <span className="pill bad">مخفية</span>}
          </button>
        ))}
      </section>
      {edit && <StoryEditor story={edit === 'new' ? null : edit} order={nextOrder} onClose={() => setEdit(null)} />}
    </div>
  );
}

export function StoryEditor({ story, order, onClose }: { story: WithId<StoryDoc> | null; order: number; onClose: () => void }) {
  const [d, setD] = useState<StoryDoc>(() => {
    if (!story) return blank(order);
    const { id: _id, updatedAt: _u, ...rest } = story as WithId<StoryDoc> & { updatedAt?: unknown };
    return rest;
  });
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const set = <K extends keyof StoryDoc>(k: K, v: StoryDoc[K]) => setD((p) => ({ ...p, [k]: v }));
  const setSlide = (i: number, s: StorySlideDoc) => set('slides', d.slides.map((x, j) => (j === i ? s : x)));
  const move = (i: number, by: number) => {
    const next = [...d.slides];
    const [it] = next.splice(i, 1);
    next.splice(i + by, 0, it);
    set('slides', next);
  };

  const problem = (() => {
    if (!d.label.ar.trim() || !d.label.fr.trim()) return 'اسم القصة بالعربية والفرنسية مطلوب';
    if (d.slides.length === 0) return 'أضف شريحة واحدة على الأقل';
    if (d.slides.length > 20) return '20 شريحة على الأكثر';
    for (const [i, s] of d.slides.entries()) {
      if (!s.title.ar.trim()) return `عنوان الشريحة ${i + 1} بالعربية مطلوب`;
      if (!s.photo.trim() || (s.photo.includes('/') && !isUrl(s.photo))) return `صورة الشريحة ${i + 1}: اختر صورة أو رابطًا يبدأ بـ https://`;
      if (s.link?.to === 'url:' || (s.link?.to.startsWith('http') && !isUrl(s.link.to))) return `رابط زر الشريحة ${i + 1} يجب أن يبدأ بـ https://`;
    }
    return null;
  })();

  const submit = async () => {
    setSaving(true);
    try {
      await save('stories', story?.id ?? null, clean(d));
      toast(d.published ? 'حُفظت القصة وستظهر في التطبيق' : 'حُفظت القصة (مخفية)');
      onClose();
    } catch (e) {
      toast(errorText(e));
      setSaving(false);
    }
  };

  const del = async () => {
    if (!story) return;
    if (!confirmDelete) return setConfirmDelete(true);
    try {
      await remove('stories', story.id);
      toast('حُذفت القصة');
      onClose();
    } catch (e) {
      toast(errorText(e));
    }
  };

  return (
    <Drawer
      title={story ? `تعديل: ${story.label.ar}` : 'قصة جديدة'}
      onClose={onClose}
      footer={
        <>
          <button className="btn primary" disabled={saving || !!problem} onClick={submit}>حفظ</button>
          <button className="btn" onClick={onClose}>إلغاء</button>
          <span className="spacer" />
          {problem && <span className="small" style={{ color: 'var(--bad)' }}>{problem}</span>}
          {story && <button className="btn danger" onClick={del}>{confirmDelete ? 'تأكيد الحذف النهائي' : 'حذف'}</button>}
        </>
      }
    >
      <div className="row">
        <Check label="منشورة في التطبيق" checked={d.published} onChange={(v) => set('published', v)} />
      </div>
      <LField label="اسم القصة (يظهر تحت الدائرة، كلمة أو كلمتان)" value={d.label} onChange={(v) => set('label', v)} />
      <div style={{ maxWidth: 200 }}>
        <NumberField label="الترتيب في الصف" value={d.order} min={0} onChange={(v) => set('order', v ?? 0)} />
      </div>
      <PhotoPicker label="صورة الدائرة" value={d.cover} onChange={(v) => set('cover', v)} round />

      <h3 style={{ margin: '10px 0 0' }}>الشرائح ({d.slides.length})</h3>
      {d.slides.map((s, i) => (
        <section key={i} className="card stack slide-card">
          <div className="row">
            <strong>الشريحة {i + 1}{s.video ? ' · فيلم' : ''}</strong>
            <span className="spacer" />
            <button className="btn ghost" disabled={i === 0} onClick={() => move(i, -1)} aria-label="تقديم الشريحة">↑</button>
            <button className="btn ghost" disabled={i === d.slides.length - 1} onClick={() => move(i, 1)} aria-label="تأخير الشريحة">↓</button>
            <button className="btn ghost" disabled={d.slides.length === 1} onClick={() => set('slides', d.slides.filter((_, j) => j !== i))} aria-label="حذف الشريحة">✕</button>
          </div>
          <div className="slide-body">
            <Preview slide={s} label={d.label.ar} />
            <div className="stack" style={{ flex: 1, minWidth: 0 }}>
              <PhotoPicker label="الصورة" value={s.photo} onChange={(v) => setSlide(i, { ...s, photo: v })} />
              {isUrl(s.photo) && (
                <TextField label="مصدر الصورة (المصوّر والترخيص)" value={s.credit ?? ''} onChange={(v) => setSlide(i, { ...s, credit: v })} placeholder="مثال: وكالة الأمل · بإذن" />
              )}
              <LField label="العنوان" value={s.title} onChange={(v) => setSlide(i, { ...s, title: v })} />
              <LField label="النص (جملة أو جملتان)" value={s.text} onChange={(v) => setSlide(i, { ...s, text: v })} multiline />
              <LinkEditor value={s.link} onChange={(link) => setSlide(i, { ...s, link })} />
            </div>
          </div>
        </section>
      ))}
      {d.slides.length < 20 && (
        <button className="btn" onClick={() => set('slides', [...d.slides, blankSlide()])}>+ شريحة</button>
      )}
    </Drawer>
  );
}

/** App photos as thumbnails, or any https:// image address. */
function PhotoPicker({ label, value, onChange, round }: { label: string; value: string; onChange: (v: string) => void; round?: boolean }) {
  const [url, setUrl] = useState(isUrl(value) ? value : '');
  return (
    <div className="stack" style={{ gap: 6 }}>
      <span className="small" style={{ fontWeight: 600, color: 'var(--muted)' }}>{label}</span>
      <div className="thumbs" role="radiogroup" aria-label={label}>
        {APP_PHOTOS.map((p) => (
          <button key={p.key} type="button" className={`thumb${round ? ' round' : ''}`} aria-pressed={value === p.key} title={`${p.caption} — ${p.credit}`} onClick={() => onChange(p.key)}>
            <img src={p.url} alt={p.caption} />
          </button>
        ))}
      </div>
      <TextField
        label="أو رابط صورة من الإنترنت"
        type="url"
        dir="ltr"
        placeholder="https://…"
        value={url}
        onChange={(v) => {
          setUrl(v);
          if (isUrl(v.trim())) onChange(v.trim());
        }}
      />
    </div>
  );
}

function LinkEditor({ value, onChange }: { value?: { label: L; to: string }; onChange: (v: { label: L; to: string } | undefined) => void }) {
  const kind = !value ? 'none' : value.to.startsWith('site:') ? 'site' : value.to.startsWith('http') || value.to === 'url:' ? 'url' : value.to;
  const pick = (k: string) => {
    if (k === 'none') return onChange(undefined);
    if (k === 'site') return onChange({ label: SITE_BUTTON, to: `site:${SITES[0].id}` });
    if (k === 'url') return onChange({ label: URL_BUTTON, to: 'url:' });
    const t = TARGETS.find((x) => x.to === k)!;
    onChange({ label: t.button, to: t.to });
  };
  return (
    <div className="stack" style={{ gap: 8 }}>
      <label className="field">
        <span>زر في أسفل الشريحة</span>
        <select value={kind} onChange={(e) => pick(e.target.value)}>
          <option value="none">بلا زر</option>
          <option value="site">يفتح موقعًا</option>
          {TARGETS.map((t) => (
            <option key={t.to} value={t.to}>يفتح: {t.label}</option>
          ))}
          <option value="url">يفتح رابطًا خارجيًا</option>
        </select>
      </label>
      {value && kind === 'site' && (
        <label className="field">
          <span>الموقع</span>
          <select value={value.to.slice(5)} onChange={(e) => onChange({ ...value, to: `site:${e.target.value}` })}>
            {SITES.map((s) => (
              <option key={s.id} value={s.id}>{s.name.ar}</option>
            ))}
          </select>
        </label>
      )}
      {value && kind === 'url' && (
        <TextField label="الرابط" type="url" dir="ltr" placeholder="https://…" value={value.to === 'url:' ? '' : value.to} onChange={(v) => onChange({ ...value, to: v.trim() || 'url:' })} />
      )}
      {value && <LField label="نص الزر" value={value.label} onChange={(label) => onChange({ ...value, label })} />}
    </div>
  );
}

/** How the slide looks on a phone (Arabic text). */
function Preview({ slide, label }: { slide: StorySlideDoc; label: string }) {
  return (
    <div className="phone" aria-hidden>
      <img src={photoUrl(slide.photo)} alt="" />
      <div className="phone-top">
        <div className="bars"><i /><i /><i /></div>
        <span>{label || 'القصة'}</span>
      </div>
      <div className="phone-bottom">
        <b>{slide.title.ar || 'العنوان'}</b>
        <p>{slide.text.ar || 'النص يظهر هنا'}</p>
        {slide.link && <span className="phone-btn">{slide.link.label.ar}</span>}
      </div>
    </div>
  );
}
