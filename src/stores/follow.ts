import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import { MOCK_ROOMS } from '@/mock/rooms';

/** 关注列表（FR-02 / 云同步 FR-14）：mock 先行，本地优先合并 */
export const useFollowStore = defineStore('follow', () => {
  const followedIds = ref<Set<string>>(
    new Set(MOCK_ROOMS.filter((r) => r.followed).map((r) => r.roomId)),
  );

  const count = computed(() => followedIds.value.size);

  function isFollowed(roomId: string): boolean {
    return followedIds.value.has(roomId);
  }

  function toggle(roomId: string): void {
    const next = new Set(followedIds.value);
    if (next.has(roomId)) {
      next.delete(roomId);
    } else {
      next.add(roomId);
    }
    followedIds.value = next;
  }

  return { followedIds, count, isFollowed, toggle };
});
