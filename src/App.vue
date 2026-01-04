<template>
  <el-config-provider :locale="locale">
    <router-view />
  </el-config-provider>
</template>

<script setup>
import { ref } from 'vue'
import { ElConfigProvider } from 'element-plus'
// 引入 Element Plus 的中文语言包
import zhCn from 'element-plus/dist/locale/zh-cn.mjs'

const locale = ref(zhCn)
</script>

<style>
/* 全局样式：去除默认的白色边距，让页面撑满屏幕 */
html, body, #app {
  margin: 0;
  padding: 0;
  height: 100%;
}
</style>