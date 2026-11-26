#!/usr/bin/env node
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';
import { installSkills } from '../.github/skills/sdd-tdd/scripts/install.mjs';

if (process.argv.length !== 3 || process.argv[2] !== 'init') {
  console.error('usage: musubix init (install all Skills into both hosts in the current directory)');
  process.exitCode = 1;
} else {
  const { version } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  const sources = ['sdd-tdd', 'existing-code-requirements', 'technical-writing'].map((skill) => ({
    skill, source: fileURLToPath(new URL(`../.github/skills/${skill}/`, import.meta.url)),
  }));
  const result = installSkills(sources, process.cwd(), {
    mode: 'copy', identity: `musubix7@${version}`, apply: true,
  });
  console.log(JSON.stringify(result));
  if (!result.ok) process.exitCode = 1;
}
