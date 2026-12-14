import { defineStore } from 'pinia';
import { ref, watchEffect } from 'vue';
import { useConfigStore } from './config';

/** 主题（FR-09 暂缓）：仅浅色；accent 覆盖 CSS 变量 */
export const useThemeStore = defineStore('theme', () => {
  const config = useConfigStore();
  const accent = ref(config.values['appearance.accent']);

  watchEffect(() => {
    accent.value = config.values['appearance.accent'];
    document.documentElement.style.setProperty('--color-accent', accent.value);
  });

  return { accent };
});
