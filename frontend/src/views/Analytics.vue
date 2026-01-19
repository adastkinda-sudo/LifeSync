<template>
  <div class="analytics-page">
    <h2 class="page-title">统计报表</h2>

    <el-card class="month-selector-card">
      <el-date-picker
        v-model="selectedMonth"
        type="month"
        placeholder="选择月份"
        format="YYYY-MM"
        value-format="YYYY-MM"
        @change="fetchData"
      />
    </el-card>

    <el-row :gutter="20">
      <!-- 分类占比饼图 -->
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>分类占比</span>
          </template>
          <v-chart
            :option="pieChartOption"
            style="height: 400px"
            autoresize
          />
        </el-card>
      </el-col>

      <!-- Top 5 分类 -->
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>支出排行榜 (Top 5)</span>
          </template>
          <div class="top-categories">
            <div
              v-for="(item, index) in topCategories"
              :key="index"
              class="top-category-item"
            >
              <div class="rank">{{ index + 1 }}</div>
              <div class="category-info">
                <div class="category-name">{{ item.name }}</div>
                <el-progress
                  :percentage="(item.amount / maxAmount * 100).toFixed(0)"
                  :color="getProgressColor(index)"
                />
              </div>
              <div class="category-amount">¥{{ item.amount.toFixed(2) }}</div>
            </div>
            <div v-if="topCategories.length === 0" class="empty-state">
              暂无数据
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 分类详情列表 -->
    <el-card class="category-list-card">
      <template #header>
        <span>分类详情</span>
      </template>
      <el-table :data="categoryStats" style="width: 100%">
        <el-table-column prop="name" label="分类名称" width="150" />
        <el-table-column prop="amount" label="金额" width="150">
          <template #default="{ row }">
            ¥{{ row.amount.toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column label="占比" width="200">
          <template #default="{ row }">
            <el-progress
              :percentage="(row.amount / totalAmount * 100).toFixed(1)"
              :color="getRandomColor()"
            />
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted, onActivated, computed } from 'vue'
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { PieChart } from 'echarts/charts'
import {
  TitleComponent,
  TooltipComponent,
  LegendComponent
} from 'echarts/components'
import VChart from 'vue-echarts'
import api from '@/utils/api'
import { useThemeStore } from '@/stores/theme'
import { useRefreshStore } from '@/stores/refresh'

use([
  CanvasRenderer,
  PieChart,
  TitleComponent,
  TooltipComponent,
  LegendComponent
])

const selectedMonth = ref('')
const categoryStats = ref([])
const topCategories = ref([])
const themeStore = useThemeStore()
const refreshStore = useRefreshStore()

// 根据主题获取文字颜色
const getTextColor = () => themeStore.isDark ? '#e2e8f0' : '#333'
const getLegendColor = () => themeStore.isDark ? '#94a3b8' : '#666'
const getBorderColor = () => themeStore.isDark ? 'rgba(30, 41, 59, 0.85)' : '#fff'

const totalAmount = computed(() => {
  return categoryStats.value.reduce((sum, item) => sum + item.amount, 0)
})

const maxAmount = computed(() => {
  if (topCategories.value.length === 0) return 1
  return Math.max(...topCategories.value.map(item => item.amount))
})

const pieChartOption = computed(() => {
  const data = categoryStats.value.map(item => ({
    value: item.amount,
    name: item.name
  }))

  return {
    tooltip: {
      trigger: 'item',
      formatter: '{b}: ¥{c} ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 'left',
      textStyle: {
        color: getLegendColor()
      }
    },
    series: [
      {
        type: 'pie',
        radius: ['40%', '70%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 10,
          borderColor: getBorderColor(),
          borderWidth: 2
        },
        label: {
          show: true,
          formatter: '{b}\n¥{c}',
          color: getTextColor()
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 16,
            fontWeight: 'bold',
            color: getTextColor()
          }
        },
        data
      }
    ]
  }
})

