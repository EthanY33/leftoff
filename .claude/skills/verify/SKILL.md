---
name: verify
description: Check a leftoff change by running the real SessionStart hook the way Claude Code does, with a throwaway home folder. Use after changing plugins/leftoff/ or .claude-plugin/, before committing.
---

`bash scripts/check.sh` runs the unit tests. This is the other half: start sessions the way Claude Code does, and read what the hook tells them. It needs Node 18 or newer and git. No accounts, and the real `~/.claude` stays out of it.

## Set up a home folder and a project

From the repo root:

```bash
REPO=$PWD
rm -rf /tmp/leftoff-verify && mkdir -p /tmp/leftoff-verify/project/src && cd /tmp/leftoff-verify || exit 1
git init -q project
mkdir -p home/.claude/plugins/cache/leftoff/leftoff
cp -r "$REPO/plugins/leftoff" home/.claude/plugins/cache/leftoff/leftoff/test
cat > start.js <<'EOF'
// node start.js <source> [folder] [stdin]
// Starts a session like Claude Code: if the matcher in hooks.json fits the source, it runs the
// hook's command in the folder and gives it the session's details as JSON on stdin.
const { spawnSync } = require('child_process'), fs = require('fs'), path = require('path');
const [source, folder = 'project', stdin] = process.argv.slice(2);
const home = path.resolve('home'), cwd = path.resolve(folder), id = '00893aaf-19fa-41d2-8238-13269b9b3ca0';
const plugin = path.join(home, '.claude/plugins/cache/leftoff/leftoff/test');
const transcript = path.join(home, '.claude/projects', cwd.replace(/[^A-Za-z0-9]/g, '-'), `${id}.jsonl`);
fs.mkdirSync(path.dirname(transcript), { recursive: true });
fs.writeFileSync(transcript, '{"type":"user","message":{"role":"user","content":"a line from the transcript"}}\n');
const input = stdin || JSON.stringify({ session_id: id, transcript_path: transcript, cwd, hook_event_name: 'SessionStart', source, model: 'claude-opus-5' });
const env = { ...process.env, HOME: home, USERPROFILE: home, LEFTOFF_HOME: '', CLAUDE_PLUGIN_ROOT: plugin };
const { hooks } = JSON.parse(fs.readFileSync(path.join(plugin, 'hooks/hooks.json'), 'utf8'));
const entries = hooks.SessionStart.filter(({ matcher }) => new RegExp(`^(${matcher})$`).test(source));
if (!entries.length) console.log('no hook runs');
for (const { command } of entries.flatMap((entry) => entry.hooks)) {
  const run = spawnSync(command, { shell: 'bash', cwd, env, input, encoding: 'utf8' });
  console.log(`${run.stdout}${run.stderr}exit ${run.status}`);
}
EOF
```

An install copies `plugins/leftoff/` and nothing else, so this does too. Run the block again after you edit the plugin. Every block below starts with its own `cd`, because a new Bash call starts in the repo again.

## Go through the part you changed

**Hook** (`hooks/session-start.js`, `hooks/hooks.json`)

```bash
cd /tmp/leftoff-verify || exit 1
node start.js startup
LOGS=$(node start.js startup | sed -n 's/^\[leftoff\] Logs for this repo go in: //p')
mkdir -p "$LOGS" || exit 1
printf '# Older session\n**Next:** something that is done by now\n' > "$LOGS/2026-01-05-0900.md"
printf '# Added the Free tier card\n**Did:** pricing.html\n**Decided:** none\n**Next:** add the Pro tier card\n**Blocked:** nothing\n' > "$LOGS/2026-01-05-1730.md"
for source in startup resume clear compact; do echo "--- $source"; node start.js $source; done
echo "--- startup in a subfolder"; node start.js startup project/src
```

The first session gets a folder in the throwaway home and `No log yet`. After that, startup, resume and clear print the 17:30 log and not the older one, and so does the subfolder. After a compaction no hook runs. Nothing from the transcript ever shows up.

**Command** (`commands/leftoff.md`)

It's a prompt, so follow it yourself, with the folder line that `node start.js startup` printed as the one from the start of the session. Then run `node start.js startup` again: your log has to come up. Step 1 has a rule for when the folder line is missing. These two lines have to be the same:

```bash
cd /tmp/leftoff-verify/project || exit 1
git rev-parse --show-toplevel | sed 's/[^A-Za-z0-9]/-/g'
ls ../home/.claude/leftoff
```

**Manifests** (`.claude-plugin/`, `plugin.json`, `hooks.json`)

From the repo root, if `claude` is on the PATH. It reads the files the way Claude Code does, without starting a session.

```bash
claude plugin validate .; echo "exit $?"
claude plugin validate plugins/leftoff; echo "exit $?"
```

## Try something that should fail

The hook must never get in the way of a session, so all of these exit 0.

```bash
cd /tmp/leftoff-verify || exit 1
LOGS=$(node start.js startup | sed -n 's/^\[leftoff\] Logs for this repo go in: //p')
[ -d "$LOGS" ] || exit 1
echo "--- stdin isn't JSON"; node start.js startup project 'not json'
echo "--- the newest log has 9,000 characters"; head -c 9000 /dev/zero | tr '\0' x > "$LOGS/9999-01-01-0000.md"; node start.js startup | tail -c 40
echo "--- the newest log can't be read"; mkdir "$LOGS/9999-01-02-0000.md"; node start.js startup
```

Without JSON the hook uses the folder it runs in, so the newest log comes up as usual. The long log ends in `[truncated]`. With a log it can't read, the hook prints nothing at all.

Show the commands you ran with their output and exit codes, then `rm -rf /tmp/leftoff-verify`.
