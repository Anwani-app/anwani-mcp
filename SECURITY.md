# Security

## Report a vulnerability

Email support@9code.app with the subject "Security: anwani-mcp". Please do not open a public issue.

Include the version, the steps to reproduce, and the impact. Never send a real access token.

## Supported versions

Fixes are released in the latest npm version only.

## How this package handles access

- Sign-in uses OAuth with PKCE in your browser. The package never sees your Google password.
- The access token is stored in `~/.anwani-mcp/token.json` on your machine and is sent only to the Anwani API.
- The package contains no server secrets.
- Access lasts up to 30 days. There is no automatic renewal.
- Signing in again invalidates earlier tokens of this client for your account. Other connected clients are not affected.
- To revoke access entirely, email support@9code.app.
