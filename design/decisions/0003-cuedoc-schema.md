# 3. `_cuedoc` authoring schema

## Status

Accepted

## Context

Docstrings are CUE documentation comments (`Value.Doc()`). Examples
need a package-level hidden struct so they type-check (`#Def &
value`) without sitting inside the definition.

House modules use `_examples` for `cue vet` fixtures. That name is
not a CUE standard. cuedoc should use its own label.

## Decision

- CUE module **`salotz.info/cuedoc`** lives in [`schema/`](../../schema/).
- Public type: `#Cuedoc`.
- Authors bind `_cuedoc: cuedoc.#Cuedoc & { examples: { … } }`.
- Each example is `#Def & concrete`. The extractor attaches it to
  that definition.
- The extractor reads `_cuedoc.examples` only. It does not read
  `_examples`.
- Comments remain the docstring. `#Cuedoc` has no prose fields.

## Consequences

- RFC modules that only have `_examples` are not documented as
  examples until they grow `_cuedoc`.
- Consumer modules bind `_cuedoc`. `example.com/library` imports
  this module. `example.com/isbn` does not: the authoring schema
  imports ISBN for its own fixtures, and a cycle would result if
  ISBN also imported cuedoc.
- The project site catalogs this module next to `example.com/isbn`.
