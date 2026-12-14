/**
 * 双平台原生二进制播种（WSL/Windows 共用 node_modules 场景）：
 * npm install 会按当前平台修剪异平台的 @rollup/@esbuild optional 包（npm/cli#4828），
 * 故将二进制额外播种到「npm 不会清理」的位置：
 * - rollup 优先加载 rollup/dist/rollup.<平台>.node（存在则不查包）
 * - esbuild 由 scripts/run.cjs 经 ESBUILD_BINARY_PATH 指向 esbuild/bin/esbuild-<平台>
 * 每个平台首次 npm install（postinstall）各自播种，双平台文件可长期共存。
 */
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const nm = path.join(root, 'node_modules');

/** 当前平台 → { rollup 包名后缀, esbuild 包名后缀 } */
function platformKey() {
  const { platform, arch } = process;
  const key = `${platform}-${arch}`;
  const map = {
    'win32-x64': { rollup: 'win32-x64-msvc', esbuild: 'win32-x64' },
    'win32-arm64': { rollup: 'win32-arm64-msvc', esbuild: 'win32-arm64' },
    'linux-x64': { rollup: 'linux-x64-gnu', esbuild: 'linux-x64' },
    'linux-arm64': { rollup: 'linux-arm64-gnu', esbuild: 'linux-arm64' },
    'darwin-x64': { rollup: 'darwin-x64', esbuild: 'darwin-x64' },
    'darwin-arm64': { rollup: 'darwin-arm64', esbuild: 'darwin-arm64' },
  };
  return map[key] ?? null;
}

function copyIfMissing(from, to) {
  if (!fs.existsSync(from)) return false;
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.copyFileSync(from, to);
  return true;
}

function seedRollup(sfx) {
  const src = path.join(nm, '@rollup', `rollup-${sfx}`, `rollup.${sfx}.node`);
  const dst = path.join(nm, 'rollup', 'dist', `rollup.${sfx}.node`);
  return copyIfMissing(src, dst);
}

function seedEsbuild(sfx) {
  const pkgDir = path.join(nm, '@esbuild', sfx);
  const candidates = [
    path.join(pkgDir, 'bin', 'esbuild.exe'),
    path.join(pkgDir, 'bin', 'esbuild'),
    path.join(pkgDir, 'esbuild.exe'),
    path.join(pkgDir, 'esbuild'),
  ];
  const file = candidates.find((p) => fs.existsSync(p));
  if (!file) return false;
  // 平台后缀槽位（run.cjs 经 ESBUILD_BINARY_PATH 使用，双平台共存）
  const ok = copyIfMissing(file, path.join(nm, 'esbuild', 'bin', `esbuild-${sfx}${sfx.startsWith('win32') ? '.exe' : ''}`));
  // 单槽回退（未走 run.cjs 的直接调用）
  copyIfMissing(file, path.join(nm, 'esbuild', 'bin', sfx.startsWith('win32') ? 'esbuild.exe' : 'esbuild'));
  return ok;
}

const sfx = platformKey();
const all = [
  { rollup: 'win32-x64-msvc', esbuild: 'win32-x64' },
  { rollup: 'win32-arm64-msvc', esbuild: 'win32-arm64' },
  { rollup: 'linux-x64-gnu', esbuild: 'linux-x64' },
  { rollup: 'linux-arm64-gnu', esbuild: 'linux-arm64' },
  { rollup: 'darwin-x64', esbuild: 'darwin-x64' },
  { rollup: 'darwin-arm64', esbuild: 'darwin-arm64' },
];

// 全量播种：凡 node_modules 中存在的平台包都各留一份逃生文件（双平台共存）
let seeded = [];
for (const t of all) {
  if (seedRollup(t.rollup)) seeded.push(`rollup:${t.rollup}`);
  if (seedEsbuild(t.esbuild)) seeded.push(`esbuild:${t.esbuild}`);
}
console.log(`[ensure-native] ${process.platform}-${process.arch}（当前=${sfx ? sfx.rollup + '/' + sfx.esbuild : '未知'}）播种 ${seeded.length} 项：${seeded.join(', ') || '无'}`);
