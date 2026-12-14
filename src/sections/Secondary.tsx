import { useEffect, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, ChevronDown, CircleAlert, CircleCheck, LoaderCircle, Mail, Send } from 'lucide-react';
import { useContent } from '../lib/content';
import { RichText, T, isPh, useShowPh, useVisible } from '../lib/text';
import { LinkBadge, SectionCard } from '../components/ui';
import type { Experience as Exp } from '../types';

/* ---------------- Experience ---------------- */
function ExperienceItem({ e }: { e: Exp }) {
  const [open, setOpen] = useState(false);
  const showPh = useShowPh();
  const keep = (xs: string[]) => (xs || []).filter((x) => x && (showPh || !isPh(x)));
  const groups = [
    { title: 'Responsibilities', items: keep(e.responsibilities) },
    { title: 'Achievements', items: keep(e.achievements) },
  ].filter((g) => g.items.length);
  const skills = keep(e.skills);
  const hasMore = groups.length > 0 || skills.length > 0;

  return (
    <li className="relative pb-9 pl-8 last:pb-0">
      <span className="absolute left-[5px] top-2 h-full w-px bg-line" />
      <span className="absolute left-0 top-1.5 h-[11px] w-[11px] rounded-full border-2 border-accent bg-surface" />
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <p className="font-mono text-xs text-faint"><T>{e.period}</T></p>
        {e.type && <span className="chip px-2 py-0.5 text-[0.7rem]">{e.type}</span>}
      </div>
      <h3 className="mt-2 text-lg font-semibold leading-snug"><T>{e.role}</T></h3>
      <p className="text-sm text-muted"><T>{e.org}</T>{e.location && <> · <T>{e.location}</T></>}</p>
      {e.summary && <p className="mt-2.5 text-[0.95rem] leading-relaxed text-muted"><T>{e.summary}</T></p>}
      {hasMore && (
        <button onClick={() => setOpen((o) => !o)} aria-expanded={open} className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-accent">
          {open ? 'Hide details' : 'Show details'} <ChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} />
        </button>
      )}
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <div className="mt-4 space-y-5 rounded-xl border border-line bg-sunken/60 p-5">
              {groups.map((g) => (
                <div key={g.title}>
                  <h4 className="mb-2 font-mono text-[0.7rem] uppercase tracking-label text-faint">{g.title}</h4>
                  <ul className="space-y-1.5 text-sm text-ink/85">
                    {g.items.map((x, i) => <li key={i} className="flex gap-3"><span className="mt-[0.6em] h-1 w-1 shrink-0 rounded-full bg-accent/60" /><T>{x}</T></li>)}
                  </ul>
                </div>
              ))}
              {skills.length > 0 && (
                <div>
                  <h4 className="mb-2 font-mono text-[0.7rem] uppercase tracking-label text-faint">Skills applied</h4>
                  <div className="flex flex-wrap gap-1.5">{skills.map((s) => <span key={s} className="chip bg-surface">{isPh(s) ? <T>{s}</T> : s}</span>)}</div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}

export function Experience() {
  const { experience } = useContent();
  const items = useVisible(experience, (e) => e.role);
  return (
    <SectionCard id="experience" label="Professional Experience">
      {items.length ? <ol>{items.map((e, i) => <ExperienceItem key={i} e={e} />)}</ol>
        : <Empty text="Professional experience will be listed here." />}
    </SectionCard>
  );
}

/* ---------------- Skills ---------------- */
const LEVELS: Record<string, string> = {
  Proficient: 'Used independently on real work',
  Working: 'Comfortable with core features',
  Learning: 'Currently studying',
};

export function Skills() {
  const { skills } = useContent();
  const [tab, setTab] = useState(0);
  const g = skills[tab];
  const usedLevels = Object.keys(LEVELS).filter((l) => skills.some((s) => s.items.some((i) => i.level === l)));
  if (!g) return null;
  return (
    <SectionCard id="skills" label="Technical Skills">
      <div role="tablist" aria-label="Skill categories" className="flex gap-6 overflow-x-auto border-b border-line">
        {skills.map((s, i) => (
          <button key={s.category} role="tab" aria-selected={tab === i} onClick={() => setTab(i)}
            className={`relative shrink-0 pb-3 text-sm font-semibold transition-colors ${tab === i ? 'text-accent' : 'text-faint hover:text-ink'}`}>
            {s.category}
            {tab === i && <motion.span layoutId="skill-tab" className="absolute inset-x-0 -bottom-px h-[2px] bg-accent" />}
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.2 }}>
          {g.description && <p className="mt-5 text-sm text-muted">{g.description}</p>}
          <ul className="mt-5 grid gap-3 sm:grid-cols-2">
            {g.items.map((it) => (
              <li key={it.name} className="flex items-start justify-between gap-3 rounded-xl border border-line px-4 py-3.5 transition hover:border-accent/30">
                <div>
                  <p className="font-medium text-ink">{it.name}</p>
                  {it.note && <p className="mt-0.5 text-xs text-muted">{it.note}</p>}
                </div>
                {it.level && (
                  <span title={LEVELS[it.level]} className={`shrink-0 rounded-md px-2 py-0.5 font-mono text-[0.68rem] uppercase tracking-wider ${it.level === 'Learning' ? 'bg-sunken text-faint ring-1 ring-line' : 'bg-accent-soft text-accent'}`}>{it.level}</span>
                )}
              </li>
            ))}
          </ul>
        </motion.div>
      </AnimatePresence>
      {usedLevels.length > 0 && (
        <dl className="mt-6 flex flex-wrap gap-x-6 gap-y-1 text-xs text-faint">
          {usedLevels.map((l) => <div key={l} className="flex gap-1.5"><dt className="font-semibold">{l}</dt><dd>— {LEVELS[l]}</dd></div>)}
        </dl>
      )}
    </SectionCard>
  );
}

/* ---------------- Education ---------------- */
export function Education() {
  const { education } = useContent();
  const items = useVisible(education, (e) => e.title);
  return (
    <SectionCard id="education" label="Education & Certifications">
      <ol className="divide-y divide-line">
        {items.map((e, i) => (
          <li key={i} className="grid gap-1 py-5 first:pt-0 last:pb-0 sm:grid-cols-[120px_1fr_auto] sm:gap-6">
            <p className="font-mono text-[0.7rem] uppercase tracking-label text-accent/80 sm:pt-1">{e.type}</p>
            <div>
              <h3 className="font-semibold text-ink"><T>{e.title}</T></h3>
              <p className="text-sm text-muted"><T>{e.institution}</T></p>
              {e.detail && <p className="mt-1.5 text-sm text-muted/90"><T>{e.detail}</T></p>}
            </div>
            <p className="font-mono text-xs text-faint sm:pt-1 sm:text-right"><T>{e.period}</T></p>
          </li>
        ))}
      </ol>
    </SectionCard>
  );
}

/* ---------------- Publications ---------------- */
export function Publications() {
  const { publications } = useContent();
  const items = useVisible(publications, (p) => p.title);
  return (
    <SectionCard id="publications" label="Publications & Research Outputs">
      {items.length ? (
        <ol className="space-y-6">
          {items.map((p, i) => (
            <li key={i} className="grid gap-2 sm:grid-cols-[170px_1fr] sm:gap-6">
              <div className="flex gap-2 sm:flex-col sm:items-start">
                <span className="chip whitespace-nowrap">{p.type}</span>
                {p.status && <span className="font-mono text-[0.7rem] text-faint">{p.status}</span>}
              </div>
              <div>
                <h3 className="font-semibold leading-snug text-ink">
                  {p.url ? <a href={p.url} target="_blank" rel="noreferrer" className="hover:text-accent">{p.title} <ArrowUpRight className="inline h-3.5 w-3.5" /></a> : <T>{p.title}</T>}
                </h3>
                <p className="mt-1 text-sm text-muted"><T>{p.authors}</T></p>
                <p className="mt-0.5 font-mono text-xs text-faint"><T>{p.venue}</T>{p.year && <> · <T>{p.year}</T></>}</p>
              </div>
            </li>
          ))}
        </ol>
      ) : <Empty text="Papers, conference contributions, reports and datasets will be listed here as they become available." />}
    </SectionCard>
  );
}

function Empty({ text }: { text: string }) {
  return <p className="rounded-xl border border-dashed border-line px-5 py-8 text-center text-sm text-faint">{text}</p>;
}

/* ---------------- Contact ---------------- */
type Fields = { name: string; email: string; subject: string; message: string; website: string };
const EMPTY: Fields = { name: '', email: '', subject: '', message: '', website: '' };

function validate(f: Fields) {
  const e: Partial<Record<keyof Fields, string>> = {};
  if (f.name.trim().length < 2) e.name = 'Please enter your name.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.trim())) e.email = 'Please enter a valid email address.';
  if (f.message.trim().length < 10) e.message = 'Message should be at least 10 characters.';
  return e;
}

export function Contact() {
  const { contact, profile } = useContent();
  const [f, setF] = useState<Fields>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof Fields, string>>>({});
  const [touched, setTouched] = useState(false);
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [serverMsg, setServerMsg] = useState('');
  // Ask the Node API whether email sending is configured; if not, show an "Email me" button instead.
  const [enabled, setEnabled] = useState<boolean | null>(null);
  useEffect(() => {
    fetch('/api/contact').then((r) => (r.ok ? r.json() : { enabled: false }))
      .then((d) => setEnabled(!!d.enabled)).catch(() => setEnabled(false));
  }, []);
  const emailOk = profile.email && !isPh(profile.email);
  const links = contact.links.filter((l) => l.url);

  const change = (k: keyof Fields) => (ev: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const next = { ...f, [k]: ev.target.value };
    setF(next);
    if (touched) setErrors(validate(next));
  };

  const submit = async (ev: FormEvent) => {
    ev.preventDefault();
    setTouched(true);
    const e = validate(f);
    setErrors(e);
    if (Object.keys(e).length) return;
    setState('sending');
    if (f.website) { setState('sent'); setF(EMPTY); return; } // honeypot: quietly ignore bots
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(f),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        if (data.fields) setErrors(data.fields);
        throw new Error(data.error || '');
      }
      setState('sent'); setF(EMPTY); setTouched(false);
    } catch (err) {
      setServerMsg((err as Error).message && !(err instanceof TypeError) ? (err as Error).message
        : `Your message could not be sent. Please email ${emailOk ? profile.email : 'me'} directly.`);
      setState('error');
    }
  };

  const field = (k: keyof Fields, label: string, props: Record<string, unknown> = {}, area = false) => {
    const id = `c-${k}`;
    const err = errors[k];
    const common = {
      id, name: k, value: f[k], onChange: change(k), 'aria-invalid': !!err, 'aria-describedby': err ? `${id}-e` : undefined,
      className: `input ${err ? 'border-danger/60 focus:border-danger/60 focus:ring-danger/10' : ''}`, ...props,
    };
    return (
      <div>
        <label htmlFor={id} className="mb-1.5 block text-xs font-semibold text-muted">{label}</label>
        {area ? <textarea rows={5} {...common} /> : <input {...common} />}
        {err && <p id={`${id}-e`} className="mt-1.5 text-xs text-danger">{err}</p>}
      </div>
    );
  };

  return (
    <SectionCard id="contact" label="Contact">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr]">
        <div>
          <h3 className="text-2xl font-semibold leading-snug tracking-tight">{contact.heading}</h3>
          <RichText text={contact.note} className="mt-3 text-muted" />
          <ul className="mt-7 space-y-3">
            {emailOk && (
              <li><a href={`mailto:${profile.email}`} className="group flex items-center gap-3 text-sm font-medium">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-accent-soft text-accent"><Mail className="h-4 w-4" /></span>
                <span className="group-hover:text-accent">{profile.email}</span></a></li>
            )}
            {links.map((l) => (
              <li key={l.label}><a href={l.url} target="_blank" rel="noreferrer" className="group flex items-center gap-3 text-sm font-medium">
                <LinkBadge label={l.label} /><span className="group-hover:text-accent">{l.label}</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-faint group-hover:text-accent" /></a></li>
            ))}
            {!emailOk && !links.length && <li className="ph text-sm">Email and profile links will appear here.</li>}
          </ul>
        </div>

        {enabled === null ? (
          <div className="grid place-items-center rounded-2xl border border-line bg-sunken/40 p-8" aria-busy="true">
            <LoaderCircle className="h-5 w-5 animate-spin text-faint" />
          </div>
        ) : !enabled ? (
          <div className="flex flex-col items-start justify-center rounded-2xl border border-line bg-sunken/60 p-8">
            <Mail className="h-7 w-7 text-accent" />
            <h4 className="mt-4 text-lg font-semibold">The quickest way to reach me is by email.</h4>
            <p className="mt-1.5 text-sm text-muted">I usually reply within a few days.</p>
            {emailOk && (
              <a href={`mailto:${profile.email}?subject=${encodeURIComponent('Hello from your website')}`} className="btn-primary mt-6">
                <Send className="h-4 w-4" /> Email me
              </a>
            )}
          </div>
        ) : (
        <AnimatePresence mode="wait">
          {state === 'sent' ? (
            <motion.div key="ok" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              role="status" className="flex flex-col items-start justify-center rounded-2xl border border-ok/30 bg-ok/5 p-8">
              <CircleCheck className="h-8 w-8 text-ok" />
              <h4 className="mt-4 text-lg font-semibold">Thank you — your message was received.</h4>
              <p className="mt-1.5 text-sm text-muted">I'll get back to you by email as soon as I can.</p>
              <button onClick={() => setState('idle')} className="btn-ghost mt-6">Send another message</button>
            </motion.div>
          ) : (
            <motion.form key="form" onSubmit={submit} noValidate initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                {field('name', 'Name', { autoComplete: 'name', maxLength: 100 })}
                {field('email', 'Email', { type: 'email', autoComplete: 'email', maxLength: 200 })}
              </div>
              {field('subject', 'Subject (optional)', { maxLength: 200 })}
              {field('message', 'Message', { maxLength: 5000 }, true)}
              <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                <label>Website <input tabIndex={-1} autoComplete="off" value={f.website} onChange={change('website')} /></label>
              </div>
              {state === 'error' && (
                <p role="alert" className="flex items-center gap-2 rounded-lg border border-danger/30 bg-danger/5 px-3.5 py-2.5 text-sm text-danger">
                  <CircleAlert className="h-4 w-4 shrink-0" /> {serverMsg || 'Your message could not be sent. Please try again.'}
                </p>
              )}
              <button type="submit" disabled={state === 'sending'} className="btn-primary w-full py-3 sm:w-auto">
                {state === 'sending' ? <><LoaderCircle className="h-4 w-4 animate-spin" /> Sending…</> : <>Send message <Send className="h-4 w-4" /></>}
              </button>
            </motion.form>
          )}
        </AnimatePresence>
        )}
      </div>
    </SectionCard>
  );
}

