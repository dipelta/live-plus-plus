<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import RoomCard from '@/components/live/RoomCard.vue';
import { useFollowStore } from '@/stores/follow';
import { usePlayerStore } from '@/stores/player';
import {
  ALL_CATEGORIES,
  SORT_TEXT,
  listRooms,
  quickCategories,
  type Room,
  type SortKey,
} from '@/mock/rooms';

const router = useRouter();
const follow = useFollowStore();
const player = usePlayerStore();

const sort = ref<SortKey>('heat');
const category = ref<string | null>(null);
const sortOpen = ref(false);
const moreOpen = ref(false);

const quick = quickCategories();

/** 响应式列数由 CSS auto-fill(minmax 265) 承担，卡片数据含关注态覆盖 */
const rooms = computed<Room[]>(() =>
  listRooms(sort.value, category.value).map((r) => ({
    ...r,
    followed: follow.isFollowed(r.roomId),
  })),
);

function selectSort(key: SortKey): void {
  sort.value = key;
  sortOpen.value = false;
}

function selectCategory(c: string | null): void {
  category.value = c;
  moreOpen.value = false;
}

function play(room: Room): void {
  void player.openRoom(room);
}
</script>

<template>
  <section class="page">
    <div class="filter-row">
      <div class="sort">
        <button class="sort-btn" @click="sortOpen = !sortOpen">
          {{ SORT_TEXT[sort] }}
          <i class="mdi mdi-chevron-down" />
        </button>
        <div v-if="sortOpen" class="popover">
          <button
            v-for="(text, key) in SORT_TEXT"
            :key="key"
            class="pop-item"
            :class="{ active: sort === key }"
            @click="selectSort(key)"
          >
            {{ text }}
            <i v-if="sort === key" class="mdi mdi-check" />
          </button>
        </div>
      </div>

      <div class="chips">
        <button
          v-for="c in quick"
          :key="c"
          class="chip"
          :class="{ active: category === c }"
          @click="selectCategory(category === c ? null : c)"
        >
          {{ c }}
        </button>
        <div class="more">
          <button class="chip" data-nodrag @click="moreOpen = !moreOpen">⋯</button>
          <div v-if="moreOpen" class="category-pop">
            <button
              v-for="c in ALL_CATEGORIES"
              :key="c"
              class="chip"
              :class="{ active: category === c }"
              @click="selectCategory(c)"
            >
              {{ c }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <div v-if="rooms.length" class="grid">
      <RoomCard
        v-for="room in rooms"
        :key="room.platform + room.roomId"
        :room="room"
        @open="play(room)"
        @toggle-follow="follow.toggle(room.roomId)"
      />
    </div>

    <div v-else class="empty">
      <i class="mdi mdi-star-outline" />
      <p>还没有关注的主播</p>
      <button class="cta" @click="router.push({ name: 'search' })">去搜索关注主播</button>
    </div>
  </section>
</template>

<style scoped>
.page {
  padding: var(--space-page);
}

.filter-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.sort {
  position: relative;
}

.sort-btn {
  display: flex;
  align-items: center;
  gap: 4px;
  background: none;
  border: none;
  font-family: inherit;
  font-size: 13px;
  color: var(--color-text-1);
  cursor: pointer;
  padding: 6px 0;
}

.popover {
  position: absolute;
  top: 100%;
  left: 0;
  z-index: 10;
  width: 120px;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  padding: 6px 4px;
}

.pop-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  gap: 12px;
  background: none;
  border: none;
  font-family: inherit;
  font-size: 13px;
  color: var(--color-text-1);
  padding: 7px 10px;
  border-radius: 6px;
  cursor: pointer;
}

.pop-item:hover {
  background: var(--color-surface-2);
}

.pop-item.active {
  background: var(--color-accent-soft);
  color: var(--color-accent);
}

.chips {
  display: flex;
  gap: 8px;
}

.more {
  position: relative;
}

.chip {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: 13px;
  font-family: inherit;
  font-size: 12px;
  color: var(--color-text-1);
  padding: 5px 13px;
  cursor: pointer;
  white-space: nowrap;
}

.chip.active {
  border-color: var(--color-accent);
  color: var(--color-accent);
}

/* 分区更多浮层（CategoryMenu/展开）：固定 224 宽、chips 换行、右对齐防溢出 */
.category-pop {
  position: absolute;
  top: 100%;
  right: 0;
  z-index: 10;
  width: 224px;
  max-height: 240px;
  overflow: auto;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  padding: 12px;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

/* 响应式列：卡宽锚定 265~（03-响应式适配规范 断点 3/4/5/6 列） */
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(265px, 1fr));
  gap: 10px 14px;
}

.empty {
  height: 60vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 14px;
  color: var(--color-text-3);
}

.empty .mdi {
  font-size: 48px;
  color: #d6d6d6;
}

.empty p {
  margin: 0;
  font-size: 14px;
}

.cta {
  background: var(--color-accent);
  color: #fff;
  border: none;
  border-radius: 8px;
  font-family: inherit;
  font-size: 13px;
  font-weight: 500;
  padding: 9px 18px;
  cursor: pointer;
}
</style>
