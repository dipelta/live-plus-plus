<script setup lang="ts">
import { useRoute } from 'vue-router';

// 播放页（FR-05）：ArtPlayer + 控制条 + 弹幕；window_mode 决定嵌入/独立窗承载
const route = useRoute();
const roomId = route.params.roomId ?? '—';
</script>

<template>
  <section class="page">
    <h1>播放页</h1>
    <p class="hint">房间 {{ roomId }}：ArtPlayer（mpegts.js / hls.js）+ 控制条 7 控件 + 弹幕引擎待接入。</p>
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
