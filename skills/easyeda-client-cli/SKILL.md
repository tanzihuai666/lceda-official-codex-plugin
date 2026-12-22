---
name: easyeda-client-cli
description: Use the installed LCEDA Pro / EasyEDA Pro desktop CLI for session inspection, runtime API discovery, project automation, and manufacturing exports.
---

# EasyEDA Pro Client CLI

This is a thin Codex skill wrapper for the official desktop CLI. It does not redistribute the upstream documentation. A pinned checkout lives at `references/upstream/` as a Git submodule; initialize submodules before use.

## Principles

- Prefer runtime discovery over remembered API signatures: use `lceda-pro --help`, `doc api`, or `doc format`.
- Run extension code with `--ext-uuid eda` and verify the JSON envelope has `ok: true`.
- Use forward slashes in paths passed to JavaScript or CLI arguments.
- Never hardcode a user's home directory or project path in repository files.
- Do not print, commit, or share access tokens, session IDs, or private project paths.
- Close headless sessions with `session close --session <id> --destroy` after work is complete.
- Save or modify a project, wait for the editor to settle, then re-read the netlist, render the drawing, and run DRC.

## Common Workflow

1. Check connectivity and version with `lceda-pro doctor`.
2. Open an existing project using `lceda-pro open --path <project.eprj3> --headless true`.
3. Query APIs with `lceda-pro doc api` and inspect methods before invoking them.
4. Run a controlled batch with `lceda-pro invoke --session <id> --ext-uuid eda`.
5. Re-open or reload the saved project and verify the netlist, drawing, and DRC.
6. Close the headless session when finished.

## Upstream Documentation

After `git submodule update --init --recursive`, read:

- `references/upstream/README.md`
- `references/upstream/cli-for-ai.md`
- `references/upstream/easyeda-cli.md`
- `references/upstream/easyeda-format.md`

The upstream repository is linked in the root `THIRD_PARTY_NOTICES.md`. Its license status is not changed by this wrapper.
