<template>
  <div class="page">
    <div class="page-header">
      <div>
        <div class="page-title">卫星服务管理</div>
        <div class="page-sub">网络服务查询、到期 / 达量预警与服务开通变更</div>
      </div>
      <el-button type="primary" @click="openVisible = true"><el-icon style="margin-right: 4px"><Plus /></el-icon>开通新服务</el-button>
    </div>

    <div class="stat-row">
      <div class="stat-card">
        <div class="icon-wrap" style="background: #edf3fe; color: #2563eb"><el-icon><Tickets /></el-icon></div>
        <div><div class="num">{{ services.length }}</div><div class="label">在用服务</div></div>
      </div>
      <div class="stat-card">
        <div class="icon-wrap" style="background: #fef4e6; color: #f59e0b"><el-icon><AlarmClock /></el-icon></div>
        <div><div class="num">{{ expireSoon.length }}</div><div class="label">临近到期（30天内）</div></div>
      </div>
      <div class="stat-card">
        <div class="icon-wrap" style="background: #fdeeee; color: #ef4444"><el-icon><Odometer /></el-icon></div>
        <div><div class="num">{{ usageWarn.length }}</div><div class="label">达量 / 临近达量</div></div>
      </div>
      <div class="stat-card">
        <div class="icon-wrap" style="background: #e6f7f1; color: #10b981"><el-icon><Money /></el-icon></div>
        <div><div class="num">¥ 8.6<span style="font-size: 13px">万</span></div><div class="label">本月服务费用（预估）</div></div>
      </div>
    </div>

    <div class="card" v-if="expireSoon.length || usageWarn.length" style="padding: 13px 20px">
      <div class="warn-strip">
        <el-icon color="#f59e0b"><WarningFilled /></el-icon>
        <span>
          预警提醒：<b>{{ expireSoon.map((s) => s.terminalName).join('、') }}</b> 服务即将到期；
          <b>{{ usageWarn.map((s) => s.terminalName).join('、') }}</b> 流量临近或已达量，请及时续订 / 变更套餐。
        </span>
      </div>
    </div>

    <div class="card">
      <div class="toolbar">
        <el-input v-model="kw" placeholder="搜索终端 / 服务单号" clearable style="width: 240px" :prefix-icon="Search" />
        <el-select v-model="filterNet" placeholder="卫星网络" clearable style="width: 150px">
          <el-option v-for="n in ['中星6E', '中星6C', '中星26号']" :key="n" :label="n" :value="n" />
        </el-select>
        <el-select v-model="filterStatus" placeholder="服务状态" clearable style="width: 150px">
          <el-option v-for="s in ['正常', '临近到期', '临近达量', '已达量']" :key="s" :label="s" :value="s" />
        </el-select>
      </div>

      <el-table :data="filtered" stripe>
        <el-table-column prop="id" label="服务单号" width="140">
          <template #default="{ row }"><code class="svc-id">{{ row.id }}</code></template>
        </el-table-column>
        <el-table-column prop="terminalName" label="卫星终端" min-width="150" />
        <el-table-column prop="network" label="卫星网络" width="110" />
        <el-table-column prop="plan" label="服务套餐" min-width="170" />
        <el-table-column label="用量进度" min-width="180">
          <template #default="{ row }">
            <div class="usage-cell">
              <el-progress :percentage="Math.round((row.used / row.total) * 100)" :stroke-width="8" :color="usageColor(row.used / row.total)" :show-text="false" style="flex: 1" />
              <span class="usage-txt">{{ row.used }}/{{ row.total }} {{ row.unit }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="expireDate" label="到期日期" width="110" />
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag size="small" :type="statusTag(row.status)">{{ row.status }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="170" align="center" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="renew(row)">续订</el-button>
            <el-button link type="primary" size="small" @click="change(row)">变更套餐</el-button>
            <el-button link type="danger" size="small" @click="stop(row)">退订</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 开通服务 -->
    <el-dialog v-model="openVisible" title="开通卫星网络服务" width="520px">
      <el-form label-width="92px">
        <el-form-item label="卫星终端" required>
          <el-select v-model="openForm.terminal" style="width: 100%" filterable placeholder="选择待开通服务的终端">
            <el-option v-for="t in satTerminals" :key="t.id" :label="`${t.name}（${t.id}）`" :value="t.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="服务套餐" required>
          <el-select v-model="openForm.plan" style="width: 100%">
            <el-option v-for="p in ['Ku频段宽带包月 5GB', 'Ku频段宽带包月 10GB', 'Ku频段应急保障 20GB', 'C频段数据专线 10GB', 'C频段数据专线 20GB', 'Ka高通量宽带 30GB']" :key="p" :label="p" :value="p" />
          </el-select>
        </el-form-item>
        <el-form-item label="服务期限">
          <el-radio-group v-model="openForm.period">
            <el-radio-button value="6">6 个月</el-radio-button>
            <el-radio-button value="12">12 个月</el-radio-button>
            <el-radio-button value="24">24 个月</el-radio-button>
          </el-radio-group>
        </el-form-item>
        <el-alert type="info" :closable="false" show-icon title="提交后将同步至卫星运营商开通，预计 10 分钟内生效" />
      </el-form>
      <template #footer>
        <el-button @click="openVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmOpen">提交开通</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, reactive } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search } from '@element-plus/icons-vue'
