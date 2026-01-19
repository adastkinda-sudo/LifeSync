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
import { ref, onMounted, computed } from 'vue'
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
      left: 'left'
    },
    series: [
      {
        type: 'pie',
        radius: ['40%', '70%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 10,
          borderColor: '#fff',
          borderWidth: 2
        },
        label: {
          show: true,
          formatter: '{b}\n¥{c}'
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 16,
            fontWeight: 'bold'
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
</script>

<style scoped>
.analytics-page {
  padding: 20px;
}

.page-title {
  margin-bottom: 20px;
  color: #333;
}

.month-selector-card {
  margin-bottom: 20px;
}

.top-categories {
  padding: 10px 0;
}

.top-category-item {
  display: flex;
  align-items: center;
  padding: 15px 0;
  border-bottom: 1px solid #f0f0f0;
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
  background: #f5f7fa;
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
}

.category-amount {
  font-size: 18px;
  font-weight: bold;
  color: #f56c6c;
}

.category-list-card {
  margin-top: 20px;
}

.empty-state {
  text-align: center;
  color: #999;
  padding: 40px 0;
}
</style>
