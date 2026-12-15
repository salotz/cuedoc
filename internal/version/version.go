// Package version holds build-time identity for the cuedoc binary.
package version

// Values may be overridden at link time via -ldflags (ADR 0004).
// Prefer `sh .tasks/go-ldflags` over hand-written -X flags.
//
//	-X github.com/salotz/cuedoc/internal/version.Version=0.1.0
//	-X github.com/salotz/cuedoc/internal/version.Commit=abc1234
//	-X github.com/salotz/cuedoc/internal/version.BuildDate=2026-12-14T00:00:00Z
var (
	// Version is the Growth Versioning B.R.G string (no leading v).
	Version = "0.0.0-dev"
	// Commit is the short git commit hash, when known.
	Commit = "unknown"
	// BuildDate is the UTC build timestamp, when known.
	BuildDate = "unknown"
)

// String returns a single-line identity suitable for CLI output.
func String() string {
	return Version + " (commit " + Commit + ", built " + BuildDate + ")"
}
