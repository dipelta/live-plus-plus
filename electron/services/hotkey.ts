import { globalShortcut } from 'electron';
import log from 'electron-log';
import type { ConfigSchema } from '../../src/config/keys';

/**
 * HotkeyService：全局热键注册 + 冲突检测（FR-10，功能暂缓）。
 * 注册表由设置页「快捷键」分组驱动；当前空实现占位。
 */
export class HotkeyService {
  registerAll(config: Partial<ConfigSchema>): void {
    // TODO(FR-10): 按 hotkeys.* 注册；冲突检测返回失败列表
    void config;
    log.debug('hotkeys register skipped (feature deferred)');
  }

  unregisterAll(): void {
    globalShortcut.unregisterAll();
  }
}
