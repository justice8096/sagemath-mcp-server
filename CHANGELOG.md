# Changelog

## Unreleased

### Changed

- **Directory plugin (`plugin/`, now 1.2.3).** The directory flagged the display name "Sage Math Tools" as reading like the SageMath maintainers' own. It is now "Sage Math Tools by Justice E. Chase", and the README says the project is independent of SageMath.
- **Directory plugin, 1.2.2.** 1.2.1 was refused for the same reason as 1.2.0: the manifest description still said the tools come from "a local server you add once", and the README still told the user to install the companion plugin and where to find it. 1.2.2 only names the companion plugin. It gives no instruction to install anything, no location, and no requirements for it.
- **Directory plugin, 1.2.1 (refused).** The Claude directory refused 1.2.0 because the skill and the README told the user to add a server the plugin does not declare. Both now name the companion plugin, `sage-math-tools-local`, and carry no server address and no setup command. `plugin/` has its own version from here on, since it no longer pins the server. `tests/plugin.test.ts` guards this.

### Added

- **Two Claude plugins.** The Claude directory accepts a server that runs on the user's computer only from Verified organizations, so the listing and the server are split:
  - `plugin/` (`sage-math-tools`) is the directory listing: the `symbolic-math` skill and a README with the one-time server setup. Nothing in it runs.
  - `plugin-local/` (`sage-math-tools-local`) is the full plugin: the same skill plus a pinned `npx` command that starts this server. Install it from this repository's marketplace.
- `.claude-plugin/marketplace.json`, offering `sage-math-tools-local`.
- `tests/plugin.test.ts`: versions and every pinned command must match `package.json`, the skill must be identical in both plugins, and `plugin/` may hold only its five expected files.

Neither plugin is part of the npm package.

### Fixed

- Both plugin manifests now set `icon` to `./.claude-plugin/icon.png`. The directory reads the listing icon from that field, not from the file name, so the bundled image was being ignored.

### Changed

- `SUBMISSION-NOTES.md` rewritten for the plugin route.

## 1.2.0 - 2026-12-01

Protocol release. The server now speaks MCP `2026-07-28` as well as the 2025-era protocol. The ten tools and what they compute are unchanged.

### Changed (may need action)

- **Node.js 20 or later is required** (was 18). The MCP SDK 2.x does not run on Node 18.
- Moved from `@modelcontextprotocol/sdk` 1.x to the SDK 2.x packages (`@modelcontextprotocol/server`, `@modelcontextprotocol/node`). The 1.x line stops at protocol `2025-11-25`.
- `express` 4 to 5.3.0 for the HTTP transport. Routes, the API key check, the 1 MB body limit (413) and malformed-JSON handling (400) behave as before.

### Added

- **MCP 2026-07-28 on both transports.** The server answers `server/discover`, accepts requests that carry their protocol version in `_meta` with no `initialize` handshake, and returns `resultType`, `ttlMs`, `cacheScope` and its identity on results.
- **Older clients keep working on the same endpoint.** A client that opens with `initialize` is served the 2025-era protocol, on stdio and on `POST /mcp`. Over HTTP those clients still get a plain JSON body.
- `tests/protocol-eras.test.ts`: the SDK's own client against both eras, over HTTP and stdio, plus checks that the API key is required in both.

### Changed (visible to clients)

- Tool input schemas in `tools/list` declare JSON Schema 2020-12 (was draft-07) and no longer carry `execution.taskSupport`.
- Calling a tool that does not exist returns a JSON-RPC error (`-32602`) where 1.1.x returned a tool result with `isError`.
- Validation error text is laid out as `field: message` (was `message at field`) and no longer starts with `MCP error -32602:`.
- `GET /mcp` and `DELETE /mcp` answer `405` (was `404`). The server is stateless and has never had sessions to open or close.

### Removed

- The Web Crypto shim for Node 18.

## 1.1.3 - 2026-12-01

Dependency security release. Tool behaviour is unchanged; two visible details differ (see Changed).

### Security

- `zod` upgraded from 3.25 to 4.6.7, which fixes GHSA-mrhx-c7xc-m3w5 (memory exhaustion when validating oversized constrained collections). This was the one advisory left open in 1.1.2. `npm audit --omit=dev` now reports no vulnerabilities.
- Development-only advisories remain through `@anthropic-ai/mcpb` (which bundles its own zod 3, plus `tmp` and `@inquirer/*`). They are not installed with the published package.

### Changed

- Validation error text now uses zod 4's wording, for example "Too big: expected number to be <=100" where 1.1.2 said "Number must be less than or equal to 100", and "Invalid input: expected string, received undefined" where it said "Required". The math-only and variable-name messages written in this project are unchanged.
- The tool input schemas in `tools/list` no longer carry `"additionalProperties": false`. Unknown arguments are ignored at run time, as before.

### Fixed

- `sbom.cdx.json` in 1.1.2 left out three production packages (`zod`, `zod-to-json-schema`, `safer-buffer`): `npm sbom --omit dev` drops packages that a development dependency also uses. The file is now the full `npm sbom` output filtered to the packages `npm ls --omit=dev --all` lists (124 install paths).

## 1.1.2 - 2026-12-01

Dependency security release. No change to how the server behaves.

### Security

