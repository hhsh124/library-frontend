<template>
  <div style="padding: 20px;">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <span>📚 我的借阅记录</span>
        </div>
      </template>

      <el-table :data="tableData" border style="width: 100%" stripe>
        <el-table-column prop="book.title" label="书名" min-width="150" />
        <el-table-column prop="book.author" label="作者" width="120" />

        <el-table-column label="借阅期限" width="320">
          <template #default="scope">
            <div>借：{{ formatTime(scope.row.borrowDate) }}</div>
            <div v-if="!scope.row.returnDate" :style="{ color: isOverdue(scope.row.dueDate) ? 'red' : '#409EFF' }">
              应还：{{ formatTime(scope.row.dueDate) }}
              <span v-if="isOverdue(scope.row.dueDate)" style="font-weight:bold">(已逾期)</span>
            </div>
            <div v-else style="color: #67C23A">
              还：{{ formatTime(scope.row.returnDate) }}
            </div>
          </template>
        </el-table-column>

        <el-table-column label="状态" width="100">
          <template #default="scope">
            <el-tag :type="getTagType(scope.row)">
              {{ getStatusText(scope.row) }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column label="操作" width="200" fixed="right">
          <template #default="scope">
            <div v-if="!scope.row.returnDate">
              <el-button
                  type="primary"
                  size="small"
                  @click="handleReturn(scope.row.id)"
              >
                归还
              </el-button>

              <el-button
                  type="warning"
                  size="small"
                  @click="openRenewDialog(scope.row)"
              >
                续约
              </el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="renewDialogVisible" title="图书续约" width="400px" align-center>
      <div style="margin-bottom: 20px;">
        <p>您正在为 <strong>《{{ currentBookTitle }}》</strong> 办理续约。</p>
        <p>请选择续约时长：</p>
      </div>

      <el-radio-group v-model="renewDays" size="large">
        <el-radio-button :label="3">3天</el-radio-button>
        <el-radio-button :label="5">5天</el-radio-button>
        <el-radio-button :label="7">7天</el-radio-button>
        <el-radio-button :label="15">15天</el-radio-button>
      </el-radio-group>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="renewDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitRenew">确定续约</el-button>
        </span>
      </template>
    </el-dialog>

  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getMyBorrowRecords, returnBook, renewBook } from '@/api/borrow'

const tableData = ref([])

// --- 续约相关数据 ---
const renewDialogVisible = ref(false)
const renewDays = ref(3)
const currentRecordId = ref(null)
const currentBookTitle = ref('')

// 加载记录
const loadRecords = async () => {
  const userId = localStorage.getItem('userId')
  if (!userId) return

  try {
    const res = await getMyBorrowRecords(userId)
    tableData.value = res.data
  } catch (error) {
    ElMessage.error('获取记录失败')
  }
}

// 还书逻辑
const handleReturn = (recordId) => {
  ElMessageBox.confirm('确定要归还这本书吗？', '提示', { type: 'success' })
      .then(async () => {
        try {
          await returnBook(recordId)
          ElMessage.success('归还成功！')
          loadRecords()
        } catch (error) {
          ElMessage.error(error.response?.data?.message || '归还失败')
        }
      })
}

// --- 续约逻辑 ---

const openRenewDialog = (row) => {
  if (isOverdue(row.dueDate)) {
    ElMessage.warning('该书已逾期，无法续约，请尽快归还！')
    return
  }

  currentRecordId.value = row.id
  currentBookTitle.value = row.book.title
  renewDays.value = 3
  renewDialogVisible.value = true
}

const submitRenew = async () => {
  try {
    await renewBook({
      recordId: currentRecordId.value,
      days: renewDays.value
    })

    ElMessage.success(`成功续约 ${renewDays.value} 天！`)
    renewDialogVisible.value = false
    loadRecords()
  } catch (error) {
    ElMessage.error(error.response?.data?.message || '续约失败')
  }
}

// --- 辅助函数 ---

const formatTime = (timeStr) => {
  if (!timeStr) return ''
  return timeStr.replace('T', ' ').substring(0, 16)
}

const isOverdue = (dueDate) => {
  if (!dueDate) return false
  return new Date() > new Date(dueDate)
}

const getStatusText = (row) => {
  if (row.returnDate) return '已归还'
  if (isOverdue(row.dueDate)) return '已逾期'
  return '借阅中'
}

const getTagType = (row) => {
  if (row.returnDate) return 'success'
  if (isOverdue(row.dueDate)) return 'danger'
  return 'primary'
}

onMounted(() => {
  loadRecords()
})
</script>

<style scoped>
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>