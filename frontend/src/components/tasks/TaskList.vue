<template>
  <el-card>
    <template #header>
      <div class="card-header">
        <span>待办事项</span>
        <el-radio-group v-model="filterStatus" size="small" @change="handleFilterChange">
          <el-radio-button :label="undefined">全部</el-radio-button>
          <el-radio-button :label="0">未完成</el-radio-button>
          <el-radio-button :label="1">已完成</el-radio-button>
        </el-radio-group>
      </div>
    </template>

    <!-- Loading 状态 -->
    <el-skeleton v-if="loading" :rows="4" animated />

    <!-- 空状态 -->
    <EmptyState v-else-if="filteredTasks.length === 0" icon="✅" text="暂无待办事项" />

    <!-- 任务列表 -->
    <div v-else>
      <div
        v-for="task in filteredTasks"
        :key="task.id"
        class="task-item"
        :class="{ completed: task.status === 1 }"
      >
        <el-checkbox
          :model-value="task.status === 1"
          @change="handleToggle(task)"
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
          <el-button type="text" @click="handleEdit(task)">编辑</el-button>
          <el-button type="text" style="color: #f56c6c" @click="handleDelete(task)">删除</el-button>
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
      <el-button type="primary" @click="handleUpdate">确定</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { Clock } from '@element-plus/icons-vue'
import { useFormat, useConfirmDialog } from '@/composables'
import { EmptyState } from '@/components/common'

const props = defineProps({
  tasks: {
    type: Array,
    default: () => []
  },
  loading: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['toggle', 'edit', 'delete', 'filter'])

const { formatDateTime } = useFormat()
const { confirmDelete } = useConfirmDialog()

const filterStatus = ref(undefined)
const showEditDialog = ref(false)
const editingTaskId = ref(null)

const editForm = reactive({
  title: '',
  deadline: null,
  priority: 0,
  status: 0
})

const filteredTasks = computed(() => {
  if (filterStatus.value === undefined) {
    return props.tasks
  }
  return props.tasks.filter(task => task.status === filterStatus.value)
})

const handleFilterChange = () => {
  emit('filter', filterStatus.value)
}

const handleToggle = (task) => {
  emit('toggle', task)
}

const handleEdit = (task) => {
  editingTaskId.value = task.id
  editForm.title = task.title
  editForm.deadline = task.deadline
  editForm.priority = task.priority
  editForm.status = task.status
  showEditDialog.value = true
}

const handleUpdate = () => {
  // 格式化日期确保后端可以识别 (YYYY-MM-DD HH:mm:ss)
  let formattedDeadline = editForm.deadline
  if (formattedDeadline && (formattedDeadline.includes('T') || formattedDeadline.includes('Z'))) {
    const date = new Date(formattedDeadline)
    const pad = (n) => n.toString().padStart(2, '0')
    formattedDeadline = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
  }

  const payload = {
    id: editingTaskId.value,
    ...editForm,
    deadline: formattedDeadline,
    priority: parseInt(editForm.priority),
    status: parseInt(editForm.status)
  }
  // console.log('Update payload:', payload)
  emit('edit', payload)
  showEditDialog.value = false
}

const handleDelete = async (task) => {
  const confirmed = await confirmDelete('这个任务')
  if (confirmed) {
    emit('delete', task)
  }
}
</script>

<style scoped>
/* 卡片样式 */
:deep(.el-card) {
  background: var(--card-bg) !important;
  border: 1px solid var(--glass-border) !important;
  border-radius: 16px;
  backdrop-filter: blur(20px) saturate(180%);
  -webkit-backdrop-filter: blur(20px) saturate(180%);
}

:deep(.el-card__header) {
  border-bottom: 1px solid var(--divider-color);
  background: var(--card-header-bg);
  color: var(--text-primary);
}

:deep(.el-card__body) {
  background: transparent !important;
  color: var(--text-primary);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: var(--text-primary);
}

/* 单选按钮组 */
:deep(.el-radio-button__inner) {
  background: var(--card-bg);
  border-color: var(--divider-color);
  color: var(--text-secondary);
}

:deep(.el-radio-button__original-radio:checked + .el-radio-button__inner) {
  background: var(--accent-color);
  border-color: var(--accent-color);
  color: white;
}

.task-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 15px;
  border-bottom: 1px solid var(--divider-color);
  transition: background-color 0.3s;
}

.task-item:hover {
  background-color: var(--accent-light);
}

.task-item.completed {
  opacity: 0.6;
}

.task-title {
  font-size: 16px;
  margin-left: 10px;
  color: var(--text-primary);
}

:deep(.el-checkbox__label) {
  color: var(--text-primary);
}

.task-item.completed .task-title {
  text-decoration: line-through;
  color: var(--text-disabled);
}

.task-meta {
  display: flex;
  align-items: center;
  flex: 1;
  margin-left: 20px;
}

.task-deadline {
  color: var(--text-muted);
  font-size: 14px;
  display: flex;
  align-items: center;
  gap: 5px;
}

.task-actions {
  margin-left: 20px;
}

.task-actions :deep(.el-button) {
  color: var(--text-secondary);
}

.task-actions :deep(.el-button:hover) {
  color: var(--accent-color);
}
</style>
