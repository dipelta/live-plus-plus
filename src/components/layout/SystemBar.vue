<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { liveApi } from '@/ipc/client';
import { usePlayerStore } from '@/stores/player';

const route = useRoute();
const player = usePlayerStore();

const isPlayerWindow = computed(() => route.query.window === 'player');
const playerTitle = computed(() => String(route.query.title ?? ''));
/**
 * 播放页系统栏（60 稿）：抽屉按钮已随双栏交互废弃移除；
 * 嵌入播放 = 主播多标签；独立播放窗 = 居中主播 · 房间名（62 稿）。
 */
const isWatch = computed(() => route.name === 'watch');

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
  window.addEventListener('resize', updateTabsScroll);
});

onUnmounted(() => {
  unsubscribe?.();
  window.removeEventListener('resize', updateTabsScroll);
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

/* —— 多标签溢出滚动：左右箭头 + 鼠标拖拽滑动 —— */
const tabsEl = ref<HTMLElement | null>(null);
const tabsOverflow = ref(false);
const canScrollLeft = ref(false);
const canScrollRight = ref(false);

function updateTabsScroll(): void {
  const el = tabsEl.value;
  if (!el) return;
  tabsOverflow.value = el.scrollWidth > el.clientWidth + 1;
  canScrollLeft.value = el.scrollLeft > 0;
  canScrollRight.value = el.scrollLeft + el.clientWidth < el.scrollWidth - 1;
}

function scrollTabs(dir: number): void {
  const el = tabsEl.value;
  if (!el) return;
  el.scrollBy({ left: dir * 180, behavior: 'smooth' });
}

let tabDragging = false;
const tabDragMoved = ref(false);
let tabDragX = 0;
let tabDragScroll = 0;

function onTabStripDown(e: PointerEvent): void {
  if (e.button !== 0) return;
  const el = tabsEl.value;
  if (!el) return;
  tabDragging = true;
  tabDragMoved.value = false;
  tabDragX = e.clientX;
  tabDragScroll = el.scrollLeft;
  el.setPointerCapture(e.pointerId);
}

function onTabStripMove(e: PointerEvent): void {
  if (!tabDragging) return;
  const dx = e.clientX - tabDragX;
  if (!tabDragMoved.value && Math.abs(dx) < 4) return;
  tabDragMoved.value = true;
  const el = tabsEl.value;
  if (el) el.scrollLeft = tabDragScroll - dx;
}

function onTabStripUp(e: PointerEvent): void {
  if (!tabDragging) return;
  tabDragging = false;
  tabsEl.value?.releasePointerCapture(e.pointerId);
}

/** 拖拽结束后抑制紧随的 click（避免误切标签） */
function onTabStripClick(e: MouseEvent): void {
  if (tabDragMoved.value) {
    e.stopPropagation();
    e.preventDefault();
    tabDragMoved.value = false;
  }
}

watch(
  () => player.tabs.length,
  async () => {
    await nextTick();
    updateTabsScroll();
  },
);

watch(
  () => player.current?.roomId,
  async () => {
    await nextTick();
    updateTabsScroll();
    tabsEl.value
      ?.querySelector<HTMLElement>('.room-tab.active')
      ?.scrollIntoView({ inline: 'nearest', block: 'nearest' });
  },
);

watch(isWatch, async (v) => {
  if (v) {
    await nextTick();
    updateTabsScroll();
  }
});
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
    <!-- 独立播放窗：居中主播 · 房间名（62 稿） -->
    <template v-if="isPlayerWindow">
      <div class="player-title">{{ playerTitle }}</div>
    </template>

    <!-- 播放页：主播多标签（60 稿）——溢出时左右箭头 + 鼠标拖拽横向滑动 -->
    <template v-else-if="isWatch">
      <button
        v-if="tabsOverflow"
        class="tab-arrow"
        :disabled="!canScrollLeft"
        data-nodrag
        aria-label="向左滚动标签"
        @click="scrollTabs(-1)"
      >
        <svg width="12" height="12" viewBox="0 0 24 24">
          <path d="M15.41 7.41 14 6l-6 6 6 6 1.41-1.41L10.83 12z" fill="currentColor" />
        </svg>
      </button>
      <div
        ref="tabsEl"
        class="tabs room-tabs"
        :class="{ dragging: tabDragMoved }"
        data-nodrag
        @scroll="updateTabsScroll"
        @pointerdown="onTabStripDown"
        @pointermove="onTabStripMove"
        @pointerup="onTabStripUp"
        @pointercancel="onTabStripUp"
        @click.capture="onTabStripClick"
      >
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
      <button
        v-if="tabsOverflow"
        class="tab-arrow"
        :disabled="!canScrollRight"
        data-nodrag
        aria-label="向右滚动标签"
        @click="scrollTabs(1)"
      >
        <svg width="12" height="12" viewBox="0 0 24 24">
          <path d="M10 6 8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z" fill="currentColor" />
        </svg>
      </button>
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

/* 主播多标签（03 稿）：溢出横向滚动（滚动条隐藏），拖拽滑动 */
.room-tabs {
  gap: 8px;
  min-width: 0;
  flex: 1;
  overflow-x: auto;
  overflow-y: hidden;
  scrollbar-width: none;
  cursor: grab;
}

.room-tabs::-webkit-scrollbar {
  display: none;
}

.room-tabs.dragging {
  cursor: grabbing;
  user-select: none;
}

.tab-arrow {
  width: 20px;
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
  padding: 0;
}

.tab-arrow:hover:not(:disabled) {
  background: var(--color-surface-2);
  color: var(--color-text-1);
}

.tab-arrow:disabled {
  color: var(--color-border);
  cursor: default;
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
