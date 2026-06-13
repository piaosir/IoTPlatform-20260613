import { createRouter, createWebHashHistory } from 'vue-router'

const routes = [
  { path: '/', redirect: '/overview' },
  {
    path: '/overview',
    name: 'Overview',
    component: () => import('../views/overview/OverviewScreen.vue'),
    meta: { title: '业务总览', layout: 'screen' }
  },
  {
    path: '/thing-model/list',
    component: () => import('../views/thingModel/ThingModelList.vue'),
    meta: { title: '物模型管理', group: '物模型管理' }
  },
  {
    path: '/thing-model/detail/:id',
    component: () => import('../views/thingModel/ThingModelDetail.vue'),
    meta: { title: '物模型详情', group: '物模型管理', activeMenu: '/thing-model/list' }
  },
  {
    path: '/thing-model/biz-type',
    component: () => import('../views/thingModel/BizTypeManage.vue'),
    meta: { title: '业务类型管理', group: '物模型管理' }
  },
  {
    path: '/thing-model/transform',
    component: () => import('../views/thingModel/MessageTransform.vue'),
    meta: { title: '报文格式转换', group: '物模型管理' }
  },
  {
    path: '/device/access',
    component: () => import('../views/device/DeviceAccess.vue'),
    meta: { title: '设备接入', group: '设备管理' }
  },
  {
    path: '/device/group',
    component: () => import('../views/device/DeviceGroup.vue'),
    meta: { title: '设备分组', group: '设备管理' }
  },
  {
    path: '/device/detail',
    component: () => import('../views/device/DeviceDetail.vue'),
    meta: { title: '设备详情', group: '设备管理' }
  },
  {
    path: '/device/control',
    component: () => import('../views/device/RemoteControl.vue'),
    meta: { title: '远程控制', group: '设备管理' }
  },
  {
    path: '/satellite/service',
    component: () => import('../views/satellite/SatelliteService.vue'),
    meta: { title: '卫星服务管理', group: '卫星网络管理' }
  },
  {
    path: '/satellite/connection',
    component: () => import('../views/satellite/ConnectionStatus.vue'),
    meta: { title: '连接状态管理', group: '卫星网络管理' }
  },
  {
    path: '/monitor/status',
    component: () => import('../views/monitor/StatusMonitor.vue'),
    meta: { title: '状态监控', group: '监控告警中心' }
  },
  {
    path: '/monitor/alarm',
    component: () => import('../views/monitor/AlarmRecords.vue'),
    meta: { title: '告警记录', group: '监控告警中心' }
  },
  {
    path: '/monitor/rules',
    component: () => import('../views/monitor/RuleEngine.vue'),
    meta: { title: '规则引擎', group: '监控告警中心' }
  },
  {
    path: '/report',
    component: () => import('../views/report/OperationReport.vue'),
    meta: { title: '统计报表', group: '统计报表' }
  },
  {
    // 远程升级已纳入设备管理—远程控制子功能
    path: '/upgrade',
    redirect: '/device/control?tab=upgrade'
  },
  {
    path: '/system/role',
    component: () => import('../views/system/RoleManage.vue'),
    meta: { title: '角色权限管理', group: '系统管理' }
  },
  {
    path: '/system/setting',
    component: () => import('../views/system/SystemSetting.vue'),
    meta: { title: '系统设置', group: '系统管理' }
  },
  {
    path: '/system/log',
    component: () => import('../views/system/LogManage.vue'),
    meta: { title: '日志管理', group: '系统管理' }
  },
  {
    path: '/system/storage',
    component: () => import('../views/system/DataStorage.vue'),
    meta: { title: '数据存储', group: '系统管理' }
  }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes
})

router.afterEach((to) => {
  document.title = to.meta.title ? `${to.meta.title} · 物联网综合管理平台` : '物联网综合管理平台'
})

export default router
