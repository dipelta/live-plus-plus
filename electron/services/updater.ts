import { app } from 'electron';
import log from 'electron-log';
import { autoUpdater } from 'electron-updater';

/**
 * UpdateService：electron-updater generic 通道（FR-11-3）。
 * 打包后生效；开发态仅记录不检查。
 */
export async function initUpdater(): Promise<void> {
  if (!app.isPackaged) return;
  autoUpdater.logger = log;
  autoUpdater.autoDownload = false; // 下载前弹窗确认（设置 → 关于）
  try {
    await autoUpdater.checkForUpdates();
  } catch (err) {
    log.warn('updater init failed', err);
  }
}

export async function checkForUpdates(): Promise<{ updateAvailable: boolean; version?: string }> {
  if (!app.isPackaged) {
    return { updateAvailable: false };
  }
  const result = await autoUpdater.checkForUpdates();
  const version = result?.updateInfo?.version;
  return { updateAvailable: Boolean(version && version !== app.getVersion()), version };
}
