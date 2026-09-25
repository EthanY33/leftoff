# Changelog

## 1.0.0 - 2026-09-25

First release.

- `/leftoff` writes a short log of the session to `~/.claude/leftoff/<repo>/YYYY-MM-DD-HHmm.md`: what you did, what you decided, the next step, what's blocked. Notes after the command go into the log.
- A SessionStart hook (startup, resume and `/clear`) gives the next session in the same repo the log folder and the newest log, up to 4,000 characters. It prints nothing after a compaction and fails open.
- `LEFTOFF_HOME` moves the logs to another folder.
- Tested on Node 18 and 22 on Linux, macOS and Windows.
