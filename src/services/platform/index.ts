/**
 * 平台协议客户端（FR-06 连接层）：三平台统一接口，新增平台仅加实现。
 * WS 协议解析沿用 v2 逻辑，随《07-弹幕模块》移植。
 */
export type PlatformType = 'douyu' | 'bilibili' | 'huya';

export interface DanmakuMessage {
  user: string;
  text: string;
  color?: string;
  timestamp: number;
}

export interface PlatformClient {
  readonly platform: PlatformType;
  connect(roomId: string, onMessage: (msg: DanmakuMessage) => void): { dispose(): void };
}

export const platformClients: Partial<Record<PlatformType, PlatformClient>> = {
  // douyu: new DouyuClient(),
  // bilibili: new BilibiliClient(),
  // huya: new HuyaClient(),
};
