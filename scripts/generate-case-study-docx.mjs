import { execFileSync } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { portfolioProfiles } from '../src/data/portfolio-profiles.js';
import { localizeProject } from '../src/data/site-content.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const projects = JSON.parse(await readFile(join(root, 'src/data/projects.json'), 'utf8'));
const outputPath = join(root, 'Asset/documents/Portfolio-Case-Studies-EN-ID.docx');
const payload = projects.map((project) => ({
  title: project.title,
  titleEn: localizeProject(project, 'en').title,
  category: project.category,
  categoryEn: localizeProject(project, 'en').category,
  kind: project.kind,
  year: project.year || '',
  english: portfolioProfiles['technical-va'].caseStudyOverrides[project.title]?.en
    ?? localizeProject(project, 'en').caseStudy,
  indonesian: portfolioProfiles['technical-va'].caseStudyOverrides[project.title]?.id
    ?? localizeProject(project, 'id').caseStudy,
}));
const temporaryDirectory = await mkdtemp(join(tmpdir(), 'portfolio-case-studies-'));

try {
  const inputPath = join(temporaryDirectory, 'case-studies.json');
  await writeFile(inputPath, JSON.stringify(payload), 'utf8');
  execFileSync('python', [
    join(root, 'scripts/create-case-study-docx.py'),
    inputPath,
    outputPath,
  ], { stdio: 'inherit' });
} finally {
  await rm(temporaryDirectory, { recursive: true, force: true });
}
