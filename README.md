# LCEDA Official Codex Plugin

Codex plugin packaging for an AI-assisted EasyEDA Pro / LCEDA Pro desktop workflow. The integration pairs the official `lceda-pro` CLI and MCP bridge with engineering skills for schematic review, PCB placement and routing, native DRC, netlist checks, and manufacturing exports.

This repository is a community integration and packaging layer. It is not an official EasyEDA or LCSC product and is not endorsed by them.

## Included Components

| Component | Source | License / distribution |
| --- | --- | --- |
| `easyeda-eprj3` | [`easyeda/easyeda-eprj3-skill`](https://github.com/easyeda/easyeda-eprj3-skill) | MIT; copied with its license |
| `lceda-schematic-skill` | Local/upstream schematic skill | MIT; copied with its license |
| `lceda-layout-skill` | [`staystrongluo-eng/lceda-layout-skill`](https://github.com/staystrongluo-eng/lceda-layout-skill) at `c77ce5dd` | Git submodule; upstream has no license file in this snapshot |
| `easyeda-client-cli` wrapper | Original wrapper in this repository | MIT |
| `easyeda-client-cli` docs | [`easyeda/easyeda-client-cli`](https://github.com/easyeda/easyeda-client-cli) at `5452c638` | Git submodule; upstream has no license file in this snapshot |
| MCP proxy, manifest, rules, packaging | Original integration files | MIT |

See [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md) for exact provenance. If you redistribute a single archive, review the upstream terms for the two submodule repositories before bundling their contents.

## Requirements

- Codex with local plugin support
- Node.js 20 or newer
- EasyEDA Pro / LCEDA Pro desktop, tested with `lceda-pro` 4.1.128
- Optional: Python 3.10+ for PCB scoring and bridge tools in the layout skill

Set the desktop executable path if it is not on `PATH`:

```powershell
$env:LCEDA_PRO_CLI = "C:/Program Files/lceda-pro/lceda-pro.exe"
lceda-pro doctor
```

The proxy checks `LCEDA_PRO_CLI`, then `EASYEDA_PRO_CLI`, standard Windows install directories, and finally the executable name on `PATH`.

## Installation

Clone with submodules so the pinned upstream skills are present:

```powershell
git clone --recurse-submodules https://github.com/tanzihuai666/lceda-official-codex-plugin.git
```

For an existing clone:

```powershell
git submodule update --init --recursive
```

Load the repository directory as a local Codex plugin using the local-plugin mechanism provided by your Codex build. The exact user plugin directory can differ between Codex distributions, so do not copy a machine-specific path from another installation.

## Verify the Integration

Run the client doctor check:

```powershell
lceda-pro doctor
```

Example project checks after placing a `.eprj3` project in a working copy:

```powershell
node skills/easyeda-eprj3/scripts/validate.js --dir <project-dir>
python skills/lceda-layout-skill/tools/cli_bridge.py --drc <project.eprj3> --output drc-output.json
```

The official DRC bridge rebuilds copper and reports strict DRC. Treat its raw output as a local verification artifact: it can contain local paths, session IDs, and project identifiers. Never commit raw invocation logs or credentials.

## Design Workflow

1. Confirm supply domains, reference ground, connectors, mechanical limits, layer stack, and manufacturing constraints.
2. Read the relevant on-demand references before laying out power, high-speed, RF, analog, or industrial circuits.
3. Use AI-authored placement and explicit geometry. Do not invoke automatic placement; only use an automatic router when the user explicitly authorizes that scope.
4. Read real component and pad coordinates from the editor. Do not calculate library pad coordinates by hand.
5. After every save, reload, run netlist and DRC checks, and inspect actual rendered top and bottom views.
6. Report software checks separately from hardware measurement. A passing DRC is not a fabrication or bench-test guarantee.

## Example Project

This plugin was exercised on the open hardware [CH32V305 CMSIS-DAP Probe](https://github.com/tanzihuai666/CH32V305-CMSIS-DAP). That repository includes the final EasyEDA Pro project, rendered previews, BOM, verification notes, and hardware limitations.

## Security and Privacy

- The repository does not require or store API keys.
- Local MCP configuration uses the desktop CLI over stdio; the proxy does not request network credentials.
- Do not commit `.env` files, CLI output containing session IDs, private project paths, or exported logs that include local usernames.
- Report security issues according to [`SECURITY.md`](SECURITY.md).

## License

Original integration files and the local `easyeda-client-cli` wrapper are MIT licensed under [`LICENSE`](LICENSE). Upstream and submodule contents retain their own terms. See [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md).
