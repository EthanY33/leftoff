---
description: Save where you left off in this repo, so the next session starts from it
---

Write a short log of this session so the next Claude Code session in this repo can pick up where we stopped.

1. Find the log folder: the `[leftoff] Logs for this repo go in:` line from the start of this session. If that line is missing, take the output of `git rev-parse --show-toplevel` (or the current directory outside git), replace every character that is not a letter or digit with `-`, and use `~/.claude/leftoff/<that>/`.
2. Create the folder if needed, then write `<folder>/<YYYY-MM-DD-HHmm>.md` (local time, 24-hour clock):

   ```
   # <one-line title of the session>
   **Did:** 1 to 3 bullets, concrete: files, commits, commands.
   **Decided:** choices made and why, or "none".
   **Next:** the single next step, specific enough to start on without asking.
   **Blocked:** anything waiting on someone or something, or "nothing".
   ```

   Keep it under 15 lines. Only facts from this session, no guesses.
3. Reply with one line: the path you wrote.

Notes from the user to include, if any: $ARGUMENTS
