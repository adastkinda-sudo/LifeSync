<template>
  <div class="page-skeleton">
    <!-- 页面标题骨架 -->
    <el-skeleton :rows="0" animated style="margin-bottom: 20px;">
      <template #template>
        <el-skeleton-item variant="h1" style="width: 150px; height: 28px;" />
      </template>
    </el-skeleton>

    <!-- 卡片骨架 -->
    <el-card v-for="n in cards" :key="n" style="margin-bottom: 20px;">
      <el-skeleton :rows="rows" animated />
    </el-card>
  </div>
</template>

<script setup>
defineProps({
  cards: {
    type: Number,
    default: 2
  },
  rows: {
    type: Number,
    default: 4
  }
})
</script>

<style scoped>
.page-skeleton {
  padding: 20px;
}
</style>
