import { BrowserWindow, screen, shell } from 'electron';
import path from 'node:path';
import log from 'electron-log';
import { WINDOW } from '../conf/app';
import { windowStateStore } from '../services/store';

/**
 * WindowManager：主窗口生命周期 + 尺寸记忆（FR-01-1）。
 * 外观：透明窗 + CSS 16px 圆角 + 留边投影（对齐 UI 设计稿；OS 窗口 = 内容 + 2×MARGIN）。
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

    const m = WINDOW.MARGIN;
    const bounds = this.resolveInitialBounds();
    const isMac = process.platform === 'darwin';

    const win = new BrowserWindow({
      ...bounds,
      minWidth: WINDOW.MIN_WIDTH + m * 2,
      minHeight: WINDOW.MIN_HEIGHT + m * 2,
      show: false,
      frame: false,
      transparent: true, // CSS 圆角 16 + 留边阴影（原生 DWM 圆角为 8px 且透明窗不适用）
      hasShadow: false, // 阴影由渲染层在留边内绘制
      backgroundColor: '#00000000',
      titleBarStyle: 'hidden',
      roundedCorners: true,
      trafficLightPosition: isMac ? { x: m + 15, y: m + 15 } : undefined,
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

  /** 默认/最小 1024×600（内容区）+ 装饰边距；首启 clamp 至屏幕工作区 90%；恢复上次尺寸 */
  private static resolveInitialBounds(): {
    x?: number;
    y?: number;
    width: number;
    height: number;
  } {
    const m = WINDOW.MARGIN;
    const saved = windowStateStore.get('bounds');
    const workArea = screen.getPrimaryDisplay().workAreaSize;

    const clamp = (w: number, h: number) => ({
      width: Math.round(Math.min(w, workArea.width * WINDOW.CLAMP_RATIO)),
      height: Math.round(Math.min(h, workArea.height * WINDOW.CLAMP_RATIO)),
    });

    const minW = WINDOW.MIN_WIDTH + m * 2;
    const minH = WINDOW.MIN_HEIGHT + m * 2;
    if (saved && saved.width >= minW && saved.height >= minH) {
      return { x: saved.x, y: saved.y, ...clamp(saved.width, saved.height) };
    }
    return clamp(WINDOW.DEFAULT_WIDTH + m * 2, WINDOW.DEFAULT_HEIGHT + m * 2);
  }

  private static loadRenderer(win: BrowserWindow): void {
    if (process.env.VITE_DEV_SERVER_URL) {
      void win.loadURL(process.env.VITE_DEV_SERVER_URL);
    } else {
      void win.loadFile(path.join(__dirname, '../../dist/index.html'));
    }
  }
}
