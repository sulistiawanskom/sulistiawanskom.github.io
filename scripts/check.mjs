import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createProjectFilter } from '../src/project-search.js';
import { localizeProject, siteContent } from '../src/data/site-content.js';

const projects = JSON.parse(await readFile('src/data/projects.json', 'utf8'));
const brands = JSON.parse(await readFile('src/data/brands.json', 'utf8'));
const showcases = JSON.parse(await readFile('src/data/showcases.json', 'utf8'));
const app = await readFile('src/app.jsx', 'utf8');
const index = await readFile('index.html', 'utf8');
const styles = await readFile('src/styles.css', 'utf8');
const customDomain = (await readFile('CNAME', 'utf8')).trim();
const game = await readFile('game.html', 'utf8');
const filterProjects = createProjectFilter(projects);
const levelRulesBlock = game.match(/const levelRules = \{([\s\S]*?)\n\};/)?.[1];
assert.ok(levelRulesBlock, 'The game must declare its complete level rules.');
const levelSpeeds = Object.fromEntries(
  [...levelRulesBlock.matchAll(/^\s*(\d+): .*speed: ([\d.]+)/gm)]
    .map(([, level, speed]) => [level, Number(speed)]),
);

assert.equal(projects.length, 14, 'The portfolio must retain all 14 case studies.');
assert(projects.every((project) =>
  project.title && project.category && project.description && project.image && project.alt &&
  project.features.length && project.links.length &&
  project.caseStudy.challenge && project.caseStudy.approach && project.caseStudy.outcome,
));
assert(
  projects.some(({ title }) => title === 'Sistem Informasi Manajemen Markaz Yatim') &&
  projects.some(({ title }) => title === 'Dashboard Monitoring Program & KPI'),
  'The restored public case studies must remain in the portfolio.',
);
assert(!projects.some(({ title }) => title.includes('Pixel Ninja')), 'The game must have its own section, not a project card.');
assert(brands.length >= 5, 'The brand rail needs at least 5 entries.');
assert(showcases.every(({ title, alt, image }) => title && alt && image));
const websiteProjects = projects.filter(({ links }) =>
  links.some(({ url }) => !url.startsWith('https://github.com/')),
);
assert.deepEqual(
  websiteProjects.map(({ title }) => title),
  [
    'Laundry QU — Portal Pelanggan',
    'Yayasan Markaz Yatim Duafa Qurani',
    'Canon-iPad Booth',
    'Laundry QU POS & Alur Operasional',
    'Portal Informasi Yayasan & Madrasah ABM',
    'MarkazYatim.my.id',
    'Photoboothku POS & Booking',
    'Photoboothku StudioPro Cetak Foto',
  ],
  'All public website projects must remain available.',
);
const excludedProjectTitles = [
  'Sistem Informasi Manajemen Markaz Yatim',
  'Wawancellcomp Enterprise POS & Inventory',
  'Portal Operasional & Evaluasi Lintas Divisi',
  'RESTful API Gateway & Authentication Service',
  'Sistem Akademik & Arsip Digital',
  'Dashboard Monitoring Program & KPI',
];
const featuredProjectTitles = [
  'Laundry QU — Portal Pelanggan',
  'Canon-iPad Booth',
  'Laundry QU POS & Alur Operasional',
];
const displayedProjects = projects.filter(({ title }) =>
  !excludedProjectTitles.includes(title),
);
assert.equal(displayedProjects.length, 8, 'The portfolio must display 8 retained projects.');
assert.equal(
  displayedProjects.filter(({ title }) => !featuredProjectTitles.includes(title)).length,
  5,
  'The project archive must show the five additional websites.',
);
const archiveProjects = displayedProjects.filter(({ title }) =>
  !featuredProjectTitles.includes(title),
);
assert.deepEqual(
  new Set(archiveProjects.flatMap(({ links }) => links.map(({ url }) => url))),
  new Set([
    'https://wansulistiawan.github.io/markaz/',
    'https://sisfoabm.github.io/',
    'https://markazyatim.my.id/',
    'https://photoboothku.github.io/pos.html',
    'https://photoboothku.github.io/cetakfoto.html',
  ]),
  'The archive must contain the requested additional website URLs.',
);
const projectImages = projects.map(({ image }) => image);
assert(projectImages.every((image) => image.endsWith('.webp')), 'Project screenshots must use WebP.');
await Promise.all(
  projectImages.map((image) => access(resolve(image.replace(/^\.\//, '')))),
);
const projectLinks = projects.flatMap(({ links }) => links.map(({ url }) => url));
assert.equal(projectLinks.length, 14, 'All project links must remain available.');
assert.deepEqual(
  new Set(projectLinks),
  new Set([
    'https://github.com/wawancellcomp',
    'https://laundryqu.github.io/',
    'https://wansulistiawan.github.io/markaz/',
    'https://photoboothku.github.io/',
    'https://laundryqu.github.io/pos.html',
    'https://sisfoabm.github.io/',
    'https://markazyatim.my.id/',
    'https://photoboothku.github.io/pos.html',
    'https://photoboothku.github.io/cetakfoto.html',
  ]),
);
await access(resolve('Asset/img/sulistiawan.webp'));
await access(resolve('Asset/documents/Sulistiawan-CV.pdf'));
await access(resolve('game.html'));
await access(resolve('Asset/img/projects/pixel-ninja.webp'));
assert.equal(customDomain, 'sulistiawan.web.id');
assert.match(index, /<html lang="en">/);
assert.match(index, /<link rel="canonical" href="https:\/\/sulistiawan\.web\.id\/"/);
assert.match(index, /Sulistiawan, S\.Kom\./);
assert.doesNotMatch(index, /B\.Comp\.Sc\./);
assert.deepEqual(siteContent.en.nav, {
  work: 'Work',
  game: 'Game',
  about: 'About',
  journey: 'Journey',
  contact: 'Contact',
});
assert(siteContent.en.skills.includes('Virtual Assistant (VA)'));
assert(siteContent.id.skills.includes('Virtual Assistant (VA)'));
assert.match(siteContent.en.heroIntro, /Sulistiawan, S\.Kom\./);
assert.equal(siteContent.en.degree, 'S.Kom. · Bachelor of Computer Systems (S.Kom.)');
assert.doesNotMatch(JSON.stringify(siteContent.en), /B\.Comp\.Sc\.|three employees/i);
assert.doesNotMatch(JSON.stringify(siteContent.id), /tiga orang karyawan/i);
assert.equal(siteContent.en.experience.length, 6);
assert.equal(siteContent.id.experience.length, 6);
assert.deepEqual(
  siteContent.en.experience.map(({ date, title, workMode }) => `${date} ${title} ${workMode}`),
  [
    '2024—2026 General Manager Hybrid',
    '2019—2024 IT Division Manager Part-time · hybrid (on-site and remote)',
    '2011—2019 IT Division Staff Full-time',
    '2024—2026 Head of Children’s Home (equivalent to GM) Hybrid',
    '2023—2024 Operations Manager Full-time',
    '2020—2023 Head of Caregivers Full-time',
  ],
);
assert.deepEqual(
  siteContent.id.experience.map(({ date, title, workMode }) => `${date} ${title} ${workMode}`),
  [
    '2024—2026 General Manager Hybrid',
    '2019—2024 Manajer Divisi IT Paruh waktu · hybrid (on-site dan remote)',
    '2011—2019 Staf Divisi IT Penuh waktu',
    '2024—2026 Kepala Rumah Anak Yatim (setara GM) Hybrid',
    '2023—2024 Manajer Operasional Penuh waktu',
    '2020—2023 Kepala Pengasuh Penuh waktu',
  ],
);
assert.equal(
  localizeProject(projects.find(({ title }) => title === 'Canon-iPad Booth'), 'en').title,
  'Canon-iPad Booth — Photobooth Website',
);
assert.equal(
  localizeProject(projects.find(({ title }) => title === 'Canon-iPad Booth'), 'id').title,
  'Canon-iPad Booth',
);
assert.equal(
  localizeProject(projects.find(({ title }) => title === 'Photoboothku POS & Booking'), 'en').title,
  'Photoboothku POS & Booking',
);
assert.equal(
  localizeProject(projects.find(({ title }) => title === 'Photoboothku StudioPro Cetak Foto'), 'en').title,
  'Photoboothku StudioPro Photo & Print',
);
assert.match(app, /className=\{`game-section section-wrap\$\{gameFocused/);
assert.match(app, /<iframe[\s\S]*?src="\.\/game\.html\?embed=portfolio"/);
assert.match(app, /title=\{text\.gameTitle\}/);
assert.match(app, /className="game-cover-launch"[\s\S]*?setGameStarted\(true\)/);
assert.match(app, /\{gameStarted && <p className="game-controls">/);
assert.match(app, /WebsiteBuildDemo motionEnabled=\{motionEnabled\} text=\{text\}/);
assert.match(app, /function createFullStackCodeSamples\(text\)/);
assert.match(app, /file: 'OrdersDashboard\.jsx'/);
assert.match(app, /file: 'orders\.route\.js'/);
assert.match(app, /file: 'schema\.sql'/);
assert.match(app, /className="build-stack-flow"/);
assert.match(app, /role="tablist" aria-label=\{text\.codeSamples\}/);
assert.match(app, /const excludedProjectTitles = \[[\s\S]*?Sistem Informasi Manajemen Markaz Yatim[\s\S]*?Wawancellcomp Enterprise POS & Inventory[\s\S]*?Portal Operasional & Evaluasi Lintas Divisi[\s\S]*?RESTful API Gateway & Authentication Service[\s\S]*?Sistem Akademik & Arsip Digital[\s\S]*?Dashboard Monitoring Program & KPI[\s\S]*?\];/);
assert.match(app, /const portfolioProjects = projects\.filter\(\(\{ title \}\) =>\s*!excludedProjectTitles\.includes\(title\),?\s*\);/);
assert.match(app, /const \[previewShare, setPreviewShare\] = useState\(50\)/);
assert.match(app, /role="separator"[\s\S]*?aria-valuenow=\{previewShare\}[\s\S]*?onPointerMove=/);
assert.match(app, /aria-label=\{text\.resizePanels\}/);
assert.match(app, /aria-orientation="vertical"/);
assert.match(app, /resizeFromPointer\(event\.clientX\)/);
assert.match(app, /event\.key === 'ArrowLeft'[\s\S]*?event\.key === 'ArrowRight'/);
assert.match(app, /\['15\+', '06', '10\+'\]/);
assert.match(app, /className="milestone-timeline"[\s\S]*?text\.milestones[\s\S]*?className="milestone-list"/);
assert.match(app, /featuredProjectTitles = \[[\s\S]*?Laundry QU — Portal Pelanggan[\s\S]*?Canon-iPad Booth[\s\S]*?Laundry QU POS & Alur Operasional/);
assert.match(app, /siteContent\[language\]/);
assert.match(app, /sulistiawan-language/);
assert.match(app, /https:\/\/www\.instagram\.com\/wansulistiawan\//);
assert.match(styles, /\.milestone-timeline-item::after/);
assert.match(styles, /\.website-build-demo \{ position: relative; display: grid;[\s\S]*?grid-template-columns: minmax\(0, var\(--preview-share\)\) 42px minmax\(0, var\(--code-share\)\)/);
assert.match(styles, /\.website-build-preview \{ overflow: auto/);
assert.match(styles, /\.build-drag-handle \{ position: relative;[\s\S]*?cursor: ew-resize/);
assert.match(styles, /\.build-stack-flow \{ display: flex/);
assert.match(styles, /\.build-dashboard-lower \{ display: grid/);
assert.match(app, /setGameFocused\(\(focused\) => !focused\)/);
assert.match(app, /game-focus-backdrop/);
assert.match(game, /id="btnJump"/);
assert.match(game, /id="btnJumpAction"/);
assert.match(game, /id="btnCrouch"/);
assert.match(game, /id="btnSlash"/);
assert.match(game, /id="btnThrow"/);
assert.match(game, /id="btnGun"/);
assert.match(game, /id="btnFullscreen"/);
assert.match(game, /requestFullscreen\(\{ navigationUI: 'hide' \}\)/);
assert.match(game, /screen\.orientation\.lock\('landscape'\)/);
assert.match(game, /aria-label="Physical keyboard controls"/);
assert.match(game, /<kbd>SPACE<\/kbd>/);
assert.match(game, /<kbd>SHIFT<\/kbd>/);
assert.match(game, /<kbd>F<\/kbd> Fullscreen/);
assert.match(game, /id="levelSplash"/);
assert.match(game, /performance\.now\(\) \+ 2000/);
assert.match(game, /id="chakraChoiceScreen"/);
assert.match(game, /data-element="LIGHTNING"/);
assert.match(game, /pixel-ninja:request-focus/);
assert.match(game, /pixel-ninja:exit-focus/);
assert.match(game, /class="gamepad-container" role="group" aria-label="Virtual game controller"/);
assert.match(game, /class="btn-pad pad-face btn-slash"/);
assert.match(game, /id="resultScreen"/);
assert.match(game, /resultScreen\.hidden = false/);
assert.match(game, /id="resultPlayer"/);
assert.match(game, /id="resultScore"/);
assert.match(game, /shareScoreButton\.addEventListener\('click'/);
assert.match(game, /navigator\.canShare\(\{ files: \[file\] \}\)/);
assert.match(game, /shareWhatsApp/);
assert.match(game, /shareFacebook/);
assert.match(game, /id="downloadScoreCard"/);
assert.match(game, /card\.toBlob/);
assert.match(game, /getBossSurvivalPoints\(level\)/);
assert.match(game, /function escapeBoss\(\)[\s\S]*?completeBoss\(false\)/);
assert.match(game, /if \(this\.level <= 2\)[\s\S]*?SMALL_SHURIKEN/);
assert.match(game, /this\.canThrow = bossLevel >= 2/);
assert.match(game, /gameButtons\.slash\.disabled = bossLevel < 2/);
assert.match(game, /gameButtons\.kunai\.disabled = bossLevel < 3/);
assert.match(game, /gameButtons\.gun\.disabled = bossLevel < 4/);
assert.match(game, /gameButtons\.kawarimi\.disabled = bossLevel < 9/);
assert.match(game, /gameButtons\.fireJutsu\.disabled = bossLevel < 11/);
assert.match(game, /Double jump and long overhead platforms/);
assert.match(game, /bossLevel === 10\) chakraArmor = 3/);
assert.match(game, /bossLevel === 11 && !selectedElement/);
assert.match(game, /bossLevel >= 12 && droneDisabledTimer <= 0/);
assert.match(game, /bossLevel >= 14\) this\.drawHorse/);
assert.match(game, /getBossSurvivalPoints\(level\)[\s\S]*?if \(level === 2\) return 320/);
assert.match(game, /if \(bossLevel >= 11 && chakraCharges < MAX_CHAKRA\)/);
assert.match(game, /up to eight/);
assert.deepEqual(levelSpeeds, {
  1: 1,
  2: 1.5,
  3: 2,
  4: 2.5,
  5: 2.5,
  6: 3,
  7: 3.5,
  8: 3.5,
  9: 4,
  10: 4.5,
  11: 4.5,
  12: 5,
  13: 5.5,
  14: 5.5,
  15: 5.5,
}, 'Level speed progression must match the revised workbook.');
assert.match(game, /chapterIndex = Math\.min\(bossLevel - 1, missionChapters\.length - 1\)/);
assert.match(game, /this\.jumpRequested/);
assert.match(app, /event\.source !== gameFrameRef\.current\?\.contentWindow/);
assert.match(app, /pixel-ninja:focus/);
assert.match(app, /pixel-ninja:exit-focus/);
assert.deepEqual(filterProjects('Semua', ''), projects, 'An empty search must return every project.');
assert.equal(
  filterProjects('Layanan Digital', ' SIMULASI HARGA ').length,
  1,
  'Search must include project features and combine with category filters.',
);
assert.equal(
  filterProjects('Sistem Informasi', 'dashboard').length,
  1,
  'Search must include verified case-study content.',
);
assert.equal(
  filterProjects('Operasional', 'lintas divisi').length,
  1,
  'Search must include restored case-study content and combine with category filters.',
);
console.log('Portfolio data checks passed.');
