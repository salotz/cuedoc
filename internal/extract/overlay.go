package extract

import (
	"fmt"
	"os"
	"path/filepath"

	"cuelang.org/go/cue/ast"
	"cuelang.org/go/cue/load"
	"cuelang.org/go/mod/modfile"
)

// overlayLocalReplaces builds an in-memory cue.mod/local-module.cue for
// dependencies that are also extract roots. It does not write the file.
func overlayLocalReplaces(moduleRoot string, base *modfile.File, known map[string]string) (map[string]load.Source, error) {
	if base == nil || len(base.Deps) == 0 {
		return nil, nil
	}
	local := &modfile.File{
		Deps: map[string]*modfile.Dep{},
	}
	for depPath, dep := range base.Deps {
		bare, _, _ := ast.SplitPackageVersion(depPath)
		abs, ok := known[bare]
		if !ok {
			continue
		}
		copied := *dep
		copied.ReplaceWith = abs
		local.Deps[depPath] = &copied
	}
	if len(local.Deps) == 0 {
		return nil, nil
	}
	data, err := modfile.FormatLocal(local, base)
	if err != nil {
		return nil, fmt.Errorf("format local-module.cue for %s: %w", moduleRoot, err)
	}
	path := filepath.Join(moduleRoot, "cue.mod", "local-module.cue")
	return map[string]load.Source{
		path: load.FromBytes(data),
	}, nil
}

func loadModuleFile(moduleRoot string) ([]byte, *modfile.File, error) {
	path := filepath.Join(moduleRoot, "cue.mod", "module.cue")
	data, err := os.ReadFile(path)
	if err != nil {
		return nil, nil, fmt.Errorf("read %s: %w", path, err)
	}
	mf, err := modfile.Parse(data, path)
	if err != nil {
		return nil, nil, fmt.Errorf("parse %s: %w", path, err)
	}
	return data, mf, nil
}

func parseModuleFile(moduleRoot string) (*modfile.File, error) {
	_, mf, err := loadModuleFile(moduleRoot)
	return mf, err
}

func absModuleRoot(root string) (string, error) {
	abs, err := filepath.Abs(root)
	if err != nil {
		return "", err
	}
	info, err := os.Stat(filepath.Join(abs, "cue.mod", "module.cue"))
	if err != nil {
		return "", fmt.Errorf("%s is not a CUE module root (missing cue.mod/module.cue): %w", root, err)
	}
	if info.IsDir() {
		return "", fmt.Errorf("%s: cue.mod/module.cue is a directory", root)
	}
	return abs, nil
}
