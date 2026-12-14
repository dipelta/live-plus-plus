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
  /** 自绘最大化状态（透明窗 BrowserWindow.maximize() 不可用，改 setBounds 实现） */
  private static maxState = new Map<number, { saved: Electron.Rectangle; maximized: boolean }>();

  static getMainWindow(): BrowserWindow | null {
    return this.mainWindow;
  }

  /** 窗口按钮作用对象：当前焦点窗（主窗或独立播放窗） */
  static getFocusedWindow(): BrowserWindow | null {
    return BrowserWindow.getFocusedWindow() ?? this.mainWindow;
  }

  static isMaximized(win: BrowserWindow | null): boolean {
    if (!win) return false;
    return this.maxState.get(win.id)?.maximized ?? false;
  }

  /** 最大化 ⇄ 还原（再次触发回到最大化前的窗口大小） */
  static toggleMaximize(win: BrowserWindow): boolean {
    const state = this.maxState.get(win.id) ?? { saved: win.getBounds(), maximized: false };
    if (state.maximized) {
      win.setBounds(state.saved);
      state.maximized = false;
    } else {
      state.saved = win.getBounds();
      const display = screen.getDisplayMatching(state.saved);
      win.setBounds(display.workArea);
      state.maximized = true;
    }
    this.maxState.set(win.id, state);
    this.syncMaximized(win);
    return state.maximized;
  }

  /** 系统栏手动拖拽（caption 区域在透明窗下双击最大化不可用，改由渲染层驱动） */
  static moveBy(win: BrowserWindow, dx: number, dy: number): void {
    if (dx === 0 && dy === 0) return;
    if (this.isMaximized(win)) {
      // 拖拽最大化窗口 → 还原（近似原生行为）
      this.toggleMaximize(win);
    }
    const b = win.getBounds();
    win.setBounds({ ...b, x: b.x + dx, y: b.y + dy });
  }

  /** 同步最大化状态并通知渲染层（覆盖任务栏/系统快捷键等外部触发） */
  private static syncMaximized(win: BrowserWindow): void {
    if (win.isDestroyed()) return;
    const state = this.maxState.get(win.id);
    const workArea = screen.getDisplayMatching(win.getBounds()).workArea;
    const b = win.getBounds();
    const fillsWorkArea =
      Math.abs(b.x - workArea.x) <= 2 &&
      Math.abs(b.y - workArea.y) <= 2 &&
      Math.abs(b.width - workArea.width) <= 2 &&
      Math.abs(b.height - workArea.height) <= 2;
    const maximized = state?.maximized || win.isMaximized() || fillsWorkArea;
    if (state && state.maximized !== maximized) {
      state.maximized = maximized;
      this.maxState.set(win.id, state);
    } else if (!state) {
      this.maxState.set(win.id, { saved: b, maximized });
    }
    win.webContents.send('win:maximized-changed', maximized);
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
    win.on('closed', () => {
      this.maxState.delete(win.id);
      this.playerWindows.delete(key);
    });
    win.on('resize', () => this.syncMaximized(win));
    win.on('maximize', () => this.syncMaximized(win));
    win.on('unmaximize', () => this.syncMaximized(win));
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
      this.toggleMaximize(win); // 启动恢复最大化（setBounds 实现）
    }
    win.once('ready-to-show', () => win.show());
    win.on('close', () => {
      windowStateStore.set('bounds', win.getNormalBounds());
      windowStateStore.set('maximized', this.isMaximized(win));
    });
    win.on('closed', () => {
      this.maxState.delete(win.id);
      this.mainWindow = null;
    });
    win.on('resize', () => this.syncMaximized(win));
    win.on('maximize', () => this.syncMaximized(win));
    win.on('unmaximize', () => this.syncMaximized(win));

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
