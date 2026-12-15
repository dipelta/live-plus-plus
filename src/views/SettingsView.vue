<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { liveApi } from '@/ipc/client';
import { useConfigStore } from '@/stores/config';
import type { CloseAction, WindowMode } from '@/config/keys';

// 设置（FR-11）：账号管理 / 平台数据同步 / 常规设置 / 关于（现行 4 分区）
const config = useConfigStore();

const closeAction = computed(() => config.values['general.close_action']);
const windowMode = computed(() => config.values['player.window_mode']);

/** 客户端版本：取 package.json version（经 app.getVersion() 上报） */
const version = ref('');
onMounted(async () => {
  const info = await liveApi.app.getInfo();
  version.value = info.version;
});

function setCloseAction(v: CloseAction): void {
  void config.set('general.close_action', v);
}

function setWindowMode(v: WindowMode): void {
  void config.set('player.window_mode', v);
}
</script>

<template>
  <section class="page">
    <h1>设置</h1>

    <div class="group">
      <h2>常规设置</h2>
      <div class="row">
        <span class="label">关闭主窗口后的操作</span>
        <div class="opts">
          <button
            class="opt"
            :class="{ active: closeAction === 'minimize' }"
            @click="setCloseAction('minimize')"
          >
            缩小到任务栏
          </button>
          <button class="opt" :class="{ active: closeAction === 'quit' }" @click="setCloseAction('quit')">
            退出程序
          </button>
        </div>
      </div>
      <div class="row">
        <span class="label">播放器模式</span>
        <div class="opts">
          <button class="opt" :class="{ active: windowMode === 'embed' }" @click="setWindowMode('embed')">
            单窗口
          </button>
          <button class="opt" :class="{ active: windowMode === 'window' }" @click="setWindowMode('window')">
            多窗口
          </button>
        </div>
      </div>
      <p class="tip">多窗口：每个直播间弹出独立播放窗（同房间单实例）；单窗口：主窗内嵌播放</p>
    </div>

    <div class="group">
      <h2>关于 LIVE++</h2>
      <div class="row">
        <span class="label">客户端版本</span>
        <span class="value">{{ version ? `v${version}` : '…' }}</span>
      </div>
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
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
}

.label {
  font-size: 14px;
  color: var(--color-text-1);
}

.value {
  font-size: 12px;
  color: var(--color-text-3);
}

.opts {
  display: flex;
  gap: 8px;
}

.opt {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: 8px;
  font-family: inherit;
  font-size: 13px;
  color: var(--color-text-1);
  padding: 7px 16px;
  cursor: pointer;
}

.opt.active {
  background: var(--color-accent-soft);
  border-color: var(--color-accent);
  color: var(--color-accent);
}

.tip {
  margin: 8px 0 0;
  font-size: 12px;
  color: var(--color-text-3);
}
</style>
