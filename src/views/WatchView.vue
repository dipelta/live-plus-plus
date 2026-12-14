<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';

// 播放页（FR-05）：窗口功能验证阶段，视频区域为占位（ArtPlayer + mpegts/hls 接入点）
const route = useRoute();
const platform = computed(() => String(route.params.platform ?? '—'));
const roomId = computed(() => String(route.params.roomId ?? '—'));
const title = computed(() => String(route.query.title ?? '直播间'));
const isPlayerWindow = computed(() => route.query.window === 'player');
</script>

<template>
  <section class="watch">
    <div class="video">
      <div class="placeholder">
        <i class="mdi mdi-play-circle-outline" />
        <p>播放器区域（ArtPlayer + mpegts.js / hls.js 接入点）</p>
        <p class="sub">{{ title }} ｜ {{ platform }} · {{ roomId }}</p>
      </div>

      <div class="control-bar">
        <i class="mdi mdi-volume-high" />
        <span class="tt">Tt</span>
        <i class="mdi mdi-comment-outline" />
        <i class="mdi mdi-pause" />
        <i class="mdi mdi-open-in-new" />
        <i class="mdi mdi-fullscreen" />
        <i class="mdi mdi-monitor" />
      </div>
    </div>

    <footer v-if="isPlayerWindow" class="hint">
      独立播放窗（多窗口模式）：与主窗 /watch 同一路由承载，同房间单实例互斥
    </footer>
    <footer v-else class="hint">
      嵌入式（单窗口模式）：主窗内嵌播放页，浏览器式返回列表
    </footer>
  </section>
</template>

<style scoped>
.watch {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.video {
  position: relative;
  flex: 1;
  min-height: 0;
  background: #17181c;
  display: flex;
  align-items: center;
  justify-content: center;
}

.placeholder {
  text-align: center;
  color: rgba(255, 255, 255, 0.75);
}

.placeholder .mdi {
  font-size: 56px;
}

.placeholder p {
  margin: 8px 0 0;
  font-size: 14px;
}

.placeholder .sub {
  color: rgba(255, 255, 255, 0.45);
  font-size: 12px;
}

.control-bar {
  position: absolute;
  left: 50%;
  bottom: 28px;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: 22px;
  padding: 15px 22px;
  border-radius: 14px;
  background: rgba(0, 0, 0, 0.62);
  color: #fff;
  font-size: 20px;
}

.control-bar .tt {
  font-size: 15px;
  font-weight: 700;
}

.hint {
  padding: 10px 15px;
  font-size: 12px;
  color: var(--color-text-3);
  background: var(--color-surface);
  border-top: 1px solid var(--color-border);
}
</style>
