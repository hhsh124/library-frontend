<template>
  <div style="padding: 20px;">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <span style="font-weight: bold; color: #F56C6C">⚠️ 逾期图书监控</span>
          <el-button type="primary" icon="Refresh" @click="loadData">刷新数据</el-button>
        </div>
      </template>

      <el-alert
          v-if="tableData.length > 0"
          :title="`当前共有 ${tableData.length} 条逾期记录，请及时处理！`"
          type="error"
          show-icon
          style="margin-bottom: 20px;"
      />
      <el-alert
          v-else
          title="太棒了！当前没有任何逾期记录。"
          type="success"
          show-icon
          style="margin-bottom: 20px;"
      />

      <el-table :data="tableData" border stripe style="width: 100%">
        <el-table-column prop="book.title" label="逾期图书" min-width="150" />
        <el-table-column prop="user.name" label="借阅人" width="120">
          <template #default="scope">
            {{ scope.row.user.name }} ({{ scope.row.user.username }})
          </template>
        </el-table-column>
        <el-table-column prop="user.username" label="联系方式" width="120" />

        <el-table-column label="借出 / 应还" width="220">
          <template #default="scope">
            <div>借：{{ formatDate(scope.row.borrowDate) }}</div>
            <div style="color: #F56C6C">还：{{ formatDate(scope.row.dueDate) }}</div>
          </template>
        </el-table-column>

        <el-table-column label="逾期天数" width="120">
          <template #default="scope">
            <el-tag type="danger" effect="dark" style="font-weight: bold">
              {{ calculateOverdueDays(scope.row.dueDate) }} 天
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column label="操作" width="150">
          <template #default="scope">
            <el-button type="warning" size="small" @click="handleNotify(scope.row)">
              <el-icon><Bell /></el-icon> 发送催还
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Bell, Refresh } from '@element-plus/icons-vue'
import { getOverdueRecords } from '@/api/borrow'
import { sendMessage } from '@/api/message' // 👈 引入消息发送接口

const tableData = ref([])

const loadData = async () => {
  try {
    const res = await getOverdueRecords()
    tableData.value = res.data
  } catch (error) {
    ElMessage.error('获取逾期数据失败')
  }
}

// 计算逾期天数
const calculateOverdueDays = (dueDate) => {
  if (!dueDate) return 0
  const due = new Date(dueDate)
  const now = new Date()
  const diffTime = Math.abs(now - due)
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  return diffDays
}

const formatDate = (dateStr) => {
  if (!dateStr) return '-'
  return dateStr.split('T')[0]
}

// 👇 真实发送催还消息
const handleNotify = async (row) => {
  try {
    const msgContent = `【催还提醒】您借阅的图书《${row.book.title}》已逾期 ${calculateOverdueDays(row.dueDate)} 天，请尽快归还！`

    await sendMessage({
      userId: row.user.id,
      content: msgContent
    })

    ElMessage.success(`已向用户 ${row.user.name} 发送催还消息！`)
  } catch (error) {
    ElMessage.error('发送失败')
  }
}

onMounted(() => {
  loadData()
})
</script>

<style scoped>
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>