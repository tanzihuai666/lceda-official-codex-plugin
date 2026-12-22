# Security Policy

## Reporting a Vulnerability

Please use GitHub's private vulnerability reporting or Security Advisory feature for this repository. Do not open a public issue containing credentials, local absolute paths, private project data, or exploit details.

## Credential and Privacy Guidance

- The plugin does not require API keys or tokens for its stdio MCP connection.
- Do not paste tokens, session IDs, or private project paths into issues, pull requests, or committed verification logs.
- Before publishing a generated project or DRC report, remove local absolute paths, project-owner identifiers, and editor session identifiers.
- Review any Pull Request or script that invokes the desktop CLI with filesystem write access.
