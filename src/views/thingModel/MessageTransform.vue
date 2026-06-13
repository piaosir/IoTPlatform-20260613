<template>
  <div class="page">
    <div class="page-header">
      <div>
        <div class="page-title">报文格式转换</div>
        <div class="page-sub">面向非开发人员：将某个物模型的非标准协议报文，可视化转换为平台标准协议格式</div>
      </div>
      <el-button type="primary" @click="saveRule"><el-icon style="margin-right: 4px"><Check /></el-icon>保存转换规则</el-button>
    </div>

    <div class="card" style="padding: 16px 24px">
      <el-steps :active="4" align-center style="max-width: 860px; margin: 0 auto">
        <el-step title="选择物模型" description="确定转换目标" />
        <el-step title="粘贴样例报文" description="自动解析字段" />
        <el-step title="上行字段映射" description="明确数据单位" />
        <el-step title="下行指令映射" description="明确指令类型" />
      </el-steps>
    </div>

    <!-- ① 物模型 + 原始报文 -->
    <div class="card">
      <div class="card-title">① 选择物模型，粘贴原始报文样例</div>
      <div class="toolbar" style="margin-bottom: 14px">
        <span class="field-label">目标物模型：</span>
        <el-select v-model="targetModelId" style="width: 280px">
          <el-option v-for="m in thingModels" :key="m.id" :label="`${m.name}（${m.id}）`" :value="m.id" />
        </el-select>
        <el-tag effect="plain" type="info">非标协议：自定义二进制（设备厂商 A 型）</el-tag>
        <div class="spacer"></div>
        <span class="hint-text">粘贴一条设备真实上报的报文，系统自动按字节位拆出字段</span>
      </div>
      <el-row :gutter="16">
        <el-col :span="10">
          <div class="panel-box">
            <div class="panel-box-title">原始报文（HEX）</div>
            <pre class="raw-msg">7E 01 04 00 1A
