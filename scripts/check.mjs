import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createProjectFilter } from '../src/project-search.js';
import { implementationSamples } from '../src/data/implementation-samples.js';
import { portfolioProfiles, resolvePortfolioProfile } from '../src/data/portfolio-profiles.js';
import { localizeProject, siteContent } from '../src/data/site-content.js';

const projects = JSON.parse(await readFile('src/data/projects.json', 'utf8'));
const app = await readFile('src/app.jsx', 'utf8');
const index = await readFile('index.html', 'utf8');
const buildScript = await readFile('scripts/build.mjs', 'utf8');
const devScript = await readFile('scripts/dev.mjs', 'utf8');
const styles = await readFile('src/styles.css', 'utf8');
const customDomain = (await readFile('CNAME', 'utf8')).trim();
const game = await readFile('game.html', 'utf8');
const filterProjects = createProjectFilter(projects);

assert.equal(customDomain, 'sulistiawan.web.id');
assert.equal(projects.length, 17, 'All public case studies and the playable project must remain available.');
assert(projects.every((project) =>
  project.title && project.category && project.kind && project.description && project.image && project.alt &&
  project.features.length && project.links.length &&
  project.caseStudy.challenge && project.caseStudy.approach && project.caseStudy.outcome,
));
assert.deepEqual(
  new Set(projects.map(({ kind }) => kind)),
  new Set(['production', 'internal', 'interactiveDemo']),
);
await Promise.all(
  projects.map(({ image }) => access(resolve(image.replace(/^\.\//, '')))),
);

const pixelNinja = projects.find(({ title }) => title === 'Pixel Ninja: The Last Seal');
assert.equal(pixelNinja.kind, 'interactiveDemo');
assert.equal(pixelNinja.number, '01.3');
assert(pixelNinja.links.some(({ url }) => url === './game.html'));
assert(!app.includes('game-section'), 'Pixel Ninja must be in the project archive, not a standalone section.');
assert.match(app, /project\.number \|\| String\(index \+ 1\)/);

const expectedProjectRepos = [
  'https://github.com/laundryqu/laundryqu.github.io',
  'https://github.com/wansulistiawan/markaz',
  'https://github.com/sisfoabm/sisfoabm.github.io',
  'https://github.com/markazyatim/markazyatim.github.io',
  'https://github.com/mtsabm/mtsabm.github.io',
  'https://github.com/photoboothku/photoboothku.github.io',
  'https://github.com/s-jek/s-jek.github.io',
];
const repoLinks = new Set(projects.flatMap(({ links }) =>
  links.map(({ url }) => url).filter((url) => url.startsWith('https://github.com/')),
));
for (const repo of expectedProjectRepos) assert(repoLinks.has(repo), `Missing project repository: ${repo}`);

for (const title of [
  'MarkazYatim.my.id',
  'Laundry QU POS & Alur Operasional',
  'Photoboothku StudioPro Cetak Foto',
]) {
  const project = projects.find((item) => item.title === title);
  assert(project.technical?.en?.architecture && project.technical?.id?.architecture);
  assert(project.technical.en.decisions && project.technical.en.limitations && project.technical.en.contribution);
  assert(project.technical.id.decisions && project.technical.id.limitations && project.technical.id.contribution);
}

for (const [profileId, profile] of Object.entries(portfolioProfiles)) {
  assert.equal(resolvePortfolioProfile(profile.path), profileId);
  assert(profile.seo.title && profile.seo.description && profile.seo.imageAlt);
  assert(profile.featuredProjectTitles.length === 3);
  assert(profile.cvFiles.en.href.endsWith('.docx'));
  assert(profile.cvFiles.id.href.endsWith('.docx'));
  await Promise.all([
    access(resolve(profile.cvFiles.en.href.replace(/^\.\//, ''))),
    access(resolve(profile.cvFiles.id.href.replace(/^\.\//, ''))),
  ]);
  if (profile.projectTitles) {
    assert(profile.projectTitles.every((title) => projects.some((project) => project.title === title)));
  }
  assert.equal(
    projects.filter((project) => !profile.projectTitles || profile.projectTitles.includes(project.title)).length,
    projects.length,
    `${profileId} must retain every portfolio project.`,
  );
  assert.equal(Object.keys(profile.projectRoles).length, projects.length);
}
assert.equal(
  portfolioProfiles['technical-va'].featuredProjectTitles.join('|'),
  [
    'MarkazYatim.my.id',
    'WAWANCELLCOMP — Offline-First POS & Inventory',
    'Laundry QU — Portal Pelanggan',
  ].join('|'),
);
for (const title of portfolioProfiles['technical-va'].featuredProjectTitles) {
  const override = portfolioProfiles['technical-va'].caseStudyOverrides[title];
  assert(override?.en?.challenge && override.en.approach && override.en.outcome);
  assert(override?.id?.challenge && override.id.approach && override.id.outcome);
}
assert.equal(resolvePortfolioProfile('/full-stack/'), 'full-stack');
assert.equal(resolvePortfolioProfile('/technical-va/'), 'technical-va');
assert.equal(portfolioProfiles['technical-va'].cvFiles.en.profile, 'technicalVirtualAssistant');
assert.equal(portfolioProfiles['full-stack'].cvFiles.en.profile, 'fullStackDeveloper');
assert.equal(
  portfolioProfiles['full-stack'].cvFiles.en.href,
  './Asset/documents/Sulistiawan_ATS_Resume_FullStack_Developer_EN-v1.docx',
);
assert.equal(
  portfolioProfiles['full-stack'].cvFiles.id.href,
  './Asset/documents/Sulistiawan_Terjemahan_Resume_TechVA_dan_FSD_ID.docx',
);
assert(portfolioProfiles['full-stack'].content.en.skills.includes('REST APIs · JSON · Webhooks'));
assert(portfolioProfiles['full-stack'].content.id.skills.includes('REST API · JSON · Webhook'));
const fullStackWorkMode = portfolioProfiles['full-stack'].content.en.experience.find(
  ({ company }) => company === 'WAWANCELLCOMP',
).workMode;
const fullStackWorkModeId = portfolioProfiles['full-stack'].content.id.experience.find(
  ({ company }) => company === 'WAWANCELLCOMP',
).workMode;
assert.equal(fullStackWorkMode, 'Async remote advisory (<2 hrs/wk, non-overlapping)');
assert.equal(fullStackWorkModeId, 'Advisory teknis async jarak jauh (<2 jam/minggu, tanpa overlap)');
for (const title of [
  'Portal Operasional & Evaluasi Lintas Divisi',
  'RESTful API Gateway & Authentication Service',
  'Sistem Akademik & Arsip Digital',
  'Dashboard Monitoring Program & KPI',
]) {
  const role = portfolioProfiles['full-stack'].projectRoles[title];
  assert.doesNotMatch(`${role.en} ${role.id}`, /concept|konsep/i);
}
for (const [title, stack] of [
  ['RESTful API Gateway & Authentication Service', /Node\.js|JWT/],
  ['Sistem Akademik & Arsip Digital', /Laravel|MySQL/],
  ['Dashboard Monitoring Program & KPI', /React/],
]) {
  const project = projects.find((item) => item.title === title);
  assert.equal(project.kind, 'internal');
  assert.match(project.caseStudy.outcome, /digunakan aktif/i);
  const english = localizeProject(project, 'en');
  const englishContent = `${english.title} ${english.description} ${english.features.join(' ')} ${english.caseStudy.outcome}`;
  assert.match(englishContent, stack);
  assert.match(english.caseStudy.outcome, /actively used/i);
  assert.doesNotMatch(englishContent, /concept/i);
}
const markazCaseStudy = projects.find(({ title }) => title === 'MarkazYatim.my.id');
for (const language of ['en', 'id']) {
  assert(localizeProject(markazCaseStudy, language).technical.architecture);
}

assert.equal(
  siteContent.en.experience.find(({ company }) => company === 'WAWANCELLCOMP').workMode,
  'Async Technical Advisor (<2 hrs/wk, Non-Overlapping)',
);
assert.equal(
  siteContent.id.experience.find(({ company }) => company === 'WAWANCELLCOMP').workMode,
  'Advisory Teknis Async (<2 jam/minggu, tanpa overlap)',
);
for (const language of ['en', 'id']) {
  const highlights = siteContent[language].experience
    .map(({ highlights }) => highlights.join(' '))
    .join(' ');
  assert.doesNotMatch(highlights, /baseline|not published here|belum dipublikasikan di sini/i);
}
const projectActivity2026 = siteContent.en.experience
  .find(({ company }) => company === 'WAWANCELLCOMP').highlights.join(' ');
for (const projectName of ['Laundry QU', 'WAWANCELLCOMP', 'Photoboothku']) {
  assert(projectActivity2026.includes(projectName));
}

for (const language of ['en', 'id']) {
  const milestones = siteContent[language].milestones;
  assert.equal(milestones.length, 9);
  assert(milestones.every(({ year, tableDate, durationMonths, timelineTitle }) =>
    /^\d{4}$/.test(year) && tableDate && durationMonths > 0 && timelineTitle,
  ));
  assert.equal(new Set(milestones.filter(({ year }) => year === '2020').map(({ year }) => year)).size, 1);
  assert.equal(milestones.find(({ tableDate }) => tableDate.includes('2012')).durationMonths, 36);
  assert.equal(milestones.find(({ tableDate }) => tableDate.includes('2012')).durationNote, language === 'en' ? '6 semesters' : '6 semester');
  assert.equal(milestones.find(({ year }) => year === '2026').durationMonths, 18);
  assert.equal(milestones.find(({ year }) => year === '2026').durationNote, language === 'en' ? '3 semesters' : '3 semester');
  assert(siteContent[language].milestoneTableTitle);
}
assert.match(app, /groupedMilestones\.map/);
assert.match(app, /<span className="milestone-year">\{item\.tableDate\}/);
assert.match(app, /<strong>\{item\.durationMonths\}<\/strong>/);
assert.match(app, /<details className="milestone-description">/);
assert.match(styles, /\.milestone-timeline \{[^}]*grid-template-columns: repeat\(7, minmax\(0, 1fr\)\)/);
assert.doesNotMatch(styles, /\.milestone-timeline \{ grid-template-columns: repeat\([23],/);
assert.doesNotMatch(app, /portfolio-value|valueSummary|otherProfile|profile-switch-link/);
assert.match(app, /role: profile\.projectRoles\?\.\[project\.title\]\?\.\[language\] \|\| localized\.role/);
assert.match(app, /className="project-card-role"/);
assert.match(app, /text\.valueImpact/);
assert.match(app, /className=\{`project-kind kind-\$\{project\.kind\}`\}/);
assert.match(styles, /\.technical-summary-grid article > p \{[^}]*font-family: var\(--body\)/);

assert.match(index, /<link rel="canonical"/);
assert.match(index, /property="og:title"/);
assert.match(index, /property="og:description"/);
assert.match(index, /property="og:image" content="https:\/\/sulistiawan\.web\.id\/Asset\/img\/social-preview\.jpg"/);
assert.match(index, /property="og:image:width" content="1200"/);
assert.match(index, /property="og:image:height" content="630"/);
assert.match(index, /name="twitter:card" content="summary_large_image"/);
assert.match(index, /name="twitter:image"/);
assert.match(buildScript, /profileId === 'technical-va' \? 'technical-va' : 'full-stack'/);
assert.match(buildScript, /writeFile\(`\$\{routeDirectory\}\/index\.html`/);
assert.match(buildScript, /property="og:url"/);
assert.match(buildScript, /writeFile\('\.nojekyll', ''\)/);
await access(resolve('.nojekyll'));
await access(resolve('404.html'));
for (const [profileId, profile] of Object.entries(portfolioProfiles)) {
  const routeHtml = await readFile(`${profileId}/index.html`, 'utf8');
  assert(routeHtml.includes(`<title>${profile.seo.title.replaceAll('&', '&amp;')}</title>`));
  assert(routeHtml.includes('<base href="/" />'));
}
assert.match(devScript, /process\.env\.PORT \|\| 4173/);
assert(devScript.includes("'.webp': 'image/webp'"));
assert.match(devScript, /process\.argv\.includes\('--no-build'\)/);
await access(resolve('Asset/img/social-preview.jpg'));
await access(resolve('Asset/documents/Portfolio-Case-Studies-EN-ID.docx'));
await access(resolve('robots.txt'));
await access(resolve('sitemap.xml'));

assert.match(app, /language === 'en' \? text\.sendEmail : text\.sendWhatsApp/);
assert.match(app, /mailto:me@sulistiawan\.web\.id\?subject=/);
assert.match(app, /wa\.me\/6285261804096/);
assert.match(app, /if \(language === 'en'\)[\s\S]*?mailto:me@sulistiawan\.web\.id[\s\S]*?return;[\s\S]*?wa\.me\/6285261804096/);
assert.match(app, /profile\.path/);
assert.match(app, /const \[language, setLanguage\] = useState\('en'\)/);
assert.doesNotMatch(app, /getItem\('sulistiawan-language'\)/);
assert.match(app, /text\.cvTypes\[resume\.profile\]/);
assert.match(app, /meta\[name="twitter:title"\]/);
assert.match(app, /meta\[property="og:url"\]/);

assert.equal(implementationSamples.length, 2);
assert(implementationSamples.every(({ file, sourceUrl, code }) =>
  file && sourceUrl.startsWith('https://github.com/') && code.includes('\n'),
));
assert.equal(siteContent.en.codeSamples, 'Reviewable implementation excerpts');
assert.match(app, /href=\{sample\.sourceUrl\}/);
assert.match(app, /stageMarkers/);
assert.match(app, /characterCount >= markerIndex \+ marker\.length/);
assert.match(app, /isStageVisible\(`project\$\{index\}`\)/);
assert.match(app, /function ImplementationSamples\(\{ text \}\)/);
assert.doesNotMatch(app, /<details className="implementation-sample" key=\{sample\.id\} open=/);
assert.doesNotMatch(app, /hasRenderedCode/);
assert.match(app, /setVisibleCount\(projects\.length\)/);

for (const repository of [
  'laundryqu_laundryqu.github.io',
  'wansulistiawan_markaz',
  'sisfoabm_sisfoabm.github.io',
  'markazyatim_markazyatim.github.io',
  'mtsabm_mtsabm.github.io',
  'photoboothku_photoboothku.github.io',
  's-jek_s-jek.github.io',
]) {
  await access(resolve(`repository-readmes/${repository}/README.md`));
  await access(resolve(`repository-readmes/${repository}/ABOUT.txt`));
}

assert.match(game, /id="btnJump"/);
assert.match(game, /id="btnCrouch"/);
assert.match(game, /id="btnSlash"/);
assert.match(game, /id="btnThrow"/);
assert.match(game, /id="btnFullscreen"/);
assert.match(game, /id="resultScreen"/);
assert.match(game, /pixel-ninja:request-focus/);

assert.deepEqual(filterProjects('Semua', ''), projects, 'An empty search must return every project.');
assert(projects[0].links.some(({ url }) => url === 'https://erp.markazyatim.my.id/'));
assert(projects[1].links.some(({ url }) => url === 'https://photobooth.wawancellcomp.my.id/pos.html'));
assert.equal(siteContent.en.capabilities.length, 3);
assert.equal(siteContent.id.capabilities.length, 3);
assert(siteContent.en.capabilities.every(({ title, description, tools, outputs }) =>
  title && description && tools.length && outputs,
));
assert(siteContent.id.capabilities.every(({ title, description, tools, outputs }) =>
  title && description && tools.length && outputs,
));
assert(siteContent.en.metricDisclosure.includes('baselines'));
assert(siteContent.id.metricDisclosure.includes('baseline'));
assert.match(app, /profile\.caseStudyOverrides\?\.\[project\.title\]\?\.\[language\]/);
assert.match(app, /className="capability-section section-wrap"/);
assert.match(app, /archiveGroups\.map/);
assert.match(app, /text\.metricDisclosureLabel/);
assert.match(app, /item\.highlights\.map/);
assert.equal(
  filterProjects('Layanan Digital', ' SIMULASI HARGA ').length,
  1,
  'Search must include project features and combine with category filters.',
);

console.log('Portfolio data and profile checks passed.');
