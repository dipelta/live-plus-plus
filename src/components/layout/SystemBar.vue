<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRoute } from 'vue-router';
import { liveApi } from '@/ipc/client';

const route = useRoute();

/** 独立播放窗（FR-05-6）：系统栏仅居中主播信息（05 设计稿），无平台 Tab */
const isPlayerWindow = computed(() => route.query.window === 'player');
const playerTitle = computed(() => String(route.query.title ?? ''));

/** 常规窗：平台 Tab（左）+ 窗口按钮（Win 右）；-webkit-app-region 拖拽移动窗口 */
const platforms = ['斗鱼', '哔哩哔哩', '虎牙'] as const;
const activePlatform = ref<(typeof platforms)[number]>('斗鱼');

const isMac = navigator.platform.toLowerCase().includes('mac');

async function toggleMaximize(): Promise<void> {
  await liveApi.win.toggleMaximize();
}
</script>

<template>
  <header class="system-bar">
    <div v-if="isPlayerWindow" class="player-title">{{ playerTitle }}</div>
    <div v-else class="tabs">
      <button
        v-for="p in platforms"
        :key="p"
        class="tab"
        :class="{ active: activePlatform === p }"
        @click="activePlatform = p"
      >
        {{ p }}
      </button>
    </div>

    <div v-if="!isMac" class="window-ops">
      <button class="win-btn" aria-label="最小化" @click="liveApi.win.minimize()">
        <svg width="12" height="12" viewBox="0 0 12 12"><rect y="5.5" width="12" height="1" fill="currentColor" /></svg>
      </button>
      <button class="win-btn" aria-label="最大化" @click="toggleMaximize">
        <svg width="12" height="12" viewBox="0 0 12 12">
          <rect x="1" y="1" width="10" height="10" fill="none" stroke="currentColor" stroke-width="1" />
        </svg>
      </button>
      <button class="win-btn close" aria-label="关闭" @click="liveApi.win.close()">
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
  justify-content: space-between;
  padding: 0 15px 0 24px;
  flex-shrink: 0;
  -webkit-app-region: drag;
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

.tabs {
  display: flex;
  gap: 32px;
  height: 100%;
  align-items: center;
}

.tab {
  -webkit-app-region: no-drag;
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

.window-ops {
  display: flex;
  gap: 8px;
  -webkit-app-region: no-drag;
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
