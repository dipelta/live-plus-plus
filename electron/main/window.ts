import { BrowserWindow, screen, shell } from 'electron';
import path from 'node:path';
import log from 'electron-log';
import { WINDOW } from '../conf/app';
import type { PlayerWindowRequest } from '../../src/ipc/contract';
import { windowStateStore } from '../services/store';

/**
 * WindowManager：主窗口 + 独立播放窗口生命周期。
 * - 主窗口：尺寸记忆（FR-01-1）
 * - 独立播放窗（FR-05-6 多窗口）：每房间单实例（重复打开聚焦），可多窗共存
 * 外观：透明窗 + CSS 16px 圆角 + 留边投影（OS 窗口 = 内容 + 2×MARGIN）。
 */
export class WindowManager {
  private static mainWindow: BrowserWindow | null = null;
  private static playerWindows = new Map<string, BrowserWindow>();

  static getMainWindow(): BrowserWindow | null {
    return this.mainWindow;
  }

  /** 播放窗口 key（同房间单实例互斥） */
  private static roomKey(room: PlayerWindowRequest): string {
    return `${room.platform}/${room.roomId}`;
  }

  static createPlayerWindow(room: PlayerWindowRequest): BrowserWindow {
    const key = this.roomKey(room);
    const existing = this.playerWindows.get(key);
    if (existing && !existing.isDestroyed()) {
      if (existing.isMinimized()) existing.restore();
      existing.focus();
      return existing;
    }

    const m = WINDOW.MARGIN;
    const isMac = process.platform === 'darwin';
    const win = new BrowserWindow({
      width: WINDOW.DEFAULT_WIDTH + m * 2,
      height: WINDOW.DEFAULT_HEIGHT + m * 2,
      minWidth: 800 + m * 2,
      minHeight: 500 + m * 2,
      show: false,
      frame: false,
      transparent: true,
      hasShadow: false,
      backgroundColor: '#00000000',
      title: room.title,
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

    win.once('ready-to-show', () => win.show());
    win.on('closed', () => this.playerWindows.delete(key));
    win.webContents.setWindowOpenHandler(({ url }) => {
      void shell.openExternal(url);
      return { action: 'deny' };
    });

    const hash = `#/watch/${room.platform}/${room.roomId}?window=player&title=${encodeURIComponent(room.title)}`;
    if (process.env.VITE_DEV_SERVER_URL) {
      void win.loadURL(`${process.env.VITE_DEV_SERVER_URL}/${hash}`);
    } else {
      void win.loadFile(path.join(__dirname, '../../dist/index.html'), { hash: hash.slice(1) });
    }

    this.playerWindows.set(key, win);
    log.info('player window created', key);
    return win;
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
