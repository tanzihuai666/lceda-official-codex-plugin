# Contributing

1. Create a branch and keep changes focused.
2. Do not add local absolute paths, personal identifiers, API keys, or raw CLI session logs.
3. Preserve upstream license files and submodule provenance.
4. Update `THIRD_PARTY_NOTICES.md` when adding, removing, or moving an upstream component.
5. Verify MCP startup with `node mcp/lceda-mcp-proxy.mjs` only in a controlled environment, then verify a real project with `lceda-pro doctor` and DRC on an independent work copy.
6. Keep hardware verification claims tied to actual tool versions and evidence.
