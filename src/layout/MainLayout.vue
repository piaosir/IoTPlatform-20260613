<template>
  <el-container class="main-layout">
    <el-aside width="218px" class="aside">
      <div class="logo" @click="$router.push('/overview')">
        <div class="logo-mark">
          <svg viewBox="0 0 36 36" width="26" height="26">
            <circle cx="18" cy="18" r="6.5" fill="#2563eb" />
            <ellipse cx="18" cy="18" rx="15" ry="6" fill="none" stroke="#5b8bf0" stroke-width="1.6" transform="rotate(-24 18 18)" />
            <circle cx="30.5" cy="12.5" r="2.2" fill="#38bdf8" />
          </svg>
        </div>
        <div class="logo-text">
          <div class="logo-name">物联网综合管理平台</div>
          <div class="logo-en">IoT Management Platform</div>
        </div>
      </div>

      <el-scrollbar class="menu-scroll">
        <el-menu :default-active="activeMenu" router class="aside-menu" :default-openeds="openeds">
          <el-menu-item index="/overview" class="screen-entry">
            <el-icon><DataBoard /></el-icon>
            <span>业务总览</span>
            <span class="screen-badge">大屏</span>
          </el-menu-item>

          <el-sub-menu index="thing">
            <template #title><el-icon><Box /></el-icon><span>物模型管理</span></template>
            <el-menu-item index="/thing-model/list">物模型管理</el-menu-item>
            <el-menu-item index="/thing-model/biz-type">业务类型管理</el-menu-item>
            <el-menu-item index="/thing-model/transform">报文格式转换</el-menu-item>
          </el-sub-menu>

          <el-sub-menu index="device">
            <template #title><el-icon><Cpu /></el-icon><span>设备管理</span></template>
            <el-menu-item index="/device/access">设备接入</el-menu-item>
            <el-menu-item index="/device/group">设备分组</el-menu-item>
            <el-menu-item index="/device/detail">设备详情</el-menu-item>
            <el-menu-item index="/device/control">远程控制</el-menu-item>
          </el-sub-menu>

          <el-sub-menu index="satellite">
            <template #title><el-icon><Position /></el-icon><span>卫星网络管理</span></template>
            <el-menu-item index="/satellite/service">卫星服务管理</el-menu-item>
            <el-menu-item index="/satellite/connection">连接状态管理</el-menu-item>
          </el-sub-menu>

          <el-sub-menu index="monitor">
            <template #title><el-icon><Bell /></el-icon><span>监控告警中心</span></template>
            <el-menu-item index="/monitor/status">状态监控</el-menu-item>
            <el-menu-item index="/monitor/alarm">告警记录</el-menu-item>
            <el-menu-item index="/monitor/rules">规则引擎</el-menu-item>
          </el-sub-menu>

          <el-menu-item index="/report">
            <el-icon><Histogram /></el-icon><span>统计报表</span>
          </el-menu-item>

          <el-sub-menu index="system">
            <template #title><el-icon><Setting /></el-icon><span>系统管理</span></template>
            <el-menu-item index="/system/role">角色权限管理</el-menu-item>
            <el-menu-item index="/system/setting">系统设置</el-menu-item>
            <el-menu-item index="/system/log">日志管理</el-menu-item>
            <el-menu-item index="/system/storage">数据存储</el-menu-item>
          </el-sub-menu>
        </el-menu>
      </el-scrollbar>
    </el-aside>

    <el-container>
      <el-header height="56px" class="header">
        <div class="crumb">
          <span class="crumb-group" v-if="route.meta.group">{{ route.meta.group }}</span>
          <el-icon v-if="route.meta.group" class="crumb-sep"><ArrowRight /></el-icon>
          <span class="crumb-title">{{ route.meta.title }}</span>
        </div>
        <div class="header-right">
          <el-button type="primary" plain size="small" @click="$router.push('/overview')">
            <el-icon style="margin-right: 4px"><FullScreen /></el-icon>业务总览大屏
          </el-button>
          <el-divider direction="vertical" />
          <span class="clock">{{ now }}</span>
          <el-divider direction="vertical" />
          <el-dropdown>
            <span class="user">
              <el-avatar :size="28" style="background: #2563eb; font-size: 13px">管</el-avatar>
              <span class="user-name">系统管理员</span>
              <el-icon><ArrowDown /></el-icon>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item>个人中心</el-dropdown-item>
                <el-dropdown-item divided>退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>

      <el-main class="main">
        <router-view v-slot="{ Component }">
          <transition name="fade-page" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { computed, ref, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const activeMenu = computed(() => route.meta.activeMenu || route.path)
const openeds = ['thing', 'device', 'satellite', 'monitor', 'system']

const now = ref('')
let timer = null
function tick() {
  const d = new Date()
  const p = (n) => String(n).padStart(2, '0')
  now.value = `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`
}
onMounted(() => {
  tick()
  timer = setInterval(tick, 1000)
})
onUnmounted(() => clearInterval(timer))
</script>

<style scoped>
.main-layout {
  height: 100vh;
}

.aside {
  background: #0d1730;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.logo {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 16px 16px 14px;
  cursor: pointer;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
}

.logo-mark {
  width: 38px;
  height: 38px;
  border-radius: 10px;
  background: rgba(59, 113, 246, 0.16);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.logo-name {
  color: #f1f5fd;
  font-size: 14.5px;
  font-weight: 600;
  letter-spacing: 0.5px;
  white-space: nowrap;
}

.logo-en {
  color: #5d6d92;
  font-size: 10px;
  margin-top: 1px;
  letter-spacing: 0.3px;
  white-space: nowrap;
}

.menu-scroll {
  flex: 1;
}

.aside-menu {
  border-right: none;
  background: transparent;
  --el-menu-bg-color: transparent;
  --el-menu-text-color: #aab6cf;
  --el-menu-hover-bg-color: rgba(82, 125, 235, 0.14);
  --el-menu-active-color: #ffffff;
  padding: 8px;
}

.aside-menu :deep(.el-menu-item),
.aside-menu :deep(.el-sub-menu__title) {
  height: 42px;
  line-height: 42px;
  border-radius: 8px;
  margin: 2px 0;
  font-size: 13.5px;
}

.aside-menu :deep(.el-sub-menu .el-menu-item) {
  height: 38px;
  line-height: 38px;
  padding-left: 46px !important;
  min-width: 0;
}

.aside-menu :deep(.el-menu-item.is-active) {
  background: linear-gradient(90deg, #2563eb, #3b76f5);
  color: #fff;
  box-shadow: 0 4px 12px rgba(37, 99, 235, 0.35);
}

.aside-menu :deep(.el-menu--inline) {
  background: rgba(0, 0, 0, 0.18);
  border-radius: 8px;
}

.screen-entry .screen-badge {
  margin-left: 8px;
  font-size: 10px;
  padding: 1px 6px;
  border-radius: 4px;
  background: rgba(56, 189, 248, 0.18);
  color: #7dd3fc;
  border: 1px solid rgba(56, 189, 248, 0.35);
  line-height: 16px;
}

.header {
  background: #fff;
  border-bottom: 1px solid var(--border-light);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
}

.crumb {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
}

.crumb-group {
  color: var(--text-secondary);
}

.crumb-sep {
  color: #c4ccd9;
  font-size: 12px;
}

.crumb-title {
  font-weight: 600;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 10px;
}

.clock {
  font-size: 12.5px;
  color: var(--text-secondary);
  font-variant-numeric: tabular-nums;
}

.user {
  display: flex;
  align-items: center;
  gap: 7px;
  cursor: pointer;
  font-size: 13px;
  color: var(--text-main);
  outline: none;
}

.main {
  background: var(--app-bg);
  padding: 0;
  overflow-y: auto;
}

.fade-page-enter-active,
.fade-page-leave-active {
  transition: opacity 0.18s ease, transform 0.18s ease;
}

.fade-page-enter-from {
  opacity: 0;
  transform: translateY(6px);
}

.fade-page-leave-to {
  opacity: 0;
}
</style>
