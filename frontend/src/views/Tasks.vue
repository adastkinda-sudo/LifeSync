<template>
  <div class="tasks-page">
    <h2 class="page-title">事务管理</h2>

    <!-- 添加任务表单 -->
    <TaskForm
      ref="taskFormRef"
      :loading="adding"
      @submit="handleAddTask"
    />

    <!-- 任务列表 -->
    <TaskList
      :tasks="tasks"
      :loading="loadingTasks"
      @toggle="handleToggleTask"
      @edit="handleUpdateTask"
      @delete="handleDeleteTask"
    />
  </div>
</template>

<script setup>
import { ref, onMounted, onActivated } from 'vue'
import { useRouter } from 'vue-router'
import api from '@/utils/api'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useLoading } from '@/composables'
import { TaskForm, TaskList } from '@/components/tasks'
import { useRefreshStore } from '@/stores/refresh'

const router = useRouter()
const refreshStore = useRefreshStore()

// 状态
const tasks = ref([])
const taskFormRef = ref(null)

// Loading 状态
const { loading: adding, execute: executeAdd } = useLoading()
const { loading: loadingTasks, execute: executeLoadTasks } = useLoading()

// 获取任务列表
const fetchTasks = async () => {
  await executeLoadTasks(async () => {
    const response = await api.get('/task')
    tasks.value = response.data.tasks
  })
}

// 添加任务
const handleAddTask = async (formData) => {
  if (!formData.title.trim()) {
    ElMessage.warning('请输入任务标题')
    return
  }

  await executeAdd(async () => {
    await api.post('/task', formData)
    ElMessage.success('添加成功')
    taskFormRef.value?.resetForm()
    fetchTasks()
    // 触发主页刷新（任务数变化）
    refreshStore.triggerRefresh(['dashboard'])
  })
}

// 切换任务状态
const handleToggleTask = async (task) => {
  try {
    const newStatus = task.status === 1 ? 0 : 1
    await api.put(`/task/${task.id}`, { status: newStatus })
    
    // 触发主页刷新（任务数变化）
    refreshStore.triggerRefresh(['dashboard'])

    if (newStatus === 1) {
      // 任务完成，询问是否记录支出
      try {
        await ElMessageBox.confirm(
          '任务已完成！是否需要为此任务记录一笔支出？',
          '提示',
          {
            confirmButtonText: '记录支出',
            cancelButtonText: '取消',
            type: 'success'
          }
        )
        
        // 用户点击了"记录支出"，跳转到财务页面
        router.push({
          path: '/finance',
          query: { task: task.title }
        })
      } catch {
        // 用户点击了"取消"，不做任何操作
      }
    }
    
    fetchTasks()
  } catch (error) {
    console.error('更新任务状态失败:', error)
  }
}

// 更新任务
const handleUpdateTask = async (data) => {
  try {
    const { id, ...updateData } = data
    await api.put(`/task/${id}`, updateData)
    ElMessage.success('更新成功')
    fetchTasks()
    // 触发主页刷新 (可能会修改deadline等, 主页也会显示)
    refreshStore.triggerRefresh(['dashboard'])
  } catch (error) {
    console.error('更新任务失败:', error)
  }
}

// 删除任务
const handleDeleteTask = async (task) => {
  try {
    await api.delete(`/task/${task.id}`)
    ElMessage.success('删除成功')
    fetchTasks()
    // 触发主页刷新
    refreshStore.triggerRefresh(['dashboard'])
  } catch (error) {
    console.error('删除任务失败:', error)
  }
}

onMounted(() => {
  fetchTasks()
})

onActivated(() => {
  if (refreshStore.tasks) {
    fetchTasks()
    refreshStore.clearRefresh('tasks')
  }
})
</script>

<style scoped>
.tasks-page {
  padding: 20px;
}

.page-title {
  margin-bottom: 20px;
  color: var(--text-primary);
  font-weight: 700;
  font-size: 28px;
}
</style>
