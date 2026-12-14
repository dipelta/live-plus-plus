import { BrowserWindow, screen, shell } from 'electron';
import path from 'node:path';
import log from 'electron-log';
import { WINDOW } from '../conf/app';
import { windowStateStore } from '../services/store';

/**
 * WindowManager：主窗口生命周期 + 尺寸记忆（FR-01-1）。
 * 独立播放窗口（layout=full）与小窗（layout=mini）随 FR-05-6 / FR-07 排期扩展。
 */
export class WindowManager {
  private static mainWindow: BrowserWindow | null = null;

  static getMainWindow(): BrowserWindow | null {
    return this.mainWindow;
  }

  static createMainWindow(): BrowserWindow {
    if (this.mainWindow) {
      this.mainWindow.focus();
      return this.mainWindow;
    }

    const bounds = this.resolveInitialBounds();
    const isMac = process.platform === 'darwin';

    const win = new BrowserWindow({
      ...bounds,
      minWidth: WINDOW.MIN_WIDTH,
      minHeight: WINDOW.MIN_HEIGHT,
      show: false,
      frame: false, // 自绘系统栏（Win 窗口按钮 / Mac 红绿灯）
      titleBarStyle: isMac ? 'hidden' : 'default',
      trafficLightPosition: isMac ? { x: 15, y: 15 } : undefined,
      backgroundColor: '#F5F5F5',
      webPreferences: {
        preload: path.join(__dirname, '../preload/index.js'),
        contextIsolation: true,
        nodeIntegration: false,
        sandbox: true,
      },
    });

    if (windowStateStore.get('maximized')) {
      win.maximize();
    }
    win.once('ready-to-show', () => win.show());
    win.on('close', () => {
      windowStateStore.set('bounds', win.getNormalBounds());
      windowStateStore.set('maximized', win.isMaximized());
    });
    win.on('closed', () => {
      this.mainWindow = null;
    });

    // 外链交给系统浏览器
    win.webContents.setWindowOpenHandler(({ url }) => {
      void shell.openExternal(url);
      return { action: 'deny' };
    });

    this.loadRenderer(win);
    this.mainWindow = win;
    log.info('main window created', bounds);
    return win;
  }

  /** 默认 1024×600；首启 clamp 至屏幕工作区 90%；恢复上次尺寸 */
  private static resolveInitialBounds(): {
    x?: number;
    y?: number;
    width: number;
    height: number;
  } {
    const saved = windowStateStore.get('bounds');
    const workArea = screen.getPrimaryDisplay().workAreaSize;

    const clamp = (w: number, h: number) => ({
      width: Math.round(Math.min(w, workArea.width * WINDOW.CLAMP_RATIO)),
      height: Math.round(Math.min(h, workArea.height * WINDOW.CLAMP_RATIO)),
    });

    if (saved && saved.width >= WINDOW.MIN_WIDTH && saved.height >= WINDOW.MIN_HEIGHT) {
      return { x: saved.x, y: saved.y, ...clamp(saved.width, saved.height) };
    }
    return clamp(WINDOW.DEFAULT_WIDTH, WINDOW.DEFAULT_HEIGHT);
  }

  private static loadRenderer(win: BrowserWindow): void {
    if (process.env.VITE_DEV_SERVER_URL) {
      void win.loadURL(process.env.VITE_DEV_SERVER_URL);
    } else {
      void win.loadFile(path.join(__dirname, '../../dist/index.html'));
    }
  }
}
