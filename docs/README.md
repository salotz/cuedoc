# User guide

How to use **cuedoc**: extract a JSON catalog from CUE modules and
render it. On the project site this tree is `/guide/`.

There is no npm registry package. The CLI is a Go binary. The
JavaScript libraries are installed from this git repository.

## Start here

1. [Tutorial: first catalog](./tutorials/first-catalog.md) — extract
   one module and render it.
2. [Install](./how-to/install.md) — CLI (packslip) and JS (git).
3. [Host an Astro site](./how-to/host-an-astro-site.md) — thin site
   that reads the catalog.

## Reference

| Page | Contents |
|------|----------|
| [CLI](./reference/cli.md) | `cuedoc` flags and module roots |
| [Authoring](./reference/authoring.md) | `//` comments, `_cuedoc`, `#Cuedoc` |
| [JavaScript](./reference/javascript.md) | `cuedoc` and `cuedoc-astro` from git |

## Other trees

| Tree | Audience |
|------|----------|
| This `docs/` | People *using* cuedoc |
| [`design/`](../design/) | Why it is shaped this way |
| [`contributing/`](../contributing/) | Bootstrap, CI, hacking on this repo |
