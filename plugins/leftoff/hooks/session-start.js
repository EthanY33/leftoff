#!/usr/bin/env node
'use strict';
// SessionStart hook: tells Claude where this repo's leftoff logs live and
// prints the newest one, so a new session starts knowing where you left off.
// Whatever a SessionStart hook prints to stdout is added to Claude's context.
// Fails open: any error prints nothing and the session starts as usual.

const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

const MAX_CHARS = 4000;

function repoRoot(cwd) {
  try {
    return execFileSync('git', ['rev-parse', '--show-toplevel'], {
      cwd,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
  } catch {
    return cwd;
  }
}

// One folder per repo: the repo's absolute path with every character that is
// not a letter or digit replaced by "-".
function logDir(root, home = process.env.LEFTOFF_HOME || path.join(os.homedir(), '.claude', 'leftoff')) {
  return path.join(home, path.resolve(root).replace(/[^A-Za-z0-9]/g, '-'));
}

// Logs are named YYYY-MM-DD-HHmm.md, so the last name in sort order is the newest.
function newestLog(dir) {
  let names;
  try {
    names = fs.readdirSync(dir).filter((n) => n.endsWith('.md'));
  } catch {
    return null;
  }
  names.sort();
  return names.length ? path.join(dir, names[names.length - 1]) : null;
}

function digest(cwd) {
  const dir = logDir(repoRoot(cwd));
  const lines = [`[leftoff] Logs for this repo go in: ${dir}`];
  const file = newestLog(dir);
  if (!file) {
    lines.push('[leftoff] No log yet for this repo. Run /leftoff at the end of a session to save one.');
    return lines.join('\n');
  }
  let body = fs.readFileSync(file, 'utf8').trim();
  if (body.length > MAX_CHARS) body = `${body.slice(0, MAX_CHARS)}\n[truncated]`;
  lines.push(`[leftoff] Last session in this repo (${path.basename(file, '.md')}):`, body);
  return lines.join('\n');
}

function main() {
  let input = {};
  try {
    input = JSON.parse(fs.readFileSync(0, 'utf8') || '{}');
  } catch {
    // no or bad stdin: fall back to the process cwd
  }
  if (input.source === 'compact') return;
  process.stdout.write(`${digest(input.cwd || process.cwd())}\n`);
}

if (require.main === module) {
  try {
    main();
  } catch {
    // never block a session
  }
}

module.exports = { logDir, newestLog, digest };
