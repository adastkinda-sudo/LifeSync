<template>
  <el-container class="main-container direction-vertical">
    <el-header class="header">
      <div class="header-left">
        <div class="logo">
          <h2>LifeSync</h2>
        </div>
        <el-menu
          :default-active="activeMenu"
          router
          mode="horizontal"
          class="top-menu"
          :ellipsis="false"
          background-color="transparent"
          text-color="var(--text-secondary)"
          active-text-color="var(--accent-color)"
        >
          <el-menu-item index="/">
            <el-icon><House /></el-icon>
            <span>首页</span>
          </el-menu-item>
          <el-menu-item index="/finance">
            <el-icon><Money /></el-icon>
            <span>记账明细</span>
          </el-menu-item>
          <el-menu-item index="/analytics">
            <el-icon><DataAnalysis /></el-icon>
            <span>统计报表</span>
          </el-menu-item>
          <el-menu-item index="/tasks">
            <el-icon><List /></el-icon>
            <span>事务管理</span>
          </el-menu-item>
        </el-menu>
      </div>
      
      <div class="header-right">
        <el-button class="theme-toggle" @click="themeStore.toggleTheme">
          <el-icon :size="18">
            <Sunny v-if="themeStore.isDark" />
            <Moon v-else />
          </el-icon>
        </el-button>

        <el-dropdown trigger="click" @command="handleCommand">
          <div class="user-profile">
            <el-avatar :size="32" :icon="UserFilled" class="user-avatar" />
            <span class="username">{{ userStore.user?.username }}</span>
            <el-icon class="el-icon--right"><ArrowDown /></el-icon>
          </div>
          <template #dropdown>
            <el-dropdown-menu class="user-dropdown-menu">
              <el-dropdown-item command="settings">
                <el-icon><Setting /></el-icon>
                个人设置
              </el-dropdown-item>
              <el-dropdown-item divided command="logout" class="logout-item">
                <el-icon><SwitchButton /></el-icon>
                退出登录
              </el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </el-header>
    
    <el-main class="main-content">
      <router-view v-slot="{ Component }">
        <keep-alive>
          <component :is="Component" />
        </keep-alive>
      </router-view>
    </el-main>
  </el-container>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { useThemeStore } from '@/stores/theme'
import { Sunny, Moon, UserFilled, ArrowDown, SwitchButton, Setting } from '@element-plus/icons-vue'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()
const themeStore = useThemeStore()

const activeMenu = computed(() => route.path)

const handleCommand = (command) => {
  if (command === 'settings') {
    router.push('/settings')
  } else if (command === 'logout') {
    userStore.logout()
    router.push('/login')
  }
}
</script>

<style scoped>
.main-container {
  height: 100vh;
  /* 使用 CSS 变量的渐变背景 */
  background: linear-gradient(135deg, var(--bg-gradient-start) 0%, var(--bg-gradient-end) 100%);
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

/* 添加背景层以增加深度 */
.main-container::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.05);
  pointer-events: none;
}

.header {
  /* 磨砂玻璃头部 */
  background: var(--glass-bg);
  backdrop-filter: blur(20px) saturate(180%);
  -webkit-backdrop-filter: blur(20px) saturate(180%);
  border-bottom: 1px solid var(--glass-border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 40px;
  box-shadow: 0 2px 20px var(--glass-shadow);
  position: relative;
  z-index: 10;
  height: 70px;
}

.header-left {
  display: flex;
  align-items: center;
  height: 100%;
  flex: 1;
}

.logo {
  height: 100%;
  display: flex;
  align-items: center;
  margin-right: 60px;
}

.logo h2 {
  margin: 0;
  font-size: 24px;
  font-weight: 700;
  font-style: italic;
  letter-spacing: -0.5px;
  color: var(--text-primary);
  background: none;
}

.top-menu {
  border-bottom: none !important;
  background: transparent !important;
  height: 70px;
  display: flex;
  align-items: center;
}

/* 顶部菜单项样式 */
.top-menu :deep(.el-menu-item) {
  height: 48px;
  line-height: 48px;
  margin: 0 5px;
  border-radius: 8px;
  font-size: 15px;
  font-weight: 500;
  color: var(--text-secondary);
  border-bottom: none !important;
  transition: all 0.2s;
  padding: 0 20px !important;
}

.top-menu :deep(.el-menu-item:hover) {
  background-color: var(--accent-light) !important;
  color: var(--accent-color) !important;
}

.top-menu :deep(.el-menu-item.is-active) {
  background: var(--accent-light) !important;
  color: var(--accent-color) !important;
  font-weight: 600;
}

.top-menu :deep(.el-menu-item .el-icon) {
  margin-right: 8px;
  font-size: 18px;
  vertical-align: middle;
  margin-bottom: 2px;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 20px;
}

.theme-toggle {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  border: 1px solid var(--divider-color);
  background: var(--card-header-bg);
  color: var(--text-secondary);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s;
}

.theme-toggle:hover {
  background: var(--accent-light);
  color: var(--accent-color);
  border-color: var(--accent-color);
}

.user-profile {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  padding: 5px 12px;
  border-radius: 20px;
  transition: background-color 0.2s;
}

.user-profile:hover {
  background-color: var(--card-header-bg);
}

.user-avatar {
  background: var(--accent-color);
  color: #fff;
}

.username {
  font-size: 15px;
  color: var(--text-primary);
  font-weight: 500;
}

.el-icon--right {
  color: var(--text-secondary);
}

.main-content {
  background-color: transparent;
  padding: 30px;
  overflow-y: auto;
  flex: 1;
}

/* 下拉菜单样式覆盖 */
:global(.user-dropdown-menu) {
  background: var(--card-bg) !important;
  border: 1px solid var(--glass-border) !important;
  backdrop-filter: blur(10px) !important;
}

:global(.user-dropdown-menu .el-dropdown-menu__item) {
  color: var(--text-primary) !important;
}

:global(.user-dropdown-menu .el-dropdown-menu__item:hover) {
  background-color: var(--accent-light) !important;
  color: var(--accent-color) !important;
}

:global(.user-dropdown-menu .el-dropdown-menu__item.logout-item) {
  color: var(--expense-color) !important;
}

:global(.user-dropdown-menu .el-dropdown-menu__item.logout-item:hover) {
  background-color: rgba(248, 113, 113, 0.1) !important;
}

:global(.el-dropdown__popper .el-popper__arrow::before) {
  background: var(--card-bg) !important;
  border: 1px solid var(--glass-border) !important;
}
</style>
