# Claude directory submission notes

Status as of 2026-12-01: the plugin folder is built and validates locally. Not yet submitted.

## What changed since the May 2026 notes

The directory no longer accepts desktop extensions (MCPB) and those listings are deprecated. A local MCP server is listed by shipping it inside a plugin. The earlier notes pointed at the desktop-extension form; that route is closed.

- Portal: https://claude.ai/directory/manage
- How to submit: https://claude.com/docs/plugins/submit.md
- What the checks look for: https://claude.com/docs/plugins/pre-submission-checklist.md
- Policy: https://support.claude.com/en/articles/13145358-anthropic-software-directory-policy

## What is submitted

The folder `plugin/` in this repository.

| File | Purpose |
|---|---|
| `plugin/.claude-plugin/plugin.json` | Name `sage-math-tools`, version, description, author, license |
| `plugin/.claude-plugin/icon.png` | 1024 x 1024 listing icon. The portal takes the icon only once, the first time the plugin is saved or submitted |
| `plugin/.mcp.json` | Starts the server with `npx -y @justice8096/sagemath-mcp-server@<version>`, pinned to an exact version |
| `plugin/skills/symbolic-math/SKILL.md` | Tells Claude when to use the tools and how to write inputs |
| `plugin/README.md` | Becomes the listing description. States what the plugin runs, downloads and sends |
| `plugin/LICENSE` | CC0-1.0 |

`.claude-plugin/marketplace.json` at the repository root lets Claude Code install the plugin straight from this repository for testing.

## Portal fields

| Step | Value |
|---|---|
| What to submit | Plugin bundle |
| Repository | `justice8096/sagemath-mcp-server` |
| Plugin path | `plugin` |
| Branch or tag | leave empty (follows `main`) |
| Reads or stores personal data | No |
| Sends data to services other than declared connectors | No. The user's machine contacts the npm registry to fetch the pinned package, and Docker Hub for the SageMath image in Docker mode. No conversation data is sent anywhere |
| Data retention | Not applicable. Nothing is stored; tool calls are logged to the server's standard error on the user's machine |
| Intended for people under 18 | No |
| Contact email | justice8096@gmail.com |

## Holds to expect

These are holds for a reviewer, not rejections.

- **Runs a pinned npx or uvx package.** Always held: the package's own dependencies resolve at install time.
- **Name may be confused with an existing listing / known brand.** Possible, because the name contains "sage" and the README names SageMath. The plugin wraps SageMath and says so; it does not present itself as an official SageMath project.
- **Security scan.** `sage_evaluate` runs arbitrary SageMath (Python) on the user's machine. It is annotated as not read-only and destructive, so Claude asks before each call, and the README says this plainly. The other nine tools accept plain mathematics only.

## Before submitting

1. From the repository root: `claude plugin validate ./plugin` and `claude plugin validate .`
2. Install it locally and run the README prompts: `/plugin install sage-math-tools --marketplace justice8096/sagemath-mcp-server`
3. Connect GitHub on claude.ai for the organization you submit from.

## Each release

`tests/plugin.test.ts` fails if the plugin version, the marketplace entry or the npx pin differ from `package.json`. Bump all of them with the version. The directory follows `main`, and the package is published from the tag, so between the merge and the publish the pin names a version that is not on npm yet. Tag straight after merging a version bump.

## Other listings

- npm: `@justice8096/sagemath-mcp-server`
- MCP Registry: `io.github.justice8096/sagemath-mcp-server`. The registry does not follow npm; publish `server.json` to it after each release.
