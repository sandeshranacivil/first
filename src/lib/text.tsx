import type { ReactNode } from 'react';
import { useContent } from './content';

/** Placeholders are written in square brackets, e.g. "[Add your results]". */
export const isPh = (s?: string) => !!s && /^\s*\[/.test(s);
const strip = (s: string) => s.trim().replace(/^\[/, '').replace(/\]$/, '');

export function useShowPh() {
  return useContent().site?.showPlaceholders !== false;
}

/** Hides list items whose key field is still a placeholder when placeholders are turned off. */
export function useVisible<T>(items: T[] | undefined, key: (t: T) => string | undefined): T[] {
  const show = useShowPh();
  return (items || []).filter((t) => show || !isPh(key(t)));
}

/**
 * Inline text: renders **bold**, [links](https://…) and [placeholders].
 * Placeholders are shown muted so nothing reads as a fact before it is filled in.
 */
export function T({ children, className = '' }: { children?: string; className?: string }) {
  if (!children) return null;
  if (!/[[*]/.test(children)) return <span className={className}>{children}</span>;
  const parts = children.split(/(\[[^\]]+\]\([^)\s]+\)|\*\*[^*]+\*\*|\[[^\]]*\])/).filter(Boolean);
  return (
    <span className={className}>
      {parts.map((part, i) => {
        const link = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
        if (link) {
          const external = /^https?:/.test(link[2]);
          return <a key={i} href={link[2]} {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
            className="font-medium text-accent underline decoration-accent/30 underline-offset-4 hover:decoration-accent">{link[1]}</a>;
        }
        if (/^\*\*[^*]+\*\*$/.test(part)) return <strong key={i} className="font-semibold text-ink">{part.slice(2, -2)}</strong>;
        if (/^\[[^\]]*\]$/.test(part)) return <span key={i} className="ph" title="Placeholder">{part.slice(1, -1)}</span>;
        return <span key={i}>{part}</span>;
      })}
    </span>
  );
}

function Blocks({ text }: { text: string }) {
  const blocks = text.split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);
  return (
    <>
      {blocks.map((b, i) => {
        const lines = b.split('\n');
        if (lines.every((l) => /^\s*[-•*]\s+/.test(l))) {
          return (
            <ul key={i} className="space-y-1.5">
              {lines.map((l, j) => (
                <li key={j} className="flex gap-3">
                  <span className="mt-[0.7em] h-1 w-1 shrink-0 rounded-full bg-accent/60" />
                  <T>{l.replace(/^\s*[-•*]\s+/, '')}</T>
                </li>
              ))}
            </ul>
          );
        }
        if (/^###\s+/.test(b)) return <h4 key={i} className="pt-1 font-semibold text-ink">{b.replace(/^###\s+/, '')}</h4>;
        return <p key={i}><T>{b.replace(/\n/g, ' ')}</T></p>;
      })}
    </>
  );
}

/** Paragraphs + "- " bullet lists. Bracketed blocks render as labelled placeholders. */
export function RichText({ text, className = '' }: { text?: string; className?: string }) {
  const show = useShowPh();
  if (!text) return null;
  const whole = text.trim();
  const parts: ReactNode[] = [];
  if (whole.startsWith('[') && whole.endsWith(']')) {
    if (!show) return null;
    parts.push(<PhBox key="ph" text={strip(whole)} />);
  } else {
    whole.split(/\n\s*\n/).forEach((b, i) => {
      if (isPh(b)) { if (show) parts.push(<PhBox key={i} text={strip(b)} />); }
      else parts.push(<Blocks key={i} text={b} />);
    });
  }
  if (!parts.length) return null;
  return <div className={`space-y-4 leading-relaxed ${className}`}>{parts}</div>;
}

function PhBox({ text }: { text: string }) {
  return (
    <div className="rounded-xl border border-dashed border-line bg-sunken/70 px-4 py-3 text-sm text-faint">
      <span className="mb-1.5 block font-mono text-[0.68rem] uppercase tracking-label text-faint/90">To be added</span>
      <div className="italic"><Blocks text={text} /></div>
    </div>
  );
}
