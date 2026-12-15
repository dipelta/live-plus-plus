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
          <!-- clock 图标（Figma 原矢量：1.7px 线性描边 #816D65） -->
          <svg class="meta-icon" viewBox="0 0 13 13" width="13" height="13" fill="none">
            <g transform="translate(2,2)">
              <path
                d="M 9.75 4.875 C 9.75 7.567388256390889 7.567388256390889 9.75 4.875 9.75 C 2.182611743609111 9.75 0 7.567388256390889 0 4.875 C 0 2.182611743609111 2.182611743609111 0 4.875 0 C 7.567388256390889 0 9.75 2.182611743609111 9.75 4.875 Z"
                stroke="#816D65" stroke-width="1.7" stroke-linecap="round"
              />
            </g>
            <g transform="translate(7,3)">
              <path d="M 0 0 L 0 3.25 L 2.1666667461395264 4.875" stroke="#816D65" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" />
            </g>
          </svg>
          {{ room.durationText }}
        </span>
        <span class="meta heat">
          <!-- fire 图标（Figma 原矢量：1.7px 线性描边 #DB5960） -->
          <svg class="meta-icon" viewBox="0 0 13 13" width="13" height="13" fill="none">
            <g transform="translate(3,1)">
              <path
                d="M 4.333333424159458 0 C 4.87500010217939 2.708333416988975 7.583333492279052 3.25000010038677 7.583333492279052 6.50000020077354 C 7.583333477294257 7.505612744264693 7.18385524707183 8.470037841160966 6.4727798070197675 9.181113288272842 C 5.761704366967705 9.892188735384718 4.7972792796465935 10.291666984558105 3.791666746139526 10.291666984558105 C 2.7860542126324583 10.291666984558105 1.821628867024547 9.892188735384718 1.1105534269724848 9.181113288272842 C 0.3994779869204226 8.470037841160966 1.4984794460342345e-8 7.505612744264693 0 6.50000020077354 C 0 4.875000150580155 1.0833333560398646 3.25000010038677 2.166666712079729 2.16666673359118 C 2.166666712079729 3.791666783784565 2.708333390099661 4.33333346718236 3.2500000681195935 4.875000150580155 C 4.333333424159458 3.2500001003867696 4.87500010217939 1.625000050193385 4.333333424159458 0 Z"
                stroke="#DB5960" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"
              />
            </g>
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
