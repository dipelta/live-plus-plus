<script setup lang="ts">
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';

// 播放页（FR-05，60 稿）：满窗视频 + 控制条；视频区为 ArtPlayer + mpegts/hls 接入点占位
const route = useRoute();
const router = useRouter();
const platform = computed(() => String(route.params.platform ?? '—'));
const roomId = computed(() => String(route.params.roomId ?? '—'));
const title = computed(() => String(route.query.title ?? '直播间'));

/** 无正在播放内容（直接进入 /watch）→ 默认操作提示页 */
const hasRoom = computed(() => Boolean(route.params.roomId));
</script>

<template>
  <section class="watch">
    <!-- 默认提示：还没有正在播放的直播 -->
    <div v-if="!hasRoom" class="empty">
      <i class="mdi mdi-play-circle-outline" />
      <p>还没有正在播放的直播</p>
      <p class="sub">从首页、搜索或排行中选择一个直播间开始观看</p>
      <button class="cta" @click="router.push({ name: 'home' })">去首页看看</button>
    </div>

    <!-- 播放中：满窗视频 + 控制条 -->
    <div v-else class="video">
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

.empty {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  background: var(--color-surface);
  color: var(--color-text-3);
}

.empty .mdi {
  font-size: 56px;
  color: #d6d6d6;
}

.empty p {
  margin: 0;
  font-size: 14px;
}

.empty .sub {
  font-size: 12px;
  color: #c0c0c0;
}

.cta {
  margin-top: 6px;
  background: var(--color-accent);
  color: #fff;
  border: none;
  border-radius: 8px;
  font-family: inherit;
  font-size: 13px;
  font-weight: 500;
  padding: 9px 18px;
  cursor: pointer;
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
