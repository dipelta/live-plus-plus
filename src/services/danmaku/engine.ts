/**
 * 弹幕引擎接口（FR-06）：自研 canvas 实现可替换（canvas → WebGL）。
 * 发送弹幕暂缓；仅显示与屏蔽。
 */
export interface DanmakuOptions {
  fontSize: number;
  opacity: number;
  speed: number;
  density: number;
  area: number;
  stroke: boolean;
}

export interface DanmakuEngine {
  insert(text: string, color?: string): void;
  pause(): void;
  resume(): void;
  resize(width: number, height: number): void;
  configure(options: Partial<DanmakuOptions>): void;
  dispose(): void;
}

export class NoopDanmakuEngine implements DanmakuEngine {
  insert(): void {}
  pause(): void {}
  resume(): void {}
  resize(): void {}
  configure(): void {}
  dispose(): void {}
}
