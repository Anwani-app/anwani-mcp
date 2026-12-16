// Release checks. No network and no Anwani account needed: `npm test`.

import assert from 'node:assert/strict';
import { execSync, spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const readJson = (name) => JSON.parse(readFileSync(path.join(ROOT, name), 'utf8'));
const pkg = readJson('package.json');
const server = readJson('server.json');

const TOOLS = [
  'check_session',
  'create_address',
  'delete_address',
  'get_address',
  'list_addresses',
  'patch_address',
  'share_address',
];

let tmp;
let installed;
let packedFiles;

// Test what users get: pack the tarball and install it into an empty folder.
before(() => {
  tmp = mkdtempSync(path.join(os.tmpdir(), 'anwani-mcp-test-'));
  const [info] = JSON.parse(
    execSync(`npm pack --json --pack-destination "${tmp}"`, {
      cwd: ROOT,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }),
  );
  packedFiles = info.files.map((f) => f.path);
  execSync(
    `npm install --prefix "${tmp}" --offline --no-audit --no-fund "${path.join(tmp, info.filename)}"`,
    { cwd: tmp, stdio: 'ignore' },
  );
  installed = path.join(tmp, 'node_modules', pkg.name);
});

after(() => {
  if (tmp) rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
});

/** Empty home folder, so a developer's real token is never read or used. */
const cleanEnv = () => ({ ...process.env, HOME: tmp, USERPROFILE: tmp });

/** Send JSON-RPC requests to the installed bridge and collect the replies by id. */
function rpc(requests) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [path.join(installed, pkg.bin['anwani-mcp'])], {
      env: cleanEnv(),
      stdio: ['pipe', 'pipe', 'inherit'],
    });
    const replies = new Map();
    let buffer = '';
    const timer = setTimeout(() => {
      child.kill();
      reject(new Error('the bridge did not answer within 15s'));
    }, 15_000);
    child.on('error', reject);
    child.stdout.setEncoding('utf8');
    child.stdout.on('data', (chunk) => {
      buffer += chunk;
      const lines = buffer.split('\n');
      buffer = lines.pop();
      for (const line of lines) {
        const msg = JSON.parse(line);
        replies.set(msg.id, msg);
      }
      if (replies.size === requests.length) child.stdin.end();
    });
    child.on('close', (code) => {
      clearTimeout(timer);
      if (code === 0) resolve(replies);
      else reject(new Error(`the bridge exited with code ${code}`));
    });
    for (const r of requests) child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', ...r })}\n`);
  });
}

test('package.json and server.json agree', () => {
  assert.equal(server.version, pkg.version);
  assert.equal(server.name, pkg.mcpName);
  const npm = server.packages.find((p) => p.registryType === 'npm');
  assert.equal(npm.identifier, pkg.name);
  assert.equal(npm.version, pkg.version);
});

test('registry title and description fit the 100-character limit', () => {
  assert.ok(server.title.length <= 100);
  assert.ok(server.description.length <= 100);
});

test('changelog has an entry for this version', () => {
  const changelog = readFileSync(path.join(ROOT, 'CHANGELOG.md'), 'utf8');
  const versions = [...changelog.matchAll(/^## (\d+\.\d+\.\d+)(?= |\r?$)/gm)].map((m) => m[1]);
  assert.ok(versions.includes(pkg.version));
});

test('tarball has both commands and no local auth state', () => {
  assert.deepEqual(pkg.bin, {
    'anwani-mcp': 'anwani-mcp.js',
    'anwani-mcp-login': 'anwani-mcp-login.js',
  });
  for (const file of Object.values(pkg.bin)) assert.ok(existsSync(path.join(installed, file)));
  assert.deepEqual(
    packedFiles.filter((f) => /token|pkce|paste|\.env/i.test(f)),
    [],
  );
});

test('bridge starts and lists all tools without a login', async () => {
  const replies = await rpc([
    {
      id: 1,
      method: 'initialize',
      params: {
        protocolVersion: '2025-06-18',
        capabilities: {},
        clientInfo: { name: 'test', version: '0' },
      },
    },
    { id: 2, method: 'tools/list' },
  ]);
  assert.deepEqual(replies.get(1).result.serverInfo, { name: 'anwani', version: pkg.version });
  const names = replies.get(2).result.tools.map((t) => t.name).sort();
  assert.deepEqual(names, TOOLS);
});

test('calling a tool without a login explains how to log in', async () => {
  const replies = await rpc([
    { id: 1, method: 'tools/call', params: { name: 'list_addresses', arguments: {} } },
  ]);
  const { result } = replies.get(1);
  assert.equal(result.isError, true);
  assert.match(result.content[0].text, /npx -y -p anwani-mcp anwani-mcp-login/);
});

test('login command builds a PKCE authorize URL', () => {
  // Through the command npm creates, as a user runs it.
  const command = path.join(tmp, 'node_modules', '.bin', 'anwani-mcp-login');
  const stdout = execSync(`"${command}" --url-only`, { env: cleanEnv(), encoding: 'utf8' });
  const url = new URL(stdout.trim());
  assert.equal(url.searchParams.get('code_challenge_method'), 'S256');
  assert.ok(url.searchParams.get('code_challenge'));
});

// `npx anwani-mcp-login` looks for a package of that name, which does not exist on npm.
test('docs never use the broken npx login command', () => {
  for (const file of ['README.md', 'PUBLISH.md', 'smithery.yaml']) {
    const text = readFileSync(path.join(ROOT, file), 'utf8');
    assert.doesNotMatch(text, /npx\s+(-y\s+|--yes\s+)*anwani-mcp-login/, file);
  }
});
