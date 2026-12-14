import { contextBridge, ipcRenderer } from 'electron';
import { IPC, type LiveApi, type PlayerWindowRequest } from '../../src/ipc/contract';
import type { ConfigKey, ConfigSchema } from '../../src/config/keys';

/** 白名单 API：渲染层仅可触达此对象 */
const liveApi: LiveApi = {
  win: {
    minimize: () => ipcRenderer.invoke(IPC.WIN_MINIMIZE),
    toggleMaximize: () => ipcRenderer.invoke(IPC.WIN_TOGGLE_MAXIMIZE),
    close: () => ipcRenderer.invoke(IPC.WIN_CLOSE),
    isMaximized: () => ipcRenderer.invoke(IPC.WIN_IS_MAXIMIZED),
  },
  player: {
    openWindow: (room: PlayerWindowRequest) => ipcRenderer.invoke(IPC.PLAYER_OPEN_WINDOW, room),
  },
  config: {
    get: <K extends ConfigKey>(key: K) => ipcRenderer.invoke(IPC.CONFIG_GET, key),
    set: <K extends ConfigKey>(key: K, value: ConfigSchema[K]) =>
      ipcRenderer.invoke(IPC.CONFIG_SET, key, value),
    getAll: () => ipcRenderer.invoke(IPC.CONFIG_GET_ALL),
  },
  app: {
    getInfo: () => ipcRenderer.invoke(IPC.APP_INFO),
  },
  updater: {
    check: () => ipcRenderer.invoke(IPC.UPDATER_CHECK),
  },
};

contextBridge.exposeInMainWorld('liveApi', liveApi);