0B B8 00 96 13
88 00 64 0D 0A</pre>
          </div>
        </el-col>
        <el-col :span="14">
          <div class="panel-box">
            <div class="panel-box-title">自动解析出的字段（按字节位）</div>
            <div class="raw-grid">
              <div class="raw-field" v-for="f in rawFields" :key="f.key">
                <code>{{ f.key }}</code>
                <span class="raw-val">{{ f.sample }}</span>
              </div>
            </div>
          </div>
        </el-col>
      </el-row>
    </div>

    <!-- ② 上行字段映射 -->
    <div class="card">
      <div class="card-title">② 上行数据字段映射 <span class="title-tip">将原始字段对应到标准属性，并明确上传数据的单位</span></div>
      <el-table :data="mappings" size="default">
        <el-table-column label="原始字段" width="130">
          <template #default="{ row }"><code class="ident">{{ row.raw }}</code></template>
        </el-table-column>
        <el-table-column label="示例原始值" width="120" prop="sample" />
        <el-table-column label="映射到标准属性" min-width="240">
          <template #default="{ row }">
            <el-select v-model="row.target" placeholder="选择属性" size="default" style="width: 100%">
              <el-option v-for="p in targetModel.properties" :key="p.identifier" :label="`${p.name}（${p.identifier}）`" :value="p.identifier" />
            </el-select>
          </template>
        </el-table-column>
        <el-table-column label="换算系数" width="130">
          <template #default="{ row }"><el-input v-model="row.factor" size="default" /></template>
        </el-table-column>
        <el-table-column label="数据单位" width="150">
          <template #default="{ row }">
            <el-select v-model="row.unit" size="default">
              <el-option v-for="u in ['m', 'cm', 'mm', 'm/s', '℃', '%', 'V', 'mA']" :key="u" :label="u" :value="u" />
            </el-select>
          </template>
        </el-table-column>
        <el-table-column label="转换后标准值" width="150" align="center">
          <template #default="{ row }">
            <span class="result-val">{{ converted(row) }}</span>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- ③ 下行指令映射 -->
    <div class="card">
      <div class="card-title">③ 下行指令映射 <span class="title-tip">将厂商指令码对应到标准服务，并明确下达指令的类型</span></div>
      <el-table :data="cmdMappings" size="default">
        <el-table-column label="原始指令码" width="140">
          <template #default="{ row }"><code class="ident">{{ row.code }}</code></template>
        </el-table-column>
        <el-table-column label="厂商定义" min-width="170" prop="vendor" />
        <el-table-column label="映射到标准服务（控制指令）" min-width="260">
          <template #default="{ row }">
            <el-select v-model="row.target" size="default" style="width: 100%">
              <el-option v-for="s in targetModel.services" :key="s.identifier" :label="`${s.name}（${s.identifier}）`" :value="s.identifier" />
            </el-select>
          </template>
        </el-table-column>
        <el-table-column label="指令类型" width="150">
          <template #default="{ row }">
            <el-tag size="small" :type="row.target && svcType(row.target) === 'sync' ? 'success' : 'primary'" effect="plain">
              {{ row.target ? (svcType(row.target) === 'sync' ? '同步指令' : '异步指令') : '未映射' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="类型说明" min-width="220">
          <template #default="{ row }">
            <span class="hint-text">{{ row.target ? (svcType(row.target) === 'sync' ? '下发后设备立即返回执行结果' : '下发后平台受理任务，设备异步回执') : '请先选择标准服务' }}</span>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- ④ 转换结果预览：转换前 → 转换后 -->
    <div class="card">
      <div class="card-title">④ 转换结果预览 <span class="title-tip">左侧为设备原始报文，右侧为转换后的平台标准协议格式</span></div>
      <div class="preview-flex">
        <div class="preview-col">
          <div class="preview-tag before">转换前 · 非标准二进制报文</div>
          <pre class="raw-msg" style="margin: 0; flex: 1">7E 01 04 00 1A
0B B8 00 96 13
88 00 64 0D 0A</pre>
        </div>
        <div class="preview-arrow">
          <el-icon size="22"><Right /></el-icon>
          <span>格式转换</span>
        </div>
        <div class="preview-col wide">
          <div class="preview-tag after">转换后 · 标准物模型 JSON</div>
          <pre class="tsl-json" style="flex: 1">{{ previewJson }}</pre>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { thingModels } from '../../mock/thingModels'

const targetModelId = ref('TM-001')
const targetModel = computed(() => thingModels.find((m) => m.id === targetModelId.value))

const rawFields = [
  { key: 'B1-B2', sample: '0x0BB8 (3000)' },
  { key: 'B3-B4', sample: '0x0096 (150)' },
  { key: 'B5-B6', sample: '0x1388 (5000)' },
  { key: 'B7-B8', sample: '0x0064 (100)' }
]

const mappings = ref([
  { raw: 'B1-B2', sample: '3000', target: 'water_level', factor: '0.001', unit: 'm' },
  { raw: 'B3-B4', sample: '150', target: 'flow_velocity', factor: '0.01', unit: 'm/s' },
  { raw: 'B5-B6', sample: '5000', target: 'water_temp', factor: '0.001', unit: '℃' },
  { raw: 'B7-B8', sample: '100', target: 'battery', factor: '1', unit: '%' }
])

const cmdMappings = ref([
  { code: '0xA1', vendor: '设置采样间隔', target: 'set_interval' },
  { code: '0xA2', vendor: '立即上报一次', target: 'manual_sample' },
  { code: '0xAF', vendor: '设备复位', target: 'reboot' }
])

function converted(row) {
  const v = parseFloat(row.sample) * parseFloat(row.factor || 1)
  return isNaN(v) ? '—' : `${+v.toFixed(3)} ${row.unit}`
}

function svcType(identifier) {
  return targetModel.value.services.find((s) => s.identifier === identifier)?.callType || 'sync'
}

const previewJson = computed(() => {
  const obj = {}
  mappings.value.forEach((m) => {
    if (m.target) {
      const v = parseFloat(m.sample) * parseFloat(m.factor || 1)
      obj[m.target] = { value: isNaN(v) ? null : +v.toFixed(3), unit: m.unit }
    }
  })
  return JSON.stringify(
    { productId: targetModelId.value, timestamp: '2026-06-12T10:30:00+08:00', protocol: 'standard-tsl-v1', properties: obj },
    null, 2
  )
})

function saveRule() {
  ElMessage.success('转换规则已保存并生效，后续上行报文将自动转换为标准格式')
}
</script>

<style scoped>
.field-label {
  font-size: 13px;
  font-weight: 600;
}

.hint-text {
  font-size: 12px;
  color: var(--text-secondary);
}

.title-tip {
  font-size: 12px;
  font-weight: 400;
  color: var(--text-secondary);
  margin-left: 10px;
}

.panel-box {
  border: 1px solid var(--border-light);
  border-radius: 10px;
  padding: 14px 16px;
  background: #fbfcfe;
  height: 100%;
  box-sizing: border-box;
}

.panel-box-title {
  font-size: 13px;
  font-weight: 600;
  margin-bottom: 12px;
  color: #344256;
}

.raw-msg {
  background: #0d1730;
  color: #ffd479;
  font-family: Consolas, monospace;
  font-size: 13px;
  letter-spacing: 1px;
  line-height: 1.9;
  padding: 14px 16px;
  border-radius: 8px;
  margin: 0;
}

.raw-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 9px;
}

.raw-field {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 9px 12px;
  background: #fff;
  border: 1px solid var(--border-light);
  border-radius: 7px;
  font-size: 12.5px;
}

.raw-field code {
  color: #b45309;
  font-family: Consolas, monospace;
  font-weight: 600;
}

.raw-val {
  color: var(--text-secondary);
  font-family: Consolas, monospace;
  font-size: 12px;
}

.ident {
  font-family: Consolas, monospace;
  font-size: 12px;
  background: #fdf2e3;
  padding: 2px 7px;
  border-radius: 5px;
  color: #b45309;
}

.result-val {
  font-size: 13px;
  color: #059669;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

/* 转换前后对照 */
.preview-flex {
  display: flex;
  align-items: stretch;
  gap: 14px;
}

.preview-col {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.preview-col.wide {
  flex: 1.6;
}

.preview-tag {
  align-self: flex-start;
  font-size: 12px;
  font-weight: 600;
  padding: 3px 10px;
  border-radius: 5px;
}

.preview-tag.before {
  color: #b45309;
  background: #fdf2e3;
  border: 1px solid #fcd9a0;
}

.preview-tag.after {
  color: #059669;
  background: #ecfdf5;
  border: 1px solid #a7e3cd;
}

.preview-arrow {
  align-self: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  color: #2563eb;
  flex-shrink: 0;
  padding: 0 4px;
}

.preview-arrow span {
  font-size: 11px;
  color: var(--text-secondary);
}

.tsl-json {
  background: #0d1730;
  color: #9fe8ff;
  font-family: Consolas, monospace;
  font-size: 12.5px;
  line-height: 1.6;
  padding: 16px;
  border-radius: 10px;
  overflow: auto;
  margin: 0;
}
</style>
