<template>
  <el-container class="main-container">
    <el-aside width="200px" class="sidebar">
      <div class="logo">
        <h2>LifeSync</h2>
      </div>
      <el-menu
        :default-active="activeMenu"
        router
        class="sidebar-menu"
        background-color="#304156"
        text-color="#bfcbd9"
        active-text-color="#409EFF"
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
        <el-menu-item index="/settings">
          <el-icon><Setting /></el-icon>
          <span>个人设置</span>
        </el-menu-item>
      </el-menu>
    </el-aside>
    <el-container>
      <el-header class="header">
        <div class="header-left">
          <span class="welcome">欢迎，{{ userStore.user?.username }}</span>
        </div>
        <div class="header-right">
          <el-button type="text" @click="handleLogout">退出登录</el-button>
        </div>
      </el-header>
      <el-main class="main-content">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { ElMessageBox } from 'element-plus'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const activeMenu = computed(() => route.path)

const handleLogout = async () => {
  try {
    await ElMessageBox.confirm('确定要退出登录吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    userStore.logout()
    router.push('/login')
  } catch {
    // 用户取消
  }
}
</script>

<style scoped>
.main-container {
  height: 100vh;
  background-color: #f0f8ff; /* 纯浅蓝色背景 */
}

.sidebar {
  background-color: #304156; /* 恢复纯色深色背景，无各种特效 */
  overflow-y: hidden;
  border-right: none;
}

/* 隐藏 Webkit 浏览器的滚动条 */
.sidebar::-webkit-scrollbar {
  display: none;
}

.logo {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  border-bottom: 1px solid #434a55;
  background: transparent;
}

.logo h2 {
  margin: 0;
  font-size: 18px;
  text-shadow: none; /*移除阴影性能开销*/
}

.sidebar-menu {
  border: none;
  height: calc(100vh - 60px);
  background: transparent !important;
}

/* 菜单项样式优化 */
.sidebar-menu :deep(.el-menu-item) {
  padding-left: 30px !important;
  padding-right: 30px !important;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
  font-size: 15px;
  font-weight: 500;
  letter-spacing: 1.5px;
  height: 50px;
  line-height: 50px;
  margin-bottom: 20px;
  background-color: transparent !important;
}

.sidebar-menu :deep(.el-menu-item:hover) {
  background-color: rgba(0, 0, 0, 0.2) !important; /* 简单的变暗 */
}

.sidebar-menu :deep(.el-menu-item.is-active) {
  background-color: #409EFF !important; /* 纯色高亮 */
  color: white;
  border-right: none;
}

.sidebar-menu :deep(.el-menu-item:first-child) {
  margin-top: 20px;
}

.sidebar-menu :deep(.el-menu-item .el-icon) {
  margin-right: 12px;
  font-size: 18px;
}

.sidebar-menu :deep(.el-menu-item span) {
  letter-spacing: 2px;
}

.header {
  background-color: white; /* 纯白背景 */
  border-bottom: 1px solid #e4e7ed;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.05); /* 极简阴影 */
}

.welcome {
  font-size: 16px;
  color: #333;
  font-weight: 500;
}

.main-content {
  background-color: transparent;
  padding: 20px;
}
</style>
