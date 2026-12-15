#!/usr/bin/env node
/** Pre-push gate: typecheck + unit tests. */
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function run(label, args) {
  console.log(`==> ${label}`);
  const res = spawnSync('npm', args, {
    cwd: root,
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });
  if (res.status !== 0) {
    console.error(`\n[check:push] FAILED: ${label}`);
    process.exit(res.status || 1);
  }
}

run('typecheck', ['run', 'typecheck']);
run('test', ['test']);
console.log('\n[check:push] OK');
