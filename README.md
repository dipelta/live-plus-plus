# Live++（v3）

> 多平台直播聚合桌面客户端（Windows / macOS / Linux）。v3 全面重构：Electron + Vue 3 + TypeScript strict + Pinia + TDesign Vue Next。
> 需求与设计文档见知识库《Live++》（功能需求清单 / 功能设计 / UI 设计 / 架构设计）。

## 当前阶段

**v3.0.0-alpha：基础客户端框架**（不对接服务端）。

- 单窗口一体化布局：82px 深色侧栏（首页/搜索/排行/设置 + 刷新任务指示）+ 52px 系统栏（平台 Tab / 窗口按钮）+ 内容区
- 窗口：默认 = 最小 1024×600、首启 clamp 工作区 90%、尺寸/最大化记忆、单实例
- 类型化 IPC（contextBridge 白名单）、electron-store 配置中心（键单点定义）、electron-updater、日志轮转
- 服务骨架：ApiClient（Go 服务封装，未联调）/ HotkeyService / RecordService（暂缓占位）

## 开发

```bash
npm install          # Windows 环境执行
npm run dev          # vite 热更新 + electron
npm run typecheck    # vue-tsc（web）+ tsc（electron）
npm run lint
npm run build:win    # 打包（win: nsis / mac: dmg / linux: AppImage）
```

## 目录

```
electron/          主进程：main（bootstrap/window/ipc-hub）+ services（store/api/updater/hotkey/record）+ preload
src/               渲染层：views / components/layout / stores / services(player|danmaku|platform) / config / ipc / theme
build/             三平台图标（electron-builder buildResources）
```

## 技术栈

| 层 | 选型 |
|---|---|
| 语言 / 框架 | TypeScript strict · Vue 3 `<script setup>` · Pinia · vue-router 4 |
| UI | TDesign Vue Next · Noto Sans SC · @mdi/font · 设计 Token（src/theme/tokens.css） |
| 播放 | ArtPlayer · mpegts.js（FLV）· hls.js（HLS）|
| 桌面 | Electron 42 · electron-store · electron-log · electron-updater |
| 构建 | Vite 5 · vite-plugin-electron · electron-builder · eslint 9 flat |

## 分支

- `master`：v2 维护线
- `3.0-dev`：v3 重构开发线
