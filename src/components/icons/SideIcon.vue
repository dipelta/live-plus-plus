<script setup lang="ts">
import { computed } from 'vue';
import { SIDE_ICONS } from './side-icons';

const props = defineProps<{ name: keyof typeof SIDE_ICONS }>();
const paths = computed(() => SIDE_ICONS[props.name]);
</script>

<template>
  <svg class="side-icon" viewBox="0 0 26 26" width="26" height="26" aria-hidden="true">
    <path
      v-for="(p, i) in paths"
      :key="i"
      :d="p.d"
      :transform="p.transform"
      :fill-rule="p.fillRule"
      :fill="p.stroke ? 'none' : 'currentColor'"
      :stroke="p.stroke ? 'currentColor' : undefined"
      :stroke-width="p.stroke ? 2.5 : undefined"
      stroke-linecap="round"
    />
  </svg>
</template>

<style scoped>
.side-icon {
  display: block;
}
</style>
