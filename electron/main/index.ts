import { app, BrowserWindow } from 'electron';
import log from 'electron-log';
import { WindowManager } from './window';
import { registerIpcHandlers } from './ipc-hub';
import { runMigration, configStore } from '../services/store';
import { initUpdater } from '../services/updater';
import { HotkeyService } from '../services/hotkey';

// 日志轮转（electron-log v5）
log.transports.file.maxSize = 5 * 1024 * 1024;

const hotkeys = new HotkeyService();

function bootstrap(): void {
  runMigration(); // v2 数据迁移 / schema 升级（幂等）
  registerIpcHandlers();
  WindowManager.createMainWindow();
  void initUpdater();

  // 全局快捷键（暂缓功能：注册表为空，随设置页开放）
  hotkeys.registerAll(configStore.store);
}

app.whenReady().then(() => {
  bootstrap();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      WindowManager.createMainWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// 单实例（重复启动聚焦已有窗口）
const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    const win = WindowManager.getMainWindow();
    if (win) {
      if (win.isMinimized()) win.restore();
      win.focus();
    }
  });
}
