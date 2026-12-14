import { defineStore } from 'pinia';
import { ref } from 'vue';

export interface FollowedAnchor {
  platform: string;
  roomId: string;
  name: string;
}

/** 关注列表（FR-02 / 云同步 FR-14）：本地优先合并 */
export const useFollowStore = defineStore('follow', () => {
  const list = ref<FollowedAnchor[]>([]);

  function add(anchor: FollowedAnchor): void {
    if (!list.value.some((a) => a.platform === anchor.platform && a.roomId === anchor.roomId)) {
      list.value.push(anchor);
    }
  }

  function remove(platform: string, roomId: string): void {
    list.value = list.value.filter((a) => !(a.platform === platform && a.roomId === roomId));
  }

  return { list, add, remove };
});
