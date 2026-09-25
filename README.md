<p align="center"><img src="docs/hero.png" alt="leftoff: Claude Code remembers where you left off. A pixel crab fishing up a session log that reads: Added Free tier card, Next: add the Pro tier card." width="820"></p>

<p align="center">
  <a href="https://github.com/EthanY33/leftoff/actions/workflows/ci.yml"><img src="https://github.com/EthanY33/leftoff/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="https://github.com/EthanY33/leftoff/releases/latest"><img src="https://img.shields.io/github/v/release/EthanY33/leftoff" alt="Latest release"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue" alt="MIT license"></a>
</p>

Claude Code forgets everything when a session ends. leftoff makes the next session start where the last one stopped. Free, MIT, no account, nothing leaves your machine.

## Install

In Claude Code:

```
/plugin marketplace add EthanY33/leftoff
/plugin install leftoff@leftoff
```

Or from a terminal: `claude plugin marketplace add EthanY33/leftoff` then `claude plugin install leftoff@leftoff`.

Needs Node 18 or later on your PATH (the hook is one small Node script with no dependencies).

## Use

1. Work as usual. Before you close the session, run `/leftoff`. Anything you type after it goes into the log: `/leftoff pro tier pricing still undecided`.
2. Next time, open Claude Code in the same repo and ask "where did I leave off?", or just keep going. The log is already in context.

A log looks like this (a real one from testing):

```
# Added Free tier card to pricing page
**Did:**
- Appended `<section class="tier">` Free card ($0/mo, 1 site) to `pricing.html`
- Committed as 41c6617 "feat: add Free tier card to pricing page"
**Decided:** Plain unstyled HTML to match the rest of the site; left the "free while in beta" line untouched.
**Next:** Add a Pro tier card to `pricing.html` using the same `<section class="tier">` structure (user said Pro is next).
**Blocked:** nothing (Pro tier price and features not yet specified; ask the user).
```

In the next session, "where did i leave off?" was answered from that log in one turn, with no tool calls.

## How it works

- Logs live in `~/.claude/leftoff/<repo>/YYYY-MM-DD-HHmm.md`, one folder per repo (the repo's path with every character that isn't a letter or digit turned into `-`). Set `LEFTOFF_HOME` to keep them somewhere else, such as a synced or git-tracked folder.
- On startup, resume and `/clear`, a SessionStart hook prints the log folder and the newest log (up to 4,000 characters). Claude Code adds a SessionStart hook's output to the session's context. After a compaction it prints nothing.
- The hook only reads local files and runs `git rev-parse --show-toplevel`. It fails open, so a problem never blocks a session.

## Uninstall

```
/plugin uninstall leftoff@leftoff
/plugin marketplace remove leftoff
```

Your logs stay in `~/.claude/leftoff/` until you delete them.

## Develop

```
node --test test/session-start.test.js
```

To try a local copy without installing: `claude --plugin-dir plugins/leftoff`.

## License

MIT. Not affiliated with Anthropic.
