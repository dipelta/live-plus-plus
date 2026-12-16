<script setup lang="ts">
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import SideIcon from '@/components/icons/SideIcon.vue';
import { useConfigStore } from '@/stores/config';
import { usePlayerStore } from '@/stores/player';
import logoUrl from '@/assets/logo.png';

const route = useRoute();
const router = useRouter();
const config = useConfigStore();
const player = usePlayerStore();

/** 上部菜单 + 刷新任务指示 + 底部设置（FR-01-2） */
const menus = [
  { name: 'home', label: '首页', icon: 'home', to: '/' },
  { name: 'search', label: '搜索', icon: 'search', to: '/search' },
  { name: 'rank', label: '排行', icon: 'rank', to: '/rank' },
] as const;

/**
 * 「播放」菜单：仅在 设置→播放器模式=单窗口 时显示（多窗口隐藏，播放由独立窗承载）；
 * 跳转播放页；图标右上角红色数字角标 = 在播路数（N≥1 显示、0 隐藏）。
 */
const showPlayMenu = computed(() => config.values['player.window_mode'] === 'embed');
const playingCount = computed(() => player.tabs.length);

/** 播放页（/watch）高亮「播放」；其余按路由 */
const activeName = computed(() =>
  route.name === 'watch' ? 'play' : String(route.name ?? ''),
);

function onNav(item: { name: string; to: string }): void {
  if (item.name === 'play') {
    const target = player.current ?? player.tabs[0];
    if (target) {
      player.activateTab(target);
    } else {
      void router.push({ name: 'watch' });
    }
    return;
  }
  void router.push(item.to);
}

function onPlayClick(): void {
  onNav({ name: 'play', to: '/watch' });
}
</script>

<template>
  <nav class="side-nav">
    <img class="logo" :src="logoUrl" alt="Live++" />

    <button
      v-for="item in menus"
      :key="item.name"
      class="nav-item"
      :class="{ active: activeName === item.name }"
      type="button"
      @click="onNav(item)"
    >
      <SideIcon :name="item.icon" />
      <span>{{ item.label }}</span>
    </button>

    <button
      v-if="showPlayMenu"
      class="nav-item"
      :class="{ active: activeName === 'play' }"
      type="button"
      @click="onPlayClick"
    >
      <span class="icon-wrap">
        <SideIcon name="play" />
        <span v-if="playingCount > 0" class="badge">{{ playingCount > 99 ? '99+' : playingCount }}</span>
      </span>
      <span>播放</span>
    </button>

    <div class="spacer" />

    <div class="nav-item refresh" title="刷新任务运行时慢速旋转">
      <SideIcon name="refresh" />
    </div>

    <router-link
      :to="{ name: 'settings' }"
      class="nav-item"
      :class="{ active: activeName === 'settings' }"
    >
      <SideIcon name="settings" />
      <span>设置</span>
    </router-link>
  </nav>
</template>

<style scoped>
.side-nav {
  width: var(--size-sidebar);
  background: var(--color-sidebar);
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 16px 0;
  gap: 8px;
  flex-shrink: 0;
}

.logo {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  display: block;
}

.nav-item {
  width: 64px;
  height: 64px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  color: var(--color-sidebar-item);
  text-decoration: none;
  font-size: 13px;
  font-family: inherit;
  border: none;
  background: none;
  cursor: pointer;
  border-radius: 10px;
  padding: 0;
}

.nav-item.active {
  color: var(--color-accent);
}

.nav-item.refresh {
  cursor: default;
}

.icon-wrap {
  position: relative;
  display: flex;
  width: 26px;
  height: 26px;
}

/* 播放角标（Figma 角标规范）：16 圆 #E3474F 红底 + 白字 10 Bold + 2px #2E2E2E 外描边键线圈，
   左上角钉在图标盒 (17,-6) 顶点（压住图标右上角） */
.badge {
  position: absolute;
  left: 17px;
  top: -6px;
  min-width: 16px;
  height: 16px;
  padding: 0 4px;
  border-radius: 8px;
  background: #e3474f;
  box-shadow: 0 0 0 2px #2e2e2e;
  color: #fff;
  font-size: 10px;
  font-weight: 700;
  line-height: 16px;
  text-align: center;
  box-sizing: border-box;
}

.spacer {
  flex: 1;
}
</style>
