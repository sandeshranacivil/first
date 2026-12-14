import { useState } from 'react';
import { ArrowUpRight, BadgeCheck, Building2, Check, Copy, Download, FileText, GraduationCap, Mail, MapPin, Phone, Waves, Globe, FlaskConical } from 'lucide-react';
import { useContent } from '../lib/content';
import { isPh, T, useShowPh } from '../lib/text';
import { LinkBadge } from './ui';

const ICONS: Record<string, typeof Waves> = {
  badge: BadgeCheck, waves: Waves, building: Building2, education: GraduationCap, research: FlaskConical, globe: Globe,
};

function Row({ icon: Icon, children }: { icon: typeof Waves; children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-3.5">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-sunken text-muted ring-1 ring-line">
        <Icon className="h-4 w-4" />
      </span>
      <div className="min-w-0 pt-1.5 text-sm leading-snug">{children}</div>
    </li>
  );
}

export default function ProfileCard() {
  const { profile, contact } = useContent();
  const showPh = useShowPh();
  const [copied, setCopied] = useState(false);
  const [photoFailed, setPhotoFailed] = useState(false);
  const initials = profile.name.split(/\s+/).map((s) => s[0]).join('').slice(0, 2);
  const linkedin = (contact.links || []).find((l) => l.label.toLowerCase() === 'linkedin' && l.url);
  const links = (contact.links || []).filter((l) => l.url && l !== linkedin);
  const emailOk = profile.email && !isPh(profile.email);

  const copy = async () => {
    try { await navigator.clipboard.writeText(profile.email); setCopied(true); setTimeout(() => setCopied(false), 1600); } catch { /* clipboard blocked */ }
  };

  return (
    <aside className="card overflow-hidden" aria-label="Profile">
      <div className="grid-bg relative h-[4.5rem] bg-[rgb(11_45_107)] dark:bg-[rgb(20_44_92)]" />
      <div className="relative z-10 -mt-14 flex flex-col items-center px-6 text-center sm:px-8">
        <div className="h-28 w-28 overflow-hidden rounded-full bg-surface p-1.5 shadow-card ring-1 ring-line">
          {profile.avatar && !photoFailed ? (
            <img src={profile.avatar} alt={profile.name} onError={() => setPhotoFailed(true)} className="h-full w-full rounded-full object-cover" />
          ) : (
            <div className="grid h-full w-full place-items-center rounded-full bg-accent-soft text-3xl font-semibold tracking-tight text-accent">{initials}</div>
          )}
        </div>
        <p className="label mt-5">{profile.degreeLabel}</p>
        <p className="mt-1.5 text-[1.75rem] font-semibold tracking-tight">{profile.name}</p>
        <p className="mt-1.5 font-mono text-xs text-muted">{profile.tagline}</p>
      </div>

      <div className="mx-6 my-6 h-px bg-line sm:mx-8" />

      <ul className="space-y-4 px-6 sm:px-8">
        {profile.cardItems.map((c, i) => (
          <Row key={i} icon={ICONS[c.icon] || BadgeCheck}>
            <p className="font-medium text-ink">{c.title}</p>
            <p className="text-muted">{c.sub}</p>
          </Row>
        ))}
        {(emailOk || showPh) && profile.email && (
          <Row icon={Mail}>
            {emailOk ? (
              <>
                <a href={`mailto:${profile.email}`} className="break-all font-medium text-ink underline decoration-line underline-offset-4 hover:decoration-accent">{profile.email}</a>
                <button onClick={copy} className="mt-0.5 flex items-center gap-1 text-xs text-faint hover:text-accent">
                  {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />} {copied ? 'Copied' : 'Copy email'}
                </button>
              </>
            ) : <T>{profile.email}</T>}
          </Row>
        )}
        {linkedin && (
          <li className="flex items-start gap-3.5">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-sunken font-mono text-[0.72rem] font-semibold text-muted ring-1 ring-line">in</span>
            <div className="min-w-0 pt-1.5 text-sm leading-snug">
              <a href={linkedin.url} target="_blank" rel="noreferrer"
                className="break-all font-medium text-ink underline decoration-line underline-offset-4 hover:decoration-accent">
                {linkedin.url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')}
              </a>
            </div>
          </li>
        )}
        {profile.phone && <Row icon={Phone}><span className="font-mono text-ink">{profile.phone}</span></Row>}
        {profile.location && <Row icon={MapPin}><span className="text-ink">{profile.location}</span></Row>}
        {profile.languages && <Row icon={Globe}><span className="text-ink">{profile.languages}</span></Row>}
      </ul>

      {links.length > 0 && (
        <>
          <div className="mx-6 my-6 h-px bg-line sm:mx-8" />
          <ul className="grid grid-cols-2 gap-3 px-6 sm:px-8">
            {links.map((l) => (
              <li key={l.label}>
                <a href={l.url} target="_blank" rel="noreferrer" className="group flex items-center gap-2.5 text-sm font-medium text-ink">
                  <LinkBadge label={l.label} />
                  <span className="truncate group-hover:text-accent">{l.label}</span>
                  <ArrowUpRight className="h-3 w-3 shrink-0 text-faint group-hover:text-accent" />
                </a>
              </li>
            ))}
          </ul>
        </>
      )}

      <div className="mx-6 my-6 h-px bg-line sm:mx-8" />
      <div className="space-y-3 px-6 pb-6 sm:px-8 sm:pb-8">
        {profile.cvUrl ? (
          <>
            <a href={profile.cvUrl} target="_blank" rel="noreferrer" className="btn-primary w-full justify-between py-3">
              Preview Curriculum Vitae <FileText className="h-4 w-4" />
            </a>
            <a href={profile.cvUrl} download className="btn-ghost w-full justify-between py-3">
              Download CV (PDF) <Download className="h-4 w-4" />
            </a>
          </>
        ) : (
          <p className="rounded-lg border border-dashed border-line px-4 py-3 text-center text-xs text-faint">CV will be available here soon.</p>
        )}
      </div>
    </aside>
  );
}
