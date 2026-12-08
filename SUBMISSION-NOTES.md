# Claude directory submission notes

Status as of 2026-12-01: the portal's Validate step refused the first build because it bundled the local server. The directory plugin is now skills only and validates locally. Not yet submitted.

## Refusal of 2026-12-08 and the fix

The directory refused `plugin/` 1.2.0. The finding:

> Text in your plugin tells Claude or the user to add an MCP server that the plugin does not declare, so its tools could not be reviewed. [...] If another plugin of yours has the server, name that plugin and leave out its address and install command.

So the pinned setup command is not a reviewer hold, as these notes expected. It is a refusal. `plugin/` 1.2.1 names the companion plugin `sage-math-tools-local` and carries no server address, no setup command and no configuration snippet, in the README and in the skill. The same skill file ships in `plugin-local/`.

`plugin/` now has its own version, at or above the package version. It no longer has to wait for an npm publish.

1.2.1 was refused again on 2026-12-08 with the same finding. Two things were still there: the `description` in `plugin.json` said the tools come from "a local server you add once", and the README told the user to install the companion plugin, where it is, and what it needs. 1.2.2 removes all of that. The README and the skill name `sage-math-tools-local` as the plugin the tools belong to, and nothing more.

1.2.2 then drew a display-name finding: a name that is only a project's name reads as the maintainer's own. 1.2.3 uses "Sage Math Tools by Justice E. Chase" and adds a line to the README saying the project is independent of SageMath.

If the undeclared-server finding comes back, the remaining routes are the one-time appeal in the portal, or declaring a server the user hosts: a remote entry whose address the user types in.

Parts of the sections below describe the 1.2.0 layout and are kept for history.

## What changed since the May 2026 notes

The directory no longer accepts desktop extensions (MCPB) and those listings are deprecated. The earlier notes pointed at the desktop-extension form; that route is closed.

The docs say to ship a local MCP server inside a plugin, but the portal accepts a server that runs on the user's computer only from Verified organizations, and there is no application for Verified. The portal's finding, 2026-12-01:

> The directory accepts MCP servers that run on the user's computer only from Verified organizations, and your organization isn't one. Remove every MCP server that runs on the user's computer, then validate again.

The same rule is reported to cover command hooks, script files and lockfile installs. So there are two plugins:

- `plugin/` is the directory listing: one skill, a README with the one-time server setup, license, icon. Nothing in it runs.
- `plugin-local/` is the full plugin with the pinned npx server. It is offered through this repository's own marketplace, where the directory's rule does not apply.

If the organization becomes Verified, submit `plugin-local/` instead and retire the split.

- Portal: https://claude.ai/directory/manage
- How to submit: https://claude.com/docs/plugins/submit.md
- What the checks look for: https://claude.com/docs/plugins/pre-submission-checklist.md
- Policy: https://support.claude.com/en/articles/13145358-anthropic-software-directory-policy

## What is submitted

The folder `plugin/` in this repository (skills only).

| File | Purpose |
|---|---|
| `plugin/.claude-plugin/plugin.json` | Name `sage-math-tools`, version, description, author, license |
| `plugin/.claude-plugin/icon.png` | 1024 x 1024 listing icon, named by the `icon` field in `plugin.json` (the directory reads the field, not the file name). The portal takes the icon only once, the first time the plugin is saved or submitted |
| `plugin/skills/symbolic-math/SKILL.md` | Tells Claude when to use the tools and how to write inputs |
| `plugin/README.md` | Becomes the listing description. Gives the one-time setup for the server (`claude mcp add ...`, pinned) and states what runs, downloads and sends |
| `plugin/LICENSE` | CC0-1.0 |

`.claude-plugin/marketplace.json` at the repository root offers `plugin-local/` as `sage-math-tools-local`:

```
/plugin install sage-math-tools-local --marketplace justice8096/sagemath-mcp-server
```

## Portal fields

| Step | Value |
|---|---|
| What to submit | Plugin bundle |
| Repository | `justice8096/sagemath-mcp-server` |
| Plugin path | `plugin` |
| Branch or tag | leave empty (follows `main`) |
| Reads or stores personal data | No |
| Sends data to services other than declared connectors | No. The plugin is one skill file and contacts nothing. The separate server, if the user adds it, is fetched from the npm registry, and Docker mode pulls the SageMath image from Docker Hub |
| Data retention | Not applicable. Nothing is stored; tool calls are logged to the server's standard error on the user's machine |
| Intended for people under 18 | No |
| Contact email | justice8096@gmail.com |

## Holds to expect

These are holds for a reviewer, not rejections.

- **The setup command in the README and the skill.** The scanner reads prose and code blocks; a pinned `npx` line that the plugin itself never runs may still be flagged. If it is, move the command out of `SKILL.md` and leave it in the README only.
- **Name may be confused with an existing listing / known brand.** Possible, because the name contains "sage" and the README names SageMath. The plugin wraps SageMath and says so; it does not present itself as an official SageMath project.
- **Security scan.** The plugin runs nothing. The README says plainly that the companion server's `sage_evaluate` tool runs arbitrary SageMath (Python) and is annotated so Claude asks before each call.

## Before submitting

1. From the repository root: `claude plugin validate ./plugin`, `claude plugin validate ./plugin-local` and `claude plugin validate .`
2. Install the full plugin locally and run the README prompts: `/plugin install sage-math-tools-local --marketplace justice8096/sagemath-mcp-server`
3. Connect GitHub on claude.ai for the organization you submit from.

## Each release

`tests/plugin.test.ts` fails if either plugin's version, the marketplace entry, the npx pin, or a pinned command in a README or the skill differs from `package.json`; if the two copies of `SKILL.md` differ; or if anything beyond the five expected files appears in `plugin/`. Bump all of them with the version. The directory follows `main`, and the package is published from the tag, so between the merge and the publish the pin names a version that is not on npm yet. Tag straight after merging a version bump.

## Other listings

- npm: `@justice8096/sagemath-mcp-server`
- MCP Registry: `io.github.justice8096/sagemath-mcp-server`. The registry does not follow npm; publish `server.json` to it after each release.
