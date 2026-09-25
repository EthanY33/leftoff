# leftoff

Claude Code forgets everything when a session ends. leftoff makes the next session start where the last one stopped.

- `/leftoff` at the end of a session writes a short log: what you did, what you decided, the next step, what's blocked.
- A SessionStart hook hands the newest log for the repo to the next session, so "where did I leave off?" gets answered from context, with no digging.

## Install

In Claude Code:

```
/plugin marketplace add EthanY33/leftoff
/plugin install leftoff@leftoff
```

Needs Node 18 or later on your PATH (the hook is one small Node script, no dependencies).

## Use

1. Work as usual. Before you close the session, run `/leftoff` (add notes after it if you want them in the log: `/leftoff pro tier pricing still undecided`).
2. Next time, in the same repo, open Claude Code and ask "where did I leave off?", or just keep going: the log is already in context.

A log looks like this:

```
# Added Free tier card to pricing page
**Did:**
- Appended `<section class="tier">` Free card ($0/mo, 1 site) to `pricing.html`
- Committed as 41c6617 "feat: add Free tier card to pricing page"
**Decided:** Plain unstyled HTML to match the rest of the site; left the "free while in beta" line untouched.
**Next:** Add a Pro tier card to `pricing.html` using the same `<section class="tier">` structure (user said Pro is next).
**Blocked:** nothing (Pro tier price and features not yet specified; ask the user).
```

## How it works

- Logs live in `~/.claude/leftoff/<repo>/YYYY-MM-DD-HHmm.md`, one folder per repo (the repo's path with every non-alphanumeric character turned into `-`). Set `LEFTOFF_HOME` to keep them somewhere else, such as a synced or git-tracked folder.
- On startup, resume and `/clear`, the hook prints the log folder and the newest log (up to 4,000 characters). Claude Code adds a SessionStart hook's output to the session's context. After a compaction it prints nothing.
- Nothing leaves your machine. The hook reads local files and runs `git rev-parse --show-toplevel`; it fails open, so a problem never blocks a session.

## Test

```
node --test test/session-start.test.js
```

## License

MIT
