# Sulistiawan — Professional Portfolio

Two focused portfolio experiences for **Sulistiawan**: Technical VA / Operations and Full Stack Developer. Each profile has its own projects, resume, search metadata, and share-preview tags.

**Live:** [sulistiawan.web.id](https://sulistiawan.web.id) · [Technical VA / Operations](https://sulistiawan.web.id/technical-va/) · [Full Stack Developer](https://sulistiawan.web.id/full-stack/)

## Highlights

- Separate career paths with profile-specific summaries, selected work, experience, skills, and DOCX resumes.
- Project case studies labeled as production, internal, concept, or interactive demo.
- A Technical VA support-scope section covering workspace administration, web operations, documentation, and workflow support.
- Technical notes for selected projects covering architecture, decisions, limitations, and personal contribution.
- Reported project metrics are labeled with a disclosure when the measurement baseline or method is not published.
- English and Indonesian content, responsive layout, reduced-motion support, and dark/light themes.
- Reviewable Firebase and API implementation excerpts linked to their source files.
- Editable bilingual DOCX archive of Challenge, Approach, and Value & Impact for all 17 projects.
- Static Open Graph and Twitter metadata for both profile routes, using the 1200 × 630 social cover.
- Copy-ready README and repository About descriptions in [`repository-readmes/`](./repository-readmes/).

## Technology

- React 19, JavaScript, and Framer Motion
- esbuild for the static browser bundle
- CSS custom properties and responsive CSS
- Node.js scripts for building, local preview, and data checks
- GitHub Pages for static hosting
- Firebase and Cloudinary for backend

## Project layout

```text
src/
  app.jsx
  data/
    portfolio-profiles.js
    projects.json
    site-content.js
    implementation-samples.js
scripts/
  build.mjs
  dev.mjs
  check.mjs
  generate-case-study-docx.mjs
  create-case-study-docx.py
Asset/
  img/
  documents/
repository-readmes/
  <owner-repository>/
    README.md
    ABOUT.txt
```

The optional `server/` directory contains a separate Node.js health endpoint and server-side Cloudinary helpers. GitHub Pages serves the portfolio frontend only; it does not run that backend.

## Run locally

Requirements: Node.js and npm.

```powershell
npm install
npm run build
npm run preview
```

`npm run dev` rebuilds assets first. `npm run preview` serves the last completed build without rewriting files, which is useful when browser tabs have the generated bundle open.

Open [http://localhost:4173](http://localhost:4173), [http://localhost:4173/technical-va/](http://localhost:4173/technical-va/), or [http://localhost:4173/full-stack/](http://localhost:4173/full-stack/).

## Validate

```powershell
npm run check
npm run test:cloudinary
```

`npm run build` emits the optimized bundle, `.nojekyll`, a branded `404.html`, and static route shells for both profiles. The language switch updates page metadata client-side; social crawlers receive the English route metadata directly from each generated HTML file.

## Publish to GitHub Pages

The GitHub Pages source for this repository should be the repository root on the publishing branch. Before publishing, run `npm run build` and include the generated `Asset/dist/` bundle, `technical-va/index.html`, `full-stack/index.html`, `.nojekyll`, and `404.html` in the same deployment. Then verify both profile URLs directly after the Pages deployment finishes:

- `https://sulistiawan.web.id/technical-va/`
- `https://sulistiawan.web.id/full-stack/`

The local build creates these files but does not publish or commit them.

## Editable case-study archive

The bilingual project narratives are compiled from the portfolio data into
[`Asset/documents/Portfolio-Case-Studies-EN-ID.docx`](./Asset/documents/Portfolio-Case-Studies-EN-ID.docx).
To regenerate the document, use Node.js, Python, and `python-docx`:

```powershell
npm run docs:case-studies
```

## Contact

- Portfolio: [sulistiawan.web.id](https://sulistiawan.web.id)
- LinkedIn: [linkedin.com/in/wansulistiawan](https://www.linkedin.com/in/wansulistiawan)
- Email: [me@sulistiawan.web.id](mailto:me@sulistiawan.web.id)
- Whatsapp : [@wansulistiawan](https://wa.me/6285261804096)
