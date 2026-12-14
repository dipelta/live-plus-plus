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

export const IPC = {
  WIN_MINIMIZE: 'win:minimize',
  WIN_TOGGLE_MAXIMIZE: 'win:toggle-maximize',
  WIN_CLOSE: 'win:close',
  WIN_IS_MAXIMIZED: 'win:is-maximized',
  PLAYER_OPEN_WINDOW: 'player:open-window',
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
  updater: {
    check(): Promise<{ updateAvailable: boolean; version?: string }>;
  };
}
