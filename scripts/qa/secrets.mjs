// Secrets check (the repo is public). Rules: .gitleaks.toml; old findings already public: .gitleaksignore.
//
//   npm run qa:secrets            what's about to ship: staged, unstaged and new files, and this branch's
//                                 commits that aren't on origin/main
//   npm run qa:secrets -- --all   the whole history
//   npm run qa:secrets -- --staged   only what's staged (the pre-commit hook)
//
// Needs gitleaks (`brew install gitleaks`). Exits 1 on any finding; the report is redacted.
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const root = execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim();
const args = process.argv.slice(2);
const base = ['--no-banner', '--redact', '--verbose', '--no-color', '--config', path.join(root, '.gitleaks.toml'),
  '--gitleaks-ignore-path', path.join(root, '.gitleaksignore')];

if (spawnSync('gitleaks', ['version']).status !== 0) {
  console.error('qa:secrets: gitleaks is not installed (brew install gitleaks).');
  process.exit(args.includes('--staged') ? 0 : 1); // the hook warns; the ship step fails
}

const run = (label, a, cwd = root) => {
  const r = spawnSync('gitleaks', [...a, ...base], { cwd, encoding: 'utf8' });
  const ok = r.status === 0;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}`);
  if (!ok) process.stdout.write((r.stdout || '') + (r.stderr || '').split('\n').filter(l => !/INF/.test(l)).join('\n'));
  return ok;
};

let ok = true;
if (args.includes('--all')) ok = run('the whole history', ['git', '.']);
else if (args.includes('--staged')) ok = run('staged changes', ['git', '--pre-commit', '--staged', '.']);
else {
  ok = run('staged changes', ['git', '--pre-commit', '--staged', '.']) && ok;
  ok = run('unstaged changes', ['git', '--pre-commit', '.']) && ok;
  // New files: copy them (public/ is dev output and never staged) into a temp dir and scan that.
  const fresh = execFileSync('git', ['ls-files', '-o', '--exclude-standard', '-z'], { cwd: root, encoding: 'utf8' })
    .split('\0').filter(f => f && !f.startsWith('public/'));
  if (fresh.length) {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'qa-secrets-'));
    for (const f of fresh) { fs.mkdirSync(path.join(tmp, path.dirname(f)), { recursive: true }); fs.copyFileSync(path.join(root, f), path.join(tmp, f)); }
    ok = run(`${fresh.length} new files`, ['dir', '.'], tmp) && ok;
    fs.rmSync(tmp, { recursive: true, force: true });
  }
  const main = spawnSync('git', ['rev-parse', '--verify', '-q', 'origin/main'], { cwd: root }).status === 0;
  if (main) ok = run('commits not on origin/main', ['git', '--log-opts=origin/main..HEAD', '.']) && ok;
}
if (!ok) console.error('\nqa:secrets: something that looks like a key or private detail. Move it out of the repo (Worker secret, keychain, ~/.config), or, if it is a false positive, allow it in .gitleaks.toml.');
process.exit(ok ? 0 : 1);
