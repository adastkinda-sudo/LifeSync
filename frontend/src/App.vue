<template>
  <router-view />
</template>

<script setup>
import { useThemeStore } from '@/stores/theme'

// 初始化主题 store，确保在应用启动时就设置 data-theme 属性
const themeStore = useThemeStore()
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  background-color: #f5f7fa;
}

#app {
  min-height: 100vh;
}
</style>

