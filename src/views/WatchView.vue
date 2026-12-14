<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import RoomCard from '@/components/live/RoomCard.vue';
import { useFollowStore } from '@/stores/follow';
import { usePlayerStore } from '@/stores/player';
import { listRooms, type Room } from '@/mock/rooms';

// 播放页（FR-05）：窗口功能验证阶段，视频区为占位（ArtPlayer + mpegts/hls 接入点）
const route = useRoute();
const player = usePlayerStore();
const follow = useFollowStore();

const platform = computed(() => String(route.params.platform ?? '—'));
const roomId = computed(() => String(route.params.roomId ?? '—'));
const title = computed(() => String(route.query.title ?? '直播间'));
const isPlayerWindow = computed(() => route.query.window === 'player');

/** 「平台内容」面板（02 形态）：左侧主播卡片列表；收起 = 03 满窗播放 */
const showPanel = computed(() => player.contentPanelVisible && !isPlayerWindow.value);
const rooms = computed<Room[]>(() =>
  listRooms('heat', null).map((r) => ({ ...r, followed: follow.isFollowed(r.roomId) })),
);
</script>

<template>
  <section class="watch" :class="{ withPanel: showPanel }">
    <aside v-if="showPanel" class="content-panel">
      <div class="list-head">
        <span>直播列表</span>
        <span class="count">{{ rooms.length }}</span>
      </div>
      <div class="panel-grid">
        <RoomCard
          v-for="room in rooms"
          :key="room.platform + room.roomId"
          :room="room"
          @open="player.openRoom(room)"
          @toggle-follow="follow.toggle(room.roomId)"
        />
      </div>
    </aside>

    <div class="stage">
      <div class="video">
        <div class="placeholder">
          <i class="mdi mdi-play-circle-outline" />
          <p>播放器区域（ArtPlayer + mpegts.js / hls.js 接入点）</p>
          <p class="sub">{{ title }} ｜ {{ platform }} · {{ roomId }}</p>
        </div>

        <div class="control-bar">
          <i class="mdi mdi-volume-high" />
          <span class="tt">Tt</span>
          <i class="mdi mdi-comment-outline" />
          <i class="mdi mdi-pause" />
          <i class="mdi mdi-open-in-new" />
          <i class="mdi mdi-fullscreen" />
          <i class="mdi mdi-monitor" />
        </div>
      </div>

      <footer v-if="isPlayerWindow" class="hint">
        独立播放窗（多窗口模式）：与主窗 /watch 同一路由承载，同房间单实例互斥
      </footer>
      <footer v-else class="hint">
        {{ showPanel ? '列表+播放（02 形态）：点按系统栏抽屉按钮收起平台内容，回到满窗播放' : '满窗播放（03 形态）：点按系统栏抽屉按钮展开平台内容' }}
      </footer>
    </div>
  </section>
</template>

<style scoped>
.watch {
  height: 100%;
  display: flex;
}

.content-panel {
  width: 600px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  background: var(--color-surface);
  border-right: 1px solid var(--color-border);
  overflow: auto;
}

.list-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 15px;
  font-size: 13px;
  font-weight: 500;
  color: var(--color-text-1);
}

.count {
  color: var(--color-text-3);
  font-size: 12px;
}

.panel-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(265px, 1fr));
  gap: 10px 14px;
  padding: 0 15px 15px;
}

.stage {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.video {
  position: relative;
  flex: 1;
  min-height: 0;
  background: #17181c;
  display: flex;
  align-items: center;
  justify-content: center;
}

.placeholder {
  text-align: center;
  color: rgba(255, 255, 255, 0.75);
}

.placeholder .mdi {
  font-size: 56px;
}

.placeholder p {
  margin: 8px 0 0;
  font-size: 14px;
}

.placeholder .sub {
  color: rgba(255, 255, 255, 0.45);
  font-size: 12px;
}

.control-bar {
  position: absolute;
  left: 50%;
  bottom: 28px;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: 22px;
  padding: 15px 22px;
  border-radius: 14px;
  background: rgba(0, 0, 0, 0.62);
  color: #fff;
  font-size: 20px;
}

.control-bar .tt {
  font-size: 15px;
  font-weight: 700;
}

.hint {
  padding: 10px 15px;
  font-size: 12px;
  color: var(--color-text-3);
  background: var(--color-surface);
  border-top: 1px solid var(--color-border);
}
</style>
