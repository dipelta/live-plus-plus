<script setup lang="ts">
// 搜索（FR-03）：输入框 + 结果卡片（空态 / 无结果 / 骨架）
</script>

<template>
  <section class="page">
    <h1>搜索</h1>
    <p class="hint">按关键字搜索主播（分平台 Tab），结果卡片含关注/进入直播操作。</p>
  </section>
</template>

<style scoped>
.page {
  padding: var(--space-page);
}
h1 {
  font-size: 18px;
  margin: 0 0 8px;
}
.hint {
  color: var(--color-text-3);
  margin: 0;
}
</style>
