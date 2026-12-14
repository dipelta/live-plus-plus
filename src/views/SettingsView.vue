<script setup lang="ts">
import { computed } from 'vue';
import { useConfigStore } from '@/stores/config';

// 设置（FR-11）：账号管理 / 平台数据同步 / 常规设置 / 关于（现行 4 分区）
const config = useConfigStore();
const closeAction = computed(() => config.values['general.close_action']);
const windowMode = computed(() => config.values['player.window_mode']);
</script>

<template>
  <section class="page">
    <h1>设置</h1>
    <div class="group">
      <h2>常规设置</h2>
      <p class="row">关闭主窗口后的操作：{{ closeAction }}</p>
      <p class="row">播放器模式：{{ windowMode }}</p>
    </div>
    <div class="group">
      <h2>关于 LIVE++</h2>
      <p class="row">客户端框架版本：v3.0.0-alpha</p>
    </div>
  </section>
</template>

<style scoped>
.page {
  padding: var(--space-page);
}
h1 {
  font-size: 18px;
  margin: 0 0 12px;
}
.group {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  padding: 16px;
  margin-bottom: 12px;
}
h2 {
  font-size: 14px;
  margin: 0 0 8px;
}
.row {
  color: var(--color-text-2);
  margin: 4px 0;
}
</style>
