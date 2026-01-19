<template>
  <div class="dashboard">
    <h2 class="page-title">总览</h2>
    
    <!-- 总览卡片 - 2x2 网格布局 -->
    <el-row :gutter="24" class="overview-cards">
      <el-col :span="12">
        <el-card class="overview-card">
          <div class="card-content">
            <div class="card-icon today">💰</div>
            <div class="card-info">
              <div class="card-label">今日支出</div>
              <div class="card-value expense">¥{{ overview.today.toFixed(2) }}</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card class="overview-card">
          <div class="card-content">
            <div class="card-icon month">📊</div>
            <div class="card-info">
              <div class="card-label">本月支出</div>
              <div class="card-value expense">¥{{ overview.month.toFixed(2) }}</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card class="overview-card">
          <div class="card-content">
            <div class="card-icon task-icon">📋</div>
            <div class="card-info">
              <div class="card-label">待办事项</div>
              <div class="card-value">{{ totalPendingTasks }}</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card class="overview-card">
          <div class="card-content">
            <div class="card-icon surplus">💴</div>
            <div class="card-info">
              <div class="card-label">本月结余</div>
              <div class="card-value" :class="monthlySurplus >= 0 ? 'income-value' : 'expense'">
                {{ monthlySurplus >= 0 ? '+' : '' }}¥{{ monthlySurplus.toFixed(2) }}
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="dashboard-content">
      <!-- 待办事项 -->
      <el-col :span="12">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>待办事项</span>
              <el-button type="text" @click="$router.push('/tasks')">查看全部</el-button>
            </div>
          </template>
          <div v-if="tasks.length === 0" class="empty-state">
            暂无待办事项
          </div>
          <div v-else>
            <div
              v-for="task in tasks.slice(0, 5)"
              :key="task.id"
              class="task-item"
            >
              <div class="task-content-left">
                <el-checkbox
                  :model-value="task.status === 1"
                  @change="handleTaskToggle(task)"
                >
                  <span :class="{ completed: task.status === 1 }">{{ task.title }}</span>
                </el-checkbox>
              </div>
              <div class="task-content-right">
                <el-tag 
                  v-if="task.priority === 1" 
                  size="small" 
                  type="warning" 
                  effect="light"
                  class="priority-tag"
                >重要</el-tag>
                <el-tag 
                  v-if="task.priority === 2" 
                  size="small" 
                  type="danger" 
                  effect="light"
                  class="priority-tag"
                >紧急</el-tag>
                <span class="task-deadline" v-if="task.deadline">
                  {{ formatDate(task.deadline) }}
                </span>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>

      <!-- 近7日消费趋势 -->
      <el-col :span="12">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>近7日消费趋势</span>
            </div>
          </template>
          <v-chart
            :option="trendChartOption"
            style="height: 300px"
            autoresize
          />
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted, onActivated, computed } from 'vue'
import { useRouter } from 'vue-router'
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { LineChart } from 'echarts/charts'
import {
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent
} from 'echarts/components'
import VChart from 'vue-echarts'
import api from '@/utils/api'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useRefreshStore } from '@/stores/refresh'

use([
  CanvasRenderer,
  LineChart,
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent
])

const overview = ref({ today: 0, month: 0, year: 0, monthIncome: 0 })
const tasks = ref([])
const totalPendingTasks = ref(0)
const trendData = ref([])
const refreshStore = useRefreshStore()
const router = useRouter()

const monthlySurplus = computed(() => {
  return overview.value.monthIncome - overview.value.month
})

const trendChartOption = computed(() => {
  const dates = trendData.value.map(item => `${item.day}日`)
  const amounts = trendData.value.map(item => item.amount)

  return {
    tooltip: {
      trigger: 'axis',
      formatter: '{b}: ¥{c}'
    },
    xAxis: {
      type: 'category',
      data: dates
    },
    yAxis: {
      type: 'value',
      axisLabel: {
        formatter: '¥{value}'
      }
    },
    series: [
      {
        data: amounts,
        type: 'line',
        smooth: true,
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(64, 158, 255, 0.3)' },
              { offset: 1, color: 'rgba(64, 158, 255, 0.1)' }
            ]
          }
        },
        itemStyle: {
          color: '#409EFF'
        }
      }
    ]
  }
})

const fetchOverview = async () => {
  try {
    const response = await api.get('/analytics/overview')
    overview.value = response.data
  } catch (error) {
    console.error('获取总览数据失败:', error)
  }
}

const fetchTasks = async () => {
  try {
    const response = await api.get('/task?status=0')
    totalPendingTasks.value = response.data.tasks.length
    tasks.value = response.data.tasks.slice(0, 5)
  } catch (error) {
    console.error('获取待办事项失败:', error)
  }
}

