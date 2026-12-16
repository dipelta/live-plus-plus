/**
 * IPC 契约（主进程 / preload / 渲染层共享）。
 * 新增功能仅在此扩展通道与载荷类型，主进程 ipc-hub 统一分发。
 */
import type { ConfigKey, ConfigSchema } from '../config/keys';

export interface WindowBoundsState {
  x: number;
  y: number;
  width: number;
  height: number;
  maximized: boolean;
}

export interface AppInfo {
  name: string;
  version: string;
  platform: string;
  arch: string;
}

export interface PlayerWindowRequest {
  platform: string;
  roomId: string;
  title: string;
}

export type PlatformId = 'douyu' | 'bilibili' | 'huya';

export interface PlatformLoginResult {
  ok: boolean;
  cancelled?: boolean;
  cookieCount?: number;
}

export const IPC = {
  WIN_MINIMIZE: 'win:minimize',
  WIN_TOGGLE_MAXIMIZE: 'win:toggle-maximize',
  WIN_CLOSE: 'win:close',
  WIN_IS_MAXIMIZED: 'win:is-maximized',
  WIN_DRAG_BEGIN: 'win:drag-begin',
  WIN_DRAG_MOVE: 'win:drag-move',
  WIN_DRAG_END: 'win:drag-end',
  PLAYER_OPEN_WINDOW: 'player:open-window',
  PLATFORM_LOGIN: 'platform:login',
  PLATFORM_IS_BOUND: 'platform:is-bound',
  PLATFORM_UNBIND: 'platform:unbind',
  CONFIG_GET: 'config:get',
  CONFIG_SET: 'config:set',
  CONFIG_GET_ALL: 'config:get-all',
  APP_INFO: 'app:info',
  UPDATER_CHECK: 'updater:check',
} as const;

export type IpcChannel = (typeof IPC)[keyof typeof IPC];

/** preload 暴露到 window.liveApi 的白名单接口 */
export interface LiveApi {
  win: {
    minimize(): Promise<void>;
    toggleMaximize(): Promise<boolean>;
    close(): Promise<void>;
    isMaximized(): Promise<boolean>;
    /** 系统栏手动拖拽：绝对坐标锚点（透明窗下 caption 拖拽/双击不可用） */
    dragBegin(screenX: number, screenY: number): Promise<void>;
    dragMove(screenX: number, screenY: number): Promise<void>;
    dragEnd(): Promise<void>;
    /** 最大化状态变化（含任务栏等外部触发） */
    onMaximizedChange(cb: (maximized: boolean) => void): () => void;
  };
  config: {
    get<K extends ConfigKey>(key: K): Promise<ConfigSchema[K]>;
    set<K extends ConfigKey>(key: K, value: ConfigSchema[K]): Promise<void>;
    getAll(): Promise<ConfigSchema>;
  };
  app: {
    getInfo(): Promise<AppInfo>;
  };
  player: {
    openWindow(room: PlayerWindowRequest): Promise<void>;
  };
  platform: {
    /** 弹出平台登录窗，登录成功后抓取 cookie（取消=cancelled） */
    login(id: PlatformId): Promise<PlatformLoginResult>;
    isBound(id: PlatformId): Promise<boolean>;
    /** 解绑：清除持久化 cookie 与会话登录态 */
    unbind(id: PlatformId): Promise<void>;
  };
  updater: {
    check(): Promise<{ updateAvailable: boolean; version?: string }>;
  };
}
