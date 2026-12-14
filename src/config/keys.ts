/**
 * 配置键单点定义：类型 + 默认值 + 枚举（FR-11-1 全部 P0 配置项）。
 * 设置页表单与 electron-store 默认值均由此生成，主/渲染层共享。
 */

export type ThemeMode = 'light' | 'dark' | 'system';
export type ListDensity = 'comfortable' | 'compact';
export type CloseAction = 'minimize' | 'quit';
export type WindowMode = 'embed' | 'window';
export type ReplayEvent = 'continue' | 'catch_up';
export type DefaultQn = 'last' | 'fixed';

export interface ConfigSchema {
  // 通用
  'general.close_action': CloseAction;
  'general.auto_launch': boolean;
  'general.language': string;
  // 播放器
  'player.window_mode': WindowMode;
  'player.replay_event': ReplayEvent;
  'player.default_qn': DefaultQn;
  'player.auto_refresh': boolean;
  // 弹幕（显示与屏蔽；发送暂缓）
  'danmaku.show': boolean;
  'danmaku.auto_show': boolean;
  'danmaku.font_size': number;
  'danmaku.opacity': number;
  'danmaku.speed': number;
  'danmaku.density': number;
  'danmaku.area': number;
  'danmaku.stroke': boolean;
  'danmaku.merge_dup': boolean;
  'danmaku.block_words': string[];
  // 外观（主题个性化暂缓，仅保留默认值）
  'appearance.theme_mode': ThemeMode;
  'appearance.accent': string;
  'appearance.list_density': ListDensity;
  // 录制（暂缓）
  'record.save_dir': string;
  'record.disk_threshold_mb': number;
  // 全局快捷键（暂缓）
  'hotkeys.mute': string;
  'hotkeys.danmaku_toggle': string;
  'hotkeys.screenshot': string;
  'hotkeys.record_toggle': string;
  'hotkeys.boss_key': string;
}

export const CONFIG_DEFAULTS: ConfigSchema = {
  'general.close_action': 'minimize',
  'general.auto_launch': false,
  'general.language': 'zh-CN',
  'player.window_mode': 'embed',
  'player.replay_event': 'continue',
  'player.default_qn': 'last',
  'player.auto_refresh': true,
  'danmaku.show': true,
  'danmaku.auto_show': true,
  'danmaku.font_size': 16,
  'danmaku.opacity': 1,
  'danmaku.speed': 1,
  'danmaku.density': 0.5,
  'danmaku.area': 0.75,
  'danmaku.stroke': true,
  'danmaku.merge_dup': true,
  'danmaku.block_words': [],
  'appearance.theme_mode': 'light',
  'appearance.accent': '#FF8A65',
  'appearance.list_density': 'comfortable',
  'record.save_dir': '',
  'record.disk_threshold_mb': 512,
  'hotkeys.mute': 'CommandOrControl+M',
  'hotkeys.danmaku_toggle': 'CommandOrControl+D',
  'hotkeys.screenshot': 'CommandOrControl+Shift+S',
  'hotkeys.record_toggle': 'CommandOrControl+Shift+R',
  'hotkeys.boss_key': 'CommandOrControl+Shift+H',
};

export type ConfigKey = keyof ConfigSchema;
