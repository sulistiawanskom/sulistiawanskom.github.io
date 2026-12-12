import { build } from 'esbuild';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { portfolioProfiles } from '../src/data/portfolio-profiles.js';

await build({
  entryPoints: ['src/app.jsx'],
  bundle: true,
  minify: true,
  sourcemap: true,
  outfile: 'Asset/dist/app.js',
  loader: { '.jsx': 'jsx' },
  jsx: 'automatic',
  target: ['es2020'],
  define: { 'process.env.NODE_ENV': '"production"' },
});

console.log('Portfolio built: index.html + Asset/dist/app.js + Asset/dist/app.css');

const shell = await readFile('index.html', 'utf8');
await writeFile('.nojekyll', '');

function escapeAttribute(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function replaceMeta(html, selector, content) {
  const escapedContent = escapeAttribute(content);
  return html.replace(selector, (tag) => tag.replace(/content="[^"]*"/, `content="${escapedContent}"`));
}

for (const [profileId, profile] of Object.entries(portfolioProfiles)) {
  const url = `https://sulistiawan.web.id${profile.path}`;
  const description = profile.seo.description;
  const image = profile.seo.imageAlt;
  let page = shell.replace('<head>', '<head>\n    <base href="/" />')
    .replace(/<title>[^<]*<\/title>/, `<title>${escapeAttribute(profile.seo.title)}</title>`)
    .replace(/<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${url}" />`)
    .replace(/<meta property="og:url" content="[^"]*" \/>/, `<meta property="og:url" content="${url}" />`)
    .replace(/<h1>Sulistiawan — [^<]*<\/h1>/, `<h1>Sulistiawan — ${escapeAttribute(profile.name)}</h1>`);
  page = replaceMeta(page, /<meta\s+name="description"[^>]*content="[^"]*"[^>]*\/>/s, description);
  page = replaceMeta(page, /<meta\s+property="og:title"[^>]*content="[^"]*"[^>]*\/>/s, profile.seo.title);
  page = replaceMeta(page, /<meta\s+property="og:description"[^>]*content="[^"]*"[^>]*\/>/s, description);
  page = replaceMeta(page, /<meta\s+property="og:image:alt"[^>]*content="[^"]*"[^>]*\/>/s, image);
  page = replaceMeta(page, /<meta\s+name="twitter:title"[^>]*content="[^"]*"[^>]*\/>/s, profile.seo.title);
  page = replaceMeta(page, /<meta\s+name="twitter:description"[^>]*content="[^"]*"[^>]*\/>/s, description);
  page = replaceMeta(page, /<meta\s+name="twitter:image:alt"[^>]*content="[^"]*"[^>]*\/>/s, image);
  const routeDirectory = profileId === 'technical-va' ? 'technical-va' : 'full-stack';
  await mkdir(routeDirectory, { recursive: true });
  await writeFile(`${routeDirectory}/index.html`, page);
}

await writeFile(
  '404.html',
  `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="robots" content="noindex" />
    <meta name="theme-color" content="#14120f" />
    <base href="/" />
    <title>Page not found · Sulistiawan</title>
    <style>
      :root { color-scheme: dark; font-family: Arial, sans-serif; background: #14120f; color: #f3eee5; }
      body { display: grid; min-height: 100vh; place-items: center; margin: 0; padding: 24px; }
      main { width: min(100%, 560px); }
      p { color: #aea493; line-height: 1.7; }
      nav { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 24px; }
      a { padding: 12px 15px; border: 1px solid #756044; color: #f3eee5; text-decoration: none; }
      a:hover { border-color: #c8aa7d; color: #c8aa7d; }
    </style>
  </head>
  <body>
    <main>
      <p>404 · PAGE NOT FOUND</p>
      <h1>This page isn’t here.</h1>
      <p>Choose the portfolio profile you want to view, or return to the homepage.</p>
      <nav aria-label="Portfolio profiles">
        <a href="/">Home</a>
        <a href="/technical-va/">Technical VA / Operations</a>
        <a href="/full-stack/">Full Stack Developer</a>
      </nav>
    </main>
  </body>
</html>`,
);

console.log('Profile routes generated: /technical-va/ + /full-stack/');
