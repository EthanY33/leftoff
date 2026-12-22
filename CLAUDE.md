# leftoff

Claude Code plugin. `/leftoff` saves a short log of the session, and a SessionStart hook gives the newest log to the next session in the same repo. Plain Node >= 18, no package.json, no dependencies. The README has install, use and how it works.

Run `bash scripts/check.sh` before you call a change done. CI runs the same script on Node 18 and 22, on Ubuntu, macOS and Windows.

## What ships
- An install copies `plugins/leftoff/` and nothing else, so the hook can't use a file from outside that folder. The `.claude/` folder at the root is only for working on this repo.
- This repo is its own marketplace, so a new install gets what's on main. A copy that's already installed only updates when `version` in `plugins/leftoff/.claude-plugin/plugin.json` changes.

## Hook
- It runs at the start of the user's sessions in every repo, and everything it prints is added to Claude's context. So it fails open: on an error it falls back (to the folder it runs in, or to "No log yet") or prints nothing, and it always exits 0, so the session starts as usual.
- It only reads local files and runs git, because the README promises that nothing leaves the user's machine.
- The rule for the log folder is written down in three places: `logDir()` in `hooks/session-start.js`, step 1 of `commands/leftoff.md`, and the README. Change them together, because the command writes the logs that the hook reads and no test compares them.
- The newest log is the last file name in sort order, so the name format in `commands/leftoff.md` has to keep sorting by time.
