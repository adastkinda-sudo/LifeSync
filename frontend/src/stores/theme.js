import { ref, watch } from 'vue'
import { defineStore } from 'pinia'

export const useThemeStore = defineStore('theme', () => {
  // 从 localStorage 读取保存的主题，默认为浅色模式
  const savedTheme = localStorage.getItem('theme') || 'light'
  const isDark = ref(savedTheme === 'dark')

  // 切换主题
  const toggleTheme = () => {
    isDark.value = !isDark.value
  }

  // 设置特定主题
  const setTheme = (dark) => {
    isDark.value = dark
  }

  // 监听主题变化，保存到 localStorage 并更新 DOM
  watch(isDark, (newValue) => {
    localStorage.setItem('theme', newValue ? 'dark' : 'light')
    // 更新根元素的 data-theme 属性
    document.documentElement.setAttribute('data-theme', newValue ? 'dark' : 'light')
  }, { immediate: true })

  return {
    isDark,
    toggleTheme,
    setTheme
  }
})