import { satServices, satTerminals } from '../../mock/satellite'

const services = ref([...satServices])
const kw = ref('')
const filterNet = ref('')
const filterStatus = ref('')

const filtered = computed(() =>
  services.value.filter(
    (s) =>
      (!kw.value || s.terminalName.includes(kw.value) || s.id.toLowerCase().includes(kw.value.toLowerCase())) &&
      (!filterNet.value || s.network === filterNet.value) &&
      (!filterStatus.value || s.status === filterStatus.value)
  )
)

const expireSoon = computed(() => services.value.filter((s) => s.status === '临近到期'))
const usageWarn = computed(() => services.value.filter((s) => s.status === '临近达量' || s.status === '已达量'))

function usageColor(r) {
  return r > 0.9 ? '#ef4444' : r > 0.75 ? '#f59e0b' : '#2563eb'
}

function statusTag(s) {
  return { 正常: 'success', 临近到期: 'warning', 临近达量: 'warning', 已达量: 'danger' }[s] || 'info'
}

function renew(row) {
  ElMessage.success(`已为「${row.terminalName}」提交续订申请，服务期顺延 12 个月`)
  row.status = '正常'
}

function change(row) {
  ElMessageBox.confirm(`将「${row.plan}」变更为更高档位套餐？`, '变更套餐', { confirmButtonText: '确认变更', cancelButtonText: '取消', type: 'info' })
    .then(() => {
      row.total = Math.round(row.total * 2)
      row.status = '正常'
      ElMessage.success('套餐变更成功，新额度即时生效')
    })
    .catch(() => {})
}

function stop(row) {
  ElMessageBox.confirm(`确认退订「${row.terminalName}」的服务？退订后终端将无法回传数据。`, '退订服务', { type: 'warning', confirmButtonText: '确认退订', cancelButtonText: '取消' })
    .then(() => {
      services.value = services.value.filter((s) => s.id !== row.id)
      ElMessage.success('服务已退订')
    })
    .catch(() => {})
}

const openVisible = ref(false)
const openForm = reactive({ terminal: '', plan: 'Ku频段宽带包月 5GB', period: '12' })

function confirmOpen() {
  if (!openForm.terminal) return ElMessage.warning('请选择卫星终端')
  const t = satTerminals.find((x) => x.id === openForm.terminal)
  services.value.unshift({
    id: 'SVC-2026-' + String(200 + services.value.length),
    terminal: t.id, terminalName: t.name, plan: openForm.plan, network: t.network,
    openDate: '2026-06-12', expireDate: openForm.period === '6' ? '2026-12-12' : openForm.period === '12' ? '2027-06-12' : '2028-06-12',
    used: 0, total: parseFloat(openForm.plan.match(/\d+/)?.[0] || 5), unit: openForm.plan.includes('条') ? '条' : 'GB', status: '正常'
  })
  openVisible.value = false
  ElMessage.success('服务开通申请已提交，预计 10 分钟内生效')
}
</script>

<style scoped>
.svc-id {
  font-family: Consolas, monospace;
  font-size: 12px;
  color: #7c3aed;
  background: #f6f3fe;
  padding: 2px 7px;
  border-radius: 5px;
}

.warn-strip {
  display: flex;
  align-items: center;
  gap: 9px;
  font-size: 12.5px;
  color: #92610a;
}

.warn-strip b { color: #b45309; }

.usage-cell {
  display: flex;
  align-items: center;
  gap: 10px;
}

.usage-txt {
  font-size: 11.5px;
  color: var(--text-secondary);
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}
</style>
