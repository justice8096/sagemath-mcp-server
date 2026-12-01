# Sage Math Tools (with local server)

Exact symbolic math for Claude, computed by [SageMath](https://www.sagemath.org/) running on your own machine.

Claude is good at setting up a problem and weaker at long mechanical calculation. This plugin gives Claude ten tools that hand the mechanical step to a real computer algebra system, so the answer to an integral, a factorization or an eigenvalue problem is computed, not estimated.

This is the full plugin: it starts the SageMath server for you. The Claude directory lists a skills-only edition called Sage Math Tools, because the directory accepts servers that run on your computer only from Verified organizations. Install one or the other, not both.

## What you get

- **A local MCP server** (`sagemath`) with ten tools: solve equations, differentiate, integrate, simplify, factor, matrix operations, number theory, plot a function, convert to LaTeX, and a general SageMath evaluator.
- **One skill** (`symbolic-math`) that tells Claude when to use the tools and how to write their inputs.

Nine of the tools accept plain mathematics only and are marked read-only. The tenth, `sage_evaluate`, runs arbitrary SageMath code, which is Python. It is marked as not read-only, so Claude asks you before each call.

## Requirements

- Node.js 20 or later.
- One of:
  - a local SageMath install with `sage` on your PATH, or
  - Docker, installed and running.

When both are present, the server uses Docker. Set `SAGE_EXECUTION_MODE=local` in your environment to prefer the local install.

This plugin works in Claude Code and the Claude desktop app, where a local MCP server can run. It needs your machine, so it does not run in a browser-only session.

## What the plugin runs, downloads and sends

- **Runs:** `npx -y @justice8096/sagemath-mcp-server@1.2.0`. The version is pinned.
- **Downloads:** that package and its dependencies from the npm registry, the first time it starts. In Docker mode, the first calculation also pulls the `sagemath/sagemath` image from Docker Hub (several gigabytes).
- **Executes:** SageMath, as a separate process on your machine. In Docker mode each calculation runs in a throwaway container with no network, no added capabilities, and memory and process limits.
- **Sends:** nothing. The server opens no network connection of its own, has no telemetry, and stores nothing. Each tool call is logged to the server's standard error stream on your machine.
- **Credentials:** none are read or needed.

The full privacy statement is in the repository: [PRIVACY.md](https://github.com/justice8096/sagemath-mcp-server/blob/main/PRIVACY.md).

## Install

From Claude Code, with this repository as the marketplace:

```
/plugin install sage-math-tools-local --marketplace justice8096/sagemath-mcp-server
```

## Try it

After installing, ask Claude:

- "Integrate exp(-x^2) from minus infinity to infinity."
- "Factor x^4 - 5*x^2 + 4 and check the answer by expanding it."
- "Find the eigenvalues of [[2,1],[1,2]]."
- "Is 2^127 - 1 prime?"
- "Plot sin(x)/x from -20 to 20."

The first calculation after startup can take 15 to 20 seconds while SageMath loads. After that, calls take about a second.

## Troubleshooting

- **Every tool fails as soon as it is called:** neither SageMath nor a running Docker was found. Install SageMath or start Docker, then restart Claude.
- **The first call times out:** a cold Docker start can be slow. Try again; set `SAGE_TIMEOUT` (milliseconds, default 120000) if your machine needs longer.
- **A tool refuses your input:** the nine math tools accept plain mathematics only. The error names what was rejected. Ask Claude to use `sage_evaluate` for anything else.

## Source, license and support

- Source: https://github.com/justice8096/sagemath-mcp-server
- Issues: https://github.com/justice8096/sagemath-mcp-server/issues
- License: this plugin and the server are CC0-1.0 (public domain). SageMath itself is GPL-3.0 and runs as a separate program.
- Security policy: [SECURITY.md](https://github.com/justice8096/sagemath-mcp-server/blob/main/SECURITY.md)
