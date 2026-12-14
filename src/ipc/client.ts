/** 渲染层 IPC 客户端：仅经 preload 白名单访问主进程 */
import type { LiveApi } from './contract';

declare global {
  interface Window {
    liveApi: LiveApi;
  }
}

export const liveApi: LiveApi = window.liveApi;
