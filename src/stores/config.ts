import { defineStore } from 'pinia';
import { ref } from 'vue';
import { liveApi } from '@/ipc/client';
import { CONFIG_DEFAULTS, type ConfigKey, type ConfigSchema } from '@/config/keys';

/** 应用配置：启动加载，变更即时上行（FR-11 配置即时生效） */
export const useConfigStore = defineStore('config', () => {
  const values = ref<ConfigSchema>({ ...CONFIG_DEFAULTS });
  const loaded = ref(false);

  async function load(): Promise<void> {
    values.value = await liveApi.config.getAll();
    loaded.value = true;
  }

  async function set<K extends ConfigKey>(key: K, value: ConfigSchema[K]): Promise<void> {
    values.value[key] = value;
    await liveApi.config.set(key, value);
  }

  return { values, loaded, load, set };
});
