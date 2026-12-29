# tapship Task Breakdown

## Core MVP

- [x] Parse local release metadata fixtures with no network access.
- [x] Validate asset URLs, checksums, and naming expectations.
- [x] Generate Homebrew formula and cask drafts.
- [x] Emit README install snippets and a release checklist.
- [x] Keep write behavior opt-in with dry-run default.

## Quality Gates

- [x] Unit tests for parsing, normalization, validation, rendering, and plan writing.
- [x] CLI smoke test with fixture data.
- [x] `scripts/validate.sh` passes with `npm` scripts.

## Follow-on Ideas

- [ ] Support templated taps with custom maintainers for local generation of a draft tap repository layout. Acceptance: allow an explicitly configured maintainer identity and tap name to render consistently in formula/cask output and install snippets; reject missing or invalid identity fields with actionable validation errors; preserve fixture-only, network-free planning and dry-run as the default; write only after explicit `--write`; add fixture-backed tests for custom identity, defaults, and invalid values; document a complete example without implying push or publish support.
- [ ] Add fixture schema versioning for future metadata formats.
- [ ] Generate bottle notes when macOS binary matrices grow.
