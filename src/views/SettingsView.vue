<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { liveApi } from '@/ipc/client';
import { useConfigStore } from '@/stores/config';
import { usePlatformSyncStore } from '@/stores/platformSync';
import BindDialog from '@/components/settings/BindDialog.vue';
import type { CloseAction, WindowMode } from '@/config/keys';

// 设置页（FR-11，30/31 稿）：账号管理 / 平台数据同步 / 常规设置 / 关于 LIVE++ + 右侧分类锚点
// 纯前端实现：常规项即时生效（configStore 持久化）；绑定/同步/检查更新为 mock，等待后续接入
const config = useConfigStore();
const platformSync = usePlatformSyncStore();

const closeAction = computed(() => config.values['general.close_action']);
const danmakuAutoShow = computed(() => config.values['danmaku.auto_show']);
const windowMode = computed(() => config.values['player.window_mode']);

function setCloseAction(v: CloseAction): void {
  void config.set('general.close_action', v);
}
function setDanmakuAutoShow(v: boolean): void {
  void config.set('danmaku.auto_show', v);
}
function setWindowMode(v: WindowMode): void {
  void config.set('player.window_mode', v);
}

/** 账号绑定（前端 mock，弹窗 41/42） */
const emailBound = ref('zha_zha@outlook.com');
const phoneBound = ref<string | null>(null);
const dialog = ref<'phone' | 'email' | null>(null);

function onBound(value: string): void {
  if (dialog.value === 'phone') phoneBound.value = value;
  else if (dialog.value === 'email') emailBound.value = value;
  dialog.value = null;
  showToast('绑定成功（前端演示）');
}

/** 关于：版本动态上报；客户端编号 / Build 为前端占位，待接入 */
const version = ref('');
const buildDate = ref('');
const clientCode = ref('');
const updateState = ref<'idle' | 'checking'>('idle');

onMounted(async () => {
  const info = await liveApi.app.getInfo();
  version.value = info.version;
  const now = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  const ymd = `${now.getFullYear()}${p(now.getMonth() + 1)}${p(now.getDate())}`;
  buildDate.value = ymd;
  clientCode.value = `LP-WIN-${ymd}-${Math.random().toString(16).slice(2, 6).toUpperCase()}`;
  void platformSync.hydrate();
});

/** 绑定：弹出平台官网登录页取 cookie（失败/取消提示） */
async function onBind(id: 'douyu' | 'bilibili' | 'huya'): Promise<void> {
  const err = await platformSync.bind(id);
  if (err) showToast(err);
}

/** 解绑：两段式确认（3s 内再点一次执行，否则复位）防误触 */
const confirmUnbindId = ref<string | null>(null);
let confirmTimer: ReturnType<typeof setTimeout> | undefined;

function onUnbind(id: 'douyu' | 'bilibili' | 'huya'): void {
  if (confirmUnbindId.value !== id) {
    confirmUnbindId.value = id;
    clearTimeout(confirmTimer);
    confirmTimer = setTimeout(() => {
      confirmUnbindId.value = null;
    }, 3000);
    return;
  }
  clearTimeout(confirmTimer);
  confirmUnbindId.value = null;
  void platformSync.unbind(id).then(() => showToast('已解绑'));
}

function checkUpdate(): void {
  if (updateState.value === 'checking') return;
  updateState.value = 'checking';
  setTimeout(() => {
    updateState.value = 'idle';
    showToast('已是最新版本');
  }, 800);
}

/** 轻提示（待接入动作的前端反馈） */
const toast = ref('');
let toastTimer: ReturnType<typeof setTimeout> | undefined;

function showToast(text: string): void {
  toast.value = text;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.value = '';
  }, 2000);
}

/** 右侧分类锚点：滚动定位 + 点击跳转 */
const sections = [
  { id: 'account', label: '账号管理' },
  { id: 'sync', label: '平台数据同步' },
  { id: 'general', label: '常规设置' },
  { id: 'about', label: '关于 LIVE++' },
] as const;

const scrollEl = ref<HTMLElement | null>(null);
const activeSection = ref<string>('account');

function onScroll(): void {
  const el = scrollEl.value;
  if (!el) return;
  const top = el.scrollTop + 48;
  let current: string = sections[0].id;
  for (const s of sections) {
    const node = document.getElementById(`sec-${s.id}`);
    if (node && node.offsetTop <= top) current = s.id;
  }
  activeSection.value = current;
}

