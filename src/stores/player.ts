import { defineStore } from 'pinia';
import { ref } from 'vue';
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
 * - window_mode = embed（单窗口）→ 主窗内嵌 /watch 路由
 * - window_mode = window（多窗口）→ 每房间一个独立播放窗（重复打开聚焦已有）
 */
export const usePlayerStore = defineStore('player', () => {
  const current = ref<PlayingRoom | null>(null);

  async function openRoom(room: Room): Promise<void> {
    const config = useConfigStore();
    const target: PlayingRoom = {
      platform: room.platform,
      roomId: room.roomId,
      title: `${room.anchorName} · ${room.roomName}`,
    };

    if (config.values['player.window_mode'] === 'window') {
      await liveApi.player.openWindow(target);
      return;
    }

    current.value = target;
    void router.push({
      name: 'watch',
      params: { platform: target.platform, roomId: target.roomId },
      query: { title: target.title },
    });
  }

  function close(): void {
    current.value = null;
  }

  return { current, openRoom, close };
});
