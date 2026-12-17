# Gap register

A strict built-versus-spec audit, so nothing missing goes unreported. One row per requirement or
feature. Check it before any "done" report and re-run it after every build wave.

States (fixed meanings, never upgraded without evidence):
- **usable**: a person can start the app, do it end to end and see the result.
- **partial**: some of the spec works; the row says what is missing.
- **backend only**: the logic or API exists but no screen or command reaches it.
- **missing**: not built.

`node scripts/kit.mjs status` counts the rows in each state.

| REQ / FEAT | What the spec asks | State | Evidence (screenshot, command, test) | What is missing |
|---|---|---|---|---|
| REQ-001 | | missing | | |
