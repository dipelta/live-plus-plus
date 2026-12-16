import { defineStore } from 'pinia';
import { ref } from 'vue';
import { liveApi } from '@/ipc/client';
import type { PlatformId } from '@/ipc/contract';

export type { PlatformId };

export interface PlatformSyncItem {
  id: PlatformId;
  /** 行标题（如「斗鱼平台绑定」） */
  name: string;
  /** 平台图标单字（24×24 圆角 6 品牌色） */
  icon: string;
  brand: string;
  bound: boolean;
  /** 上次同步时间 'MM-DD HH:mm'；null = 尚未同步 */
  lastSync: string | null;
  syncing: boolean;
  binding: boolean;
}

function stamp(d = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

/**
 * 平台数据同步（FR-11-2）：3 平台关注主播数据同步。
 * - 绑定：真实流程——弹出平台官网登录页，登录成功抓取 cookie（platform-auth 服务持久化）；
 *   **默认全部未绑定**，绑定态以主进程 cookie 持久化为准（启动时校验）。
 * - 同步：cookie 抓取已接入，主播数据上传/拉取待接 Go 服务端，当前本地模拟。
 */
export const usePlatformSyncStore = defineStore('platformSync', () => {
  const platforms = ref<PlatformSyncItem[]>([
    {
      id: 'douyu',
      name: '斗鱼平台绑定',
      icon: '斗',
      brand: '#FA6E1F',
      bound: false,
      lastSync: null,
      syncing: false,
      binding: false,
    },
    {
      id: 'bilibili',
      name: '哔哩哔哩平台绑定',
      icon: 'B',
      brand: '#FB7299',
      bound: false,
      lastSync: null,
      syncing: false,
      binding: false,
    },
    {
      id: 'huya',
      name: '虎牙平台绑定',
      icon: '虎',
      brand: '#FF8200',
      bound: false,
      lastSync: null,
      syncing: false,
      binding: false,
    },
  ]);

  /** 启动时以主进程 cookie 持久化校验绑定态 */
  async function hydrate(): Promise<void> {
    for (const p of platforms.value) {
      p.bound = await liveApi.platform.isBound(p.id);
    }
  }

  /** 弹出平台登录窗取 cookie；返回错误消息（null=成功） */
  async function bind(id: PlatformId): Promise<string | null> {
    const p = platforms.value.find((x) => x.id === id);
    if (!p || p.binding) return null;
    p.binding = true;
    try {
      const res = await liveApi.platform.login(id);
      if (res.ok) {
        p.bound = true;
        p.lastSync = null;
        return null;
      }
      return res.cancelled ? '已取消绑定' : '绑定失败，请重试';
    } finally {
      p.binding = false;
    }
  }

  /** 解绑：主进程清 cookie（持久化+会话），本地状态归零 */
  async function unbind(id: PlatformId): Promise<void> {
    const p = platforms.value.find((x) => x.id === id);
    if (!p || !p.bound) return;
    await liveApi.platform.unbind(id);
    p.bound = false;
    p.lastSync = null;
    p.syncing = false;
  }

  /** 同步（本地模拟，待接 Go 服务端上传/拉取关注数据） */
  function sync(id: PlatformId): void {
    const p = platforms.value.find((x) => x.id === id);
    if (!p || p.syncing) return;
    p.syncing = true;
    setTimeout(() => {
      p.syncing = false;
      p.lastSync = stamp();
    }, 900);
  }

  return { platforms, hydrate, bind, unbind, sync };
});
