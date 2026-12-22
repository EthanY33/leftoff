# Review instructions

Failure in this repo means a session starts with the wrong log or none, or the hook gets in the way of a session. That's always Important.

- A claim about behavior needs a file and a line as evidence.
- If a bug is part of a pattern, say so, so every case gets fixed.
- When `logDir()` in `plugins/leftoff/hooks/session-start.js` changes, check that step 1 of `plugins/leftoff/commands/leftoff.md` and the README describe the same folder. The command writes the logs that the hook reads, and no test compares them.
- When the hook changes, check that every error still ends in exit 0 and without an error message, that nothing is printed after a compaction, and that it makes no network request. The README promises that a problem never blocks a session and that nothing leaves the user's machine.
- When something in `plugins/leftoff/` changes, check if `version` in its `plugin.json` has to go up too. An installed copy only updates when the version changes.
- A change that makes a test, `scripts/check.sh`, the Stop hook or a workflow less strict is Important, even when CI is green.
- Skip lockfiles, generated files and anything CI already checks.
- Style and naming are a Nit. Report five of those at most.
