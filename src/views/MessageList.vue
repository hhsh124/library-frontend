<template>
  <div style="padding: 20px;">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <span>🔔 我的消息通知</span>
        </div>
      </template>

      <el-timeline style="margin-top: 20px;">
        <el-timeline-item
            v-for="msg in messages"
            :key="msg.id"
            :timestamp="formatTime(msg.createTime)"
            placement="top"
            :type="msg.isRead ? 'info' : 'primary'"
        >
          <el-card class="msg-card">
            <div class="msg-content-wrapper">
              <div class="msg-text">
                <h4>{{ msg.content }}</h4>
              </div>

              <div class="msg-action">
                <el-popconfirm
                    title="确定要删除这条消息吗？"
                    @confirm="handleDelete(msg.id)"
                    confirm-button-text="删除"
                    cancel-button-text="取消"
                >
                  <template #reference>
                    <el-button type="danger" link :icon="Delete" circle />
                  </template>
                </el-popconfirm>
              </div>
            </div>
          </el-card>
        </el-timeline-item>
        <el-empty v-if="messages.length === 0" description="暂无消息" />
      </el-timeline>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
// 👇 引入 API 和 图标
import { getMyMessages, deleteMessage } from '@/api/message'
import { Delete } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

const messages = ref([])

const loadMessages = async () => {
  const userId = localStorage.getItem('userId')
  if(!userId) return
  const res = await getMyMessages(userId)
  messages.value = res.data
}

// 👇👇👇 处理删除逻辑
const handleDelete = async (id) => {
  try {
    await deleteMessage(id)
    ElMessage.success('删除成功')
    loadMessages() // 删除后刷新列表
  } catch (error) {
    ElMessage.error('删除失败')
  }
}

const formatTime = (time) => {
  return time ? time.replace('T', ' ').substring(0, 19) : ''
}

onMounted(() => {
  loadMessages()
})
</script>

<style scoped>
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

/* 👇 新增样式 */
.msg-content-wrapper {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.msg-text {
  flex: 1; /* 文字占据剩余空间 */
  margin-right: 20px;
}

.msg-card:hover {
  box-shadow: 0 2px 12px 0 rgba(0,0,0,.1); /* 鼠标悬停微微浮起效果 */
}
</style>