'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const { logDir, newestLog } = require('../plugins/leftoff/hooks/session-start.js');

const HOOK = path.join(__dirname, '..', 'plugins', 'leftoff', 'hooks', 'session-start.js');

function run(cwd, home, source = 'startup') {
  return execFileSync(process.execPath, [HOOK], {
    input: JSON.stringify({ cwd, source, hook_event_name: 'SessionStart' }),
    env: { ...process.env, LEFTOFF_HOME: home },
    encoding: 'utf8',
  });
}

test('logDir keys one folder per repo path', () => {
  const d = logDir('/a/b-c', '/h');
  assert.strictEqual(path.basename(d), path.resolve('/a/b-c').replace(/[^A-Za-z0-9]/g, '-'));
});

test('newestLog picks the latest timestamped file', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'leftoff-'));
  for (const n of ['2026-09-20-0900.md', '2026-09-23-1141.md', '2026-09-21-2200.md', 'notes.txt']) fs.writeFileSync(path.join(dir, n), n);
  assert.strictEqual(path.basename(newestLog(dir)), '2026-09-23-1141.md');
  assert.strictEqual(newestLog(path.join(dir, 'missing')), null);
});

test('hook prints the folder and the newest log', () => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'leftoff-home-'));
  const repo = fs.mkdtempSync(path.join(os.tmpdir(), 'leftoff-repo-'));
  let out = run(repo, home);
  assert.match(out, /Logs for this repo go in:/);
  assert.match(out, /No log yet/);
  const dir = logDir(repo, home);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, '2026-09-23-1141.md'), '# shipped v1\n**Next:** check billing\n');
  out = run(repo, home);
  assert.match(out, /Last session in this repo \(2026-09-23-1141\)/);
  assert.match(out, /\*\*Next:\*\* check billing/);
});

test('hook stays quiet after a compaction', () => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'leftoff-home-'));
  assert.strictEqual(run(os.tmpdir(), home, 'compact'), '');
});
