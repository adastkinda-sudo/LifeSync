<template>
  <div class="tasks-page">
    <h2 class="page-title">事务管理</h2>

    <!-- 添加任务 -->
    <el-card class="add-task-card">
      <el-form :model="taskForm" :inline="true" size="default">
        <el-form-item label="任务标题">
          <el-input
            v-model="taskForm.title"
            placeholder="请输入任务标题"
            style="width: 300px"
          />
        </el-form-item>
        <el-form-item label="截止日期">
          <el-date-picker
            v-model="taskForm.deadline"
            type="datetime"
            placeholder="选择截止日期"
            format="YYYY-MM-DD HH:mm"
            value-format="YYYY-MM-DD HH:mm:ss"
          />
        </el-form-item>
        <el-form-item label="重要程度">
          <el-select v-model="taskForm.priority" placeholder="选择重要程度" style="width: 120px">
            <el-option label="普通" :value="0" />
            <el-option label="重要" :value="1" />
            <el-option label="紧急" :value="2" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleAddTask" :loading="adding">
            添加任务
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 任务列表 -->
    <el-card>
      <template #header>
        <div class="card-header">
          <span>待办事项</span>
          <el-radio-group v-model="filterStatus" size="small">
            <el-radio-button :label="undefined">全部</el-radio-button>
            <el-radio-button :label="0">未完成</el-radio-button>
            <el-radio-button :label="1">已完成</el-radio-button>
          </el-radio-group>
        </div>
      </template>

      <div v-if="filteredTasks.length === 0" class="empty-state">
        暂无待办事项
      </div>

      <div v-else>
        <div
          v-for="task in filteredTasks"
          :key="task.id"
          class="task-item"
          :class="{ completed: task.status === 1 }"
        >
          <el-checkbox
            :model-value="task.status === 1"
            @change="handleToggleTask(task)"
          >
            <span class="task-title">{{ task.title }}</span>
          </el-checkbox>
          <div class="task-meta">
            <el-tag
              v-if="task.priority === 1"
              type="warning"
              size="small"
              style="margin-right: 10px"
            >
              重要
            </el-tag>
            <el-tag
              v-if="task.priority === 2"
              type="danger"
              size="small"
              style="margin-right: 10px"
            >
              紧急
            </el-tag>
            <span v-if="task.deadline" class="task-deadline">
              <el-icon><Clock /></el-icon>
              {{ formatDateTime(task.deadline) }}
            </span>
          </div>
          <div class="task-actions">
            <el-button type="text" @click="handleEditTask(task)">编辑</el-button>
            <el-button type="text" danger @click="handleDeleteTask(task)">删除</el-button>
          </div>
        </div>
      </div>
    </el-card>

    <!-- 编辑任务对话框 -->
    <el-dialog v-model="showEditDialog" title="编辑任务" width="500px">
      <el-form :model="editForm" label-width="100px">
        <el-form-item label="任务标题">
          <el-input v-model="editForm.title" />
        </el-form-item>
        <el-form-item label="截止日期">
          <el-date-picker
            v-model="editForm.deadline"
            type="datetime"
            format="YYYY-MM-DD HH:mm"
            value-format="YYYY-MM-DD HH:mm:ss"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="重要程度">
          <el-select v-model="editForm.priority" style="width: 100%">
            <el-option label="普通" :value="0" />
            <el-option label="重要" :value="1" />
            <el-option label="紧急" :value="2" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="editForm.status">
            <el-radio :label="0">未完成</el-radio>
            <el-radio :label="1">已完成</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showEditDialog = false">取消</el-button>
        <el-button type="primary" @click="handleUpdateTask">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import api from '@/utils/api'
import { ElMessage, ElMessageBox } from 'element-plus'

const router = useRouter()
const tasks = ref([])
const filterStatus = ref(undefined)
const adding = ref(false)
const showEditDialog = ref(false)
const editingTaskId = ref(null)

const taskForm = reactive({
  title: '',
  deadline: null,
  priority: 0
})

const editForm = reactive({
  title: '',
  deadline: null,
  priority: 0,
  status: 0
})

const filteredTasks = computed(() => {
  if (filterStatus.value === undefined) {
    return tasks.value
  }
  return tasks.value.filter(task => task.status === filterStatus.value)
})

const fetchTasks = async () => {
  try {
    const response = await api.get('/task')
    tasks.value = response.data.tasks
  } catch (error) {
    console.error('获取任务失败:', error)
  }
}

const handleAddTask = async () => {
  if (!taskForm.title.trim()) {
    ElMessage.warning('请输入任务标题')
    return
  }

  adding.value = true
  try {
    await api.post('/task', taskForm)
    ElMessage.success('添加成功')
    taskForm.title = ''
    taskForm.deadline = null
    taskForm.priority = 0
    fetchTasks()
  } catch (error) {
    console.error('添加任务失败:', error)
  } finally {
    adding.value = false
  }
}

const handleToggleTask = async (task) => {
  try {
    const newStatus = task.status === 1 ? 0 : 1
    await api.put(`/task/${task.id}`, { status: newStatus })
    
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
      } catch (error) {
        // 用户点击了"取消"，不做任何操作
        console.log('用户取消了记录支出')
      }
    }
    
    fetchTasks()
  } catch (error) {
    console.error('更新任务状态失败:', error)
  }
}

const handleEditTask = (task) => {
  editingTaskId.value = task.id
  editForm.title = task.title
  editForm.deadline = task.deadline
  editForm.priority = task.priority
  editForm.status = task.status
  showEditDialog.value = true
}

const handleUpdateTask = async () => {
  try {
    await api.put(`/task/${editingTaskId.value}`, editForm)
    ElMessage.success('更新成功')
    showEditDialog.value = false
    fetchTasks()
  } catch (error) {
    console.error('更新任务失败:', error)
  }
}

const handleDeleteTask = async (task) => {
  try {
    await ElMessageBox.confirm('确定要删除这个任务吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await api.delete(`/task/${task.id}`)
    ElMessage.success('删除成功')
    fetchTasks()
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除任务失败:', error)
    }
  }
}

const formatDateTime = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
}

onMounted(() => {
  fetchTasks()
})
</script>

<style scoped>
.tasks-page {
  padding: 20px;
}

.page-title {
  margin-bottom: 20px;
  color: #333;
}

.add-task-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.task-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 15px;
  border-bottom: 1px solid #f0f0f0;
  transition: background-color 0.3s;
}

.task-item:hover {
  background-color: #f5f7fa;
}

.task-item.completed {
  opacity: 0.6;
}

.task-title {
  font-size: 16px;
  margin-left: 10px;
}

.task-item.completed .task-title {
  text-decoration: line-through;
}

.task-meta {
  display: flex;
  align-items: center;
  flex: 1;
  margin-left: 20px;
}

.task-deadline {
  color: #999;
  font-size: 14px;
  display: flex;
  align-items: center;
  gap: 5px;
}

.task-actions {
  margin-left: 20px;
}

.empty-state {
  text-align: center;
  color: #999;
  padding: 40px 0;
}
</style>
