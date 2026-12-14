# Tutorial: first catalog

One happy path: author a tiny CUE module, extract JSON, glance at
it. Rendering in Astro is the follow-on how-to.

You need the `cuedoc` binary ([install](../how-to/install.md)) and
CUE 0.17 on `PATH` if you want to `cue vet` the module yourself.

## 1. A module with a definition

```cue
// demo/point.cue
package demo

import "salotz.info/cuedoc"

// A point on a plane.
#Point: {
	// Horizontal position.
	x: int
	// Vertical position.
	y: int
}

_cuedoc: cuedoc.#Cuedoc & {
	examples: {
		origin: #Point & { x: 0, y: 0 }
	}
}
```

`cue.mod/module.cue`:

```cue
module: "example.com/demo"
language: { version: "v0.17.0" }
```

`salotz.info/cuedoc` is this repo’s [`schema/`](../../schema/)
directory. Either add a module replace to that checkout, or pass
`schema/` as a second extract root (next step).

## 2. Extract

From this cuedoc checkout, with `demo/` beside `schema/`:

```sh
cuedoc -o catalog.json ./schema ./demo
```

`catalog.json` should list `example.com/demo` with `#Point`, fields
`x` and `y`, and example `origin`.

## 3. Render (optional)

Put `catalog.json` in an Astro host and follow
[Host an Astro site](../how-to/host-an-astro-site.md).
This repo’s [`website/`](../../website/) is a worked example
(landing + schema + examples catalogs).
