import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, FileText } from 'lucide-react';
import { useContent } from '../lib/content';
import { RichText, isPh, useShowPh, useVisible } from '../lib/text';
import { Accordion, Reveal } from '../components/ui';
import VortexCanvas from '../components/VortexCanvas';

export default function ResearchPage() {
  const { research, profile } = useContent();
  const showPh = useShowPh();
  const sections = useVisible(research.sections, (s) => s.body);
  const figures = useVisible(research.figures, (f) => (f.src ? '' : f.caption));
  const docs = research.documents.filter((d) => d.url || showPh);
  const [active, setActive] = useState('');

  useEffect(() => {
    document.title = `${research.title} — ${profile.name}`;
    window.scrollTo(0, 0);
  }, [research.title, profile.name]);

  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)), { rootMargin: '-30% 0px -65% 0px' });
    sections.forEach((s) => { const el = document.getElementById(`r-${s.id}`); if (el) io.observe(el); });
    return () => io.disconnect();
  }, [sections]);

  return (
    <article className="container pb-10 pt-8 md:pt-12">
      <Link to="/#research" className="inline-flex items-center gap-2 text-sm font-semibold text-muted hover:text-accent">
        <ArrowLeft className="h-4 w-4" /> Back to portfolio
      </Link>

      <header className="mx-auto mt-10 max-w-3xl">
        <p className="label">{research.eyebrow}</p>
        <h1 className="mt-4 text-3xl font-semibold leading-[1.15] tracking-[-0.02em] sm:text-[2.6rem]">{research.title}</h1>
        <p className="mt-6 text-lg leading-relaxed text-muted">{research.summary}</p>
        <dl className="mt-8 grid grid-cols-2 gap-6 border-y border-line py-5 text-sm sm:grid-cols-3">
          <div><dt className="font-mono text-[0.7rem] uppercase tracking-label text-faint">Author</dt><dd className="mt-1 font-medium">{profile.name}</dd></div>
          <div><dt className="font-mono text-[0.7rem] uppercase tracking-label text-faint">Status</dt><dd className="mt-1 font-medium">{research.status}</dd></div>
          <div><dt className="font-mono text-[0.7rem] uppercase tracking-label text-faint">Tools</dt><dd className="mt-1 font-medium">{research.tools.join(', ')}</dd></div>
        </dl>
      </header>

      <Reveal className="mx-auto mt-10 max-w-5xl">
        <figure className="card overflow-hidden">
          <div className="grid-faint relative h-64 sm:h-80"><VortexCanvas cx={0.18} className="absolute inset-0" /></div>
          <figcaption className="border-t border-line px-5 py-3 font-mono text-xs text-faint">
            Fig. 1 — Schematic of alternate vortex shedding behind a circular cylinder with cross-flow oscillation. Illustrative animation, not simulation output.
          </figcaption>
        </figure>
      </Reveal>

      <div className="mx-auto mt-14 grid max-w-5xl gap-12 lg:grid-cols-[200px_1fr]">
        <nav aria-label="Contents" className="hidden lg:block">
          <div className="sticky top-28">
            <p className="mb-4 font-mono text-[0.7rem] uppercase tracking-label text-faint">Contents</p>
            <ol className="space-y-2.5 border-l border-line text-sm">
              {sections.map((s) => (
                <li key={s.id}>
                  <a href={`#r-${s.id}`} className={`-ml-px block border-l-2 pl-4 transition-colors ${active === `r-${s.id}` ? 'border-accent font-medium text-accent' : 'border-transparent text-muted hover:text-ink'}`}>{s.title}</a>
                </li>
              ))}
            </ol>
          </div>
        </nav>

        <div className="min-w-0 max-w-3xl">
          <section className="mb-12">
            <h2 className="mb-4 font-mono text-xs uppercase tracking-label text-faint">Research topics</h2>
            <ul className="flex flex-wrap gap-2">{research.topics.map((t) => <li key={t} className="chip">{t}</li>)}</ul>
          </section>

          <div className="border-t border-line">
            {sections.map((s, i) => (
              <section key={s.id} id={`r-${s.id}`} className="scroll-mt-28">
                <Accordion defaultOpen title={<span className="text-xl font-semibold tracking-tight"><span className="mr-3 font-mono text-sm text-accent/70">{String(i + 1).padStart(2, '0')}</span>{s.title}</span>}
                  meta={isPh(s.body) ? <span className="font-mono text-[0.65rem] uppercase tracking-label text-faint">pending</span> : null}>
                  <RichText text={s.body} className="text-[1.05rem] leading-[1.85] text-ink/85" />
                </Accordion>
              </section>
            ))}
          </div>

          {figures.length > 0 && (
            <section className="mt-14">
              <h2 className="mb-5 font-mono text-xs uppercase tracking-label text-faint">Visualisations & plots</h2>
              <div className="grid gap-5 sm:grid-cols-2">
                {figures.map((f, i) => (
                  <figure key={i} className="overflow-hidden rounded-xl border border-line bg-surface">
                    {f.src ? <img src={f.src} alt={f.caption} loading="lazy" className="aspect-[4/3] w-full object-cover" />
                      : <div className="grid-faint grid aspect-[4/3] place-items-center bg-sunken font-mono text-xs text-faint">Figure to be added</div>}
                    <figcaption className={`border-t border-line px-4 py-3 text-xs ${isPh(f.caption) ? 'ph' : 'text-muted'}`}>
                      Fig. {i + 2} — {f.caption.replace(/^\[|\]$/g, '').replace(/^Figure:\s*/i, '')}
                    </figcaption>
                  </figure>
                ))}
              </div>
            </section>
          )}

          {docs.length > 0 && (
            <section className="mt-14">
              <h2 className="mb-5 font-mono text-xs uppercase tracking-label text-faint">Documentation</h2>
              <ul className="divide-y divide-line rounded-xl border border-line bg-surface">
                {docs.map((d) => (
                  <li key={d.label}>
                    {d.url ? (
                      <a href={d.url} target="_blank" rel="noreferrer" className="group flex items-center justify-between px-5 py-4 text-sm font-medium">
                        <span className="flex items-center gap-3"><FileText className="h-4 w-4 text-accent" /> {d.label}</span>
                        <ArrowUpRight className="h-4 w-4 text-faint group-hover:text-accent" />
                      </a>
                    ) : (
                      <div className="flex items-center justify-between px-5 py-4 text-sm text-faint">
                        <span className="flex items-center gap-3"><FileText className="h-4 w-4" /> {d.label}</span>
                        <span className="font-mono text-[0.7rem] uppercase tracking-label">Coming soon</span>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </article>
  );
}
