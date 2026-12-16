<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import RankRow from '@/components/live/RankRow.vue';
import { useFollowStore } from '@/stores/follow';
import { usePlayerStore } from '@/stores/player';
import { MOCK_ROOMS, type Room } from '@/mock/rooms';
import { PARTITIONS, findPartition } from '@/mock/partitions';

// 排行榜（FR-04）：20 默认 / 21 分区下钻 / 22 骨架
const follow = useFollowStore();
const player = usePlayerStore();

/** 面包屑路径：[] = 全部分区；[游戏] = 下钻；[游戏, 英雄联盟] = 子分区筛选 */
const path = ref<string[]>([]);
const loading = ref(false);
const selectedId = ref('');
let timer: ReturnType<typeof setTimeout> | undefined;

const chips = computed(() =>
  path.value.length === 0
    ? PARTITIONS.map((p) => p.name)
    : findPartition(path.value[0])?.children ?? [],
);

const backEnabled = computed(() => path.value.length > 0);

const board = computed<Room[]>(() => {
  let rooms = MOCK_ROOMS.slice();
  if (path.value.length >= 1) {
    const part = findPartition(path.value[0]);
    if (path.value.length === 2) {
      const child = path.value[1];
      rooms = rooms.filter((r) => child.includes(r.category) || r.category.includes(child));
    } else if (part) {
      rooms = rooms.filter((r) => part.cats.includes(r.category));
    }
  }
  rooms.sort((a, b) => b.heat - a.heat);
  return rooms.map((r) => ({ ...r, followed: follow.isFollowed(r.roomId) }));
});

function reload(): void {
  loading.value = true;
  clearTimeout(timer);
  timer = setTimeout(() => {
    loading.value = false;
  }, 300);
}

function selectChip(c: string): void {
  path.value = path.value.length === 0 ? [c] : [path.value[0], c];
  selectedId.value = '';
}

function goBack(): void {
  if (!path.value.length) return;
  path.value = path.value.slice(0, -1);
}

watch(path, reload, { deep: true });

const skeletonRows = computed(() => Array.from({ length: 8 }));
</script>

<template>
  <section class="page">
    <!-- 面包屑（20/21 稿） -->
    <div class="crumb">
      <span :class="{ dim: path.length > 0 }">全部分区</span>
      <template v-for="(seg, i) in path" :key="seg">
        <span class="sep">›</span>
        <span :class="{ dim: i < path.length - 1 }">{{ seg }}</span>
      </template>
    </div>

    <!-- 分区按钮行：返回 + 同级分区 -->
    <div class="part-row">
      <button class="back" :disabled="!backEnabled" aria-label="返回上级分区" @click="goBack">
        <svg width="16" height="16" viewBox="0 0 24 24">
          <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z" fill="currentColor" />
        </svg>
      </button>
      <button
        v-for="c in chips"
        :key="c"
        class="chip"
        :class="{ active: path[path.length - 1] === c }"
        @click="selectChip(c)"
      >
        {{ c }}
      </button>
    </div>

    <!-- 22 稿：加载骨架 -->
    <div v-if="loading" class="board">
      <div v-for="(_, i) in skeletonRows" :key="i" class="sk-row">
        <div class="sk-bar rank" />
        <div class="sk-avatar" />
        <div class="sk-lines">
          <div class="sk-bar w70" />
          <div class="sk-bar w40" />
        </div>
        <div class="sk-bar track" />
        <div class="sk-bar w56" />
        <div class="sk-bar btn" />
        <div class="sk-bar btn" />
        <div class="sk-bar btn" />
      </div>
    </div>

    <!-- 20/21 稿：榜单（行点击=选中整行背景色，不播放） -->
    <div v-else class="board">
      <RankRow
        v-for="(room, i) in board"
        :key="room.platform + room.roomId"
        :room="room"
        :rank="i + 1"
        :selected="selectedId === room.platform + room.roomId"
        @select="selectedId = room.platform + room.roomId"
        @open="player.openRoom(room)"
        @toggle-follow="follow.toggle(room.roomId)"
      />
    </div>
  </section>
</template>

<style scoped>
.page {
  padding: var(--space-page);
}

.crumb {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: var(--color-text-1);
  margin-bottom: 8px;
}

.crumb .dim {
  color: var(--color-text-3);
}

.crumb .sep {
  color: var(--color-text-3);
}

.part-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
  flex-wrap: wrap;
}

.back {
  width: 40px;
  height: 40px;
  border: 1px solid var(--color-border);
  border-radius: 8px;
  background: var(--color-surface);
  color: var(--color-text-1);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
}

.back:disabled {
  color: #bdbdbd;
  cursor: default;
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

.board {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

/* 骨架（22 稿） */
.sk-row {
  display: flex;
  align-items: center;
  gap: 12px;
  height: 56px;
}

.sk-bar {
  height: 10px;
  border-radius: 5px;
  background: var(--color-surface-2);
}

.sk-bar.rank {
  width: 36px;
  height: 18px;
  border-radius: 4px;
  margin: 0 2px;
}

.sk-avatar {
  width: 40px;
  height: 40px;
  border-radius: 9px;
  background: var(--color-surface-2);
  flex-shrink: 0;
}

.sk-lines {
  width: 100px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.sk-bar.track {
  flex: 1;
  min-width: 0;
}

.sk-bar.btn {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  flex-shrink: 0;
}

.w70 { width: 70px; }
.w40 { width: 40px; }
.w56 { width: 56px; }
</style>