function jumpTo(id: string): void {
  const node = document.getElementById(`sec-${id}`);
  node?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
</script>

<template>
  <section class="page">
    <div ref="scrollEl" class="scroll" @scroll="onScroll">
      <!-- 1 账号管理 -->
      <section id="sec-account" class="block">
        <h2>账号管理</h2>
        <div class="card">
          <div class="row">
            <span class="label">邮箱绑定</span>
            <div class="tail">
              <span v-if="emailBound" class="status ok">已绑定&nbsp;&nbsp;{{ emailBound }}</span>
              <span v-else class="status">未绑定</span>
              <button class="btn" :class="{ primary: !emailBound }" @click="dialog = 'email'">
                {{ emailBound ? '更换' : '绑定' }}
              </button>
            </div>
          </div>
          <div class="row">
            <span class="label">手机号绑定</span>
            <div class="tail">
              <span v-if="phoneBound" class="status ok">已绑定&nbsp;&nbsp;{{ phoneBound }}</span>
              <span v-else class="status">未绑定</span>
              <button class="btn" :class="{ primary: !phoneBound }" @click="dialog = 'phone'">
                {{ phoneBound ? '更换' : '绑定' }}
              </button>
            </div>
          </div>
        </div>
      </section>

      <!-- 2 平台数据同步 -->
      <section id="sec-sync" class="block">
        <div class="title-row">
          <h2>平台数据同步</h2>
          <span class="desc">支持同步各大直播平台的关注主播数据，不涉及到帐号安全问题</span>
        </div>
        <div class="card">
          <div v-for="p in platformSync.platforms" :key="p.id" class="row">
            <div class="row-head">
              <span class="plat-icon" :style="{ background: p.brand }">{{ p.icon }}</span>
              <span class="label">{{ p.name }}</span>
            </div>
            <div class="tail">
              <span v-if="p.syncing" class="status">同步中…</span>
              <span v-else-if="p.bound && p.lastSync" class="status ok">
                已绑定 · 上次同步 {{ p.lastSync }}
              </span>
              <span v-else-if="p.bound" class="status ok">已绑定 · 尚未同步</span>
              <span v-else class="status">未绑定</span>
              <button
                v-if="p.bound"
                class="btn sync"
                :disabled="p.syncing"
                @click="platformSync.sync(p.id)"
              >
                同步
              </button>
              <button
                v-if="p.bound"
                class="btn unbind"
                :class="{ confirm: confirmUnbindId === p.id }"
                :disabled="p.syncing"
                @click="onUnbind(p.id)"
              >
                {{ confirmUnbindId === p.id ? '确认解绑' : '解绑' }}
              </button>
              <button v-if="!p.bound" class="btn primary" :disabled="p.binding" @click="onBind(p.id)">
                {{ p.binding ? '登录中…' : '绑定' }}
              </button>
            </div>
          </div>
        </div>
      </section>

      <!-- 3 常规设置 -->
      <section id="sec-general" class="block">
        <h2>常规设置</h2>
        <div class="card">
          <div class="row opt-row">
            <span class="label">关闭主窗口后的操作</span>
            <div class="options">
              <button
                class="radio"
                :class="{ on: closeAction === 'minimize' }"
                @click="setCloseAction('minimize')"
              >
                <span class="dot" />缩小到任务栏
              </button>
              <button
                class="radio"
                :class="{ on: closeAction === 'quit' }"
                @click="setCloseAction('quit')"
              >
                <span class="dot" />退出程序
              </button>
            </div>
          </div>
          <div class="row opt-row">
            <span class="label">播放后弹幕自动显示</span>
            <div class="options">
              <button
                class="radio"
                :class="{ on: danmakuAutoShow }"
                @click="setDanmakuAutoShow(true)"
              >
                <span class="dot" />默认显示
              </button>
              <button
                class="radio"
                :class="{ on: !danmakuAutoShow }"
                @click="setDanmakuAutoShow(false)"
              >
                <span class="dot" />默认关闭
              </button>
            </div>
          </div>
          <div class="row opt-row">
            <span class="label">播放器模式</span>
            <div class="options">
              <button
                class="radio"
                :class="{ on: windowMode === 'embed' }"
                @click="setWindowMode('embed')"
              >
                <span class="dot" />单窗口
              </button>
              <button
                class="radio"
                :class="{ on: windowMode === 'window' }"
                @click="setWindowMode('window')"
              >
                <span class="dot" />多窗口
              </button>
            </div>
          </div>
        </div>
      </section>

      <!-- 4 关于 LIVE++ -->
      <section id="sec-about" class="block">
        <h2>关于 LIVE++</h2>
        <div class="card">
          <div class="row">
            <span class="label">客户端编号</span>
            <span class="value">{{ clientCode || '…' }}</span>
          </div>
          <div class="row">
            <span class="label">当前版本号</span>
            <span class="value">{{ version ? `v${version} (Build ${buildDate})` : '…' }}</span>
          </div>
          <div class="row">
            <span class="label">检查更新</span>
            <div class="tail">
              <span class="status">{{ updateState === 'checking' ? '检查中…' : '已是最新版本' }}</span>
              <button class="btn" :disabled="updateState === 'checking'" @click="checkUpdate">
                检查更新
              </button>
            </div>
          </div>
          <div class="row link" @click="showToast('反馈入口待接入')">
            <span class="label">意见反馈</span>
            <span class="chevron">›</span>
          </div>
        </div>
      </section>
    </div>

    <aside class="anchor-rail">
      <button
        v-for="s in sections"
        :key="s.id"
        class="anchor"
        :class="{ active: activeSection === s.id }"
        type="button"
        @click="jumpTo(s.id)"
      >
        <span class="bar" />
        <span class="text">{{ s.label }}</span>
      </button>
    </aside>

    <BindDialog v-if="dialog" :mode="dialog" @close="dialog = null" @bound="onBound" />

    <transition name="fade">
      <div v-if="toast" class="toast">{{ toast }}</div>
    </transition>
  </section>
</template>

<style scoped>
.page {
  height: 100%;
  display: flex;
  gap: 20px;
  padding: var(--space-page);
  box-sizing: border-box;
  position: relative;
}

.scroll {
  flex: 1;
  min-width: 0;
  overflow-y: auto;
  position: relative;
  scrollbar-width: none;
}

.scroll::-webkit-scrollbar {
  display: none;
}

.block {
  margin-bottom: 20px;
}

.block:last-child {
  margin-bottom: 0;
}

h2 {
  font-size: 14px;
  font-weight: 700;
  color: var(--color-text-1);
  margin: 0 0 8px;
}

.title-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-bottom: 8px;
}

