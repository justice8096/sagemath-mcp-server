# Sage Math Tools by Justice E. Chase

A skill for exact symbolic math with [SageMath](https://www.sagemath.org/).

This is an independent project. It is not made by the SageMath project and is not affiliated with it.

Claude is good at setting up a problem and weaker at long mechanical calculation. This skill tells Claude to hand the mechanical step to SageMath tools when they are present, so the answer to an integral, a factorization or an eigenvalue problem is computed, not estimated.

## What this plugin contains

One skill, `symbolic-math`. It tells Claude when a question needs an exact result, which SageMath tool to use, and how to write the inputs.

This plugin does not contain the tools. They are part of a second plugin by the same author, `sage-math-tools-local`. This listing does not include that plugin and does not set it up.

- When the `sage_` tools are present in your Claude, the skill uses them.
- When they are not, the skill tells Claude to say that results were not checked by SageMath.

## The tools the skill uses

Ten tools, all from `sage-math-tools-local`:

| Tool | What it does |
|---|---|
| `sage_solve_equation` | Solves an equation |
| `sage_differentiate` | Takes a derivative |
| `sage_integrate` | Computes an integral |
| `sage_simplify` | Simplifies an expression |
| `sage_factor` | Factors a polynomial or an integer |
| `sage_matrix_ops` | Matrix operations |
| `sage_number_theory` | Number theory |
| `sage_plot` | Plots a function |
| `sage_latex_convert` | Converts an expression to LaTeX |
| `sage_evaluate` | Runs general SageMath |

Nine of the tools accept plain mathematics only and are marked read-only. The tenth, `sage_evaluate`, runs arbitrary SageMath code, which is Python. It is marked as not read-only, so Claude asks you before each call.

## What runs, downloads and sends

This plugin runs nothing, downloads nothing and sends nothing. It is one skill file. It reads no credentials and stores no data.

The full privacy statement is in the repository: [PRIVACY.md](https://github.com/justice8096/sagemath-mcp-server/blob/main/PRIVACY.md).

## Try it

When the tools are present, ask Claude:

- "Integrate exp(-x^2) from minus infinity to infinity."
- "Factor x^4 - 5*x^2 + 4 and check the answer by expanding it."
- "Find the eigenvalues of [[2,1],[1,2]]."
- "Is 2^127 - 1 prime?"
- "Plot sin(x)/x from -20 to 20."

The first calculation in a session can take 15 to 20 seconds while SageMath loads. After that, calls take about a second.

## Troubleshooting

- **Claude says the SageMath tools are not available:** the `sage-math-tools-local` tools are not present in this Claude. The skill still works, and Claude will say that results were not checked.
- **A tool refuses your input:** the nine math tools accept plain mathematics only. The error names what was rejected. Ask Claude to use `sage_evaluate` for anything else.
- **Anything else about the tools:** see the `sage-math-tools-local` README.

## Source, license and support

- Source: https://github.com/justice8096/sagemath-mcp-server
- Issues: https://github.com/justice8096/sagemath-mcp-server/issues
- License: CC0-1.0 (public domain).
- Security policy: [SECURITY.md](https://github.com/justice8096/sagemath-mcp-server/blob/main/SECURITY.md)
