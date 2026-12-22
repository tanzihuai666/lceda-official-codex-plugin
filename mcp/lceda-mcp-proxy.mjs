import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Resolve the local LCEDA Pro / EasyEDA Pro desktop executable.
 * Priority: LCEDA_PRO_CLI env -> EASYEDA_PRO_CLI env -> known install paths -> PATH fallback.
 */
function resolveExecutable() {
  const candidates = [
    process.env.LCEDA_PRO_CLI,
    process.env.EASYEDA_PRO_CLI,
    'C:\\Program Files\\LCEDA-Pro\\lceda-pro.exe',
    'C:\\Program Files\\lceda-pro\\lceda-pro.exe',
    'C:\\Program Files\\EasyEDA-Pro\\easyeda-pro.exe',
    'C:\\Program Files (x86)\\LCEDA-Pro\\lceda-pro.exe',
    'C:\\Program Files (x86)\\EasyEDA-Pro\\easyeda-pro.exe',
  ].filter(Boolean);

  for (const candidate of candidates) {
    try {
      if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
        return candidate;
      }
    } catch {
      // Ignore inaccessible candidate and continue searching.
    }
  }

  return process.platform === 'win32' ? 'lceda-pro.exe' : 'lceda-pro';
}

const exePath = resolveExecutable();
const child = spawn(exePath, ['--mcp', 'stdio'], {
  stdio: ['pipe', 'pipe', 'pipe'],
  windowsHide: true,
});

child.on('error', (err) => {
  process.stderr.write(`[lceda-mcp-proxy] Failed to spawn "${exePath}": ${err.message}\n`);
  process.exit(1);
});

// Forward client stdin -> child stdin.
process.stdin.pipe(child.stdin);
process.stdin.on('end', () => {
  try {
    child.stdin.end();
  } catch {
    // Ignore close errors.
  }
});

// Forward child stderr -> process stderr.
child.stderr.pipe(process.stderr);

// Filter blank/non-JSON leading lines emitted by lceda-pro.exe --mcp stdio on stdout.
let stdoutBuffer = '';
child.stdout.setEncoding('utf8');
child.stdout.on('data', (chunk) => {
  stdoutBuffer += chunk;
  const lines = stdoutBuffer.split(/\r?\n/);
  stdoutBuffer = lines.pop() ?? '';

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) {
      continue;
    }
    if (trimmed.startsWith('{')) {
      process.stdout.write(`${trimmed}\n`);
    } else {
      process.stderr.write(`[lceda-mcp-proxy] Filtered non-JSON stdout: ${trimmed}\n`);
    }
  }
});

child.stdout.on('end', () => {
  const trailing = stdoutBuffer.trim();
  if (trailing) {
    if (trailing.startsWith('{')) {
      process.stdout.write(`${trailing}\n`);
    } else {
      process.stderr.write(`[lceda-mcp-proxy] Filtered trailing non-JSON stdout: ${trailing}\n`);
    }
  }
});

child.on('exit', (code, signal) => {
  if (signal) {
    process.exit(1);
  }
  process.exit(code ?? 0);
});

for (const sig of ['SIGINT', 'SIGTERM']) {
  process.on(sig, () => {
    if (!child.killed) {
      child.kill(sig);
    }
  });
}
