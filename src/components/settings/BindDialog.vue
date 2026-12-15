<script setup lang="ts">
import { computed, onUnmounted, ref } from 'vue';

/**
 * 账号绑定弹窗（41 手机号 / 42 邮箱稿）：纯前端演示——
 * 表单、60s 频控倒计时、错误提示均为前端状态，真实校验/绑定等待后续接入。
 */
const props = defineProps<{ mode: 'phone' | 'email' }>();
const emit = defineEmits<{ close: []; bound: [value: string] }>();

const target = ref('');
const code = ref('');
const error = ref('');
const countdown = ref(0);
let timer: ReturnType<typeof setInterval> | undefined;

const isPhone = computed(() => props.mode === 'phone');
const title = computed(() => (isPhone.value ? '绑定手机号' : '绑定邮箱'));
const desc = computed(() =>
  isPhone.value
    ? '手机号即账号，绑定后用于登录与关注数据云同步'
    : '输入邮箱地址接收验证码，完成绑定后用于登录与关注数据云同步',
);
const targetLabel = computed(() => (isPhone.value ? '手机号' : '邮箱地址'));
const targetPlaceholder = computed(() => (isPhone.value ? '请输入手机号' : 'name@example.com'));
const codeErrorText = computed(() =>
  isPhone.value ? '验证码错误或已过期，请重新获取' : '邮箱验证码错误，请重新输入',
);

function sendCode(): void {
  if (countdown.value > 0) return;
  countdown.value = 60;
  timer = setInterval(() => {
    countdown.value -= 1;
    if (countdown.value <= 0) {
      clearInterval(timer);
    }
  }, 1000);
}

function submit(): void {
  // 前端校验占位：目标非空 + 4 位验证码即通过，其余报错（真实校验待接入）
  if (!target.value.trim() || code.value.trim().length < 4) {
    error.value = codeErrorText.value;
    return;
  }
  emit('bound', target.value.trim());
}

onUnmounted(() => {
  clearInterval(timer);
});
</script>

<template>
  <div class="overlay" @click.self="emit('close')">
    <div class="dialog">
      <h3>{{ title }}</h3>
      <p class="desc">{{ desc }}</p>

      <label class="field">
        <span class="field-label">{{ targetLabel }}</span>
        <input v-model="target" type="text" :placeholder="targetPlaceholder" />
      </label>

      <label class="field">
        <span class="field-label">验证码</span>
        <div class="code-row">
          <input v-model="code" type="text" placeholder="请输入验证码" />
          <button class="btn" :disabled="countdown > 0" @click.prevent="sendCode">
            {{ countdown > 0 ? `${countdown}s 后重发` : '获取验证码' }}
          </button>
        </div>
      </label>

      <p v-if="error" class="error">{{ error }}</p>

      <div class="footer">
        <button class="btn" @click="emit('close')">取消</button>
        <button class="btn primary" @click="submit">绑定</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
}

.dialog {
  width: 400px;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.18);
  padding: 20px;
}

h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 500;
  color: var(--color-text-1);
}

.desc {
  margin: 6px 0 16px;
  font-size: 12px;
  color: var(--color-text-3);
}

.field {
  display: block;
  margin-bottom: 12px;
}

.field-label {
  display: block;
  font-size: 12px;
  color: var(--color-text-2);
  margin-bottom: 6px;
}

.field input {
  width: 100%;
  height: 38px;
  box-sizing: border-box;
  border: none;
  border-radius: 8px;
  background: var(--color-surface-2);
  padding: 0 12px;
  font-family: inherit;
  font-size: 13px;
  color: var(--color-text-1);
  outline: none;
}

.field input::placeholder {
  color: var(--color-text-3);
}

.code-row {
  display: flex;
  gap: 10px;
}

.code-row input {
  flex: 1;
  min-width: 0;
}

.btn {
  height: 28px;
  padding: 0 12px;
  border: 1px solid #dbdbdb;
  border-radius: 6px;
  background: #fff;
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

.error {
  margin: 0 0 12px;
  font-size: 12px;
  color: #e34d59;
}

.footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 16px;
}
</style>
