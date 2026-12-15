<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import { liveApi } from '@/ipc/client';
import { usePlayerStore } from '@/stores/player';

const route = useRoute();
const player = usePlayerStore();

const isPlayerWindow = computed(() => route.query.window === 'player');
const playerTitle = computed(() => String(route.query.title ?? ''));
/**
 * 播放页系统栏内容随形态切换（02/03 稿）：
 * - 双栏（平台内容展开）→ 平台 Tab（斗鱼/哔哩哔哩/虎牙）
 * - 满窗播放（平台内容收起）→ 主播多标签
 * 独立播放窗：抽屉按钮 + 居中主播 · 房间名（05 稿）
 */
const isWatch = computed(() => route.name === 'watch');
const showRoomTabs = computed(() => isWatch.value && !player.contentPanelVisible);

const platforms = ['斗鱼', '哔哩哔哩', '虎牙'] as const;
const activePlatform = ref<(typeof platforms)[number]>('斗鱼');
const isMac = navigator.platform.toLowerCase().includes('mac');

/** 最大化状态：按钮图标随状态切换（□ ⇄ 还原双框） */
const maximized = ref(false);
let unsubscribe: (() => void) | undefined;

onMounted(() => {
  void liveApi.win.isMaximized().then((v) => {
    maximized.value = v;
  });
  unsubscribe = liveApi.win.onMaximizedChange((v) => {
    maximized.value = v;
  });
});

onUnmounted(() => {
  unsubscribe?.();
});

/* —— 窗口交互：手动拖拽（位移阈值后才启拖，保证单击不误触）+ 双击最大化/还原 —— */
const barEl = ref<HTMLElement | null>(null);
let pressing = false;
let dragActive = false;
let pressX = 0;
let pressY = 0;
const DRAG_THRESHOLD = 4;

function isInteractive(target: EventTarget | null): boolean {
  return target instanceof Element && Boolean(target.closest('button, [data-nodrag]'));
}

function startDrag(e: PointerEvent): void {
  if (e.button !== 0 || isInteractive(e.target)) return;
  pressing = true;
  dragActive = false;
  pressX = e.screenX;
  pressY = e.screenY;
  barEl.value?.setPointerCapture(e.pointerId);
}

function onMove(e: PointerEvent): void {
  if (!pressing) return;
  if (!dragActive) {
    // 位移超过阈值才算拖拽：单击（含双击的第一击）不触发移动/还原
    if (Math.abs(e.screenX - pressX) + Math.abs(e.screenY - pressY) < DRAG_THRESHOLD) return;
    dragActive = true;
    void liveApi.win.dragBegin(pressX, pressY);
  }
  void liveApi.win.dragMove(e.screenX, e.screenY);
}

function endDrag(e: PointerEvent): void {
  if (!pressing) return;
  pressing = false;
  barEl.value?.releasePointerCapture(e.pointerId);
  if (dragActive) {
    dragActive = false;
    void liveApi.win.dragEnd();
  }
}

/** 双击系统栏 ⇄ 最大化/还原（单击不响应） */
function onDblClick(e: MouseEvent): void {
  if (isInteractive(e.target)) return;
  void liveApi.win.toggleMaximize();
}
</script>

