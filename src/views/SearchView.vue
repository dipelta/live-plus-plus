<script setup lang="ts">
import { computed, ref } from 'vue';
import RoomCard from '@/components/live/RoomCard.vue';
import { useFollowStore } from '@/stores/follow';
import { usePlayerStore } from '@/stores/player';
import { MOCK_ROOMS, type Room } from '@/mock/rooms';

// 搜索（FR-03）：10 空态 / 11 结果 / 12 无结果 / 13 骨架
const follow = useFollowStore();
const player = usePlayerStore();

const query = ref('');
const state = ref<'idle' | 'loading' | 'results' | 'empty'>('idle');
const results = ref<Room[]>([]);
const hint = ref('');
let timer: ReturnType<typeof setTimeout> | undefined;
let hintTimer: ReturnType<typeof setTimeout> | undefined;

function showHint(text: string): void {
  hint.value = text;
  clearTimeout(hintTimer);
  hintTimer = setTimeout(() => {
    hint.value = '';
  }, 2000);
}

function search(): void {
  const q = query.value.trim();
  if (!q) {
    state.value = 'idle';
    results.value = [];
    showHint('请输入主播名称、房间号或分类关键字');
    return;
  }
  hint.value = '';
  state.value = 'loading';
  clearTimeout(timer);
  timer = setTimeout(() => {
    const hit = MOCK_ROOMS.filter(
      (r) =>
        r.anchorName.includes(q) ||
        r.roomName.includes(q) ||
        r.category.includes(q) ||
        r.roomId.includes(q),
    ).map((r) => ({ ...r, followed: follow.isFollowed(r.roomId) }));
    results.value = hit;
    state.value = hit.length ? 'results' : 'empty';
    showHint(hit.length ? `找到 ${hit.length} 个相关直播间` : '未找到相关结果');
  }, 300);
}

const loading = computed(() => state.value === 'loading');
const skeletonCards = computed(() => Array.from({ length: 6 }));
</script>

<template>
  <section class="page">
    <div class="search-row">
      <div class="search-input">
        <i class="mdi mdi-magnify" />
        <input
          v-model="query"
          type="text"
          placeholder="搜索主播 / 房间号 / 分类"
          @keyup.enter="search"
        />
      </div>
      <button class="search-btn" :disabled="loading" @click="search">
        {{ loading ? '搜索中…' : '搜索' }}
      </button>
    </div>
    <p v-if="hint" class="hint">{{ hint }}</p>

    <!-- 13 稿：加载骨架 -->
    <div v-if="state === 'loading'" class="grid">
      <div v-for="(_, i) in skeletonCards" :key="i" class="skeleton-card">
        <div class="sk-row">
          <div class="sk-avatar" />
          <div class="sk-lines">
            <div class="sk-bar w150" />
            <div class="sk-bar w100" />
          </div>
        </div>
        <div class="sk-row space">
          <div class="sk-bar w90" />
          <div class="sk-bar w56" />
        </div>
      </div>
    </div>

    <!-- 11 稿：结果卡片 -->
    <div v-else-if="state === 'results'" class="grid">
      <RoomCard
        v-for="room in results"
        :key="room.platform + room.roomId"
        :room="room"
        @open="player.openRoom(room)"
        @toggle-follow="follow.toggle(room.roomId)"
      />
    </div>

    <!-- 12 稿：无结果 -->
    <div v-else-if="state === 'empty'" class="empty">
      <i class="mdi mdi-magnify-close" />
      <p>未找到与「{{ query.trim() }}」相关的主播</p>
      <p class="sub">换个关键词试试，或直接输入房间号搜索</p>
    </div>

    <!-- 10 稿：初始空态 -->
    <div v-else class="empty">
      <i class="mdi mdi-magnify" />
      <p>输入主播名称、房间号、分类等关键字进行搜索</p>
    </div>
  </section>
</template>

<style scoped>
.page {
  padding: var(--space-page);
}

.search-row {
  display: flex;
  gap: 14px;
  margin-bottom: 15px;
}

.search-input {
  flex: 1;
  min-width: 0;
  height: 40px;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 14px;
  border: 1px solid var(--color-border);
  border-radius: 10px;
  background: var(--color-surface);
  color: var(--color-text-3);
}

.search-input input {
  flex: 1;
  min-width: 0;
  border: none;
  outline: none;
  background: none;
  font-family: inherit;
  font-size: 13px;
  color: var(--color-text-1);
}

.search-input input::placeholder {
  color: var(--color-text-3);
}

.search-btn {
  width: 96px;
  height: 40px;
  border: none;
  border-radius: 10px;
  background: var(--color-accent);
  color: #fff;
  font-family: inherit;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
}

.search-btn:disabled {
  opacity: 0.7;
  cursor: default;
}

.hint {
  margin: -4px 0 10px;
  font-size: 12px;
  color: var(--color-text-3);
}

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
  gap: 12px;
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

.empty .sub {
  font-size: 12px;
  color: #c0c0c0;
}

/* 骨架（13 稿） */
.skeleton-card {
  height: 112px;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: 10px;
  padding: 12px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.sk-row {
  display: flex;
  gap: 10px;
  align-items: center;
}

.sk-row.space {
  justify-content: space-between;
}

.sk-avatar {
  width: 52px;
  height: 52px;
  border-radius: 9px;
  background: var(--color-surface-2);
  flex-shrink: 0;
}

.sk-lines {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.sk-bar {
  height: 10px;
  border-radius: 5px;
  background: var(--color-surface-2);
}

.w150 { width: 150px; }
.w100 { width: 100px; }
.w90 { width: 90px; }
.w56 { width: 56px; }
</style>
