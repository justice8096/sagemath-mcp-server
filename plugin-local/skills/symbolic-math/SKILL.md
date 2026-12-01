---
name: symbolic-math
description: Use when a question needs an exact mathematical result rather than an estimate - solving equations, derivatives, integrals, factoring, simplifying, matrix operations, primality and other number theory, plotting a function, or converting an expression to LaTeX. Routes the calculation to the SageMath tools instead of working it out by hand.
---

# Symbolic math with SageMath

Use the `sagemath` tools for any calculation where a wrong digit or a dropped term matters. Do the reasoning yourself; hand the mechanical step to the tool, then explain the result.

## If the tools are not available

The tools are named `sage_solve_equation`, `sage_differentiate` and so on, and come from an MCP server called `sagemath`. If none of them is available in this session, the server has not been added yet. Tell the user, once, that exact results need the SageMath server and that the plugin's README has the setup. In Claude Code the setup is this one command, run in a terminal:

```
claude mcp add --scope user sagemath -- npx -y @justice8096/sagemath-mcp-server@1.2.0
```

It needs Node.js 20 or later, and either SageMath or a running Docker on the same machine. Until the tools are available, do the calculation by hand if asked, and say plainly that the result was not checked by SageMath.

## Pick the narrowest tool

Nine of the ten tools accept plain mathematics only and cannot run code. Prefer them.

| Need | Tool | Required inputs | Optional |
|---|---|---|---|
| Solve an equation | `sage_solve_equation` | `equation`, `variable` | `variables` |
| Derivative | `sage_differentiate` | `expression`, `variable` | `order`, `variables` |
| Integral | `sage_integrate` | `expression`, `variable` | `lower_limit`, `upper_limit`, `variables` |
| Simplify | `sage_simplify` | `expression` | `simplification_type`, `variables` |
| Factor a polynomial or integer | `sage_factor` | `expression` | `variables` |
| Matrix operation | `sage_matrix_ops` | `matrix`, `operation` | `ring` |
| Number theory | `sage_number_theory` | `operation`, `value` | `second_value` |
| Plot a function | `sage_plot` | `expression` | `variable`, `x_min`, `x_max`, `title` |
| LaTeX for an expression | `sage_latex_convert` | `expression` | `variables` |
| Anything else in SageMath | `sage_evaluate` | `expression` | |

`sage_evaluate` runs arbitrary SageMath, which is Python. It is not read-only, so the user is asked to approve each call. Use it only when no other tool fits, and say what the expression does before calling it.

## Writing inputs

- Write expressions in SageMath syntax: `x^2 - 5*x + 6`, `sin(x)*exp(-x)`, `sqrt(2)`, `pi`, `oo` for infinity. Multiplication is always explicit: `2*x`, not `2x`.
- An equation uses `==`: `x^2 - 5*x + 6 == 0`.
- `variable` is the single name to solve for or differentiate by. List any other symbols in `variables`, separated by commas: `a, b`.
- A matrix is a nested list: `[[1,2],[3,4]]`. `operation` is one of `determinant`, `inverse`, `eigenvalues`, `rank`, `rref`, `transpose`. `ring` is `QQ` (default), `ZZ`, `RR` or `CC`.
- `sage_simplify` takes `simplification_type` of `default`, `full`, `trig` or `rational`.
- `sage_number_theory` takes `operation` of `is_prime`, `next_prime`, `factor`, `euler_phi`, `gcd`, `lcm`, `prime_range`, `sigma` or `moebius`. `gcd`, `lcm` and `prime_range` need `second_value`.
- Definite integrals need both limits. Use `-oo` and `oo` for an infinite range.
- `order` for a derivative is a whole number from 1 to 100.

## When a call is refused

The math-only tools reject anything that is not plain mathematics: underscores, quotes, semicolons, keywords, or functions outside their list. The error names the character or word. Rewrite the input as plain mathematics. Move to `sage_evaluate` only if the task truly needs general SageMath.

## Reporting results

- Give the exact result the tool returned, then a decimal approximation only if it helps.
- For a plot, the tool returns a PNG image. Describe what it shows.
- If the tool reports that SageMath failed or timed out, say so. Do not substitute a hand calculation without telling the user it was not checked.
- The first call after startup can take 15 to 20 seconds while SageMath loads. Later calls take about a second.
