<template>
  <div class="finance-page">
    <h2 class="page-title">记账明细</h2>

    <!-- 记账表单 -->
    <RecordForm
      ref="recordFormRef"
      :categories="categories"
      :loading="adding"
      :initial-note="initialNote"
      @submit="handleAddRecord"
    />

    <!-- 分类管理 -->
    <CategoryManager
      :categories="categories"
      @add="handleAddCategory"
      @delete="handleDeleteCategory"
    />

    <!-- 记录列表 -->
    <RecordList
      :records="records"
      :categories="categories"
      :loading="loadingRecords"
      @filter="handleFilter"
      @edit="handleUpdateRecord"
      @delete="handleDeleteRecord"
    />
  </div>
</template>

<script setup>
import { ref, onMounted, onActivated } from 'vue'
import { useRoute } from 'vue-router'
import api from '@/utils/api'
import { ElMessage } from 'element-plus'
import { useLoading } from '@/composables'
import { RecordForm, CategoryManager, RecordList } from '@/components/finance'
import { useRefreshStore } from '@/stores/refresh'

const route = useRoute()
const refreshStore = useRefreshStore()

// 状态
const categories = ref([])
const records = ref([])
const initialNote = ref('')
const recordFormRef = ref(null)

// Loading 状态
const { loading: adding, execute: executeAdd } = useLoading()
const { loading: loadingRecords, execute: executeLoadRecords } = useLoading()

// 获取分类列表
const fetchCategories = async () => {
  try {
    const response = await api.get('/category')
    categories.value = response.data.categories
  } catch (error) {
    console.error('获取分类失败:', error)
  }
}

// 获取记录列表
const fetchRecords = async (month = '') => {
  await executeLoadRecords(async () => {
    const params = {}
    if (month) {
      const [year, m] = month.split('-')
      params.year = year
      params.month = m
    }
    const response = await api.get('/finance', { params })
    records.value = response.data.records
  })
}

// 添加记录
const handleAddRecord = async (formData) => {
  if (!formData.category_id || !formData.amount) {
    ElMessage.warning('请填写完整信息')
    return
  }

  await executeAdd(async () => {
    await api.post('/finance', formData)
    ElMessage.success('添加成功')
    recordFormRef.value?.resetForm()
    fetchRecords()
    // 触发仪表盘和统计刷新
    refreshStore.triggerRefresh(['dashboard', 'analytics'])
  })
}

// 月份筛选
const handleFilter = (month) => {
  fetchRecords(month)
}

// 更新记录
const handleUpdateRecord = async (data) => {
  try {
    await api.put(`/finance/${data.id}`, data)
    ElMessage.success('更新成功')
    fetchRecords()
    // 触发仪表盘和统计刷新
    refreshStore.triggerRefresh(['dashboard', 'analytics'])
  } catch (error) {
    console.error('更新记录失败:', error)
    ElMessage.error(error.response?.data?.message || '更新失败')
  }
}

// 删除记录
const handleDeleteRecord = async (row) => {
  try {
    await api.delete(`/finance/${row.id}`)
    ElMessage.success('删除成功')
    fetchRecords()
    // 触发仪表盘和统计刷新
    refreshStore.triggerRefresh(['dashboard', 'analytics'])
  } catch (error) {
    console.error('删除记录失败:', error)
  }
}

// 添加分类
const handleAddCategory = async (formData) => {
  try {
    await api.post('/category', formData)
    ElMessage.success('添加成功')
    fetchCategories()
  } catch (error) {
    console.error('添加分类失败:', error)
  }
}

// 删除分类
const handleDeleteCategory = async (cat) => {
  try {
    await api.delete(`/category/${cat.id}`)
    ElMessage.success('删除成功')
    fetchCategories()
  } catch (error) {
    console.error('删除分类失败:', error)
  }
}

onMounted(() => {
  fetchCategories()
  fetchRecords()
  
  // 检查是否有任务参数
  const taskParam = route.query.task
  if (taskParam) {
    initialNote.value = decodeURIComponent(taskParam)
  }
})

onActivated(() => {
  if (refreshStore.finance) {
    fetchCategories()
    fetchRecords()
    refreshStore.clearRefresh('finance')
  }

  // 检查是否有任务参数
  const taskParam = route.query.task
  if (taskParam) {
    initialNote.value = decodeURIComponent(taskParam)
  }
})
</script>

<style scoped>
.finance-page {
  padding: 20px;
}

.page-title {
  margin-bottom: 20px;
  color: var(--text-primary);
  font-weight: 700;
  font-size: 28px;
}
</style>
