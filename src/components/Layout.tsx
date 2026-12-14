import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUp, Download, Mail, Menu, Moon, Sun, X } from 'lucide-react';
import { useTheme } from '../lib/theme';
import { useContent } from '../lib/content';

export const NAV = [
  { id: 'about', label: 'About' },
  { id: 'research', label: 'Research' },
  { id: 'projects', label: 'Projects' },
  { id: 'experience', label: 'Experience' },
  { id: 'contact', label: 'Contact' },
];

function useScrollSpy(ids: string[], enabled: boolean) {
  const [active, setActive] = useState('');
  useEffect(() => {
    if (!enabled) return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-35% 0px -60% 0px' },
    );
    ids.forEach((id) => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, [ids, enabled]);
  return active;
}

/** Shows "Download CV" once a CV is uploaded; until then falls back to a contact link. */
export function CvButton({ className = 'btn-primary', label = 'Download CV' }: { className?: string; label?: string }) {
  const { profile } = useContent();
  const { pathname } = useLocation();
  if (!profile.cvUrl) {
    return <a className={className} href={pathname === '/' ? '#contact' : '/#contact'}><Mail className="h-4 w-4" /> Contact me</a>;
  }
  return (
    <a className={className} href={profile.cvUrl} download target="_blank" rel="noreferrer">
      <Download className="h-4 w-4" /> {label}
    </a>
  );
}

export function ThemeToggle() {
  const { theme, toggle } = useTheme();
  return (
    <button onClick={toggle} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
      className="grid h-10 w-10 place-items-center rounded-lg text-muted transition hover:bg-accent-soft hover:text-accent">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={theme} initial={{ rotate: -60, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 60, opacity: 0 }} transition={{ duration: 0.2 }}>
          {theme === 'dark' ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}

export function Navbar() {
  const { profile } = useContent();
  const { pathname } = useLocation();
  const home = pathname === '/';
  const active = useScrollSpy(NAV.map((n) => n.id), home);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on(); window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  useEffect(() => setOpen(false), [pathname]);

  const current = pathname.startsWith('/research') ? 'research' : active;
  const href = (id: string) => (home ? `#${id}` : `/#${id}`);

  return (
    <header className={`sticky top-0 z-40 border-b transition-colors duration-300 ${scrolled || open ? 'border-line bg-surface/85 backdrop-blur-md' : 'border-transparent bg-surface/0'}`}>
      <div className="container flex h-[72px] items-center justify-between gap-6">
        <Link to="/" className="text-[1.3rem] font-semibold tracking-tight text-accent">{profile.name}</Link>
        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {NAV.map((n) => (
            <a key={n.id} href={href(n.id)}
              className={`relative px-3.5 py-6 text-[0.8rem] font-semibold uppercase tracking-label transition-colors lg:px-5 ${current === n.id ? 'text-accent' : 'text-faint hover:text-ink'}`}>
              {n.label}
              {current === n.id && <motion.span layoutId="nav-underline" className="absolute inset-x-3.5 -bottom-px h-[2px] rounded-full bg-accent lg:inset-x-5" />}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-1.5">
          <ThemeToggle />
          <CvButton className="btn-primary hidden sm:inline-flex" />
          <button className="grid h-10 w-10 place-items-center rounded-lg text-muted hover:bg-accent-soft md:hidden"
            aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav aria-label="Mobile" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-line md:hidden">
            <div className="container flex flex-col py-3">
              {NAV.map((n) => (
                <a key={n.id} href={href(n.id)} onClick={() => setOpen(false)}
                  className={`py-3 text-sm font-semibold uppercase tracking-label ${current === n.id ? 'text-accent' : 'text-muted'}`}>{n.label}</a>
              ))}
              <CvButton className="btn-primary mt-2 sm:hidden" />
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

export function BackToTop() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const on = () => setShow(window.scrollY > 900);
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  return (
    <AnimatePresence>
      {show && (
        <motion.button initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }}
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="Back to top"
          className="fixed bottom-6 right-6 z-30 grid h-11 w-11 place-items-center rounded-full border border-line bg-surface text-accent shadow-card transition hover:-translate-y-0.5">
          <ArrowUp className="h-4 w-4" />
        </motion.button>
      )}
    </AnimatePresence>
  );
}

export function Footer() {
  const { profile, builtAt } = useContent();
  return (
    <footer className="mt-24 border-t border-line">
      <div className="container flex flex-col gap-2 py-8 text-sm text-faint sm:flex-row sm:items-center sm:justify-between">
        <p>© {new Date().getFullYear()} {profile.name}. All rights reserved.</p>
        {builtAt && <p className="font-mono text-xs">Last updated {new Date(builtAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}</p>}
      </div>
    </footer>
  );
}
