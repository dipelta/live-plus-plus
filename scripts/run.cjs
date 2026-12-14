/**
 * 跨平台启动器：先指向本平台 esbuild 二进制（ESBUILD_BINARY_PATH），
 * 再透传执行目标命令（如 `node scripts/run.cjs vite build`）。
 */
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const nm = path.join(root, 'node_modules');
const sfx = `${process.platform}-${process.arch}`;
const esbuildBin = path.join(
  nm, 'esbuild', 'bin',
  process.platform === 'win32' ? `esbuild-${sfx}.exe` : `esbuild-${sfx}`,
);
if (fs.existsSync(esbuildBin)) {
  process.env.ESBUILD_BINARY_PATH = esbuildBin;
}

const args = process.argv.slice(2);
const result = spawnSync(
  process.platform === 'win32' ? 'npx.cmd' : 'npx',
  args,
  { stdio: 'inherit', shell: true, env: process.env },
);
process.exit(result.status ?? 1);
