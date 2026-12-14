/**
 * 播放器服务（FR-05）：ArtPlayer + mpegts.js / hls.js 封装。
 * 接口先行；实现随《02-功能设计/06-播放器模块》落地。
 */
export interface PlayerSource {
  url: string;
  type: 'flv' | 'hls';
  qn?: string;
}

export interface PlayerHandle {
  play(): void;
  pause(): void;
  setVolume(v: number): void;
  switchSource(src: PlayerSource): void;
  destroy(): void;
}

export function createPlayer(container: HTMLElement, src: PlayerSource): PlayerHandle {
  void container;
  void src;
  throw new Error('播放器实现待接入（ArtPlayer + mpegts.js / hls.js）');
}