const fetchData = async () => {
  const today = new Date()
  const year = selectedMonth.value ? selectedMonth.value.split('-')[0] : today.getFullYear()
  const month = selectedMonth.value ? selectedMonth.value.split('-')[1] : today.getMonth() + 1

  try {
    // 获取分类统计
    const statsResponse = await api.get('/analytics/category-stats', {
      params: { year, month }
    })
    categoryStats.value = statsResponse.data.stats

    // 获取Top 5
    const topResponse = await api.get('/analytics/top-categories', {
      params: { year, month }
    })
    topCategories.value = topResponse.data.topCategories
  } catch (error) {
    console.error('获取统计数据失败:', error)
  }
}

const getProgressColor = (index) => {
  const colors = ['#409EFF', '#67C23A', '#E6A23C', '#F56C6C', '#909399']
  return colors[index % colors.length]
}

const getRandomColor = () => {
  const colors = ['#409EFF', '#67C23A', '#E6A23C', '#F56C6C', '#909399', '#9C27B0', '#FF9800']
  return colors[Math.floor(Math.random() * colors.length)]
}

onMounted(() => {
  const today = new Date()
  selectedMonth.value = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`
  fetchData()
})

onActivated(() => {
  if (refreshStore.analytics) {
    fetchData()
    refreshStore.clearRefresh('analytics')
  }
})
</script>

<style scoped>
.analytics-page {
  padding: 20px;
}

.page-title {
  margin-bottom: 20px;
  color: var(--text-primary);
  font-weight: 700;
  font-size: 28px;
}

.month-selector-card {
  margin-bottom: 20px;
  background: var(--card-bg);
  border: 1px solid var(--glass-border);
}

/* 全局卡片样式 */
:deep(.el-card) {
  background: var(--card-bg);
  backdrop-filter: blur(20px) saturate(180%);
  -webkit-backdrop-filter: blur(20px) saturate(180%);
  border: 1px solid var(--glass-border);
  border-radius: 16px;
  box-shadow: 0 8px 32px var(--glass-shadow);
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

.top-categories {
  padding: 10px 0;
}

.top-category-item {
  display: flex;
  align-items: center;
  padding: 15px 0;
  border-bottom: 1px solid var(--divider-color);
}

.top-category-item:last-child {
  border-bottom: none;
}

.rank {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--accent-light);
  color: var(--accent-color);
  border-radius: 50%;
  font-weight: bold;
  margin-right: 15px;
}

.category-info {
  flex: 1;
  margin-right: 15px;
}

.category-name {
  margin-bottom: 8px;
  font-weight: 500;
  color: var(--text-primary);
}

.category-amount {
  font-size: 18px;
  font-weight: bold;
  color: var(--expense-color);
}

.category-list-card {
  margin-top: 20px;
}

/* 表格样式 */
:deep(.el-table) {
  background: transparent !important;
  color: var(--text-primary);
  --el-table-border-color: var(--divider-color);
}

:deep(.el-table th.el-table__cell) {
  background: var(--card-header-bg) !important;
  color: var(--text-primary);
  border-bottom: 1px solid var(--divider-color) !important;
}

:deep(.el-table tr) {
  background: transparent !important;
}

:deep(.el-table--enable-row-hover .el-table__body tr:hover > td.el-table__cell) {
  background: var(--accent-light) !important;
}

:deep(.el-table td.el-table__cell) {
  border-bottom: 1px solid var(--divider-color) !important;
  color: var(--text-primary);
}

:deep(.el-table__inner-wrapper::before),
:deep(.el-table--border::after),
:deep(.el-table--group::after) {
  background-color: var(--divider-color) !important;
}

:deep(.el-table--border .el-table__inner-wrapper::after) {
  background-color: var(--divider-color) !important;
}

.empty-state {
  text-align: center;
  color: var(--text-disabled);
  padding: 40px 0;
}

/* 日期选择器样式 */
:deep(.el-input__wrapper) {
  background: var(--card-bg);
  border: 1px solid var(--divider-color);
}

:deep(.el-input__inner) {
  color: var(--text-primary);
}
</style>
