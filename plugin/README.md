# Sage Math Tools

Exact symbolic math for Claude, computed by [SageMath](https://www.sagemath.org/) running on your own machine.

Claude is good at setting up a problem and weaker at long mechanical calculation. With this plugin and its companion server, Claude hands the mechanical step to a real computer algebra system, so the answer to an integral, a factorization or an eigenvalue problem is computed, not estimated.

## What this plugin contains

One skill, `symbolic-math`. It tells Claude when a question needs an exact result, which SageMath tool to use, and how to write the inputs.

The plugin does not contain the tools themselves. They are in a second plugin by the same author, `sage-math-tools-local`. The Claude directory lists a plugin that starts a program on your computer only from Verified organizations, so that plugin is published from the project's own repository instead. Until you install it, the skill tells Claude to say that results were not checked.

## Getting the tools

Install the companion plugin, `sage-math-tools-local`. It is in the `plugin-local` folder of the project repository (see Source below), and its README has the steps.

It needs Node.js 20 or later, and one of:

- a local SageMath install with `sage` on your PATH, or
- Docker, installed and running.

Restart Claude after you install it. The ten `sage_` tools should then appear.

## What the companion plugin gives Claude

Ten tools: solve equations, differentiate, integrate, simplify, factor, matrix operations, number theory, plot a function, convert to LaTeX, and a general SageMath evaluator.

Nine of the tools accept plain mathematics only and are marked read-only. The tenth, `sage_evaluate`, runs arbitrary SageMath code, which is Python. It is marked as not read-only, so Claude asks you before each call.

## What runs, downloads and sends

- **This plugin:** runs nothing, downloads nothing and sends nothing. It is one skill file.
- **The companion plugin, once you install it:** it downloads its server from the npm registry at a pinned version. In Docker mode, the first calculation also pulls the SageMath image from Docker Hub (several gigabytes). SageMath then runs as a separate process on your machine; in Docker mode each calculation runs in a throwaway container with no network.
- **Data:** the server opens no network connection of its own, has no telemetry and stores nothing. No credentials are read or needed.

The full privacy statement is in the repository: [PRIVACY.md](https://github.com/justice8096/sagemath-mcp-server/blob/main/PRIVACY.md).

## Try it

After the companion plugin is installed, ask Claude:

- "Integrate exp(-x^2) from minus infinity to infinity."
- "Factor x^4 - 5*x^2 + 4 and check the answer by expanding it."
- "Find the eigenvalues of [[2,1],[1,2]]."
- "Is 2^127 - 1 prime?"
- "Plot sin(x)/x from -20 to 20."

The first calculation after startup can take 15 to 20 seconds while SageMath loads. After that, calls take about a second.

## Troubleshooting

- **Claude says the SageMath tools are not available:** the companion plugin is not installed, or Claude was not restarted after installing it.
- **Every tool fails as soon as it is called:** neither SageMath nor a running Docker was found. Install SageMath or start Docker, then restart Claude.
- **The first call times out:** a cold Docker start can be slow. Try again.
- **A tool refuses your input:** the nine math tools accept plain mathematics only. The error names what was rejected. Ask Claude to use `sage_evaluate` for anything else.

## Source, license and support

- Source: https://github.com/justice8096/sagemath-mcp-server
- Issues: https://github.com/justice8096/sagemath-mcp-server/issues
- License: this plugin and the server are CC0-1.0 (public domain). SageMath itself is GPL-3.0 and runs as a separate program.
- Security policy: [SECURITY.md](https://github.com/justice8096/sagemath-mcp-server/blob/main/SECURITY.md)
