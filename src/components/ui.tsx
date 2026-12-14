import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ChevronDown, X } from 'lucide-react';

export function Reveal({ children, delay = 0, className = '' }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function SectionCard({ id, label, action, children, className = '' }: {
  id?: string; label: string; action?: ReactNode; children: ReactNode; className?: string;
}) {
  return (
    <Reveal>
      <section id={id} aria-labelledby={id ? `${id}-h` : undefined} className={`card p-6 sm:p-8 md:p-10 ${className}`}>
        <div className="mb-6 flex items-center justify-between gap-4">
          <h2 id={id ? `${id}-h` : undefined} className="label">{label}</h2>
          {action}
        </div>
        {children}
      </section>
    </Reveal>
  );
}

export function Accordion({ title, meta, children, defaultOpen = false }: {
  title: ReactNode; meta?: ReactNode; children: ReactNode; defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-line last:border-b-0">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="group flex w-full items-center justify-between gap-4 py-4 text-left"
      >
        <span className="font-medium text-ink transition-colors group-hover:text-accent">{title}</span>
        <span className="flex items-center gap-3">
          {meta}
          <ChevronDown className={`h-4 w-4 text-faint transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
        </span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="pb-5 text-[0.95rem] text-muted">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function Modal({ open, onClose, label, children }: { open: boolean; onClose: () => void; label: string; children: ReactNode }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    setTimeout(() => closeRef.current?.focus(), 50);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      prev?.focus?.();
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-ink/40 backdrop-blur-[2px] dark:bg-black/60" onClick={onClose} />
          <motion.div
            role="dialog" aria-modal="true" aria-label={label}
            className="card relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-b-none sm:rounded-card"
            initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 30, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            <button ref={closeRef} onClick={onClose} aria-label="Close"
              className="absolute right-4 top-4 z-10 rounded-full border border-line bg-surface/90 p-2 text-muted backdrop-blur transition hover:text-ink">
              <X className="h-4 w-4" />
            </button>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Small monogram badges for profile links — keeps the look restrained and brand-neutral. */
const MONO: Record<string, string> = {
  linkedin: 'in', github: 'gh', 'google scholar': 'GS', scholar: 'GS', researchgate: 'RG', orcid: 'iD', email: '@', twitter: 'X', x: 'X',
};
export function LinkBadge({ label }: { label: string }) {
  const m = MONO[label.toLowerCase()] || label.slice(0, 2);
  return (
    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-accent-soft font-mono text-[0.7rem] font-semibold text-accent">
      {m}
    </span>
  );
}
