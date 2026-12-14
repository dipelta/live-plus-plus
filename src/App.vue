<script setup lang="ts">
import { computed, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import SideNav from '@/components/layout/SideNav.vue';
import SystemBar from '@/components/layout/SystemBar.vue';
import { useConfigStore } from '@/stores/config';
import { useThemeStore } from '@/stores/theme';

const route = useRoute();
const config = useConfigStore();
const theme = useThemeStore();

/** 独立播放窗（?window=player）无侧栏，仅系统栏 + 播放器（05 设计稿） */
const isPlayerWindow = computed(() => route.query.window === 'player');

onMounted(() => {
  void config.load();
  void theme;
});
</script>

<template>
  <div class="app-shell">
    <SideNav v-if="!isPlayerWindow" />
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