const fetchTrend = async () => {
  try {
    const today = new Date()
    const currentDay = today.getDate() // 今天是几号
    
    const response = await api.get('/analytics/trend', {
      params: {
        year: today.getFullYear(),
        month: today.getMonth() + 1
      }
    })
    
    // 过滤出过去7天的数据（包括今天）
    // 例如今天是18号，应该显示12-18号的数据
    const startDay = Math.max(1, currentDay - 6) // 确保不小于1号
    trendData.value = response.data.trends.filter(item => 
      item.day >= startDay && item.day <= currentDay
    )
  } catch (error) {
    console.error('获取趋势数据失败:', error)
  }
}

const handleTaskToggle = async (task) => {
  try {
    const newStatus = task.status === 1 ? 0 : 1
    await api.put(`/task/${task.id}`, { status: newStatus })
    
    // 触发其他页面的刷新
    refreshStore.triggerRefresh(['tasks', 'analytics'])
    
    if (newStatus === 1) {
      // 任务完成，询问是否记录支出
      const { value } = await ElMessageBox.confirm(
        '任务已完成！是否需要为此任务记录一笔支出？',
        '提示',
        {
          confirmButtonText: '记录支出',
          cancelButtonText: '取消',
          type: 'success'
        }
      ).catch(() => ({ value: false }))

      if (value) {
        // 使用 router 跳转而非 window.location，避免页面重载
        router.push({
          path: '/finance',
          query: { task: task.title }
        })
      }
    }
    
    await fetchTasks()
  } catch (error) {
    console.error('更新任务状态失败:', error)
  }
}

const formatDate = (dateString) => {
  const date = new Date(dateString)
  return `${date.getMonth() + 1}/${date.getDate()}`
}

onMounted(() => {
  fetchOverview()
  fetchTasks()
  fetchTrend()
})

onActivated(() => {
  if (refreshStore.dashboard) {
    fetchOverview()
    fetchTasks()
    fetchTrend()
    refreshStore.clearRefresh('dashboard')
  }
})
</script>

<style scoped>
.dashboard {
  padding: 0;
}

.page-title {
  margin-bottom: 24px;
  color: var(--text-primary);
  font-weight: 700;
  font-size: 32px;
  letter-spacing: -0.5px;
}

.overview-cards {
  margin-bottom: 0;
}

.overview-cards .el-col {
  margin-bottom: 24px;
}

/* 全局卡片样式 - 磨砂玻璃效果 */
:deep(.el-card) {
  background: var(--card-bg);
  backdrop-filter: blur(20px) saturate(180%);
  -webkit-backdrop-filter: blur(20px) saturate(180%);
  border: 1px solid var(--glass-border);
  border-radius: 16px;
  box-shadow: 0 8px 32px var(--glass-shadow);
  transition: transform 0.2s, box-shadow 0.2s;
}

:deep(.el-card:hover) {
  transform: translateY(-4px);
  box-shadow: 0 12px 48px var(--glass-shadow);
}

:deep(.el-card__header) {
  border-bottom: 1px solid var(--divider-color);
  background: var(--card-header-bg);
  color: var(--text-primary);
  font-weight: 600;
}

:deep(.el-card__body) {
  color: var(--text-primary);
}

.overview-card {
  height: 140px;
}

/* 收入卡片 - 渐变背景 */
.income-card {
  background: var(--income-bg) !important;
  border: 1px solid var(--income-border) !important;
}

.card-content {
  display: flex;
  align-items: center;
  height: 100%;
  padding: 16px;
}

.card-icon {
  font-size: 56px;
  margin-right: 20px;
  filter: drop-shadow(0 4px 12px rgba(0, 0, 0, 0.15));
}

.card-info {
  flex: 1;
}

.card-label {
  font-size: 14px;
  color: var(--text-muted);
  margin-bottom: 8px;
  font-weight: 500;
  letter-spacing: 0.5px;
}

.card-value {
  font-size: 36px;
  font-weight: 700;
  color: var(--text-primary);
  letter-spacing: -1px;
}

.card-value.expense {
  color: var(--expense-color);
}

.card-value.income-value {
  color: var(--income-color);
}

.dashboard-content {
  margin-top: 0;
  display: flex;
  flex-wrap: wrap;
}

.dashboard-content .el-col {
  display: flex;
  flex-direction: column;
}

.dashboard-content .el-card {
  flex: 1;
  min-height: 420px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 32px;
}

.card-header span {
  font-size: 16px;
  font-weight: 600;
}

.card-header :deep(.el-button) {
  color: var(--text-secondary);
  font-weight: 500;
}

.card-header :deep(.el-button:hover) {
  color: var(--accent-color);
}

.task-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid var(--divider-color);
}

.task-item :deep(.el-checkbox__label) {
  color: var(--text-primary);
}

.task-item:last-child {
  border-bottom: none;
}

.completed {
  text-decoration: line-through;
  color: var(--text-disabled);
}

.task-deadline {
  font-size: 12px;
  color: var(--text-disabled);
}

.task-content-left {
  display: flex;
  align-items: center;
}

.task-content-right {
  display: flex;
  align-items: center;
}

.priority-tag {
  margin-right: 12px;
}

.empty-state {
  text-align: center;
  color: var(--text-disabled);
  padding: 60px 0;
  font-size: 14px;
}
</style>