<template>
  <header
    ref="barEl"
    class="system-bar"
    @pointerdown="startDrag"
    @pointermove="onMove"
    @pointerup="endDrag"
    @pointercancel="endDrag"
    @dblclick="onDblClick"
  >
    <!-- 独立播放窗：抽屉按钮 + 居中主播 · 房间名（05 稿，支持双栏） -->
    <template v-if="isPlayerWindow">
      <div class="player-title">{{ playerTitle }}</div>
      <button
        class="drawer"
        :class="{ active: player.contentPanelVisible }"
        data-nodrag
        :aria-label="player.contentPanelVisible ? '收起平台内容' : '展开平台内容'"
        @click="player.toggleContentPanel()"
      >
        <svg width="16" height="16" viewBox="0 0 24 24">
          <rect x="3" y="4" width="18" height="16" rx="2" fill="none" stroke="currentColor" stroke-width="2" />
          <line x1="9" y1="4" x2="9" y2="20" stroke="currentColor" stroke-width="2" />
        </svg>
      </button>
    </template>

    <!-- 播放页：抽屉按钮 + 内容随形态切换（双栏=平台 Tab / 满窗=主播多标签） -->
    <template v-else-if="isWatch">
      <button
        class="drawer"
        :class="{ active: player.contentPanelVisible }"
        data-nodrag
        :aria-label="player.contentPanelVisible ? '收起平台内容' : '展开平台内容'"
        @click="player.toggleContentPanel()"
      >
        <svg width="16" height="16" viewBox="0 0 24 24">
          <rect x="3" y="4" width="18" height="16" rx="2" fill="none" stroke="currentColor" stroke-width="2" />
          <line x1="9" y1="4" x2="9" y2="20" stroke="currentColor" stroke-width="2" />
        </svg>
      </button>

      <div v-if="showRoomTabs" class="tabs room-tabs">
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
      <div v-else class="tabs">
        <button
          v-for="p in platforms"
          :key="p"
          class="tab"
          :class="{ active: activePlatform === p }"
          data-nodrag
          @click="activePlatform = p"
        >
          {{ p }}
        </button>
      </div>
    </template>

    <!-- 常规页：设置页=页面标题；其余=平台 Tab -->
    <div v-else-if="route.name === 'settings'" class="page-title">设置</div>
    <div v-else class="tabs">
      <button
        v-for="p in platforms"
        :key="p"
        class="tab"
        :class="{ active: activePlatform === p }"
        data-nodrag
        @click="activePlatform = p"
      >
        {{ p }}
      </button>
    </div>

    <div v-if="!isMac" class="window-ops">
      <button class="win-btn" data-nodrag aria-label="最小化" @click="liveApi.win.minimize()">
        <svg width="12" height="12" viewBox="0 0 12 12"><rect y="5.5" width="12" height="1" fill="currentColor" /></svg>
      </button>
      <button
        class="win-btn"
        data-nodrag
        :aria-label="maximized ? '还原' : '最大化'"
        @click="liveApi.win.toggleMaximize()"
      >
        <!-- 最大化：单框 □；最大化后：还原双框 -->
        <svg v-if="!maximized" width="12" height="12" viewBox="0 0 12 12">
          <rect x="1" y="1" width="10" height="10" fill="none" stroke="currentColor" stroke-width="1" />
        </svg>
        <svg v-else width="12" height="12" viewBox="0 0 12 12">
          <rect x="3.5" y="1" width="7.5" height="7.5" fill="none" stroke="currentColor" stroke-width="1" />
          <rect x="1" y="3.5" width="7.5" height="7.5" fill="#fff" stroke="currentColor" stroke-width="1" />
        </svg>
      </button>
      <button class="win-btn close" data-nodrag aria-label="关闭" @click="liveApi.win.close()">
        <svg width="12" height="12" viewBox="0 0 12 12">
          <path d="M1 1l10 10M11 1L1 11" stroke="currentColor" stroke-width="1" />
        </svg>
      </button>
    </div>
  </header>
</template>

<style scoped>
.system-bar {
  position: relative;
  height: var(--size-systembar);
  background: var(--color-surface);
  border-bottom: 1px solid var(--color-border);
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 15px;
  flex-shrink: 0;
  cursor: default;
  user-select: none;
}

.player-title {
  position: absolute;
  left: 0;
  right: 0;
  text-align: center;
  font-size: 13px;
  font-weight: 500;
  color: var(--color-text-1);
  pointer-events: none;
}

.page-title {
  font-size: 16px;
  font-weight: 700;
  color: var(--color-text-1);
}

.drawer {
  width: 32px;
  height: 32px;
  border: none;
  border-radius: 6px;
  background: none;
  color: var(--color-text-2);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
}

.drawer.active {
  color: var(--color-accent);
}

.tabs {
  display: flex;
  height: 100%;
  align-items: center;
  gap: 32px;
}

.tab {
  background: none;
  border: none;
  font-family: inherit;
  font-size: 16px;
  font-weight: 700;
  color: var(--color-text-1);
  cursor: pointer;
  height: 100%;
  padding: 0;
  position: relative;
}

.tab.active {
  color: var(--color-accent);
}

.tab.active::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 2px;
  background: var(--color-accent);
}

/* 主播多标签（03 稿） */
.room-tabs {
  gap: 8px;
  min-width: 0;
  overflow: hidden;
}

.room-tab {
  display: flex;
  align-items: center;
  gap: 8px;
  max-width: 180px;
  height: 100%;
  padding: 0 12px;
  background: none;
  border: none;
  font-family: inherit;
  font-size: 13px;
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
  left: 12px;
  right: 12px;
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
  font-size: 14px;
  line-height: 1;
  color: var(--color-text-3);
  border-radius: 4px;
  padding: 2px 4px;
}

.tab-close:hover {
  background: var(--color-surface-2);
  color: var(--color-text-1);
}

.window-ops {
  display: flex;
  gap: 8px;
  margin-left: auto;
}

.win-btn {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  background: none;
  color: var(--color-text-1);
  cursor: pointer;
  border-radius: 6px;
}

.win-btn:hover {
  background: var(--color-surface-2);
}

.win-btn.close:hover {
  background: var(--color-offline);
  color: #fff;
}
</style>
