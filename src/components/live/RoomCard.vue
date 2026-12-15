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
          <!-- 时间图标（组件 351:152：圆+指针，1.5px 描边 #2B3F6C；15px 呈现，仅略大于 12px 字号） -->
          <svg class="meta-icon" viewBox="0 0 24 24" width="15" height="15" fill="none">
            <circle cx="12" cy="12" r="10" stroke="#2B3F6C" stroke-width="2" />
            <path d="M12 8 L12 12 L15 14" stroke="#2B3F6C" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
          {{ room.durationText }}
        </span>
        <span class="meta heat">
          <!-- 火焰图标（组件 351:158：1.5px 描边 #DB5960；13px 呈现，viewBox 留 1.5 描边余量防裁切） -->
          <svg class="meta-icon" viewBox="-1.5 -1.5 17 21" width="10.5" height="13" fill="none">
            <path
              d="M 8.749981307983399 0 C 4.771919186909994 2.210222411155701 5.249982198079427 8.437493133544923 5.249982198079427 8.437493133544923 C 5.249982198079427 8.437493133544923 3.5 7.874986696243286 3.5 5.343760299682617 C 1.4121397972106933 6.511181581020355 0 8.755061960220337 0 11.249990558624267 C 0 14.977922058105468 3.1340023040771485 18 7 18 C 10.865997695922852 18 14 14.977922058105468 14 11.249990558624267 C 13.999962507896514 5.765630578994751 8.749981307983399 4.64061770439148 8.749981307983399 0 Z"
              stroke="#DB5960" stroke-width="1.5" stroke-linejoin="round"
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
