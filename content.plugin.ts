/**
 * Reads the Markdown files in /content at build time and exposes them to the
 * app as `virtual:content`. Nothing is parsed in the browser and no server is
 * needed — the whole site is static and deploys anywhere (Vercel, Netlify, …).
 *
 * In `npm run dev`, editing any file in /content reloads the page instantly.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { load as parseYaml } from 'js-yaml';
import type { Plugin } from 'vite';

const DIR = fileURLToPath(new URL('./content', import.meta.url));

type Obj = Record<string, unknown>;
const arr = <T = unknown>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : []);
// An unquoted "[Placeholder]" in YAML becomes a list — turn it back into the text that was meant.
const str = (v: unknown): string =>
  v === undefined || v === null ? '' : Array.isArray(v) ? `[${v.join(', ')}]` : String(v);

function read(rel: string): { data: Obj; body: string } {
  const file = path.join(DIR, rel);
  if (!fs.existsSync(file)) return { data: {}, body: '' };
  const raw = fs.readFileSync(file, 'utf8').replace(/^﻿/, '').replace(/\r\n?/g, '\n');
  const m = raw.match(/^---\n([\s\S]*?)\n---[ \t]*\n?([\s\S]*)$/);
  try {
    const data = m ? ((parseYaml(m[1]) as Obj) || {}) : {};
    // HTML comments (<!-- … -->) are notes for whoever edits the file; they never appear on the site.
    return { data, body: (m ? m[2] : raw).replace(/<!--[\s\S]*?-->/g, '').trim() };
  } catch (e) {
    throw new Error(`Could not read content/${rel}: ${(e as Error).message}\n` +
      'Tip: check indentation, and put text containing ":" or "#" inside quotes.');
  }
}

const slug = (s: string) => s.toLowerCase().replace(/[[\]]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** Splits a Markdown body into an intro and "## Heading" sections. */
function sections(body: string) {
  const parts = body.split(/^##[ \t]+(.+)$/m);
  const intro = parts[0].trim();
  const list: { id: string; title: string; body: string }[] = [];
  for (let i = 1; i < parts.length; i += 2) {
    const title = parts[i].trim();
    list.push({ id: slug(title) || `section-${list.length + 1}`, title, body: (parts[i + 1] || '').trim() });
  }
  return { intro, list };
}
const paragraphs = (text: string) => text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);

