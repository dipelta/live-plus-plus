<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';

// 播放页（FR-05，60 稿）：满窗视频 + 控制条；视频区为 ArtPlayer + mpegts/hls 接入点占位
const route = useRoute();
const platform = computed(() => String(route.params.platform ?? '—'));
const roomId = computed(() => String(route.params.roomId ?? '—'));
const title = computed(() => String(route.query.title ?? '直播间'));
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
  </section>
</template>

<style scoped>
.watch {
  height: 100%;
  display: flex;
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
</style>
