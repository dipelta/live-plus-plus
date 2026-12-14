/**
 * 应用级常量（主进程/渲染层共享的仅限纯常量；带类型的配置键见 src/config/keys.ts）
 */
export const APP_NAME = 'Live++';
export const APP_ID = 'com.dipelta.liveplusplus';

/** 主窗口：默认 = 最小（FR-01-1），首启 clamp 至屏幕工作区 90% */
export const WINDOW = {
  DEFAULT_WIDTH: 1024,
  DEFAULT_HEIGHT: 600,
  MIN_WIDTH: 1024,
  MIN_HEIGHT: 600,
  CLAMP_RATIO: 0.9,
  /** 可见圆角（渲染层裁切；窗口无外阴影/装饰留边，避免遮挡原生缩放热区） */
  RADIUS: 16,
} as const;

/** Go 服务地址（v3 联调时启用，当前不对接） */
export const API_BASE_URL = 'http://127.0.0.1:8080';
export const API_TIMEOUT_MS = 10_000;
