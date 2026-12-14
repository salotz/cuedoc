// Command cuedoc extracts a JSON documentation catalog from CUE modules.
package main

import (
	"encoding/json"
	"flag"
	"fmt"
	"io"
	"os"

	"github.com/salotz/cuedoc/internal/extract"
	"github.com/salotz/cuedoc/internal/version"
)

func main() {
	os.Exit(run(os.Args[1:], os.Stdout, os.Stderr))
}

func run(args []string, stdout, stderr io.Writer) int {
	if len(args) > 0 && args[0] == "extract" {
		args = args[1:]
	}

	fs := flag.NewFlagSet("cuedoc", flag.ContinueOnError)
	fs.SetOutput(stderr)
	output := fs.String("output", "", "write catalog JSON to this file (default stdout)")
	fs.StringVar(output, "o", "", "short for -output")
	showVersion := fs.Bool("version", false, "print version and exit")
	fs.Usage = func() {
		fmt.Fprintf(stderr, `cuedoc extracts a JSON documentation catalog from CUE schema modules.

Usage:
  cuedoc [flags] <module-root>...
  cuedoc extract [flags] <module-root>...

Flags:
`)
		fs.PrintDefaults()
		fmt.Fprintf(stderr, `
Each argument is a CUE module root (a directory with cue.mod/module.cue).
Local dependencies that are also arguments are resolved with an in-memory
overlay; cuedoc does not write cue.mod/local-module.cue.
`)
	}
	if err := fs.Parse(args); err != nil {
		if err == flag.ErrHelp {
			return 0
		}
		return 2
	}
	if *showVersion {
		fmt.Fprintln(stdout, version.String())
		return 0
	}
	roots := fs.Args()
	if len(roots) == 0 {
		fs.Usage()
		return 2
	}

	cat, err := extract.Modules(roots)
	if err != nil {
		fmt.Fprintf(stderr, "cuedoc: %v\n", err)
		return 1
	}

	w := stdout
	if *output != "" {
		f, err := os.Create(*output)
		if err != nil {
			fmt.Fprintf(stderr, "cuedoc: %v\n", err)
			return 1
		}
		defer f.Close()
		w = f
	}

	enc := json.NewEncoder(w)
	enc.SetIndent("", "  ")
	enc.SetEscapeHTML(false)
	if err := enc.Encode(cat); err != nil {
		fmt.Fprintf(stderr, "cuedoc: encode: %v\n", err)
		return 1
	}
	return 0
}
