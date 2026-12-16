import { ipcMain, app } from 'electron';
import log from 'electron-log';
import {
  IPC,
  type AppInfo,
  type PlatformId,
  type PlayerWindowRequest,
} from '../../src/ipc/contract';
import type { ConfigKey, ConfigSchema } from '../../src/config/keys';
import { configStore } from '../services/store';
import { checkForUpdates } from '../services/updater';
import { isPlatformBound, openPlatformLogin, unbindPlatform } from '../services/platform-auth';
import { WindowManager } from './window';

/** 类型化 IPC 分发：所有通道在此集中注册 */
export function registerIpcHandlers(): void {
  // —— 窗口控制 ——
  ipcMain.handle(IPC.WIN_MINIMIZE, () => {
    WindowManager.getMainWindow()?.minimize();
  });

  ipcMain.handle(IPC.WIN_TOGGLE_MAXIMIZE, () => {
    const win = WindowManager.getFocusedWindow();
    return win ? WindowManager.toggleMaximize(win) : false;
  });

  ipcMain.handle(IPC.WIN_CLOSE, () => {
    WindowManager.getFocusedWindow()?.close();
  });

  ipcMain.handle(IPC.WIN_IS_MAXIMIZED, () => {
    return WindowManager.isMaximized(WindowManager.getFocusedWindow());
  });

  ipcMain.handle(IPC.WIN_DRAG_BEGIN, (_e, screenX: number, screenY: number) => {
    const win = WindowManager.getFocusedWindow();
    if (win) WindowManager.beginDrag(win, screenX, screenY);
  });

  ipcMain.handle(IPC.WIN_DRAG_MOVE, (_e, screenX: number, screenY: number) => {
    const win = WindowManager.getFocusedWindow();
    if (win) WindowManager.dragTo(win, screenX, screenY);
  });

  ipcMain.handle(IPC.WIN_DRAG_END, () => {
    const win = WindowManager.getFocusedWindow();
    if (win) WindowManager.endDrag(win);
  });

  // —— 配置 ——
  ipcMain.handle(IPC.CONFIG_GET, (_e, key: ConfigKey) => {
    return configStore.get(key);
  });

  ipcMain.handle(IPC.CONFIG_SET, (_e, key: ConfigKey, value: ConfigSchema[ConfigKey]) => {
    configStore.set(key, value);
    log.debug('config set', key);
  });

  ipcMain.handle(IPC.CONFIG_GET_ALL, () => {
    return configStore.store;
  });

  // —— 播放窗口（FR-05-6 多窗口）——
  ipcMain.handle(IPC.PLAYER_OPEN_WINDOW, (_e, room: PlayerWindowRequest) => {
    WindowManager.createPlayerWindow(room);
  });

  // —— 平台绑定（FR-11-2）：登录窗取 cookie ——
  ipcMain.handle(IPC.PLATFORM_LOGIN, (_e, id: PlatformId) => {
    return openPlatformLogin(id);
  });

  ipcMain.handle(IPC.PLATFORM_IS_BOUND, (_e, id: PlatformId) => {
    return isPlatformBound(id);
  });

  ipcMain.handle(IPC.PLATFORM_UNBIND, (_e, id: PlatformId) => {
    return unbindPlatform(id);
  });

  // —— 应用信息 ——
  ipcMain.handle(IPC.APP_INFO, (): AppInfo => ({
    name: app.getName(),
    version: app.getVersion(),
    platform: process.platform,
    arch: process.arch,
  }));

  // —— 更新 ——
  ipcMain.handle(IPC.UPDATER_CHECK, () => {
    return checkForUpdates();
  });
}
