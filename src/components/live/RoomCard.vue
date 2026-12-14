<script setup lang="ts">
import { computed } from 'vue';
import type { Room } from '@/mock/rooms';
import avatarUrl from '@/assets/avatar.png';

const props = defineProps<{ room: Room }>();
const emit = defineEmits<{ open: []; toggleFollow: [] }>();

const statusColor = computed(
  () =>
    ({
      live: 'var(--color-live)',
      loop: 'var(--color-loop)',
      offline: 'var(--color-offline)',
    })[props.room.status],
);
</script>

<template>
  <article class="room-card" @click="emit('open')">
    <span class="status-strip" :style="{ background: statusColor }" />

    <div class="body">
      <div class="row-top">
        <img class="avatar" :src="avatarUrl" :alt="room.anchorName" />
        <div class="names">
          <div class="room-name" :title="room.roomName">{{ room.roomName }}</div>
          <div class="anchor-name">{{ room.anchorName }}</div>
        </div>
        <div class="side">
          <span class="category">{{ room.category }}</span>
          <div class="actions">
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
          </div>
        </div>
      </div>

      <div class="row-bottom">
        <span class="meta">
          <svg width="12" height="12" viewBox="0 0 24 24">
            <path
              d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 10.6V6h-2v7.4l5.2 3.1 1-1.7-4.2-2.2z"
              fill="#9e9e9e"
            />
          </svg>
          {{ room.durationText }}
        </span>
        <span class="meta heat">
          <svg width="12" height="12" viewBox="0 0 24 24">
            <path
              d="M13.5 0.67s.74 2.65.74 4.8c0 2.06-1.35 3.73-3.41 3.73-2.07 0-3.63-1.67-3.63-3.73l.03-.36C5.21 7.51 4 10.62 4 14c0 4.42 3.58 8 8 8s8-3.58 8-8C20 8.61 17.41 3.8 13.5.67z"
              fill="#e5483c"
            />
          </svg>
          {{ room.heatText }}
        </span>
      </div>
    </div>
  </article>
</template>

<style scoped>
.room-card {
  position: relative;
  display: flex;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  overflow: hidden;
  height: 112px;
  cursor: pointer;
  user-select: none;
}

.room-card:hover {
  background: var(--color-surface-2);
}

.status-strip {
  width: 4px;
  flex-shrink: 0;
}

.body {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 10px 12px;
}

.row-top {
  display: flex;
  gap: 10px;
  min-width: 0;
}

.avatar {
  width: 52px;
  height: 52px;
  border-radius: 9px;
  flex-shrink: 0;
  object-fit: cover;
}

.names {
  flex: 1;
  min-width: 0;
}

.room-name {
  font-size: 15px;
  font-weight: 500;
  color: var(--color-text-1);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.anchor-name {
  font-size: 12px;
  color: var(--color-text-3);
  margin-top: 2px;
}

.side {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 8px;
  flex-shrink: 0;
}

.category {
  font-size: 11px;
  color: var(--color-text-3);
  border: 1px solid var(--color-border);
  border-radius: 6px;
  padding: 1px 6px;
}

.actions {
  display: flex;
  gap: 8px;
}

.act {
  width: 24px;
  height: 24px;
  border: none;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  font-family: inherit;
  font-size: 11px;
  color: #fff;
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

.row-bottom {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.meta {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: var(--color-text-3);
}

.meta.heat {
  color: var(--color-text-2);
}
</style>
