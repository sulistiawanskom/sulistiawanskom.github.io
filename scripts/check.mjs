import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createProjectFilter } from '../src/project-search.js';

const projects = JSON.parse(await readFile('src/data/projects.json', 'utf8'));
const brands = JSON.parse(await readFile('src/data/brands.json', 'utf8'));
const showcases = JSON.parse(await readFile('src/data/showcases.json', 'utf8'));
const app = await readFile('src/app.jsx', 'utf8');
const game = await readFile('game.html', 'utf8');
const filterProjects = createProjectFilter(projects);
const levelRulesBlock = game.match(/const levelRules = \{([\s\S]*?)\n\};/)?.[1];
assert.ok(levelRulesBlock, 'The game must declare its complete level rules.');
const levelSpeeds = Object.fromEntries(
  [...levelRulesBlock.matchAll(/^\s*(\d+): .*speed: ([\d.]+)/gm)]
    .map(([, level, speed]) => [level, Number(speed)]),
);

assert.equal(projects.length, 11, 'The portfolio must retain all 11 case studies.');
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
assert.equal(showcases.length, 6, 'The selected-work section must contain all 6 supplied previews.');
assert(showcases.every(({ title, alt, image }) => title && alt && image));
await Promise.all(
  showcases.map(({ image }) => access(resolve(image.replace(/^\.\//, '')))),
);
const projectImages = projects.map(({ image }) => image);
assert(projectImages.every((image) => image.endsWith('.webp')), 'Project screenshots must use WebP.');
await Promise.all(
  projectImages.map((image) => access(resolve(image.replace(/^\.\//, '')))),
);
const projectLinks = projects.flatMap(({ links }) => links.map(({ url }) => url));
assert.equal(projectLinks.length, 12, 'All project links must remain available.');
assert.deepEqual(
  new Set(projectLinks),
  new Set([
    'https://github.com/wawancellcomp',
    'https://laundryqu.github.io/',
    'https://wansulistiawan.github.io/markaz/',
    'https://photoboothku.github.io/',
    'https://laundryqu.github.io/pos.html',
    'https://sisfoabm.github.io/',
    'https://mtsabm.github.io/',
  ]),
);
await access(resolve('Asset/img/sulistiawan.webp'));
await access(resolve('Asset/documents/Sulistiawan-CV.pdf'));
await access(resolve('game.html'));
await access(resolve('Asset/img/projects/pixel-ninja.webp'));
assert.match(app, /className=\{`game-section section-wrap\$\{gameFocused/);
assert.match(app, /<iframe[\s\S]*?src="\.\/game\.html\?embed=portfolio"/);
assert.match(app, /title="Pixel Ninja: Segel Terakhir — game aksi yang dapat dimainkan"/);
assert.match(app, /WebsiteBuildDemo motionEnabled=\{motionEnabled\}/);
assert.match(app, /<h1>Website yang tumbuh bersama bisnis Anda\.<\/h1>/);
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
assert.match(app, /ProjectShowcaseGallery items=\{showcases\.slice\(0, 3\)\} startIndex=\{0\}/);
assert.match(app, /ProjectShowcaseGallery items=\{showcases\.slice\(3\)\} startIndex=\{3\}/);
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
