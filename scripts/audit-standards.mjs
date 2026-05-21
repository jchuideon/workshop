#!/usr/bin/env node

/**
 * Standards Compliance Audit Script
 * Run with: npm run audit:standards
 */

import { readdirSync, statSync, readFileSync, existsSync } from 'fs';
import { join, relative } from 'path';

const CONFIG = {
  srcDir: 'meeting-bingo/src',
  maxFileLines: 500,
  fileExtensions: ['.ts', '.tsx', '.js', '.jsx'],
  requiredFiles: [
    'CLAUDE.md',
    'docs/adr',
  ],
  optionalFiles: [
    '.husky/pre-commit',
  ],
  forbiddenPatterns: [
    {
      pattern: /:\s*any(?![a-zA-Z])/g,
      name: '`any` type',
      message: 'Use proper types or `unknown` for external data',
    },
  ],
};

const ROOT = process.cwd();
const SRC = join(ROOT, CONFIG.srcDir);

const RED = '\x1b[31m';
const GREEN = '\x1b[32m';
const YELLOW = '\x1b[33m';
const RESET = '\x1b[0m';

let failures = 0;
let warnings = 0;
let passes = 0;

function pass(msg) { console.log(`${GREEN}✓${RESET} ${msg}`); passes++; }
function fail(msg) { console.log(`${RED}✗${RESET} ${msg}`); failures++; }
function warn(msg) { console.log(`${YELLOW}⚠${RESET} ${msg}`); warnings++; }

function getAllFiles(dir, extensions = CONFIG.fileExtensions) {
  const files = [];
  if (!existsSync(dir)) return files;
  for (const item of readdirSync(dir)) {
    const fullPath = join(dir, item);
    const stat = statSync(fullPath);
    if (stat.isDirectory() && !item.startsWith('.') && item !== 'node_modules') {
      files.push(...getAllFiles(fullPath, extensions));
    } else if (extensions.some((ext) => item.endsWith(ext))) {
      files.push(fullPath);
    }
  }
  return files;
}

console.log('\n📋 Standards Compliance Audit\n');
console.log('━'.repeat(50));

console.log('\n§1.1 TypeScript Standards');
try {
  const tsconfigPaths = [
    join(ROOT, 'meeting-bingo/tsconfig.app.json'),
    join(ROOT, 'meeting-bingo/tsconfig.json'),
  ];
  const strictEnabled = tsconfigPaths.some((p) => {
    if (!existsSync(p)) return false;
    const raw = readFileSync(p, 'utf-8').replace(/\/\/[^\n]*/g, '').replace(/\/\*[\s\S]*?\*\//g, '');
    const cfg = JSON.parse(raw);
    return cfg.extends?.includes('strict') || cfg.compilerOptions?.strict === true;
  });
  if (strictEnabled) {
    pass('TypeScript strict mode enabled');
  } else {
    fail('TypeScript strict mode not enabled');
  }
} catch {
  warn('Could not read tsconfig files');
}

console.log('\n§1.1 Forbidden Patterns');
const srcFiles = getAllFiles(SRC);

for (const { pattern, name, message } of CONFIG.forbiddenPatterns) {
  let totalMatches = 0;
  const matchedFiles = [];
  for (const file of srcFiles) {
    const content = readFileSync(file, 'utf-8');
    const matches = content.match(pattern);
    if (matches) {
      totalMatches += matches.length;
      matchedFiles.push({ file: relative(ROOT, file), count: matches.length });
    }
  }
  if (totalMatches === 0) {
    pass(`No ${name} found`);
  } else {
    warn(`Found ${totalMatches} ${name} in ${matchedFiles.length} files — ${message}`);
    matchedFiles.forEach((f) => console.log(`   - ${f.file}: ${f.count}`));
  }
}

console.log(`\n§1.3 File Length (max ${CONFIG.maxFileLines} lines)`);
let longFiles = 0;
for (const file of srcFiles) {
  const lines = readFileSync(file, 'utf-8').split('\n').length;
  if (lines > CONFIG.maxFileLines) {
    fail(`${relative(ROOT, file)}: ${lines} lines`);
    longFiles++;
  }
}
if (longFiles === 0) pass(`All files under ${CONFIG.maxFileLines} lines`);

console.log('\n§1.4 JSDoc Documentation');
const libDir = join(SRC, 'lib');
if (existsSync(libDir)) {
  const libFiles = getAllFiles(libDir);
  let undocumented = 0;
  for (const file of libFiles) {
    const content = readFileSync(file, 'utf-8');
    const exportedFunctions = content.match(/export\s+(async\s+)?function\s+\w+/g) || [];
    const jsdocComments = content.match(/\/\*\*[\s\S]*?\*\//g) || [];
    if (exportedFunctions.length > jsdocComments.length) {
      warn(`${relative(ROOT, file)}: ${exportedFunctions.length} exports, ${jsdocComments.length} JSDoc blocks`);
      undocumented++;
    }
  }
  if (undocumented === 0) pass('All exported functions have JSDoc');
} else {
  warn('No src/lib directory found for JSDoc check');
}

console.log('\n§2.1 Test Coverage');
const testDir = join(ROOT, 'meeting-bingo/src');
const testFiles = getAllFiles(testDir, ['.test.ts', '.test.tsx', '.test.js', '.spec.ts']);
if (testFiles.length > 0) {
  pass(`Found ${testFiles.length} test files`);
} else {
  warn('No test files found (not yet required for this project)');
}

console.log('\n§4.1 Required Files');
for (const requiredFile of CONFIG.requiredFiles) {
  const fullPath = join(ROOT, requiredFile);
  if (existsSync(fullPath)) {
    pass(`${requiredFile} exists`);
  } else {
    fail(`${requiredFile} not found`);
  }
}

console.log('\n§3.5 Optional Files');
for (const optionalFile of CONFIG.optionalFiles) {
  const fullPath = join(ROOT, optionalFile);
  if (existsSync(fullPath)) {
    pass(`${optionalFile} exists`);
  } else {
    warn(`${optionalFile} not found (optional)`);
  }
}

console.log('\n' + '━'.repeat(50));
console.log('\n📊 Summary\n');
console.log(`${GREEN}Passed:${RESET}   ${passes}`);
console.log(`${YELLOW}Warnings:${RESET} ${warnings}`);
console.log(`${RED}Failed:${RESET}   ${failures}`);

const total = passes + warnings + failures;
const compliance = Math.round((passes / total) * 100);
console.log(`\nCompliance: ${compliance}%`);

if (failures > 0) {
  console.log(`\n${RED}Standards audit failed with ${failures} issue(s)${RESET}\n`);
  process.exit(1);
} else if (warnings > 0) {
  console.log(`\n${YELLOW}Standards audit passed with ${warnings} warning(s)${RESET}\n`);
  process.exit(0);
} else {
  console.log(`\n${GREEN}Standards audit passed!${RESET}\n`);
  process.exit(0);
}
