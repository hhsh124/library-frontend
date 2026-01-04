<template>
  <div class="app-layout">
    <el-container>
      <el-aside width="220px" class="sidebar">
        <div class="logo">
          📚 智慧图书馆
        </div>

        <el-menu
            router
            :default-active="activePath"
            background-color="#304156"
            text-color="#bfcbd9"
            active-text-color="#409EFF"
            class="el-menu-vertical"
        >
          <el-menu-item index="/books">
            <el-icon><Reading /></el-icon>
            <span>图书大厅</span>
          </el-menu-item>

          <template v-if="isAdmin">
            <el-menu-item index="/users">
              <el-icon><User /></el-icon>
              <span>用户管理</span>
            </el-menu-item>
            <el-menu-item index="/overdue">
              <el-icon><Warning /></el-icon>
              <span>逾期管理</span>
            </el-menu-item>
          </template>

          <template v-else>
            <el-menu-item index="/borrow">
              <el-icon><List /></el-icon>
              <span>我的借阅</span>
            </el-menu-item>
          </template>

          <div style="margin-top: 20px; border-top: 1px solid #485460;"></div>

          <el-menu-item index="/messages">
            <el-icon><Bell /></el-icon>
            <span>消息中心</span>
          </el-menu-item>

          <el-menu-item index="/profile">
            <el-icon><Setting /></el-icon>
            <span>个人信息</span>
          </el-menu-item>

        </el-menu>
      </el-aside>

      <el-container>
        <el-header class="header">
          <div class="breadcrumb">
            当前位置：{{ routeName }}
          </div>
          <div class="user-info">
            <span class="user-badge">
              {{ isAdmin ? '管理员' : '普通读者' }}
            </span>
            <span class="username">欢迎您</span>
            <el-button type="danger" size="small" plain @click="logout">
              退出登录
            </el-button>
          </div>
        </el-header>

        <el-main class="main-content">
          <router-view />
        </el-main>
      </el-container>
    </el-container>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
// 引入所有需要的图标
import { Reading, User, List, Warning, Bell, Setting } from '@element-plus/icons-vue'

const router = useRouter()
const route = useRoute()

// 获取角色
const role = localStorage.getItem('userRole')
const isAdmin = computed(() => role === 'ADMIN')

// 当前激活的菜单
const activePath = computed(() => route.path)

// 显示当前页面标题
const routeName = computed(() => {
  const map = {
    '/books': '图书大厅',
    '/users': '用户管理',
    '/borrow': '我的借阅',
    '/overdue': '逾期监控',
    '/messages': '消息中心',
    '/profile': '个人信息'
  }
  return map[route.path] || '首页'
})

const logout = () => {
  localStorage.clear()
  router.push('/login')
}
</script>

<style scoped>
.app-layout { height: 100vh; width: 100vw; overflow: hidden; }
.sidebar { background-color: #304156; color: #fff; height: 100vh; display: flex; flex-direction: column; }
.logo { height: 60px; line-height: 60px; text-align: center; font-size: 20px; font-weight: bold; background-color: #2b3649; }
.el-menu-vertical { border-right: none; flex: 1; }
.header { background-color: #fff; border-bottom: 1px solid #e6e6e6; display: flex; justify-content: space-between; align-items: center; height: 60px; padding: 0 20px; }
.user-info { display: flex; align-items: center; gap: 15px; }
.user-badge { background-color: #ecf5ff; color: #409eff; border: 1px solid #d9ecff; padding: 2px 8px; border-radius: 4px; font-size: 12px; }
.main-content { background-color: #f0f2f5; padding: 20px; height: calc(100vh - 60px); overflow-y: auto; }
</style>