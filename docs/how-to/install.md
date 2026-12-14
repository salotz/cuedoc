# Install cuedoc

## CLI

Intended install (after a `vB.R.G` GitHub Release):

```sh
mise use -g packslip:github.com/salotz/cuedoc
cuedoc -h
```

Until that release exists, build from a checkout:

```sh
mise run build
.local/bin/cuedoc -h
```

Or:

```sh
go install github.com/salotz/cuedoc/cmd/cuedoc@main
```

## JavaScript libraries

Do **not** `npm install cuedoc` from the public registry. The
packages live in this git repo.

Install **both** (the Astro kit peers on the catalog package):

```json
{
  "dependencies": {
    "cuedoc": "github:salotz/cuedoc#path:packages/js",
    "cuedoc-astro": "github:salotz/cuedoc#path:packages/astro"
  }
}
```

Pin a tag when you have one:

```json
"cuedoc": "github:salotz/cuedoc#v0.0.1:path:packages/js"
```

From a local checkout (this repo next to your site):

```json
{
  "dependencies": {
    "cuedoc": "file:../cuedoc/packages/js",
    "cuedoc-astro": "file:../cuedoc/packages/astro"
  }
}
```

`cuedoc-astro` needs a host with Astro 7 and `cuedoc`. It does not
depend on a registry copy of either.

The CLI is enough if you only want JSON. Add the JS packages when a
site will render that JSON.
