import { createRouter, createWebHashHistory } from 'vue-router';

/** 一级路由 = 侧栏菜单；/watch 为播放页（FR-05） */
const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', name: 'home', component: () => import('@/views/HomeView.vue') },
    { path: '/search', name: 'search', component: () => import('@/views/SearchView.vue') },
    { path: '/rank', name: 'rank', component: () => import('@/views/RankView.vue') },
    {
      path: '/watch/:platform?/:roomId?',
      name: 'watch',
      component: () => import('@/views/WatchView.vue'),
    },
    { path: '/settings', name: 'settings', component: () => import('@/views/SettingsView.vue') },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
});

export default router;
