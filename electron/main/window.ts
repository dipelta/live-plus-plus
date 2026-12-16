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
  /** 最大化状态缓存（saved=最大化前尺寸；原生 maximize 由系统还原） */
  private static maxState = new Map<number, { saved: Electron.Rectangle; maximized: boolean }>();
  /** 拖拽锚点状态（绝对坐标拖动） */
  private static dragState = new Map<
    number,
    { bounds0: Electron.Rectangle; sx0: number; sy0: number }
  >();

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

  /**
   * 最大化 ⇄ 还原（再次触发回到最大化前的窗口大小）。
   * 用原生 maximize/unmaximize：Win11 DWM 仅对真正最大化的窗口撤除圆角
   * （setBounds 铺满工作区不算最大化，圆角会残留）；unmaximize 自动回原尺寸。
   */
  static toggleMaximize(win: BrowserWindow): boolean {
    const state = this.maxState.get(win.id) ?? { saved: win.getBounds(), maximized: false };
    const maximized = win.isMaximized() || state.maximized;
    if (maximized) {
      if (win.isMaximized()) {
        win.unmaximize();
      } else {
        win.setBounds(state.saved); // 状态失配兜底（如外部 snap 后还原）
      }
      state.maximized = false;
    } else {
      state.saved = win.getBounds();
      win.maximize();
      state.maximized = true;
    }
    this.maxState.set(win.id, state);
    this.syncMaximized(win);
    return state.maximized;
  }

  /** 系统栏手动拖拽：绝对坐标定位（起始锚点 + 屏幕坐标差，天然幂等，杜绝增量累积漂移） */
  static beginDrag(win: BrowserWindow, screenX: number, screenY: number): void {
    if (this.isMaximized(win)) {
      // 拖拽最大化窗口 → 还原（近似原生行为）
      this.toggleMaximize(win);
    }
    this.dragState.set(win.id, { bounds0: win.getBounds(), sx0: screenX, sy0: screenY });
  }

  static dragTo(win: BrowserWindow, screenX: number, screenY: number): void {
    const s = this.dragState.get(win.id);
    if (!s) return;
    win.setBounds({
      ...s.bounds0,
      x: s.bounds0.x + (screenX - s.sx0),
      y: s.bounds0.y + (screenY - s.sy0),
    });
  }

  static endDrag(win: BrowserWindow): void {
    this.dragState.delete(win.id);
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

    const isMac = process.platform === 'darwin';
    const win = new BrowserWindow({
      width: WINDOW.DEFAULT_WIDTH,
      height: WINDOW.DEFAULT_HEIGHT,
      minWidth: 800,
      minHeight: 500,
      show: false,
      frame: false,
      transparent: false,
      backgroundColor: '#F5F5F5',
      title: room.title,
      titleBarStyle: isMac ? 'hidden' : 'default',
      roundedCorners: true,
      trafficLightPosition: isMac ? { x: 15, y: 15 } : undefined,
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
      this.dragState.delete(win.id);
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

    const bounds = this.resolveInitialBounds();
    const isMac = process.platform === 'darwin';

    const win = new BrowserWindow({
      ...bounds,
      minWidth: WINDOW.MIN_WIDTH,
      minHeight: WINDOW.MIN_HEIGHT,
      show: false,
      frame: false,
      // 不透明窗 + 原生外阴影：透明窗拖动时边框闪烁（重绘伪影）且阴影留边会破坏缩放热区；
      // 原生阴影位于窗口外，不影响窗口尺寸/边缘缩放；圆角由系统提供（Win11/macOS）
      transparent: false,
      backgroundColor: '#F5F5F5',
      // Windows 用纯 frameless（titleBarStyle 'hidden' 会带出 DWM 系统描边）；mac 需 hidden 才有红绿灯
      titleBarStyle: isMac ? 'hidden' : 'default',
      roundedCorners: true,
      trafficLightPosition: isMac ? { x: 15, y: 15 } : undefined,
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
      this.dragState.delete(win.id);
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

  /** 默认/最小 1024×600；首启 clamp 至屏幕工作区 90%；恢复上次尺寸 */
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

    if (
      saved &&
      saved.width >= WINDOW.MIN_WIDTH &&
      saved.height >= WINDOW.MIN_HEIGHT
    ) {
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
