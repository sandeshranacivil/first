import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { useContent } from '../lib/content';
import { RichText, T, useVisible, isPh } from '../lib/text';
import { Accordion, Modal, Reveal, SectionCard } from '../components/ui';
import { ChimneyIllustration, ProjectThumb } from '../components/Illustrations';
import type { Project } from '../types';

export function About() {
  const { about, interests } = useContent();
  return (
    <SectionCard id="about" label="Bio">
      <div className="space-y-4 text-[1.05rem] leading-[1.8] text-ink/85">
        {about.bio.map((p, i) => <p key={i}><T>{p}</T></p>)}
      </div>
      {interests?.length > 0 && (
        <div className="mt-8">
          <h3 className="mb-3 font-mono text-xs uppercase tracking-label text-faint">Technical interests</h3>
          <ul className="flex flex-wrap gap-2">
            {interests.map((t) => <li key={t} className="chip">{t}</li>)}
          </ul>
        </div>
      )}
      {about.details?.length > 0 && (
        <div className="mt-8 border-t border-line">
          {about.details.map((d, i) => (
            <Accordion key={i} title={d.title}><RichText text={d.body} /></Accordion>
          ))}
        </div>
      )}
    </SectionCard>
  );
}

export function Highlights() {
  const { highlights } = useContent();
  const items = useVisible(highlights, (h) => h.value);
  if (!items.length) return null;
  return (
    <Reveal>
      <div className="card grid grid-cols-2 overflow-hidden lg:grid-cols-4">
        {items.map((h, i) => (
          <div key={i} className="border-line p-5 sm:p-6 [&:not(:last-child)]:border-r max-lg:[&:nth-child(2)]:border-r-0 max-lg:[&:nth-child(-n+2)]:border-b">
            <p className="font-mono text-xl font-semibold tracking-tight text-accent sm:text-2xl"><T>{h.value}</T></p>
            <p className="mt-2 text-sm font-semibold leading-snug text-ink">{h.label}</p>
            <p className="mt-1 text-xs leading-snug text-muted">{h.sub}</p>
          </div>
        ))}
      </div>
    </Reveal>
  );
}

