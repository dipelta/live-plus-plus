import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import router from '@/router';
import { liveApi } from '@/ipc/client';
import { useConfigStore } from './config';
import type { Room } from '@/mock/rooms';

export interface PlayingRoom {
  platform: string;
  roomId: string;
  title: string;
}

/**
 * 播放状态（FR-05-6）：
 * - window_mode = embed（单窗口）→ 主窗内嵌 /watch，多标签并存（03 设计稿）
 * - window_mode = window（多窗口）→ 每房间一个独立播放窗（重复打开聚焦）
 */
export const usePlayerStore = defineStore('player', () => {
  const tabs = ref<PlayingRoom[]>([]);
  const current = ref<PlayingRoom | null>(null);
  /** 播放页「平台内容」面板（02/03 形态切换：列表+播放 ⇄ 满窗播放） */
  const contentPanelVisible = ref(false);
  /** 进入播放页的来源菜单（侧栏高亮在 /watch 下保持） */
  const sourceMenu = ref<string>('home');
  /** 双栏模式下左栏内容所属菜单（首页列表 / 搜索结果 / 排行榜） */
  const panelMenu = ref<string>('home');

  const currentIndex = computed(() =>
    tabs.value.findIndex((t) => t.roomId === current.value?.roomId),
  );

  function routeTo(room: PlayingRoom): void {
    void router.push({
      name: 'watch',
      params: { platform: room.platform, roomId: room.roomId },
      query: { title: room.title },
    });
  }

  async function openRoom(room: Room): Promise<void> {
    const config = useConfigStore();
    // 记录来源菜单（从播放页内切换房间不覆盖）
    const from = router.currentRoute.value.name;
    if (from !== 'watch') {
      sourceMenu.value = String(from ?? 'home');
    }
    const target: PlayingRoom = {
      platform: room.platform,
      roomId: room.roomId,
      title: `${room.anchorName} · ${room.roomName}`,
    };

    if (config.values['player.window_mode'] === 'window') {
      await liveApi.player.openWindow(target);
      return;
    }

    // 单窗口：多标签，重复打开切到已有标签
    const exist = tabs.value.find((t) => t.roomId === target.roomId);
    if (!exist) {
      tabs.value.push(target);
    }
    current.value = exist ?? target;
    routeTo(current.value);
  }

  function activateTab(room: PlayingRoom): void {
    current.value = room;
    routeTo(room);
  }

  function closeTab(room: PlayingRoom): void {
    const idx = tabs.value.findIndex((t) => t.roomId === room.roomId);
    if (idx < 0) return;
    tabs.value.splice(idx, 1);

    if (current.value?.roomId === room.roomId) {
      const next = tabs.value[Math.min(idx, tabs.value.length - 1)] ?? null;
      current.value = next;
      if (next) {
        routeTo(next);
      } else {
        void router.push({ name: 'home' });
      }
    }
  }

  function toggleContentPanel(): void {
    contentPanelVisible.value = !contentPanelVisible.value;
  }

  /** 双栏模式下切换左栏内容（不退出播放页、不关闭双栏） */
  function setPanelMenu(name: string): void {
    panelMenu.value = name;
    sourceMenu.value = name;
  }

  function close(): void {
    current.value = null;
  }

  return {
    tabs,
    current,
    currentIndex,
    contentPanelVisible,
    sourceMenu,
    panelMenu,
    openRoom,
    activateTab,
    closeTab,
    toggleContentPanel,
    setPanelMenu,
    close,
  };
});
