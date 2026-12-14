<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import SideNav from '@/components/layout/SideNav.vue';
import SystemBar from '@/components/layout/SystemBar.vue';
import { liveApi } from '@/ipc/client';
import { useConfigStore } from '@/stores/config';
import { usePlayerStore } from '@/stores/player';
import { useThemeStore } from '@/stores/theme';

const route = useRoute();
const config = useConfigStore();
const player = usePlayerStore();
const theme = useThemeStore();

/** 独立播放窗（?window=player）无侧栏，仅系统栏 + 播放器（05 设计稿） */
const isPlayerWindow = computed(() => route.query.window === 'player');
const showSideNav = computed(() => !isPlayerWindow.value && !player.sidebarCollapsed);

/** 最大化：去装饰留边与圆角（整屏铺满） */
const maximized = ref(false);
watch(
  maximized,
  (v) => document.documentElement.classList.toggle('maximized', v),
  { immediate: true },
);
let unsubscribe: (() => void) | undefined;

onMounted(() => {
  void config.load();
  void theme;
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
</script>

<template>
  <div class="app-shell" :class="{ maximized }">
    <SideNav v-if="showSideNav" />
    <div class="app-main">
      <SystemBar />
      <main class="app-content">
        <router-view />
      </main>
    </div>
  </div>
</template>

<style scoped>
.app-shell {
  display: flex;
  height: 100%;
  border-radius: var(--window-radius);
  overflow: hidden;
  background: var(--color-surface-2);
  box-shadow: 0 6px 22px rgba(0, 0, 0, 0.32);
}

/* 最大化：窗口铺满工作区，去留边/圆角/投影 */
.app-shell.maximized {
  border-radius: 0;
  box-shadow: none;
}

.app-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.app-content {
  flex: 1;
  min-height: 0;
  overflow: auto;
  background: var(--color-surface-2);
}
</style>
