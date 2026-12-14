/**
 * RecordService：ffmpeg remux 录制管理（FR-08，功能暂缓）。
 * 依赖 ffmpeg-static，排期恢复时再引入；接口先行占位。
 */
export class RecordService {
  start(): never {
    throw new Error('录制功能暂缓（FR-08）');
  }

  stop(): never {
    throw new Error('录制功能暂缓（FR-08）');
  }
}

export const recordService = new RecordService();
