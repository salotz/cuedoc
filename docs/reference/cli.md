# CLI

`cuedoc` loads CUE module roots and writes a JSON catalog
(`apiVersion` `cuedoc/v1alpha1`).

```
cuedoc [flags] <module-root>...
cuedoc extract [flags] <module-root>...
```

`extract` is optional. Both forms do the same work.

## Flags

| Flag | Meaning |
|------|---------|
| `-o`, `-output` *path* | Write JSON to this file. Default: stdout |

## Module roots

Each argument is a directory that contains `cue.mod/module.cue`.

If A imports B and both roots are arguments, cuedoc resolves B with
an in-memory overlay. It does **not** write `cue.mod/local-module.cue`.

```sh
cuedoc -o catalog.json ./schema ./examples/isbn ./examples/library
```

A root that imports a module you did not pass still needs that module
on the CUE module path (deps / replace). `CUE_REGISTRY=none` is used
during load; there is no fetch from a CUE registry.

## Output

Indented JSON, HTML characters not escaped. Schema of the document:
packages, imports, definitions, fields, examples. Sites should
`parseCatalog` rather than hand-roll the shape.

## Exit status

| Code | Meaning |
|------|---------|
| 0 | Catalog written |
| 1 | Load or encode error |
| 2 | Usage error |
