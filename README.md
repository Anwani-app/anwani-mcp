# Anwani MCP

[![npm](https://img.shields.io/npm/v/anwani-mcp)](https://www.npmjs.com/package/anwani-mcp)
[![Glama](https://glama.ai/mcp/servers/Anwani-app/anwani-mcp/badges/score.svg)](https://glama.ai/mcp/servers/Anwani-app/anwani-mcp)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](https://github.com/Anwani-app/anwani-mcp/blob/main/LICENSE)
[![mcptry](https://mcptry.com/badge/io.github.Anwani-app/anwani-mcp)](https://mcptry.com/servers/io.github.Anwani-app/anwani-mcp)

Anwani is a digital addressing platform that gives every physical location a permanent 9-digit address code.

This MCP connects AI agents to Anwani so they can create and manage those codes through OAuth — same account, ownership, and limits.

Create, list, update, share, and delete your Anwani addresses through OAuth, with the same ownership, permissions, and account limits used across Anwani.

Product page: https://9code.app/ai-agents

Sign-in uses Google OAuth + PKCE in the browser — approve once, then the bridge saves the token on this machine.

OAuth client id: `anwani-cursor`

This package is a **connection client only**. It does not contain Firebase project internals, Firestore paths, or server secrets.

## Requirements

- Node.js 18+
- An MCP client: Claude Code, Codex, VS Code, Cursor, or another client that runs stdio servers
- An Anwani account (created automatically during Google consent if you are new)

## 1. Sign in

```bash
npx -y -p anwani-mcp anwani-mcp-login
```

Or with a global install:

```bash
npm install -g anwani-mcp
anwani-mcp-login
```

What happens:

1. A local callback server starts on this machine
2. Your browser opens the Anwani authorize page
3. You sign in with Google and click **Allow**
4. The browser returns to localhost — the bridge saves the token automatically

No JSON paste. Never paste codes or tokens into chat.

Access lasts up to 30 days; run the same command again when it expires.

Fallback (rare), if loopback is blocked on your network: `npx -y -p anwani-mcp anwani-mcp-login --paste`

## 2. Add it to your AI client

### Claude Code

```bash
claude mcp add anwani --scope user -- npx -y anwani-mcp
```

### Codex

```bash
codex mcp add anwani -- npx -y anwani-mcp
```

### VS Code

Add to `.mcp.json` in your workspace root, or to `~/.copilot/mcp-config.json` for all workspaces:

```json
{
  "mcpServers": {
    "anwani": {
      "command": "npx",
      "args": ["-y", "anwani-mcp"]
    }
  }
}
```

### Cursor

Add to `~/.cursor/mcp.json`. Most other MCP clients accept the same format:

```json
{
  "mcpServers": {
    "anwani": {
      "command": "npx",
      "args": ["-y", "anwani-mcp"]
    }
  }
}
```

## 3. Try it

Open a **new** chat and ask, for example:

- "List my Anwani addresses."
- "Create an Anwani address for my shop at 24.7136, 46.6753 and label it Main branch."
- "Add a delivery note to address 365131449: yellow door, ring the bell."
- "Give me the share link for my Main branch address."

To create an address, provide a real map pin: coordinates, or a Maps link your agent can read them from (the tool itself takes latitude and longitude). The agent must not invent a location.

## Tools

| Tool | Needs scope | Notes |
|------|-------------|--------|
| `check_session` | — | Connection status + granted scopes (no internal IDs); legacy name `session` still works |
| `list_addresses` | `address:read` | Your addresses only, most recently updated first |
| `get_address` | `address:read` | One owned address by its 9-digit code |
| `create_address` | `address:create` | Requires `idempotency_key` + real lat/lng from you |
| `patch_address` | `address:update` | Field patch; coordinates locked after create |
| `share_address` | `address:share` | Public `9code.app/code/…` link |
| `delete_address` | `address:delete` | Destructive |

The pin of an address cannot be changed after it is created. Photo upload is not available via this bridge — use the Anwani app or Telegram for photos.

## Security

- Tokens live in `~/.anwani-mcp/` (never inside this package).
- Access tokens are opaque `anwani_at_…` values.
- Same account quota as the app / Telegram (usually 10 addresses).
- Signing in again invalidates earlier tokens of this client for your account; other connected clients are not affected. To revoke access entirely, email support@9code.app.
- To report a vulnerability, see [SECURITY.md](https://github.com/Anwani-app/anwani-mcp/blob/main/SECURITY.md).

## From source

```bash
git clone https://github.com/Anwani-app/anwani-mcp.git
cd anwani-mcp
node login.mjs
```

## Tests

Release checks (no account or network needed):

```bash
npm test
```

Live check against your own account, after signing in (read-only unless you pass `--create`):

```bash
node smoke.mjs
```

## Connection types

- Local (stdio): `npx -y anwani-mcp`, after signing in
- Remote (streamable HTTP): `https://us-central1-nine-code-anwani.cloudfunctions.net/mcpRemote`

Changes per version are in [CHANGELOG.md](https://github.com/Anwani-app/anwani-mcp/blob/main/CHANGELOG.md). Maintainers: see [PUBLISH.md](https://github.com/Anwani-app/anwani-mcp/blob/main/PUBLISH.md).

## License

MIT
