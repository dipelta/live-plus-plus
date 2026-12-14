/**
 * Mock 数据模型（FR-02 字段口径）：不依赖服务端，供首页/播放窗口联调 UI。
 * 后续替换为 ApiClient 拉取（Go 服务 follow/rank 接口）。
 */

export type PlatformType = 'douyu' | 'bilibili' | 'huya';
export type LiveStatus = 'live' | 'loop' | 'offline';

export interface Room {
  /** 唯一键 platform + roomId */
  roomId: string;
  platform: PlatformType;
  /** 主播名 */
  anchorName: string;
  /** 房间名 */
  roomName: string;
  category: string;
  status: LiveStatus;
  /** 热度值（排序用） */
  heat: number;
  /** 展示用热度（不带「人」字） */
  heatText: string;
  /** 展示用播放时间（直播=实际时长 / 轮播=轮播时长 / 未开播=00:00:00） */
  durationText: string;
  followed: boolean;
}

export const STATUS_TEXT: Record<LiveStatus, string> = {
  live: '直播',
  loop: '轮播',
  offline: '未开播',
};

export const MOCK_ROOMS: Room[] = [
  ['yyyyfyy', '陪伴每一天', 'DOTA2', 'live', 3421200, '342.12 万', '20 天 8 时', true],
  ['老陈Chen', 'TI 老陈观战席', 'DOTA2', 'live', 123000, '12.3 万', '02:30:15', true],
  ['风铃', '午夜档单排上分', '英雄联盟', 'live', 32000, '3.2 万', '01:12:40', true],
  ['小雅', '周末钢琴弹唱', '颜值', 'live', 8964, '8,964', '00:45:02', true],
  ['赛事君', '24h 轮播 · 赛事回放', 'DOTA2', 'loop', 11000, '1.1 万', '20 天 8 时', true],
  ['教官', '硬核 FPS 教学', 'CS2', 'live', 198000, '19.8 万', '03:15:00', true],
  ['阿土', '户外徒步直播', '户外', 'offline', 0, '0', '00:00:00', true],
  ['Kira', '主机新游试玩', '单机', 'offline', 0, '0', '00:00:00', true],
  ['晚安', '深夜电台', '音乐', 'live', 63000, '6.3 万', '00:20:11', true],
  ['老王', '围棋复盘讲解', '棋牌', 'live', 27000, '2.7 万', '02:05:44', true],
  ['阿吉', '沙雕动画放映厅', '动画', 'live', 9214, '9,214', '03:47:22', true],
  ['Luna', '英语学习自习室', '学习', 'offline', 0, '0', '00:00:00', true],
  ['夜猫', '深夜恐怖游戏实况', '单机', 'live', 88000, '8.8 万', '01:40:09', false],
  ['果冻', '早高峰音乐电台', '音乐', 'live', 45200, '4.52 万', '03:02:55', false],
  ['老李', '象棋残局挑战', '棋牌', 'live', 15600, '1.56 万', '05:22:41', true],
  ['小满', '手作日常直播', '颜值', 'loop', 4300, '4,300', '6 天 3 时', false],
  ['Tony', '健身塑形课', '户外', 'live', 27400, '2.74 万', '01:05:33', false],
  ['熊猫', '撸猫直播间', '颜值', 'live', 66100, '6.61 万', '04:18:20', true],
  ['阿光', '摄影后期教学', '学习', 'offline', 0, '0', '00:00:00', false],
  ['Nova', '独立游戏鉴赏', '单机', 'live', 33500, '3.35 万', '02:47:12', false],
  ['小鹿', '睡前故事电台', '音乐', 'loop', 7800, '7,800', '12 天 5 时', true],
  ['Rocky', '街头篮球实况', '户外', 'live', 51200, '5.12 万', '00:58:47', false],
  ['大熊', 'FPS 赛事解说', 'CS2', 'live', 142000, '14.2 万', '03:33:29', true],
  ['布丁', '甜品烘焙课堂', '学习', 'offline', 0, '0', '00:00:00', false],
].map(([anchorName, roomName, category, status, heat, heatText, durationText, followed]) => ({
  roomId: String(Math.abs(hashCode(String(anchorName))) % 900000 + 100000),
  platform: (['douyu', 'bilibili', 'huya'] as PlatformType[])[Math.abs(hashCode(String(roomName))) % 3],
  anchorName: String(anchorName),
  roomName: String(roomName),
  category: String(category),
  status: String(status) as LiveStatus,
  heat: Number(heat),
  heatText: String(heatText),
  durationText: String(durationText),
  followed: Boolean(followed),
}));

function hashCode(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = (Math.imul(31, h) + s.charCodeAt(i)) | 0;
  }
  return h;
}

export type SortKey = 'heat' | 'duration';

export const SORT_TEXT: Record<SortKey, string> = {
  heat: '人气优先',
  duration: '时长优先',
};

/** 首页数据：排序 + 分区筛选（null = 全部） */
export function listRooms(sort: SortKey, category: string | null): Room[] {
  let rooms = MOCK_ROOMS.slice();
  if (category) {
    rooms = rooms.filter((r) => r.category === category);
  }
  rooms.sort((a, b) => {
    if (a.status !== b.status) {
      // 开播优先：直播 > 轮播 > 未开播
      const order: Record<LiveStatus, number> = { live: 0, loop: 1, offline: 2 };
      return order[a.status] - order[b.status];
    }
    return sort === 'heat' ? b.heat - a.heat : b.durationText.localeCompare(a.durationText);
  });
  return rooms;
}

/** 已关注主播的快捷分区（最多 3 个，FR-02 筛选行） */
export function quickCategories(): string[] {
  const seen = new Set<string>();
  for (const r of MOCK_ROOMS) {
    if (r.followed) seen.add(r.category);
    if (seen.size >= 3) break;
  }
  return [...seen];
}

export const ALL_CATEGORIES = [
  '户外', '英雄联盟', '单机', '棋牌', '动画', '音乐', '学习',
  'DOTA2', 'CS2', '颜值', '王者荣耀',
];
