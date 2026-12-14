import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useContent } from '../lib/content';
import { CvButton } from '../components/Layout';
import VortexCanvas from '../components/VortexCanvas';

const tones = ['text-ink', 'text-accent', 'text-muted'];

export default function Hero() {
  const { profile } = useContent();
  const lines = profile.headline.split(/(?<=\.)\s+/).filter(Boolean);
  const ease = [0.22, 1, 0.36, 1] as const;

  return (
    <section className="container pb-8 pt-6 md:pb-10 md:pt-10" aria-label="Introduction">
      <div className="card relative grid overflow-hidden md:grid-cols-[1.25fr_1fr]">
        <div className="relative z-10 p-7 sm:p-10 md:p-14">
          <motion.p className="label" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease }}>
            {profile.name} — {profile.roles[0]}
          </motion.p>
          <h1 className="mt-5 text-[2.15rem] font-semibold leading-[1.08] tracking-[-0.025em] sm:text-5xl lg:text-[2.9rem] xl:text-[3.25rem]">
            {lines.map((l, i) => (
              <motion.span key={i} className={`block ${tones[i % tones.length]}`}
                initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.1 + i * 0.12, ease }}>
                {l}
              </motion.span>
            ))}
          </h1>
          <motion.p className="mt-6 max-w-xl text-[1.05rem] leading-relaxed text-muted"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.5 }}>
            {profile.intro}
          </motion.p>
          <motion.div className="mt-8 flex flex-wrap gap-3" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.65, ease }}>
            <CvButton />
            {profile.cvUrl
              ? <a href="#contact" className="btn-ghost">Get in touch <ArrowRight className="h-4 w-4" /></a>
              : <Link to="/research" className="btn-ghost">Explore my research <ArrowRight className="h-4 w-4" /></Link>}
          </motion.div>
          {profile.availability && (
            <motion.p className="mt-8 flex items-center gap-2.5 text-sm text-muted" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9 }}>
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-ok opacity-50" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-ok" />
              </span>
              {profile.availability}
            </motion.p>
          )}
        </div>
        <figure className="relative h-60 border-t border-line md:h-auto md:border-l md:border-t-0">
          <div className="grid-faint absolute inset-0 opacity-60" />
          <VortexCanvas cx={0.22} className="absolute inset-0 [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]" />
          <figcaption className="absolute bottom-4 left-5 right-5 flex justify-between font-mono text-[0.68rem] text-faint">
            <span>Fig. 0 — Vortex shedding past a cylinder</span>
            <span className="hidden sm:inline">illustrative</span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
