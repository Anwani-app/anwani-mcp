# Changelog

## 1.1.8

- Fix the sign-in command for use without a global install: `npx -y -p anwani-mcp anwani-mcp-login`. The earlier documented command, `npx -y anwani-mcp-login`, failed with a 404.
- The "Not logged in" error now shows a command that works for npm users.
- Add install steps for Claude Code, Codex and VS Code.
- Clearer title, description and keywords for directories.
- Publish from GitHub Actions with npm Trusted Publishing, then to the Official MCP Registry.
- Add release tests, `SECURITY.md` and this changelog.

## 1.1.7 (2026-11-19)

- Registry icons.

## 1.1.6 (2026-11-19)

- Rename `session` to `check_session` (the old name still works) and add `get_address`.
- Clearer tool descriptions and output schemas.

## 1.1.5 (2026-11-19)

- List tools without a login; sign-in is required only when a tool is called.

## 1.1.4 (2026-11-16)

- Parameter descriptions, tool annotations and protocol version 2025-06-18.

## 1.1.3 and earlier (2026-09-27)

- First public releases.
