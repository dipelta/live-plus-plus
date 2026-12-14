import { defineStore } from 'pinia';
import { ref } from 'vue';

export interface PlayingRoom {
  platform: string;
  roomId: string;
  title: string;
}

/** 播放状态（FR-05）：当前房间 / 播放器实例句柄后续接入 */
export const usePlayerStore = defineStore('player', () => {
  const current = ref<PlayingRoom | null>(null);

  function open(room: PlayingRoom): void {
    current.value = room;
  }

  function close(): void {
    current.value = null;
  }

  return { current, open, close };
});
