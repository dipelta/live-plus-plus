<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRoute } from 'vue-router';
import RoomCard from '@/components/live/RoomCard.vue';
import { useFollowStore } from '@/stores/follow';
import { usePlayerStore } from '@/stores/player';
import { listRooms, type Room } from '@/mock/rooms';
import { MOCK_DANMAKU } from '@/mock/danmaku';

// 播放页（FR-05）：满窗（03 稿）⇄ 列表+播放双栏（02 稿）；视频区为 ArtPlayer 接入点占位
const route = useRoute();
const player = usePlayerStore();
const follow = useFollowStore();

const platform = computed(() => String(route.params.platform ?? '—'));
const roomId = computed(() => String(route.params.roomId ?? '—'));
const title = computed(() => String(route.query.title ?? '直播间'));
const isPlayerWindow = computed(() => route.query.window === 'player');

/** 「平台内容」面板（02 形态）：左列主播卡片列表 FILL 自适应；收起 = 03 满窗播放 */
const showPanel = computed(() => player.contentPanelVisible);
const rooms = computed<Room[]>(() =>
  listRooms('heat', null).map((r) => ({ ...r, followed: follow.isFollowed(r.roomId) })),
);

/** 右列主播标签（可横向滚动 ‹ ›） */
const tabRow = ref<HTMLElement | null>(null);
function scrollTabs(dir: -1 | 1): void {
  tabRow.value?.scrollBy({ left: dir * 120, behavior: 'smooth' });
}
</script>

<template>
  <section class="watch">
    <!-- ===== 双栏（02 稿）：左列列表 FILL + 右列 340（标签行/小播放器/弹幕） ===== -->
    <template v-if="showPanel">
      <aside class="content-panel">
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

      <div class="side-col">
        <div class="tab-row">
          <button class="arrow" data-nodrag aria-label="左滚" @click="scrollTabs(-1)">‹</button>
          <div ref="tabRow" class="tabs">
            <button
              v-for="tab in player.tabs"
              :key="tab.roomId"
              class="room-tab"
              :class="{ active: player.current?.roomId === tab.roomId }"
              data-nodrag
              @click="player.activateTab(tab)"
            >
              <span class="tab-title">{{ tab.title }}</span>
              <span class="tab-close" @click.stop="player.closeTab(tab)">×</span>
            </button>
          </div>
          <button class="arrow" data-nodrag aria-label="右滚" @click="scrollTabs(1)">›</button>
        </div>

        <div class="mini-player">
          <div class="mini-placeholder">
            <i class="mdi mdi-play-circle-outline" />
          </div>
          <div class="mini-control">
            <i class="mdi mdi-volume-high" />
            <span class="tt">Tt</span>
            <i class="mdi mdi-comment-outline" />
            <i class="mdi mdi-pause" />
            <i class="mdi mdi-open-in-new" />
            <i class="mdi mdi-fullscreen" />
            <i class="mdi mdi-monitor" />
          </div>
        </div>

        <div class="danmaku-list">
          <div v-for="(d, i) in MOCK_DANMAKU" :key="i" class="dm-row">
            <span class="dm-user" :style="{ color: d.color }">{{ d.user }}:</span>
            <span class="dm-text">{{ d.text }}</span>
          </div>
        </div>
      </div>
    </template>

    <!-- ===== 满窗（03 稿） ===== -->
    <div v-else class="stage">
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

      <footer class="hint">
        {{ isPlayerWindow ? '独立播放窗（多窗口模式）：同房间单实例互斥' : '满窗播放（03 形态）' }}——
        点按系统栏抽屉按钮展开平台内容（列表+播放双栏）
      </footer>
    </div>
  </section>
</template>

<style scoped>
.watch {
  height: 100%;
  display: flex;
}

/* ===== 左列：主播卡片列表（FILL 自适应列数） ===== */
.content-panel {
  flex: 1;
  min-width: 0;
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

/* ===== 右列：固定 340（主播标签行 + 小播放器 16:9 + 弹幕列表） ===== */
.side-col {
  width: 340px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  background: var(--color-surface);
  min-height: 0;
}

.tab-row {
  display: flex;
  align-items: center;
  gap: 4px;
  height: 40px;
  padding: 0 8px;
  border-bottom: 1px solid var(--color-border);
  flex-shrink: 0;
}

.arrow {
  width: 24px;
  height: 24px;
  border: none;
  background: none;
  color: var(--color-text-3);
  font-size: 16px;
  cursor: pointer;
  border-radius: 6px;
  flex-shrink: 0;
}

.arrow:hover {
  background: var(--color-surface-2);
  color: var(--color-text-1);
}

.tabs {
  display: flex;
  gap: 4px;
  overflow: hidden;
  min-width: 0;
  height: 100%;
  align-items: center;
}

.room-tab {
  display: flex;
  align-items: center;
  gap: 6px;
  max-width: 150px;
  height: 100%;
  padding: 0 10px;
  background: none;
  border: none;
  font-family: inherit;
  font-size: 12px;
  color: var(--color-text-2);
  cursor: pointer;
  position: relative;
  flex-shrink: 0;
}

.room-tab.active {
  color: var(--color-text-1);
}

.room-tab.active::after {
  content: '';
  position: absolute;
  left: 10px;
  right: 10px;
  bottom: 0;
  height: 2px;
  background: var(--color-accent);
}

.tab-title {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.tab-close {
  font-size: 13px;
  line-height: 1;
  color: var(--color-text-3);
  border-radius: 4px;
  padding: 2px 4px;
}

.tab-close:hover {
  background: var(--color-surface-2);
  color: var(--color-text-1);
}

/* 小播放器：340 宽 16:9（191 高） */
.mini-player {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9;
  background: #17181c;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.mini-placeholder {
  color: rgba(255, 255, 255, 0.6);
}

.mini-placeholder .mdi {
  font-size: 36px;
}

.mini-control {
  position: absolute;
  left: 50%;
  bottom: 10px;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 12px;
  border-radius: 10px;
  background: rgba(0, 0, 0, 0.62);
  color: #fff;
  font-size: 14px;
}

.mini-control .tt {
  font-size: 11px;
  font-weight: 700;
}

/* 弹幕列表 */
.danmaku-list {
  flex: 1;
  min-height: 0;
  overflow: auto;
  padding: 10px 15px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.dm-row {
  font-size: 12px;
  line-height: 18px;
  word-break: break-all;
}

.dm-user {
  font-weight: 500;
  margin-right: 4px;
}

.dm-text {
  color: var(--color-text-2);
}

/* ===== 满窗形态 ===== */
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
