// Checks the Kiroween 2026 rules that a script can check. Read-only.
// Run: npm run check:submission. Exit code 1 if any FAIL.
import { existsSync, readFileSync } from 'node:fs';
import process from 'node:process';

const results = [];
const add = (level, name, detail) => results.push({ level, name, detail });
const read = (p) => (existsSync(p) ? readFileSync(p, 'utf8') : '');

// License: must exist and must not be the placeholder.
const license = read('LICENSE');
if (!license) add('FAIL', 'LICENSE', 'missing');
else if (/PLACEHOLDER/i.test(license)) add('FAIL', 'LICENSE', 'still the placeholder: replace with an OSI-approved license');
else if (/^MIT License/.test(license) && license.includes('Permission is hereby granted, free of charge')) add('PASS', 'LICENSE', 'standard MIT text');
else if (license.includes('GNU AFFERO GENERAL PUBLIC LICENSE') && license.includes('Version 3, 19 November 2007')) add('PASS', 'LICENSE', 'standard AGPL-3.0 text');
else add('WARN', 'LICENSE', 'present but not a standard MIT or AGPL-3.0 text: GitHub may not detect it');
const pkgLicense = JSON.parse(read('package.json') || '{}').license;
add(pkgLicense ? 'PASS' : 'WARN', 'package.json license field', pkgLicense ?? 'missing');

// .kiro must exist and must never be mentioned in .gitignore (even in a comment).
for (const p of ['.kiro/steering', '.kiro/specs']) {
  add(existsSync(p) ? 'PASS' : 'FAIL', p, existsSync(p) ? 'present' : 'missing');
}
const ignoredKiro = read('.gitignore')
  .split('\n')
  .filter((l) => l.includes('.kiro'));
add(
  ignoredKiro.length === 0 ? 'PASS' : 'FAIL',
  '.gitignore has no .kiro',
  ignoredKiro.length === 0 ? 'ok' : `found: ${ignoredKiro.join(' | ')}`,
);

// Required documents.
const docs = [
  'README.md', 'JUDGES.md', 'COMPLIANCE.md', 'PRIVACY.md', 'CREDITS.md', 'CHANGELOG.md',
  'docs/README.md', 'docs/ARCHITECTURE.md', 'docs/USER_GUIDE.md', 'docs/KIRO_USAGE.md',
  'docs/DEVPOST_SUBMISSION.md', 'docs/kiro-log.md',
  '.kiro/specs/qubro-ghost-hunter/requirements.md',
  '.kiro/specs/qubro-ghost-hunter/design.md',
  '.kiro/specs/qubro-ghost-hunter/tasks.md',
  '.github/workflows/deploy.yml',
];
for (const d of docs) add(existsSync(d) ? 'PASS' : 'FAIL', d, existsSync(d) ? 'present' : 'missing');

// README must be substantial.
add(read('README.md').length > 1500 ? 'PASS' : 'WARN', 'README length', `${read('README.md').length} chars`);

// Placeholders still in public-facing files (WARN until you fill them in).
const placeholderFiles = ['README.md', 'JUDGES.md', 'docs/DEVPOST_SUBMISSION.md', 'COMPLIANCE.md'];
const tokens = /ADD_[A-Z_]+_HERE|ADD_GITHUB_USER/g;
for (const f of placeholderFiles) {
  const found = [...new Set(read(f).match(tokens) ?? [])];
  add(found.length === 0 ? 'PASS' : 'WARN', `placeholders in ${f}`, found.length === 0 ? 'none' : found.join(', '));
}

// package.json version should match the latest CHANGELOG entry.
const pkg = JSON.parse(read('package.json') || '{}');
const top = /^## v(\d+)/m.exec(read('CHANGELOG.md'))?.[1];
const major = String(pkg.version ?? '').split('.')[0];
add(
  top === major && pkg.version === `${major}.0.0` ? 'PASS' : 'WARN',
  'whole-number version matches CHANGELOG',
  `package ${pkg.version}, changelog v${top}`,
);

// Owner-only files must never go to GitHub.
if (existsSync('owner')) {
  const ignored = read('.gitignore').split('\n').some((l) => l.trim() === 'owner/');
  add(ignored ? 'PASS' : 'FAIL', 'owner/ is in .gitignore', ignored ? 'ok' : 'owner files would be pushed');
}

const icon = { PASS: 'PASS', WARN: 'WARN', FAIL: 'FAIL' };
for (const r of results) process.stdout.write(`${icon[r.level]}  ${r.name}: ${r.detail}\n`);
const count = (l) => results.filter((r) => r.level === l).length;
process.stdout.write(`\n${count('PASS')} pass, ${count('WARN')} warn, ${count('FAIL')} fail\n`);
process.stdout.write('Not checked by script: public repo, live URL, video (public, under 3:00), eligibility, deadline (4 Dec 2026, 2:00 PM PT).\n');
process.exit(count('FAIL') > 0 ? 1 : 0);
