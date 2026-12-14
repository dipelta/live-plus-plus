import Store from 'electron-store';
import log from 'electron-log';
import { CONFIG_DEFAULTS, type ConfigSchema } from '../../src/config/keys';
import type { WindowBoundsState } from '../../src/ipc/contract';

/** 应用配置（schema 默认值单点来自 src/config/keys.ts） */
export const configStore = new Store<ConfigSchema>({
  name: 'config',
  defaults: CONFIG_DEFAULTS,
});

/** 窗口尺寸/最大化记忆 */
export const windowStateStore = new Store<{ bounds: WindowBoundsState | null; maximized: boolean }>({
  name: 'window-state',
  defaults: { bounds: null, maximized: false },
});

/**
 * 数据迁移（幂等，启动时执行）：
 * - schema_version 升级位
 * - v2 data.json（client_code / 关注 / 配置）导入【待 FR-12 落地】
 */
export const SCHEMA_VERSION = 1;

export function runMigration(): void {
  try {
    // TODO(FR-12): v2 低版本 lowdb data.json → electron-store 导入 + 原文件备份
    log.info('store migration done, schema version =', SCHEMA_VERSION);
  } catch (err) {
    log.error('store migration failed', err);
  }
}
