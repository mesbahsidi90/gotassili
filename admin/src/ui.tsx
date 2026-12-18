import { useEffect, useState, type ReactNode } from 'react';

import type { L } from './l';

export function TextField(props: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: 'text' | 'email' | 'url' | 'tel';
  dir?: 'ltr' | 'rtl';
  placeholder?: string;
  required?: boolean;
}) {
  return (
    <label className="field">
      <span>{props.label}</span>
      <input
        type={props.type ?? 'text'}
        value={props.value}
        dir={props.dir}
        placeholder={props.placeholder}
        required={props.required}
        onChange={(e) => props.onChange(e.target.value)}
      />
    </label>
  );
}

export function NumberField(props: { label: string; value: number | null; onChange: (v: number | null) => void; min?: number; max?: number; step?: number }) {
  return (
    <label className="field">
      <span>{props.label}</span>
      <input
        type="number"
        dir="ltr"
        value={props.value ?? ''}
        min={props.min}
        max={props.max}
        step={props.step ?? 1}
        onChange={(e) => props.onChange(e.target.value === '' ? null : Number(e.target.value))}
      />
    </label>
  );
}

/** Arabic + French side by side, English below (optional: the app shows French when it is empty). */
export function LField(props: { label: string; value: L; onChange: (v: L) => void; multiline?: boolean }) {
  const Input = props.multiline ? 'textarea' : 'input';
  return (
    <div className="stack" style={{ gap: 4 }}>
      <span className="small" style={{ fontWeight: 600, color: 'var(--muted)' }}>{props.label}</span>
      <div className="lpair">
        <Input aria-label={`${props.label} (عربي)`} placeholder="بالعربية" value={props.value.ar} onChange={(e) => props.onChange({ ...props.value, ar: e.target.value })} />
        <Input aria-label={`${props.label} (français)`} placeholder="En français" className="fr" dir="ltr" value={props.value.fr} onChange={(e) => props.onChange({ ...props.value, fr: e.target.value })} />
        <Input aria-label={`${props.label} (English)`} placeholder="In English (اختياري)" className="fr en" dir="ltr" value={props.value.en ?? ''} onChange={(e) => props.onChange({ ...props.value, en: e.target.value })} />
      </div>
    </div>
  );
}

export function Check(props: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="check">
      <input type="checkbox" checked={props.checked} onChange={(e) => props.onChange(e.target.checked)} />
      {props.label}
    </label>
  );
}

export function Drawer(props: { title: string; onClose: () => void; children: ReactNode; footer: ReactNode }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && props.onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [props]);
  return (
    <div className="drawer-bg" onMouseDown={(e) => e.target === e.currentTarget && props.onClose()}>
      <div className="drawer" role="dialog" aria-modal="true" aria-label={props.title}>
        <div className="row" style={{ marginBottom: 16 }}>
          <h2>{props.title}</h2>
          <span className="spacer" />
          <button className="btn ghost" onClick={props.onClose} aria-label="إغلاق">✕</button>
        </div>
        <div className="stack">{props.children}</div>
        <div className="drawer-foot">{props.footer}</div>
      </div>
    </div>
  );
}

let showToast: (m: string) => void = () => {};
export const toast = (m: string) => showToast(m);

export function Toaster() {
  const [msg, setMsg] = useState<string | null>(null);
  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    showToast = (m) => {
      setMsg(m);
      clearTimeout(t);
      t = setTimeout(() => setMsg(null), 2600);
    };
  }, []);
  return msg ? <div className="toast" role="status">{msg}</div> : null;
}

export function errorText(e: unknown) {
  const s = String((e as { message?: string })?.message ?? e);
  if (/permission|insufficient/i.test(s)) return 'ليست لديك صلاحية لهذه العملية.';
  if (/offline|unavailable|network/i.test(s)) return 'تعذّر الاتصال بالخادم. تحقّق من الإنترنت.';
  return s;
}

export const isFilled = (l: L) => l.ar.trim() !== '' && l.fr.trim() !== '';