.title-row h2 {
  margin: 0;
}

.desc {
  font-size: 12px;
  color: var(--color-text-3);
}

.card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: 10px;
}

.row {
  height: 52px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;
}

.row + .row {
  border-top: 1px solid var(--color-border);
}

.opt-row {
  height: 56px;
}

.row-head {
  display: flex;
  align-items: center;
  gap: 10px;
}

.plat-icon {
  width: 24px;
  height: 24px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 12px;
  font-weight: 700;
  flex-shrink: 0;
}

.label {
  font-size: 14px;
  color: var(--color-text-1);
}

.value {
  font-size: 12px;
  color: var(--color-text-3);
}

.tail {
  display: flex;
  align-items: center;
  gap: 10px;
}

.status {
  font-size: 12px;
  color: var(--color-text-3);
}

.status.ok {
  color: #2ba471;
}

.btn {
  height: 28px;
  padding: 0 12px;
  border: 1px solid #dbdbdb;
  border-radius: 6px;
  background: var(--color-surface);
  font-family: inherit;
  font-size: 12px;
  font-weight: 500;
  color: var(--color-text-1);
  cursor: pointer;
  white-space: nowrap;
}

.btn:disabled {
  color: var(--color-text-3);
  cursor: default;
}

.btn.primary {
  height: 26px;
  border: none;
  background: var(--color-accent);
  color: #fff;
}

/* 同步：蓝（设计系源按钮蓝 #347ED3） */
.btn.sync {
  border: none;
  background: #347ed3;
  color: #fff;
}

/* 解绑：红（错误红 #E34D59），确认态加深 */
.btn.unbind {
  border: none;
  background: #e34d59;
  color: #fff;
}

.btn.unbind.confirm {
  background: #c73842;
}

/* 单选（16 圆点：选中橙环+橙点嵌套 / 未选中灰环） */
.options {
  display: flex;
  gap: 24px;
}

.radio {
  display: flex;
  align-items: center;
  gap: 6px;
  border: none;
  background: none;
  padding: 0;
  font-family: inherit;
  font-size: 13px;
  color: var(--color-text-1);
  cursor: pointer;
}

.radio .dot {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  border: 1.5px solid #dbdbdb;
  background: var(--color-surface);
  box-sizing: border-box;
  position: relative;
}

.radio.on .dot {
  border-color: var(--color-accent);
}

.radio.on .dot::after {
  content: '';
  position: absolute;
  inset: 3px;
  border-radius: 50%;
  background: var(--color-accent);
}

.row.link {
  cursor: pointer;
}

.row.link:hover {
  background: var(--color-surface-2);
}

.chevron {
  font-size: 18px;
  color: var(--color-text-3);
}

/* 右侧分类锚点（160） */
.anchor-rail {
  width: 160px;
  flex-shrink: 0;
  padding-top: 4px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.anchor {
  display: flex;
  align-items: center;
  gap: 8px;
  border: none;
  background: none;
  padding: 0;
  cursor: pointer;
  font-family: inherit;
  text-align: left;
}

.anchor .bar {
  width: 3px;
  height: 14px;
  border-radius: 2px;
  background: transparent;
  flex-shrink: 0;
}

.anchor .text {
  font-size: 13px;
  color: #616161;
}

.anchor.active .bar {
  background: var(--color-accent);
}

.anchor.active .text {
  color: var(--color-accent);
  font-weight: 500;
}

/* 轻提示 */
.toast {
  position: absolute;
  right: 15px;
  bottom: 15px;
  background: rgba(0, 0, 0, 0.72);
  color: #fff;
  font-size: 12px;
  padding: 8px 14px;
  border-radius: 8px;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
