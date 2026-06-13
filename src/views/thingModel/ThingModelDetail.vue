<template>
  <div class="page" v-if="model">
    <div class="page-header">
      <div>
        <div class="page-title">
          <el-button link @click="$router.push('/thing-model/list')" style="margin-right: 4px"><el-icon><ArrowLeft /></el-icon></el-button>
          {{ model.name }}
          <el-tag size="small" effect="plain" style="margin-left: 8px">{{ model.deviceType }}{{ model.subType !== '—' ? ' / ' + model.subType : '' }}</el-tag>
        </div>
        <div class="page-sub">{{ model.id }} · 创建于 {{ model.createTime }} · {{ model.desc }}</div>
      </div>
      <div>
        <el-button @click="tslVisible = true"><el-icon style="margin-right: 4px"><Document /></el-icon>查看 TSL</el-button>
        <el-button type="primary" @click="openAdd"><el-icon style="margin-right: 4px"><Plus /></el-icon>添加功能定义</el-button>
      </div>
    </div>

    <div class="card" style="padding: 14px 20px">
      <el-descriptions :column="4" size="small">
        <el-descriptions-item label="接入协议">{{ model.accessProtocol }}</el-descriptions-item>
        <el-descriptions-item label="数据协议">{{ model.dataProtocol }}</el-descriptions-item>
        <el-descriptions-item label="接入属性数">{{ model.properties.length }} 个</el-descriptions-item>
        <el-descriptions-item label="控制指令数">{{ model.services.length }} 个</el-descriptions-item>
      </el-descriptions>
    </div>

    <div class="card">
      <el-tabs v-model="tab">
        <el-tab-pane :label="`属性（${model.properties.length}）`" name="prop">
          <el-table :data="model.properties" stripe>
            <el-table-column prop="identifier" label="标识符" width="170">
              <template #default="{ row }"><code class="ident">{{ row.identifier }}</code></template>
            </el-table-column>
            <el-table-column prop="name" label="属性名称" width="150" />
            <el-table-column prop="dataType" label="数据类型" width="120">
              <template #default="{ row }">
                <span class="dtype" :style="{ background: dataTypeColors[row.dataType] + '1a', color: dataTypeColors[row.dataType] }">{{ row.dataType }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="unit" label="单位" width="90" />
            <el-table-column prop="range" label="取值范围" width="160" />
            <el-table-column prop="accessMode" label="读写类型">
              <template #default="{ row }">
                <el-tag size="small" :type="row.accessMode === 'rw' ? 'warning' : 'info'" effect="plain">{{ row.accessMode === 'rw' ? '读写' : '只读' }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="120" align="center">
              <template #default="{ $index }">
                <el-button link type="primary" size="small">编辑</el-button>
                <el-button link type="danger" size="small" @click="model.properties.splice($index, 1)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>

        <el-tab-pane :label="`事件（${model.events.length}）`" name="event">
          <el-table :data="model.events" stripe>
            <el-table-column prop="identifier" label="标识符" width="190">
              <template #default="{ row }"><code class="ident">{{ row.identifier }}</code></template>
            </el-table-column>
            <el-table-column prop="name" label="事件名称" width="170" />
            <el-table-column prop="type" label="事件类型" width="120">
              <template #default="{ row }">
                <el-tag size="small" :type="eventTypeMeta[row.type].type">{{ eventTypeMeta[row.type].label }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="outputs" label="输出参数" />
            <el-table-column label="操作" width="120" align="center">
              <template #default="{ $index }">
                <el-button link type="primary" size="small">编辑</el-button>
                <el-button link type="danger" size="small" @click="model.events.splice($index, 1)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>

        <el-tab-pane :label="`服务 / 控制指令（${model.services.length}）`" name="service">
          <el-table :data="model.services" stripe>
            <el-table-column prop="identifier" label="标识符" width="170">
              <template #default="{ row }"><code class="ident">{{ row.identifier }}</code></template>
            </el-table-column>
            <el-table-column prop="name" label="指令名称" width="170" />
            <el-table-column prop="callType" label="调用方式" width="110">
              <template #default="{ row }">
                <el-tag size="small" :type="row.callType === 'sync' ? 'success' : 'primary'" effect="plain">{{ row.callType === 'sync' ? '同步' : '异步' }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="inputs" label="输入参数" width="220" />
            <el-table-column prop="desc" label="说明" />
            <el-table-column label="操作" width="120" align="center">
              <template #default="{ $index }">
                <el-button link type="primary" size="small">编辑</el-button>
                <el-button link type="danger" size="small" @click="model.services.splice($index, 1)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
      </el-tabs>
    </div>

    <!-- TSL JSON -->
    <el-drawer v-model="tslVisible" title="物模型 TSL（Thing Specification Language）" size="540px">
      <div class="tsl-bar">
        <span style="font-size: 12px; color: var(--text-secondary)">标准 TSL JSON，可用于设备端 SDK 集成</span>
        <el-button size="small" @click="copyTsl"><el-icon style="margin-right: 3px"><CopyDocument /></el-icon>复制</el-button>
      </div>
      <pre class="tsl-json">{{ tslText }}</pre>
    </el-drawer>

    <!-- 添加功能定义 -->
    <el-dialog v-model="addVisible" title="添加功能定义" width="560px">
      <el-form label-width="90px">
        <el-form-item label="功能类型">
          <el-radio-group v-model="addForm.kind">
            <el-radio-button value="prop">属性</el-radio-button>
            <el-radio-button value="event">事件</el-radio-button>
            <el-radio-button value="service">服务/控制指令</el-radio-button>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="功能名称" required><el-input v-model="addForm.name" placeholder="如：水位" /></el-form-item>
        <el-form-item label="标识符" required>
          <el-input v-model="addForm.identifier" placeholder="如：water_level（字母数字下划线）" />
        </el-form-item>
        <template v-if="addForm.kind === 'prop'">
          <el-form-item label="数据类型">
            <el-select v-model="addForm.dataType" style="width: 100%">
              <el-option v-for="t in ['int32', 'float', 'double', 'bool', 'enum', 'string', 'struct']" :key="t" :label="t" :value="t" />
            </el-select>
          </el-form-item>
          <el-form-item label="单位"><el-input v-model="addForm.unit" placeholder="如：m、℃、%" /></el-form-item>
          <el-form-item label="取值范围"><el-input v-model="addForm.range" placeholder="如：0 ~ 100" /></el-form-item>
          <el-form-item label="读写类型">
            <el-radio-group v-model="addForm.accessMode">
              <el-radio value="r">只读</el-radio>
              <el-radio value="rw">读写</el-radio>
            </el-radio-group>
          </el-form-item>
        </template>
        <template v-else-if="addForm.kind === 'event'">
          <el-form-item label="事件类型">
            <el-radio-group v-model="addForm.eventType">
              <el-radio value="info">信息</el-radio>
              <el-radio value="alert">告警</el-radio>
              <el-radio value="fault">故障</el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item label="输出参数"><el-input v-model="addForm.outputs" placeholder="如：water_level, 阈值, 时间戳" /></el-form-item>
        </template>
        <template v-else>
          <el-form-item label="调用方式">
            <el-radio-group v-model="addForm.callType">
              <el-radio value="sync">同步</el-radio>
              <el-radio value="async">异步</el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item label="输入参数"><el-input v-model="addForm.inputs" placeholder="如：interval(int32, min)" /></el-form-item>
          <el-form-item label="说明"><el-input v-model="addForm.desc" placeholder="指令用途说明" /></el-form-item>
        </template>
      </el-form>
      <template #footer>
        <el-button @click="addVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmAdd">添加</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, reactive } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { thingModels, dataTypeColors, eventTypeMeta, buildTSL } from '../../mock/thingModels'

const route = useRoute()
const model = computed(() => thingModels.find((m) => m.id === route.params.id))
const tab = ref('prop')
const tslVisible = ref(false)

const tslText = computed(() => (model.value ? JSON.stringify(buildTSL(model.value), null, 2) : ''))

function copyTsl() {
  navigator.clipboard?.writeText(tslText.value)
  ElMessage.success('TSL JSON 已复制到剪贴板')
}

const addVisible = ref(false)
const addForm = reactive({
  kind: 'prop', name: '', identifier: '',
  dataType: 'float', unit: '', range: '', accessMode: 'r',
  eventType: 'info', outputs: '', callType: 'sync', inputs: '', desc: ''
})

function openAdd() {
  addForm.name = ''
  addForm.identifier = ''
  addVisible.value = true
}

function confirmAdd() {
  if (!addForm.name.trim() || !addForm.identifier.trim()) return ElMessage.warning('请填写功能名称和标识符')
  const m = model.value
  if (addForm.kind === 'prop') {
    m.properties.push({ identifier: addForm.identifier, name: addForm.name, dataType: addForm.dataType, unit: addForm.unit || '—', accessMode: addForm.accessMode, range: addForm.range || '—' })
  } else if (addForm.kind === 'event') {
    m.events.push({ identifier: addForm.identifier, name: addForm.name, type: addForm.eventType, outputs: addForm.outputs || '—' })
  } else {
    m.services.push({ identifier: addForm.identifier, name: addForm.name, callType: addForm.callType, inputs: addForm.inputs || '—', desc: addForm.desc || '—' })
  }
  addVisible.value = false
  ElMessage.success('功能定义已添加')
}
</script>

<style scoped>
.ident {
  font-family: 'JetBrains Mono', Consolas, monospace;
  font-size: 12px;
  background: #f3f6fb;
  padding: 2px 7px;
  border-radius: 5px;
  color: #1d4fc4;
}

.dtype {
  font-family: Consolas, monospace;
  font-size: 12px;
  padding: 2px 8px;
  border-radius: 5px;
}

.tsl-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.tsl-json {
  background: #0d1730;
  color: #9fe8ff;
  font-family: 'JetBrains Mono', Consolas, monospace;
  font-size: 12px;
  line-height: 1.6;
  padding: 16px;
  border-radius: 10px;
  overflow: auto;
  margin: 0;
}
</style>
