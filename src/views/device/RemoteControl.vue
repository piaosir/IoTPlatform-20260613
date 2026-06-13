<template>
  <div class="page">
    <div class="page-header">
      <div>
        <div class="page-title">远程控制</div>
        <div class="page-sub">对设备下发控制指令，控制范围与物模型服务定义一致；远程升级已纳入本页子功能</div>
      </div>
      <el-radio-group v-model="activeTab">
        <el-radio-button value="control"><el-icon style="margin-right: 4px"><Operation /></el-icon>远程控制</el-radio-button>
        <el-radio-button value="upgrade"><el-icon style="margin-right: 4px"><Upload /></el-icon>远程升级</el-radio-button>
      </el-radio-group>
    </div>

    <RemoteUpgrade v-if="activeTab === 'upgrade'" embedded />

    <el-row :gutter="16" v-else>
      <el-col :span="9">
        <div class="card" style="min-height: 580px">
          <div class="card-title">选择目标设备</div>
          <el-input v-model="kw" placeholder="搜索设备" :prefix-icon="Search" clearable style="margin-bottom: 12px" />
          <div class="dev-list">
            <div
              v-for="d in filtered.slice(0, 30)"
              :key="d.id"
              class="dev-item"
              :class="{ active: current?.id === d.id, disabled: d.status === 'offline' }"
              @click="d.status !== 'offline' && (current = d)"
            >
              <i class="dot" :class="d.status"></i>
              <div class="d-info">
                <div class="d-name">{{ d.name }}</div>
                <div class="d-meta">{{ d.id }} · {{ d.modelName }}</div>
              </div>
              <el-tag v-if="d.status === 'offline'" size="small" type="info">离线不可控</el-tag>
            </div>
          </div>
        </div>
      </el-col>

      <el-col :span="15">
        <div class="card" v-if="current">
          <div class="card-title">可用控制指令 —— {{ current.name }}（{{ model?.name }}）</div>
          <el-alert type="info" :closable="false" show-icon style="margin-bottom: 14px"
            :title="`该设备物模型共定义 ${model?.services.length || 0} 条控制指令，与物模型「服务」定义一致`" />
          <div class="cmd-grid">
            <div class="cmd-card" v-for="s in model?.services" :key="s.identifier">
              <div class="cmd-head">
                <span class="cmd-name">{{ s.name }}</span>
                <el-tag size="small" :type="s.callType === 'sync' ? 'success' : 'primary'" effect="plain">{{ s.callType === 'sync' ? '同步' : '异步' }}</el-tag>
              </div>
              <code class="cmd-ident">{{ s.identifier }}</code>
              <div class="cmd-desc">{{ s.desc }}</div>
              <div class="cmd-input" v-if="s.inputs !== '—'">
                <el-input v-model="paramInputs[s.identifier]" size="small" :placeholder="'参数：' + s.inputs" />
              </div>
              <el-button type="primary" size="small" style="width: 100%; margin-top: 9px" :loading="sending === s.identifier" @click="send(s)">
                下发指令
              </el-button>
            </div>
          </div>

          <div class="card-title" style="margin-top: 22px">指令下发记录</div>
          <div class="console">
            <div v-if="!logs.length" class="console-empty">暂无下发记录，选择上方指令执行</div>
            <div class="console-line" v-for="(l, i) in logs" :key="i">
              <span class="c-time">{{ l.time }}</span>
              <span :class="l.ok ? 'c-ok' : 'c-send'">{{ l.ok ? '✓ 应答' : '↑ 下发' }}</span>
              <span class="c-text">{{ l.text }}</span>
            </div>
          </div>
        </div>
        <div class="card" v-else style="min-height: 580px; display: flex; align-items: center; justify-content: center">
          <el-empty description="请先在左侧选择一台在线设备" />
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, computed, reactive } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Search } from '@element-plus/icons-vue'
import { devices } from '../../mock/devices'
import { thingModels } from '../../mock/thingModels'
import RemoteUpgrade from '../upgrade/RemoteUpgrade.vue'

const route = useRoute()
const activeTab = ref(route.query.tab === 'upgrade' ? 'upgrade' : 'control')

const kw = ref('')
const current = ref(devices.find((d) => d.status === 'online'))
const filtered = computed(() => devices.filter((d) => !kw.value || d.name.includes(kw.value) || d.id.toLowerCase().includes(kw.value.toLowerCase())))
const model = computed(() => thingModels.find((m) => m.id === current.value?.modelId))

const paramInputs = reactive({})
const sending = ref('')
const logs = ref([])

function nowStr() {
  const d = new Date()
  const p = (n) => String(n).padStart(2, '0')
  return `${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`
}

function send(svc) {
  sending.value = svc.identifier
  const param = paramInputs[svc.identifier]
  logs.value.unshift({ time: nowStr(), ok: false, text: `${current.value.id} ← ${svc.identifier}${param ? `(${param})` : '()'}` })
  setTimeout(() => {
    logs.value.unshift({
      time: nowStr(), ok: true,
      text: `${current.value.name} 执行「${svc.name}」成功${svc.callType === 'sync' ? '（同步返回 code=0）' : '（异步任务已受理）'}`
    })
    sending.value = ''
    ElMessage.success(`指令「${svc.name}」下发成功`)
  }, 900)
}
</script>

<style scoped>
.dev-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
  max-height: 470px;
  overflow-y: auto;
}

.dev-item {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 9px 11px;
  border-radius: 8px;
  cursor: pointer;
  border: 1px solid transparent;
}

.dev-item:hover { background: #f5f8fe; }
.dev-item.active { background: #edf3fe; border-color: #c2d4fa; }
.dev-item.disabled { opacity: 0.55; cursor: not-allowed; }

.d-info { flex: 1; min-width: 0; }

.d-name { font-size: 13px; font-weight: 500; }

.d-meta {
  font-size: 11px;
  color: var(--text-secondary);
  margin-top: 1px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.cmd-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(218px, 1fr));
  gap: 12px;
}

.cmd-card {
  border: 1px solid var(--border-light);
  border-radius: 10px;
  padding: 13px 14px;
  transition: all 0.18s;
}

.cmd-card:hover {
  border-color: #b9cdf7;
  box-shadow: 0 4px 14px rgba(37, 99, 235, 0.08);
}

.cmd-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.cmd-name { font-size: 13.5px; font-weight: 600; }

.cmd-ident {
  display: inline-block;
  font-family: Consolas, monospace;
  font-size: 11px;
  color: #1d4fc4;
  background: #edf3fe;
  border-radius: 4px;
  padding: 1px 6px;
  margin: 6px 0;
}

.cmd-desc {
  font-size: 11.5px;
  color: var(--text-secondary);
  min-height: 30px;
}

.cmd-input { margin-top: 6px; }

.console {
  background: #0d1730;
  border-radius: 10px;
  padding: 13px 15px;
  min-height: 120px;
  max-height: 200px;
  overflow-y: auto;
  font-family: Consolas, monospace;
  font-size: 12px;
}

.console-empty { color: #44598a; }

.console-line {
  display: flex;
  gap: 10px;
  line-height: 1.9;
}

.c-time { color: #44598a; }
.c-send { color: #ffd479; }
.c-ok { color: #4ade80; }
.c-text { color: #bcd6ff; }
</style>