export function loadContent() {
  const site = read('site.md').data;
  const profile = read('profile.md').data;
  const about = read('about.md');
  const aboutParts = sections(about.body);
  const research = read('research.md');
  const projectsMeta = read('projects.md').data;
  const contact = read('contact.md');

  const projectDir = path.join(DIR, 'projects');
  const projectFiles = fs.existsSync(projectDir)
    ? fs.readdirSync(projectDir).filter((f) => f.endsWith('.md') && !f.startsWith('_')).sort()
    : [];
  const projects = projectFiles
    .map((f) => {
      const { data, body } = read(path.join('projects', f));
      if (data.hidden === true) return null;
      return {
        slug: str(data.slug) || f.replace(/\.md$/, '').replace(/^\d+[-_]/, ''),
        title: str(data.title),
        category: str(data.category),
        year: str(data.year),
        summary: str(data.summary),
        description: body,
        tools: arr<string>(data.tools).map(str),
        thumbnail: str(data.thumbnail),
        links: arr<Obj>(data.links).map((l) => ({ label: str(l.label), url: str(l.url) })),
      };
    })
    .filter(Boolean);

  return {
    builtAt: new Date().toISOString(),
    site: {
      title: str(site.title), description: str(site.description), url: str(site.url),
      keywords: arr(site.keywords).length ? arr(site.keywords).join(', ') : str(site.keywords),
      showPlaceholders: site.showPlaceholders !== false,
    },
    profile: {
      name: str(profile.name), degreeLabel: str(profile.degreeLabel), tagline: str(profile.tagline),
      headline: str(profile.headline), intro: str(profile.intro), roles: arr<string>(profile.roles).map(str),
      cardItems: arr<Obj>(profile.cardItems).map((c) => ({ icon: str(c.icon), title: str(c.title), sub: str(c.sub) })),
      location: str(profile.location), email: str(profile.email), phone: str(profile.phone),
      languages: str(profile.languages), avatar: str(profile.photo), cvUrl: str(profile.cv),
      availability: str(profile.availability),
    },
    highlights: arr<Obj>(about.data.highlights).map((h) => ({ value: str(h.value), label: str(h.label), sub: str(h.sub) })),
    interests: arr<string>(about.data.interests).map(str),
    about: { bio: paragraphs(aboutParts.intro), details: aboutParts.list.map(({ title, body }) => ({ title, body })) },
    research: {
      eyebrow: str(research.data.eyebrow), title: str(research.data.title), summary: str(research.data.summary),
      status: str(research.data.status), topics: arr<string>(research.data.topics).map(str),
      tools: arr<string>(research.data.tools).map(str), sections: sections(research.body).list,
      figures: arr<Obj>(research.data.figures).map((f) => ({ src: str(f.image), caption: str(f.caption) })),
      documents: arr<Obj>(research.data.documents).map((d) => ({ label: str(d.label), url: str(d.url) })),
    },
    projectCategories: arr<string>(projectsMeta.categories).map(str),
    projects,
    experience: arr<Obj>(read('experience.md').data.roles).map((e) => ({
      role: str(e.role), org: str(e.organisation ?? e.org), location: str(e.location), period: str(e.period),
      type: str(e.type), summary: str(e.summary), responsibilities: arr<string>(e.responsibilities).map(str),
      skills: arr<string>(e.skills).map(str), achievements: arr<string>(e.achievements).map(str),
    })),
    skills: arr<Obj>(read('skills.md').data.groups).map((g) => ({
      category: str(g.category), description: str(g.description),
      items: arr<unknown>(g.items).map((i) => typeof i === 'string'
        ? { name: i, level: '', note: '' }
        : { name: str((i as Obj).name), level: str((i as Obj).level), note: str((i as Obj).note) }),
    })),
    education: arr<Obj>(read('education.md').data.entries).map((e) => ({
      type: str(e.type), title: str(e.title), institution: str(e.institution), period: str(e.period), detail: str(e.detail),
    })),
    publications: arr<Obj>(read('publications.md').data.items).map((p) => ({
      type: str(p.type), title: str(p.title), authors: str(p.authors), venue: str(p.venue),
      year: str(p.year), status: str(p.status), url: str(p.url),
    })),
    contact: {
      heading: str(contact.data.heading), note: contact.body,
      links: arr<Obj>(contact.data.links).map((l) => ({ label: str(l.label), url: str(l.url) })),
    },
  };
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));

export default function contentPlugin(): Plugin {
  const id = 'virtual:content';
  const resolved = '\0' + id;
  return {
    name: 'portfolio-content',
    resolveId: (i) => (i === id ? resolved : undefined),
    load(i) {
      if (i !== resolved) return;
      return `export default ${JSON.stringify(loadContent())};`;
    },
    configureServer(server) {
      server.watcher.add(DIR);
      server.watcher.on('all', (_event, file) => {
        if (!path.resolve(file).startsWith(DIR)) return;
        const mod = server.moduleGraph.getModuleById(resolved);
        if (mod) server.moduleGraph.invalidateModule(mod);
        server.ws.send({ type: 'full-reload' });
      });
    },
    transformIndexHtml(html) {
      const { site, profile } = loadContent();
      return html
        .replaceAll('__SITE_TITLE__', esc(site.title || profile.name))
        .replaceAll('__SITE_DESCRIPTION__', esc(site.description || profile.intro))
        .replaceAll('__SITE_KEYWORDS__', esc(site.keywords))
        .replaceAll('__SITE_URL__', esc(site.url))
        .replaceAll('__SITE_AUTHOR__', esc(profile.name));
    },
  };
}
