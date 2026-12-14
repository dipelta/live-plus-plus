<script setup lang="ts">
import { useRoute } from 'vue-router';

const route = useRoute();

/** 上部菜单 + 刷新任务指示 + 底部设置（FR-01-2） */
const menus = [
  { name: 'home', label: '首页', icon: 'mdi-home', to: '/' },
  { name: 'search', label: '搜索', icon: 'mdi-magnify', to: '/search' },
  { name: 'rank', label: '排行', icon: 'mdi-chart-bar', to: '/rank' },
];
</script>

<template>
  <nav class="side-nav">
    <div class="logo">
      <i class="mdi mdi-video" />
    </div>

    <router-link
      v-for="item in menus"
      :key="item.name"
      :to="item.to"
      class="nav-item"
      :class="{ active: route.name === item.name }"
    >
      <i
        class="mdi"
        :class="item.icon"
      />
      <span>{{ item.label }}</span>
    </router-link>

    <div class="spacer" />

    <div
      class="nav-item refresh"
      title="刷新任务运行时慢速旋转"
    >
      <i class="mdi mdi-refresh" />
    </div>

    <router-link
      :to="{ name: 'settings' }"
      class="nav-item"
      :class="{ active: route.name === 'settings' }"
    >
      <i class="mdi mdi-cog" />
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
  background: var(--color-accent);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 22px;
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
  border-radius: 10px;
}

.nav-item .mdi {
  font-size: 26px;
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
