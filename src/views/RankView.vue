<script setup lang="ts">
// 排行榜（FR-04）：面包屑 + 分区按钮 + 榜单行
</script>

<template>
  <section class="page">
    <h1>排行榜</h1>
    <p class="hint">分区下钻 + 榜单行（排行编号 / 进度条 / 关注·源·播放），依赖 Go 服务 rank 接口。</p>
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
