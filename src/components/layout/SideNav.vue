<script setup lang="ts">
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import SideIcon from '@/components/icons/SideIcon.vue';
import { usePlayerStore } from '@/stores/player';
import logoUrl from '@/assets/logo.png';

const route = useRoute();
const router = useRouter();
const player = usePlayerStore();

/** 上部菜单 + 刷新任务指示 + 底部设置（FR-01-2） */
const menus = [
  { name: 'home', label: '首页', icon: 'home', to: '/' },
  { name: 'search', label: '搜索', icon: 'search', to: '/search' },
  { name: 'rank', label: '排行', icon: 'rank', to: '/rank' },
] as const;

/** 播放页（/watch）保持进入前的来源菜单高亮 */
const activeName = computed(() =>
  route.name === 'watch' ? player.sourceMenu : String(route.name ?? ''),
);

/**
 * 菜单点击：双栏播放态下不跳转路由，直接切换左栏内容（保持播放与双栏）；
 * 其余情况正常导航。使用 button 承载（无 href，避免锚点默认行为干扰 hash 路由）。
 */
function onNav(item: { name: string; to: string }): void {
  if (route.name === 'watch' && player.contentPanelVisible) {
    player.setPanelMenu(item.name);
    return;
  }
  void router.push(item.to);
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

.spacer {
  flex: 1;
}
</style>
