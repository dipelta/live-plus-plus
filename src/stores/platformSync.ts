import { defineStore } from 'pinia';
import { ref } from 'vue';

export type PlatformId = 'douyu' | 'bilibili' | 'huya';

export interface PlatformSyncItem {
  id: PlatformId;
  /** 行标题（如「斗鱼平台绑定」） */
  name: string;
  /** 平台图标单字（24×24 圆角 6 品牌色） */
  icon: string;
  brand: string;
  bound: boolean;
  /** 上次同步时间 'MM-DD HH:mm'；null = 绑定后尚未同步 */
  lastSync: string | null;
  syncing: boolean;
}

function stamp(d = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

/**
 * 平台数据同步（FR-11-2）：3 平台关注主播数据同步。
 * 当前为前端 mock（绑定/同步为本地模拟），供同步流程 UI 测试；
 * 后续接入时以 IPC 真实实现替换 bind()/sync() 内部逻辑，状态结构保持不变。
 */
export const usePlatformSyncStore = defineStore('platformSync', () => {
  const platforms = ref<PlatformSyncItem[]>([
    {
      id: 'douyu',
      name: '斗鱼平台绑定',
      icon: '斗',
      brand: '#FA6E1F',
      bound: true,
      lastSync: '12-11 09:20',
      syncing: false,
    },
    {
      id: 'bilibili',
      name: '哔哩哔哩平台绑定',
      icon: 'B',
      brand: '#FB7299',
      bound: false,
      lastSync: null,
      syncing: false,
    },
    {
      id: 'huya',
      name: '虎牙平台绑定',
      icon: '虎',
      brand: '#FF8200',
      bound: true,
      lastSync: '12-10 21:05',
      syncing: false,
    },
  ]);

  function bind(id: PlatformId): void {
    const p = platforms.value.find((x) => x.id === id);
    if (!p) return;
    p.bound = true;
    p.lastSync = null;
  }

  function sync(id: PlatformId): void {
    const p = platforms.value.find((x) => x.id === id);
    if (!p || p.syncing) return;
    p.syncing = true;
    setTimeout(() => {
      p.syncing = false;
      p.lastSync = stamp();
    }, 900);
  }

  return { platforms, bind, sync };
});
