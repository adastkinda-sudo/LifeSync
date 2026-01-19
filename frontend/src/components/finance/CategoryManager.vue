<template>
  <el-card class="category-card">
    <template #header>
      <div class="card-header">
        <span>分类管理</span>
        <el-button type="primary" size="small" @click="showDialog = true">
          添加分类
        </el-button>
      </div>
    </template>
    <el-tag
      v-for="cat in categories"
      :key="cat.id"
      :type="cat.type === 1 ? 'danger' : 'success'"
      style="margin: 5px"
      closable
      @close="handleDelete(cat)"
      :disable-transitions="false"
    >
      {{ cat.name }}
    </el-tag>
  </el-card>

  <!-- 添加分类对话框 -->
  <el-dialog v-model="showDialog" title="添加分类" width="400px">
    <el-form :model="form" label-width="80px">
      <el-form-item label="分类名称">
        <el-input v-model="form.name" placeholder="请输入分类名称" />
      </el-form-item>
      <el-form-item label="类型">
        <el-radio-group v-model="form.type">
          <el-radio :label="1">支出</el-radio>
          <el-radio :label="2">收入</el-radio>
        </el-radio-group>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="showDialog = false">取消</el-button>
      <el-button type="primary" @click="handleAdd">确定</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import { useConfirmDialog } from '@/composables'

const props = defineProps({
  categories: {
    type: Array,
    default: () => []
  }
})

const emit = defineEmits(['add', 'delete'])

const { confirmDelete } = useConfirmDialog()

const showDialog = ref(false)
const form = reactive({
  name: '',
  type: 1
})

const handleAdd = () => {
  if (!form.name.trim()) {
    ElMessage.warning('请输入分类名称')
    return
  }
  emit('add', { ...form })
  showDialog.value = false
  form.name = ''
}

const handleDelete = async (cat) => {
  if (cat.user_id === 0) {
    ElMessage.warning('不能删除系统默认分类')
    return
  }
  
  const confirmed = await confirmDelete('这个分类')
  if (confirmed) {
    emit('delete', cat)
  }
}
</script>

<style scoped>
.category-card {
  margin-bottom: 20px;
  background: var(--card-bg);
  border: 1px solid var(--glass-border);
  border-radius: 16px;
  backdrop-filter: blur(20px) saturate(180%);
  -webkit-backdrop-filter: blur(20px) saturate(180%);
}

:deep(.el-card__header) {
  border-bottom: 1px solid var(--divider-color);
  background: var(--card-header-bg);
  color: var(--text-primary);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: var(--text-primary);
}
</style>
