<template>
  <div class="page">
    <div class="page-header">
      <div>
        <div class="page-title">系统设置</div>
        <div class="page-sub">告警上报方式与平台基础参数配置</div>
      </div>
      <el-button type="primary" @click="save"><el-icon style="margin-right: 4px"><Check /></el-icon>保存设置</el-button>
    </div>

    <div class="card">
      <div class="card-title">告警上报方式设置</div>
      <el-table :data="channels" stripe style="max-width: 980px">
        <el-table-column prop="level" label="告警等级" width="120">
          <template #default="{ row }">
            <el-tag size="small" :type="row.tag" effect="dark">{{ row.level }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="平台推送" width="100" align="center">
          <template #default="{ row }"><el-switch v-model="row.push" size="small" /></template>
        </el-table-column>
        <el-table-column label="短信通知" width="100" align="center">
          <template #default="{ row }"><el-switch v-model="row.sms" size="small" /></template>
        </el-table-column>
        <el-table-column label="邮件通知" width="100" align="center">
          <template #default="{ row }"><el-switch v-model="row.email" size="small" /></template>
        </el-table-column>
        <el-table-column label="语音外呼" width="100" align="center">
          <template #default="{ row }"><el-switch v-model="row.voice" size="small" :disabled="row.level !== '紧急'" /></template>
        </el-table-column>
        <el-table-column label="提醒联系人" min-width="260">
          <template #default="{ row }">
            <el-select v-model="row.contacts" multiple collapse-tags size="small" style="width: 100%">
              <el-option v-for="c in contactList" :key="c" :label="c" :value="c" />
            </el-select>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <el-row :gutter="16">
      <el-col :span="12">
        <div class="card">
          <div class="card-title">联系人管理</div>
          <div class="contact-row" v-for="c in contacts" :key="c.name">
            <el-avatar :size="30" style="background: #2563eb; font-size: 12px">{{ c.name[0] }}</el-avatar>
            <div style="flex: 1">
              <div style="font-size: 13px; font-weight: 500">{{ c.name }} <span style="font-size: 11px; color: var(--text-secondary)">· {{ c.role }}</span></div>
              <div style="font-size: 11.5px; color: var(--text-secondary)">{{ c.phone }} ｜ {{ c.email }}</div>
            </div>
            <el-button link type="primary" size="small">编辑</el-button>
          </div>
          <el-button text bg style="width: 100%; margin-top: 6px">＋ 添加联系人</el-button>
        </div>
      </el-col>
      <el-col :span="12">
        <div class="card">
          <div class="card-title">平台基础参数</div>
          <el-form label-width="130px" style="max-width: 460px">
            <el-form-item label="设备离线判定">
              <el-input-number v-model="offlineMin" :min="1" :max="60" size="default" /> <span class="unit">分钟无心跳</span>
            </el-form-item>
            <el-form-item label="数据上报超时">
              <el-input-number v-model="timeoutSec" :min="5" :max="300" size="default" /> <span class="unit">秒</span>
            </el-form-item>
            <el-form-item label="告警自动升级">
              <el-switch v-model="autoEscalate" />
              <span class="unit">未处理告警 2 小时后自动升级一级</span>
            </el-form-item>
            <el-form-item label="夜间免打扰">
              <el-switch v-model="nightSilent" />
              <span class="unit">23:00-07:00 仅紧急告警外呼</span>
            </el-form-item>
          </el-form>
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { ElMessage } from 'element-plus'

const contactList = ['应急值班组', '运维一组', '运维二组', '张志远（站长）', '马青林（站长）', '防火指挥中心']

const channels = ref([
  { level: '紧急', tag: 'danger', push: true, sms: true, email: true, voice: true, contacts: ['应急值班组', '运维一组'] },
  { level: '重要', tag: 'warning', push: true, sms: true, email: false, voice: false, contacts: ['运维一组'] },
  { level: '次要', tag: 'warning', push: true, sms: false, email: true, voice: false, contacts: ['运维二组'] },
  { level: '提示', tag: 'info', push: true, sms: false, email: false, voice: false, contacts: [] }
])

const contacts = [
  { name: '陈国栋', role: '应急值班组', phone: '138****2271', email: 'chen.gd@example.com' },
  { name: '刘思琪', role: '运维一组', phone: '139****8804', email: 'liu.sq@example.com' },
  { name: '王浩然', role: '运维二组', phone: '136****5519', email: 'wang.hr@example.com' }
]

const offlineMin = ref(10)
const timeoutSec = ref(30)
const autoEscalate = ref(true)
const nightSilent = ref(true)

function save() {
  ElMessage.success('系统设置已保存并生效')
}
</script>

<style scoped>
.contact-row {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 9px 4px;
  border-bottom: 1px dashed var(--border-light);
}

.unit {
  font-size: 12px;
  color: var(--text-secondary);
  margin-left: 9px;
}
</style>
