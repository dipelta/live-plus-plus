<script setup lang="ts">
import { computed } from 'vue';
import type { Room } from '@/mock/rooms';
import avatarUrl from '@/assets/avatar.png';

const props = defineProps<{ room: Room; rank: number; selected?: boolean }>();
const emit = defineEmits<{ open: []; select: []; toggleFollow: [] }>();

/** 名次字号阶梯（20 稿）：1 名 24 / 2 名 20 / 3 名 18 / 4~10 名 15 / 11+ 名 13 */
const rankStyle = computed(() => {
  const i = props.rank;
  if (i === 1) return { fontSize: '24px', weight: 700, color: 'var(--color-text-1)' };
  if (i === 2) return { fontSize: '20px', weight: 700, color: 'var(--color-text-1)' };
  if (i === 3) return { fontSize: '18px', weight: 700, color: 'var(--color-text-1)' };
  if (i <= 10) return { fontSize: '15px', weight: 500, color: 'var(--color-text-2)' };
  return { fontSize: '13px', weight: 400, color: 'var(--color-text-3)' };
});

/** 进度填充按名次等比递减（20 稿） */
const FACTORS = [0.86, 0.76, 0.67, 0.6, 0.53, 0.46, 0.39, 0.32, 0.28, 0.25, 0.22, 0.19, 0.16, 0.13, 0.11];
const factor = computed(() => FACTORS[props.rank - 1] ?? 0.1);
</script>

<template>
  <!-- 行点击=选中（整行背景色变化，不触发播放）；播放仅由绿播放按钮触发 -->
  <div class="rank-row" :class="{ selected }" @click="emit('select')">
    <span class="rank-no" :style="rankStyle">{{ rank }}</span>
    <img class="avatar" :src="avatarUrl" :alt="room.anchorName" />
    <div class="names">
      <div class="name">{{ room.anchorName }}</div>
      <div class="sub">{{ room.category }}</div>
    </div>
    <div class="track">
      <div class="fill" :style="{ width: factor * 100 + '%' }" />
    </div>
    <span class="value">{{ room.heatText }}</span>
    <button
      class="act fav"
      :class="{ on: room.followed }"
      :aria-label="room.followed ? '取消关注' : '关注'"
      @click.stop="emit('toggleFollow')"
    >
      <svg width="14" height="14" viewBox="0 0 24 24">
        <path
          d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"
          :fill="room.followed ? '#fff' : 'none'"
          :stroke="room.followed ? 'none' : '#fff'"
          stroke-width="1.6"
          stroke-linejoin="round"
        />
      </svg>
    </button>
    <button class="act src" aria-label="复制直播源" @click.stop>源</button>
    <button class="act play" aria-label="播放" @click.stop="emit('open')">
      <svg width="12" height="12" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="#fff" /></svg>
    </button>
  </div>
</template>

<style scoped>
.rank-row {
  display: flex;
  align-items: center;
  gap: 12px;
  height: 56px;
  padding: 0 var(--space-page);
  background: var(--color-surface);
  cursor: pointer;
  user-select: none;
}

.rank-row:hover {
  background: var(--color-surface-2);
}

/* 选中：整行背景色变化（满宽，与分割线同宽） */
.rank-row.selected {
  background: var(--color-accent-soft);
}

.rank-no {
  width: 40px;
  text-align: center;
  flex-shrink: 0;
}

.avatar {
  width: 40px;
  height: 40px;
  border-radius: 9px;
  object-fit: cover;
  flex-shrink: 0;
}

.names {
  width: 100px;
  flex-shrink: 0;
  min-width: 0;
}

.name {
  font-size: 13px;
  font-weight: 500;
  color: var(--color-text-1);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.sub {
  font-size: 11px;
  color: var(--color-text-3);
}

.track {
  flex: 1;
  min-width: 0;
  height: 10px;
  border-radius: 5px;
  background: var(--color-surface-2);
  overflow: hidden;
}

.fill {
  height: 100%;
  border-radius: 5px;
  background: var(--color-accent);
}

.value {
  width: 56px;
  flex-shrink: 0;
  font-size: 13px;
  font-weight: 700;
  color: var(--color-text-1);
}

.act {
  width: 32px;
  height: 32px;
  border: none;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  font-family: inherit;
  font-size: 11px;
  color: #fff;
  flex-shrink: 0;
}

.act.fav {
  background: #9e9e9e;
}

.act.fav.on {
  background: var(--color-accent);
}

.act.src {
  background: #347ed3;
}

.act.play {
  background: #2ba471;
}
</style>
