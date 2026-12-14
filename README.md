# Sandesh Rana — Portfolio Website

The personal website of Sandesh Rana, Civil Engineer and CFD researcher.

It's **one project with a React front end and a Node.js back end**, deployed together on Vercel. There's no separate server to host, no database and no admin panel.

- **Front end (React):** everything you read on the site is written in plain Markdown files in the [`content/`](content) folder. To change the site, edit a file and push to GitHub, and Vercel rebuilds it automatically.
- **Back end (Node.js):** [`api/contact.js`](api/contact.js) receives contact-form messages, checks them and emails them to Sandesh using Nodemailer. On Vercel it runs as a serverless function. Locally it runs inside `npm run dev`.

**Built with:** React 19 · TypeScript · Vite · Tailwind CSS · Framer Motion · Lucide icons · Node.js · Nodemailer

---

## Run it on your computer

You need **Node.js 20 or newer**. Check with `node -v`.

```bash
npm install
npm run dev
```

Open http://localhost:5173. This one command runs both the React site and the Node.js API. While it's running, the page **reloads by itself** every time you save a file in `content/`.

To test the contact form locally, copy `.env.example` to `.env` and fill it in (see [Contact form](#contact-form)). Without it, the site works normally and shows an "Email me" button instead of the form.

Other commands:

| Command | What it does |
|---|---|
| `npm run build` | Builds the finished site into `dist/` (this is what Vercel runs) |
| `npm run preview` | Serves the built site and the API at http://localhost:4173 to check them before deploying |

---

## Deploy on Vercel

1. **Put the project on GitHub.** Run these in this folder:
   ```bash
   git init
   git add .
   git commit -m "Portfolio website"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/sandesh-rana-portfolio.git
   git push -u origin main
   ```
   (Create the empty repository on github.com first, without a README.)
2. Go to **vercel.com → Add New… → Project** and import the repository.
3. Vercel detects **Vite** on its own, and `vercel.json` already sets the build command and output folder. Leave the settings as they are.
4. Open **Environment Variables** and add the email settings from [Contact form](#contact-form): `CONTACT_TO`, `SMTP_USER`, `SMTP_PASS`, plus `SMTP_HOST` and `SMTP_PORT` if you're not using Gmail. Then click **Deploy**. Vercel turns `api/contact.js` into a Node.js function by itself.
5. When it's live, copy the address (for example `https://sandesh-rana.vercel.app`) into `url:` in `content/site.md`, then commit and push.

**Updating the site later:** edit files in `content/`, then run:
```bash
git add .
git commit -m "Update content"
git push
```
Vercel redeploys within about a minute.

**Using your own domain:** in Vercel, open the project → **Settings → Domains**, add the domain, and follow the DNS instructions.

---

## Editing the content

```
content/
├── site.md            Page title, search-engine description, keywords, site address, placeholder switch
├── profile.md         Name, hero headline & intro, photo, CV, email, location, profile-card rows
├── about.md           Bio (the text), expandable "## sections", interests, highlights strip
├── research.md        Thesis details, topics, figures, documents + "## sections" of the write-up
├── projects.md        Project categories (the filter tabs)
├── projects/          One file per project — 01-…, 02-… set the order
├── experience.md      Professional timeline
├── skills.md          Skill groups and optional levels
├── education.md       Degrees, registration, certifications
├── publications.md    Papers, thesis, reports, datasets
└── contact.md         Contact heading & text, LinkedIn/GitHub/Scholar/ResearchGate links, contact form
```

Each file has two parts:

```markdown
---
title: "Settings between the --- lines"        ← short values and lists (YAML)
tools: [OpenFOAM, Python]
---

Normal text goes below. Leave a blank line between paragraphs.

## A heading like this starts a new section

- Lines starting with "- " become a bullet list
- **Bold text** and [links](https://example.com) work too
```

### Rules for the part between `---` lines

- Put text in **"double quotes"**, especially text containing `:` `#` or starting with `[`.
- **Indentation matters.** Use spaces, not tabs, and line items up exactly like the examples already in the files.
- A line starting with `#` is a comment for you. It never appears on the site.
- If you make a mistake, `npm run dev` and `npm run build` stop with a message naming the file and line.

### Placeholders

Text in `[square brackets]`, for example `"[Add your results]"`, shows on the site in grey italics marked **"To be added"**, so nothing pretends to be a real fact before it's filled in. Once the real content is in, set `showPlaceholders: false` in `content/site.md`. Every item whose title is still a placeholder is then hidden from visitors.

### Common tasks

| I want to… | Do this |
|---|---|
| **Add the profile photo** | Save a square photo as `public/photo.jpg`. Until it exists, the card shows "SR". |
| **Add the CV** | Put the PDF in `public/`, e.g. `public/Sandesh-Rana-CV.pdf`, and set `cv: "/Sandesh-Rana-CV.pdf"` in `content/profile.md`. The Download / Preview CV buttons then appear. |
| **Add LinkedIn** | Set the LinkedIn `url:` in `content/contact.md`. It appears under the email on the profile card and in the Contact section. |
| **Add a project** | Copy a file in `content/projects/`, rename it (e.g. `06-bridge-design.md`), and edit it. `category` must match one in `content/projects.md`. Add `hidden: true` to hide a project without deleting it. |
| **Add project images or research figures** | Put images in `public/projects/` or `public/research/` and reference them as `"/projects/name.jpg"`. Leave a thumbnail empty to get a line drawing for the project's category. |
| **Add a job** | Copy a block in `content/experience.md`, from `- role:` to the end of that entry. |
| **Fill in the research write-up** | Edit the `## sections` in `content/research.md`. Replace the `[...]` text with the real content. |

---

## Contact form

The form posts to the Node.js API at `/api/contact`, which validates the message and emails it with **Nodemailer**. The sender's address is set as *Reply-To*, so Sandesh can reply straight from his inbox. The API also includes a hidden anti-spam field and a limit of 5 messages per hour per visitor. Every error is shown clearly on the page.

**Setting it up with Gmail:**

1. On the Google account that will send the mail, turn on **2-Step Verification**.
2. Go to **Google Account → Security → App passwords**, create one (name it "Portfolio") and copy the 16-character password.
3. Set these environment variables. Use a `.env` file for local testing (copy `.env.example`), and **Vercel → Project → Settings → Environment Variables** for the live site:

   | Name | Value |
   |---|---|
   | `CONTACT_TO` | Where messages should arrive, e.g. `sandesh.rana.civil@gmail.com` |
   | `SMTP_USER` | The Gmail address that sends them |
   | `SMTP_PASS` | The 16-character App Password, **not** the normal Gmail password |
   | `SMTP_HOST`, `SMTP_PORT` | Only needed for other providers. The defaults are `smtp.gmail.com` and `465` |

4. On Vercel, **redeploy** after adding the variables (Deployments → ⋯ → Redeploy).

Until those variables are set, the API reports that email isn't configured, and the Contact section shows an **"Email me"** button instead of the form, so visitors never fill in a form that goes nowhere. Never commit `.env`. It's already in `.gitignore`.

---

## Project structure

```
├── content/               ← all the text (edit these)
├── api/
│   └── contact.js         ← Node.js API: contact form → email (Vercel serverless function)
├── public/                ← photo, CV, images, favicon (served as-is)
├── src/
│   ├── components/        Navbar, profile card, vortex animation, illustrations, UI pieces
│   ├── sections/          Hero, About, Research, Projects, Experience, Skills, Education, Publications, Contact
│   ├── pages/             Home page and the /research page
│   ├── lib/               Content access, theme (dark/light), Markdown & placeholder rendering
│   └── index.css          Colours (CSS variables for light and dark)
├── content.plugin.ts      Turns content/*.md into data at build time + fills in SEO tags
├── api.plugin.ts          Runs the /api functions during npm run dev / preview
├── .env.example           Email settings template for the contact form
├── vercel.json            Vercel build settings + routing for /research
└── index.html
```

**Changing the colours:** edit the CSS variables in `src/index.css`. `:root` is the light theme and `.dark` is the dark theme. The navy accent is `--accent` and `--btn`.

## Features

- Responsive layout for desktop, tablet and mobile, plus a dark/light theme that remembers the visitor's choice
- Animated Kármán vortex street in the hero (with reduced motion respected)
- Project gallery with category filters and detail pop-ups that have shareable links (`/?project=slug`)
- Dedicated `/research` reading page with a sticky table of contents
- Expandable bio details, experience timeline and research sections
- SEO title, description and Open Graph tags generated from `content/site.md`
- Contact form backed by a Node.js API (Nodemailer) with validation, spam protection and rate limiting
- No server to maintain: static pages on Vercel's CDN plus one serverless Node.js function