- `npm audit fix` applied. Cleared from the shipped dependencies: `cross-spawn` (GHSA-ghv9-86vm-4v8m, command injection on Windows when spawning batch files, pulled in by the MCP SDK), `qs` (GHSA-4mjr-xmp4-gh2g, GHSA-6pq8-jhm2-2vcw, denial of service) and `express` (through `qs`).
- Minimum versions raised so a fresh install cannot resolve to the affected releases: `express` ^4.22.3 and `@modelcontextprotocol/sdk` ^1.32.2.
- **Still open:** `zod` 3.x (GHSA-mrhx-c7xc-m3w5, memory exhaustion when validating oversized constrained collections). The fix is only in zod 4.6.6, a major upgrade that is not part of this release. The HTTP transport already limits request bodies to 1 MB.
- Development-only advisories remain through `@anthropic-ai/mcpb` (`tmp`, `@inquirer/*`). They are not installed with the published package.

### Changed

- `sbom.cdx.json` regenerated with `npm sbom` (CycloneDX, production dependencies with transitive packages). The committed file was hand-written for 1.0.0 and listed three packages.

## 1.1.1 - 2026-11-20

Maintenance release. No change to how the server behaves.

### Changed

- Releases are now published to npm with trusted publishing (OIDC) from the Release workflow. No npm token is stored in the repository. This is the first version published that way.
- `package.json` metadata normalized with `npm pkg fix` (bin path and repository URL), which removes two warnings at publish time.

## 1.1.0 - 2026-11-20

Security release. All users should upgrade. Versions 1.0.0 and 1.0.1 are vulnerable.

### Security

- **Command injection through tool arguments (CWE-78, GHSA-2q55-r7q3-v3g3, GHSA-p73q-cgp8-6qg6, issue #1).** In local mode the program was placed in a shell command line. The escaping was wrong, so input such as `$(...)` ran as a shell command. SageMath is now started without a shell and receives the program as one argument. The escaping helpers are gone.
- **Shell re-parsing inside the Docker container.** The stock `sagemath/sagemath` entrypoint joins its arguments and runs them through `sh -c`. That broke ordinary expressions and allowed injection inside the container. Docker mode now sets `--entrypoint sage`.
- **HTTP transport started without authentication (CWE-306, GHSA-rg88-jr3x-6547).** With `API_KEY` unset, every request was accepted on all interfaces. The HTTP transport now refuses to start without `API_KEY` (16 characters or more), binds to `127.0.0.1` unless `HOST` is set, and compares keys in constant time. `deploy/docker-compose.yml` fails if `API_KEY` is missing and publishes the port on loopback by default.
- **Docker confinement.** Each call now runs with `--network none`, `--cap-drop ALL`, `--security-opt no-new-privileges`, a memory limit and a process limit. A timed-out container is killed.
- **Timeouts now kill the process.** Before, a timed-out computation kept running.
- **Honest tool annotation.** `sage_evaluate` is no longer marked read-only, so clients ask before running it.
- **Math-only structured tools.** Every tool except `sage_evaluate` now checks its expressions against an allow-list: numbers, names, operators, brackets, and a fixed list of math functions. Code is refused before anything runs.
- **Argument validation.** Variable-name fields accept identifiers only. The plot title can no longer end its string literal.
- **Dependencies.** `npm audit fix` applied (MCP SDK, express, body-parser, hono, fast-uri).
- `SECURITY.md` and `THREAT_MODEL.md` rewritten. They wrongly said the server had no HTTP endpoints and that escaping prevented injection.

### Changed (may need action)

- Docker is now the default when both Docker and a local `sage` are present. Before, a local `sage` won. Set `SAGE_EXECUTION_MODE=local` to keep the old behaviour. If Docker is installed but not running, the server warns and uses the local `sage`.
- The nine structured tools refuse input that is not plain mathematics, including functions outside the allow-list in `src/services/expression-guard.ts`. Use `sage_evaluate` for anything else.
- The default `SAGE_TIMEOUT` is now 120 seconds (was 30). A first call on a busy host, or a cold Docker start, can take longer than 30 seconds.
- `TRANSPORT=http` without `API_KEY` now exits with an error.
- The HTTP transport listens on `127.0.0.1` by default. Set `HOST=0.0.0.0` to accept remote connections.
- `GET /health` returns only `{"status":"ok"}`. The earlier detail moved to `GET /status`, which needs the key.
- HTTP request bodies are limited to 1 MB (was 50 MB).
- Programs longer than 100,000 bytes are rejected.

### Added

- `SAGE_EXECUTION_MODE` (`auto`, `local`, `docker`), `SAGE_DOCKER_NETWORK`, `SAGE_DOCKER_MEMORY`, `SAGE_DOCKER_PIDS_LIMIT`, `HOST`.
- Test suite (`npm test`) with regression tests for both advisories.

### Fixed

- Tool descriptions and error details were missing in the published npm package, because the locale files were not shipped. They are now included, with built-in English as a fallback.
- `deploy/Dockerfile` copied directories that do not exist.
- SageMath and Docker detection no longer depends on `which`, so it works on Windows.
- Error messages no longer repeat "SageMath execution failed:" twice.
- The compose files run an init process, so finished helper processes no longer collect as zombies in the container.
- The HTTP transport now works on Node 18.

### Credits

Thanks to @cazy8 and @shravank75 for private reports, and to Still OS Digital Holdings for issue #1.

## 1.0.1 - 2026-05-18

Official MCP Registry submission.

## 1.0.0 - 2026-05-18

First public release.
