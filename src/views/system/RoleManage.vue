<template>
  <div class="page">
    <div class="page-header">
      <div>
        <div class="page-title">角色权限管理</div>
        <div class="page-sub">管理平台角色及功能模块访问权限</div>
      </div>
      <el-button type="primary" @click="addRole"><el-icon style="margin-right: 4px"><Plus /></el-icon>新建角色</el-button>
    </div>

    <el-row :gutter="16">
      <el-col :span="9">
        <div class="card" style="min-height: 540px">
          <div class="card-title">角色列表</div>
          <div v-for="r in roles" :key="r.id" class="role-item" :class="{ active: activeRole === r.id }" @click="activeRole = r.id">
            <div class="role-avatar" :style="{ background: r.color + '1a', color: r.color }"><el-icon size="17"><UserFilled /></el-icon></div>
            <div style="flex: 1">
              <div class="role-name">{{ r.name }}</div>
              <div class="role-desc">{{ r.desc }}</div>
            </div>
            <el-tag size="small" type="info" effect="plain">{{ r.users }} 人</el-tag>
          </div>
        </div>
      </el-col>
      <el-col :span="15">
        <div class="card" style="min-height: 540px">
          <div class="card-title" style="display: flex; justify-content: space-between">
            <span>权限配置 —— {{ current?.name }}</span>
            <el-button type="primary" size="small" @click="save">保存权限</el-button>
          </div>
          <el-table :data="modules" stripe>
            <el-table-column prop="name" label="功能模块" min-width="150" />
            <el-table-column label="查看" width="86" align="center">
              <template #default="{ row }"><el-checkbox v-model="row.view" /></template>
            </el-table-column>
            <el-table-column label="编辑" width="86" align="center">
              <template #default="{ row }"><el-checkbox v-model="row.edit" :disabled="!row.view" /></template>
            </el-table-column>
            <el-table-column label="控制 / 下发" width="100" align="center">
              <template #default="{ row }"><el-checkbox v-model="row.control" :disabled="!row.view || !row.controllable" /></template>
            </el-table-column>
            <el-table-column label="说明" min-width="170">
              <template #default="{ row }"><span style="font-size: 12px; color: var(--text-secondary)">{{ row.note }}</span></template>
            </el-table-column>
          </el-table>
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const roles = ref([
  { id: 'admin', name: '系统管理员', desc: '平台全部功能与系统配置', users: 2, color: '#2563eb' },
  { id: 'ops', name: '运维工程师', desc: '设备管理、升级与告警处置', users: 8, color: '#10b981' },
  { id: 'duty', name: '值班监控员', desc: '态势查看与告警确认', users: 12, color: '#f59e0b' },
  { id: 'leader', name: '业务领导', desc: '总览大屏与统计报表查看', users: 5, color: '#8b5cf6' }
])
const activeRole = ref('admin')
const current = computed(() => roles.value.find((r) => r.id === activeRole.value))

const modules = ref([
  { name: '业务总览', view: true, edit: true, control: false, controllable: false, note: '大屏查看与页签自定义' },
  { name: '物模型管理', view: true, edit: true, control: false, controllable: false, note: '模型与报文转换规则维护' },
  { name: '设备管理', view: true, edit: true, control: true, controllable: true, note: '含远程控制指令下发' },
  { name: '卫星网络管理', view: true, edit: true, control: true, controllable: true, note: '含服务开通、变更、退订' },
  { name: '监控告警中心', view: true, edit: true, control: false, controllable: false, note: '告警处置与规则编排' },
  { name: '统计报表', view: true, edit: true, control: false, controllable: false, note: '报表模板与导出' },
  { name: '远程升级', view: true, edit: true, control: true, controllable: true, note: '升级包上传与任务下发' },
  { name: '系统管理', view: true, edit: true, control: false, controllable: false, note: '仅管理员建议开启' }
])

function addRole() {
  ElMessageBox.prompt('输入角色名称', '新建角色', { confirmButtonText: '创建', cancelButtonText: '取消' })
    .then(({ value }) => {
      if (!value?.trim()) return
      roles.value.push({ id: 'r' + roles.value.length, name: value.trim(), desc: '自定义角色', users: 0, color: '#64748b' })
      ElMessage.success('角色已创建')
    })
    .catch(() => {})
}

function save() {
  ElMessage.success(`角色「${current.value.name}」权限已保存`)
}
</script>

<style scoped>
.role-item {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 12px;
  border-radius: 10px;
  border: 1px solid transparent;
  cursor: pointer;
  margin-bottom: 7px;
  transition: all 0.15s;
}

.role-item:hover { background: #f7fafe; }
.role-item.active { background: #f3f7fe; border-color: #c2d4fa; }

.role-avatar {
  width: 38px;
  height: 38px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.role-name { font-size: 13.5px; font-weight: 600; }

.role-desc { font-size: 11.5px; color: var(--text-secondary); margin-top: 2px; }
</style>
