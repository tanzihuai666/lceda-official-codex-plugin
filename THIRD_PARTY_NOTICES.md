# Third-Party Notices

This repository combines an original Codex integration layer with upstream engineering skills. File headers, embedded license files, and Git submodule pointers take precedence for their respective components.

## MIT Components Included in the Repository

### easyeda-eprj3

- Upstream: https://github.com/easyeda/easyeda-eprj3-skill
- Version recorded by the integration: 2.2.11
- License: MIT
- License file: `skills/easyeda-eprj3/LICENSE`
- Copyright as stated upstream: 2026 easyeda-eprj3-skill contributors
- Distribution: copied with its upstream license

### lceda-schematic-skill

- License: MIT
- License file: `skills/lceda-schematic-skill/LICENSE`
- Copyright as stated upstream: 2026 daishuge; 2026 LuweiLiao (adaptations and new code)
- Distribution: copied with its upstream license

## Git Submodules Referenced by Pinned Commit

### lceda-layout-skill

- Upstream: https://github.com/staystrongluo-eng/lceda-layout-skill
- Pinned commit: `c77ce5dd2da511bc62351f520ec54cae76d17dba` (`v0.6.0`)
- Path: `skills/lceda-layout-skill`
- License status at publication time: no LICENSE file was present in the upstream repository root or tree.
- Distribution: referenced as a Git submodule. Its contents are not included in this repository's MIT license. Users should review the upstream repository and obtain permission where required before redistributing a bundled archive.

### easyeda-client-cli reference documentation

- Upstream: https://github.com/easyeda/easyeda-client-cli
- Pinned commit: `5452c638fca802ea29e27277479a56d869feb10a`
- Path: `skills/easyeda-client-cli/references/upstream`
- License status at publication time: no LICENSE file was detected by the GitHub repository metadata or root tree.
- Distribution: referenced as a Git submodule. The local `skills/easyeda-client-cli/SKILL.md` is an original wrapper and does not claim ownership of the upstream documentation.

## LCEDA / EasyEDA Names and APIs

EasyEDA, LCEDA, LCSC, and related marks belong to their respective owners. This repository is a community integration and is not an official EasyEDA or LCSC release.

The hardware example in the companion repository contains component metadata, symbols, footprints, and 3D model references provided by the LCEDA / LCSC ecosystem. Those supplier assets retain their original terms and attribution.
