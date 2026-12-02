import { spawn } from 'node:child_process';
import { closeSync, existsSync, openSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const stateName = `invoryx-vite-${path.basename(projectRoot).replace(/[^a-z0-9-]/gi, '-')}`;
const pidFile = path.join(os.tmpdir(), `${stateName}.pid`);
const logFile = path.join(os.tmpdir(), `${stateName}.log`);
const port = 5173;
const host = '127.0.0.1';

function readPid() {
  if (!existsSync(pidFile)) return null;
  const pid = Number(readFileSync(pidFile, 'utf8').trim());
  return Number.isInteger(pid) && pid > 0 ? pid : null;
}

function isRunning(pid) {
  if (!pid) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

const action = process.argv[2] ?? 'status';
const pid = readPid();

if (action === 'start') {
  if (isRunning(pid)) {
    console.log(`Invoryx is already running at http://${host}:${port}`);
    process.exit(0);
  }

  if (existsSync(pidFile)) unlinkSync(pidFile);

  const logFd = openSync(logFile, 'a');
  const child = spawn(
    process.execPath,
    [path.join(projectRoot, 'node_modules/vite/bin/vite.js'), '--host', host, '--port', String(port), '--strictPort'],
    { cwd: projectRoot, detached: true, stdio: ['ignore', logFd, logFd] },
  );
  closeSync(logFd);
  child.unref();

  if (!child.pid) {
    console.error('Vite did not start. Check the log at:', logFile);
    process.exit(1);
  }

  writeFileSync(pidFile, String(child.pid));
  console.log(`Invoryx is starting at http://${host}:${port}`);
  console.log('The server will keep running after you close Terminal.');
  console.log(`Log: ${logFile}`);
} else if (action === 'stop') {
  if (!isRunning(pid)) {
    if (existsSync(pidFile)) unlinkSync(pidFile);
    console.log('Invoryx is not running.');
    process.exit(0);
  }

  process.kill(pid, 'SIGTERM');
  unlinkSync(pidFile);
  console.log('Invoryx server stopped.');
} else if (action === 'status') {
  if (isRunning(pid)) {
    console.log(`Invoryx is running at http://${host}:${port} (PID ${pid}).`);
  } else {
    console.log('Invoryx is not running. Start it with: npm run dev:start');
  }
} else {
  console.error('Usage: npm run dev:start | dev:status | dev:stop');
  process.exit(1);
}
