<template>
  <div class="dashboard">
    <h2 class="page-title">总览</h2>
    
    <!-- 总览卡片 - 2x2 网格布局 -->
    <el-row :gutter="20" class="overview-cards">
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
        <el-card class="overview-card income-card">
          <div class="card-content">
            <div class="card-icon income">💵</div>
            <div class="card-info">
              <div class="card-label">本月收入</div>
              <div class="card-value income-value">¥{{ overview.monthIncome.toFixed(2) }}</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card class="overview-card">
          <div class="card-content">
            <div class="card-icon year">📈</div>
            <div class="card-info">
              <div class="card-label">本年支出</div>
              <div class="card-value expense">¥{{ overview.year.toFixed(2) }}</div>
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
              <el-checkbox
                :model-value="task.status === 1"
                @change="handleTaskToggle(task)"
              >
                <span :class="{ completed: task.status === 1 }">{{ task.title }}</span>
              </el-checkbox>
              <span class="task-deadline" v-if="task.deadline">
                {{ formatDate(task.deadline) }}
              </span>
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
import { ref, onMounted, computed } from 'vue'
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
const trendData = ref([])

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
        // 跳转到记账页面，并传递任务信息
        const route = `/finance?task=${encodeURIComponent(task.title)}`
        window.location.href = route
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
</script>

<style scoped>
.dashboard {
  padding: 20px;
}

.page-title {
  margin-bottom: 20px;
  color: #1d1d1f; /* Apple style dark grey */
  font-weight: 600;
  text-shadow: 0 1px 2px rgba(255, 255, 255, 0.5);
}

.overview-cards {
  margin-bottom: 20px;
}

/* 全局卡片样式 - 极简性能优化版 */
:deep(.el-card) {
  background-color: #ffffff; /* 纯白背景 */
  border: 1px solid #ebeef5; /* 标准边框 */
  border-radius: 8px; /* 标准圆角 */
  box-shadow: 0 1px 4px 0 rgba(0, 0, 0, 0.05); /* 极简阴影 */
  transition: box-shadow 0.3s;
}

:deep(.el-card:hover) {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transform: none; /* 移除位移以减少重绘 */
}

:deep(.el-card__header) {
  border-bottom: 1px solid #ebeef5;
}

.overview-card {
  height: 140px;
}

/* 收入卡片 - 纯色背景 */
.income-card {
  background: #f0f9eb !important; /* Element Plus Success Light */
}

.card-content {
  display: flex;
  align-items: center;
  height: 100%;
  padding: 10px;
}

.card-icon {
  font-size: 52px;
  margin-right: 20px;
  filter: drop-shadow(0 4px 6px rgba(0, 0, 0, 0.1));
}

.card-info {
  flex: 1;
}

.card-label {
  font-size: 15px;
  color: #6e6e73; /* Apple style secondary text */
  margin-bottom: 12px;
  font-weight: 500;
}

.card-value {
  font-size: 32px;
  font-weight: 700;
  color: #1d1d1f;
  letter-spacing: -0.5px;
}

.card-value.expense {
  color: #ff3b30; /* Apple red */
}

.card-value.income-value {
  color: #34c759; /* Apple green */
}

.dashboard-content {
  margin-top: 20px;
  display: flex;
  flex-wrap: wrap;
}

.dashboard-content .el-col {
  display: flex;
  flex-direction: column;
}

.dashboard-content .el-card {
  flex: 1;
  min-height: 400px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 32px;
}

.task-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 0;
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
}

.task-item:last-child {
  border-bottom: none;
}

.completed {
  text-decoration: line-through;
  color: #86868b;
}

.task-deadline {
  font-size: 12px;
  color: #86868b;
}

.empty-state {
  text-align: center;
  color: #86868b;
  padding: 40px 0;
}
</style>