export function ResearchCard() {
  const { research } = useContent();
  const sections = useVisible(research.sections, (s) => s.body);
  return (
    <SectionCard id="research" label="Research"
      action={<Link to="/research" className="group hidden items-center gap-1.5 text-sm font-semibold text-accent sm:flex">Open research page <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" /></Link>}>
      <div className="grid gap-8 md:grid-cols-[1fr_190px]">
        <div>
          <p className="font-mono text-xs text-faint">{research.eyebrow}</p>
          <h3 className="mt-2 text-2xl font-semibold leading-snug tracking-tight sm:text-[1.65rem]">{research.title}</h3>
          <p className="mt-4 leading-relaxed text-muted">{research.summary}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            {research.status && <span className="chip border-accent/20 bg-accent-soft text-accent">{research.status}</span>}
            {research.tools.map((t) => <span key={t} className="chip">{t}</span>)}
          </div>
        </div>
        <div className="hidden aspect-[4/5] self-start rounded-2xl border border-line bg-sunken/60 p-2 md:grid md:place-items-center">
          <ChimneyIllustration className="h-full w-full" />
        </div>
      </div>
      <ol className="mt-8 grid gap-x-8 gap-y-3 border-t border-line pt-6 sm:grid-cols-2">
        {research.topics.map((t, i) => (
          <li key={t} className="flex gap-3 text-sm text-ink">
            <span className="font-mono text-xs text-accent/70">{String(i + 1).padStart(2, '0')}</span>{t}
          </li>
        ))}
      </ol>
      <div className="mt-6 border-t border-line">
        {sections.map((s) => (
          <Accordion key={s.id} title={s.title} meta={isPh(s.body) ? <span className="font-mono text-[0.65rem] uppercase tracking-label text-faint">pending</span> : null}>
            <RichText text={s.body} />
          </Accordion>
        ))}
      </div>
      <Link to="/research" className="btn-ghost mt-6 w-full sm:w-auto">Read the full write-up <ArrowRight className="h-4 w-4" /></Link>
    </SectionCard>
  );
}

export function Projects() {
  const { projects, projectCategories } = useContent();
  const visible = useVisible(projects, (p) => p.title);
  const [params, setParams] = useSearchParams();
  const filter = params.get('category') || 'All';
  const openSlug = params.get('project');

  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    visible.forEach((p) => { c[p.category] = (c[p.category] || 0) + 1; });
    return c;
  }, [visible]);
  const cats = ['All', ...projectCategories.filter((c) => counts[c])];
  const shown = filter === 'All' ? visible : visible.filter((p) => p.category === filter);
  const open = visible.find((p) => p.slug === openSlug) || null;

  const set = (k: string, v: string | null) => {
    const next = new URLSearchParams(params);
    if (v === null) next.delete(k); else next.set(k, v);
    setParams(next, { replace: true, preventScrollReset: true });
  };

  return (
    <SectionCard id="projects" label="Engineering Projects">
      <div role="tablist" aria-label="Filter projects" className="mb-7 flex flex-wrap gap-2">
        {cats.map((c) => (
          <button key={c} role="tab" aria-selected={filter === c} onClick={() => set('category', c === 'All' ? null : c)}
            className={`relative shrink-0 rounded-full px-3.5 py-1.5 text-[0.8rem] font-medium transition-colors ${filter === c ? 'text-btn-ink' : 'text-muted hover:text-ink'}`}>
            {filter === c && <motion.span layoutId="proj-filter" className="absolute inset-0 rounded-full bg-btn" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />}
            <span className="relative">{c}{c !== 'All' && <span className="ml-1.5 font-mono text-[0.7rem] opacity-60">{counts[c]}</span>}</span>
          </button>
        ))}
      </div>
      <motion.ul layout className="grid gap-5 sm:grid-cols-2">
        <AnimatePresence mode="popLayout">
          {shown.map((p) => (
            <motion.li key={p.slug} layout initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.97 }} transition={{ duration: 0.25 }}>
              <button onClick={() => set('project', p.slug)} className="group block w-full text-left">
                <div className="aspect-[16/9] overflow-hidden rounded-xl border border-line transition duration-300 group-hover:border-accent/40">
                  <div className="h-full w-full transition duration-500 group-hover:scale-[1.03]">
                    <ProjectThumb category={p.category} src={p.thumbnail} alt={p.title} />
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between gap-3 font-mono text-[0.7rem] uppercase tracking-wider text-faint">
                  <span className="truncate">{p.category}</span><T>{p.year}</T>
                </div>
                <h3 className="mt-1.5 flex items-start justify-between gap-2 font-semibold leading-snug text-ink group-hover:text-accent">
                  <T>{p.title}</T>
                  <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 opacity-0 transition group-hover:opacity-100" />
                </h3>
                <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted"><T>{p.summary}</T></p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {p.tools.slice(0, 4).map((t) => <span key={t} className="chip px-2 py-0.5 text-[0.7rem]">{t}</span>)}
                </div>
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
      {!shown.length && <p className="py-10 text-center text-sm text-faint">No projects in this category yet.</p>}
      <Modal open={!!open} onClose={() => set('project', null)} label={open?.title || 'Project'}>
        {open && <ProjectDetail p={open} />}
      </Modal>
    </SectionCard>
  );
}

function ProjectDetail({ p }: { p: Project }) {
  return (
    <article>
      <div className="aspect-[16/7] border-b border-line"><ProjectThumb category={p.category} src={p.thumbnail} alt={p.title} /></div>
      <div className="p-6 sm:p-10">
        <p className="label">{p.category} <span className="text-faint">· <T>{p.year}</T></span></p>
        <h2 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl"><T>{p.title}</T></h2>
        <p className="mt-3 text-lg leading-relaxed text-muted"><T>{p.summary}</T></p>
        <div className="mt-6 border-t border-line pt-6 text-muted"><RichText text={p.description} /></div>
        {p.tools.length > 0 && (
          <div className="mt-8">
            <h3 className="mb-3 font-mono text-xs uppercase tracking-label text-faint">Tools & technologies</h3>
            <div className="flex flex-wrap gap-2">{p.tools.map((t) => <span key={t} className="chip">{t}</span>)}</div>
          </div>
        )}
        {p.links.filter((l) => l.url).length > 0 && (
          <div className="mt-8 flex flex-wrap gap-3">
            {p.links.filter((l) => l.url).map((l) => l.url.startsWith('/')
              ? <Link key={l.url} to={l.url} className="btn-primary">{l.label} <ArrowRight className="h-4 w-4" /></Link>
              : <a key={l.url} href={l.url} target="_blank" rel="noreferrer" className="btn-ghost">{l.label} <ArrowUpRight className="h-4 w-4" /></a>)}
          </div>
        )}
      </div>
    </article>
  );
}
