/**
 * run.mjs — Exec helpers for NFXinit gate runners
 * Cross-platform: works on Windows, macOS, Linux
 */
import { execSync, spawnSync } from 'child_process';
import { existsSync } from 'fs';

export const RESET  = '\x1b[0m';
export const RED    = '\x1b[31m';
export const GREEN  = '\x1b[32m';
export const YELLOW = '\x1b[33m';
export const CYAN   = '\x1b[36m';
export const BOLD   = '\x1b[1m';

export function ok(msg)   { console.log(`${GREEN}✅ ${msg}${RESET}`); }
export function warn(msg) { console.log(`${YELLOW}⚠  ${msg}${RESET}`); }
export function fail(msg) { console.error(`${RED}${BOLD}❌ ${msg}${RESET}`); }
export function info(msg) { console.log(`${CYAN}ℹ  ${msg}${RESET}`); }

/**
 * Run a shell command. Returns { success, stdout, stderr }.
 * Does NOT throw — callers decide what to do on failure.
 */
export function run(cmd, opts = {}) {
  try {
    const stdout = execSync(cmd, {
      encoding: 'utf8',
      stdio: ['pipe', 'pipe', 'pipe'],
      ...opts,
    });
    return { success: true, stdout: stdout || '', stderr: '' };
  } catch (e) {
    return {
      success: false,
      stdout: e.stdout || '',
      stderr: e.stderr || e.message || '',
    };
  }
}

/**
 * Check if a CLI tool is available on PATH.
 */
export function toolExists(name) {
  const check = process.platform === 'win32'
    ? spawnSync('where', [name], { stdio: 'pipe' })
    : spawnSync('which', [name], { stdio: 'pipe' });
  return check.status === 0;
}

/**
 * Get list of staged files.
 */
export function getStagedFiles() {
  const { stdout } = run('git diff --cached --name-only --diff-filter=ACM');
  return stdout.split('\n').map(f => f.trim()).filter(Boolean);
}

/**
 * Get list of commits being pushed (for pre-push).
 * Returns array of { hash, subject }
 */
export function getPushCommits(localRef, remoteRef) {
  const range = remoteRef === '0000000000000000000000000000000000000000'
    ? localRef
    : `${remoteRef}..${localRef}`;
  const { stdout } = run(`git log --pretty=format:"%H %s" ${range}`);
  return stdout.split('\n').filter(Boolean).map(line => {
    const [hash, ...rest] = line.split(' ');
    return { hash, subject: rest.join(' ') };
  });
}

/**
 * Exit with code 1 after printing a summary of failures.
 */
export function exitWithFailures(failures) {
  console.error('');
  console.error(`${RED}${BOLD}Gate failures (${failures.length})${RESET}`);
  failures.forEach(f => console.error(`  ${RED}• ${f}${RESET}`));
  console.error('');
  process.exit(1);
}
