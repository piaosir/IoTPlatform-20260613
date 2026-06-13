<template>
  <div class="page">
    <div class="page-header">
      <div>
        <div class="page-title">规则引擎</div>
        <div class="page-sub">通过可视化界面，以与 / 或 / 非逻辑组合不同设备、不同分组的告警，形成业务级告警条件</div>
      </div>
      <el-button type="primary" @click="newRule"><el-icon style="margin-right: 4px"><Plus /></el-icon>新建业务规则</el-button>
    </div>

    <el-row :gutter="16">
      <el-col :span="8">
        <div class="card" style="min-height: 600px">
          <div class="card-title">业务告警规则</div>
          <div
            v-for="r in rules"
            :key="r.id"
            class="rule-item"
            :class="{ active: activeRule === r.id }"
            @click="activeRule = r.id"
          >
            <div class="r-head">
              <span class="r-name">{{ r.name }}</span>
              <el-switch v-model="r.enabled" size="small" @click.stop />
            </div>
            <div class="r-desc">{{ r.desc }}</div>
            <div class="r-meta">
              <el-tag size="small" :type="r.level === '紧急' ? 'danger' : 'warning'" effect="plain">{{ r.level }}</el-tag>
              <span>近 30 天触发 {{ r.hits }} 次</span>
            </div>
          </div>
        </div>
      </el-col>

      <el-col :span="16">
        <div class="card" v-if="current">
          <div class="card-title" style="display: flex; justify-content: space-between">
            <span>条件编排 —— {{ current.name }}</span>
            <div>
              <el-button size="small" @click="testRule">模拟触发</el-button>
              <el-button size="small" type="primary" @click="saveRule">保存规则</el-button>
            </div>
          </div>

          <!-- 可视化条件树 -->
          <div class="logic-canvas">
            <div class="logic-group root">
              <div class="logic-op-pill" :class="current.tree.op.toLowerCase()">
                <el-select v-model="current.tree.op" size="small" style="width: 80px">
                  <el-option label="与 AND" value="AND" />
                  <el-option label="或 OR" value="OR" />
                </el-select>
              </div>
              <div class="logic-children">
                <template v-for="(node, i) in current.tree.children" :key="i">
                  <!-- 子分组 -->
                  <div v-if="node.children" class="logic-group">
                    <div class="logic-op-pill" :class="node.op.toLowerCase()">
                      <el-select v-model="node.op" size="small" style="width: 80px">
                        <el-option label="与 AND" value="AND" />
                        <el-option label="或 OR" value="OR" />
                      </el-select>
                    </div>
                    <div class="logic-children">
                      <div v-for="(leaf, j) in node.children" :key="j" class="cond-card" :class="{ negated: leaf.not }">
                        <div class="cond-not" @click="leaf.not = !leaf.not" :title="leaf.not ? '取消取反' : '设为非（NOT）'">非</div>
                        <div class="cond-body">
                          <div class="cond-line1">{{ leaf.target }}</div>
                          <div class="cond-line2">{{ leaf.condition }}</div>
                        </div>
                        <el-icon class="cond-del" @click="node.children.splice(j, 1)"><Close /></el-icon>
                      </div>
                      <el-button size="small" text bg @click="addCond(node)">＋ 添加条件</el-button>
                    </div>
                  </div>
                  <!-- 叶子条件 -->
                  <div v-else class="cond-card" :class="{ negated: node.not }">
                    <div class="cond-not" @click="node.not = !node.not" :title="node.not ? '取消取反' : '设为非（NOT）'">非</div>
                    <div class="cond-body">
                      <div class="cond-line1">{{ node.target }}</div>
                      <div class="cond-line2">{{ node.condition }}</div>
                    </div>
                    <el-icon class="cond-del" @click="current.tree.children.splice(i, 1)"><Close /></el-icon>
                  </div>
                </template>
                <div style="display: flex; gap: 8px">
                  <el-button size="small" text bg @click="addCond(current.tree)">＋ 添加条件</el-button>
                  <el-button size="small" text bg @click="addGroup">＋ 添加子分组</el-button>
                </div>
              </div>
            </div>
          </div>

          <div class="rule-expr">
            <span class="expr-label">逻辑表达式预览：</span>
            <code>{{ exprText }}</code>
          </div>

          <el-divider />

          <div class="card-title">触发动作</div>
          <el-form label-width="92px" style="max-width: 560px">
            <el-form-item label="生成告警">
              <el-select v-model="current.level" style="width: 180px">
                <el-option v-for="l in ['紧急', '重要', '次要', '提示']" :key="l" :label="l + '级业务告警'" :value="l" />
              </el-select>
            </el-form-item>
            <el-form-item label="通知方式">
              <el-checkbox-group v-model="current.notify">
                <el-checkbox value="平台推送">平台推送</el-checkbox>
                <el-checkbox value="短信">短信</el-checkbox>
                <el-checkbox value="邮件">邮件</el-checkbox>
              </el-checkbox-group>
            </el-form-item>
            <el-form-item label="通知对象">
              <el-input v-model="current.contact" style="width: 320px" placeholder="联系人 / 值班组" />
            </el-form-item>
          </el-form>
        </div>
      </el-col>
    </el-row>

    <!-- 添加条件 -->
    <el-dialog v-model="condVisible" title="添加告警条件" width="480px">
      <el-form label-width="92px">
        <el-form-item label="条件对象">
          <el-select v-model="condForm.target" style="width: 100%">
            <el-option v-for="t in condTargets" :key="t" :label="t" :value="t" />
          </el-select>
        </el-form-item>
        <el-form-item label="触发条件">
          <el-select v-model="condForm.condition" style="width: 100%">
            <el-option v-for="c in condOptions" :key="c" :label="c" :value="c" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="condVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmCond">添加</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, reactive } from 'vue'
import { ElMessage, ElMessageBox, ElNotification } from 'element-plus'

const rules = ref([
  {
    id: 'R1',
    name: '地灾点失联风险',
    desc: '地灾监测组设备告警 且 卫星链路中断，判定站点失联风险',
    level: '紧急',
    hits: 3,
    enabled: true,
    notify: ['平台推送', '短信'],
    contact: '应急值班组',
    tree: {
      op: 'AND',
      children: [
        { target: '地质灾害监测组 · 任一采集设备', condition: '触发「数据超限」告警', not: false },
        {
          op: 'OR',
          children: [
            { target: '同站点 · 卫星通信终端', condition: '触发「卫星链路中断」告警', not: false },
            { target: '同站点 · 网关设备', condition: '触发「设备离线」告警', not: false }
          ]
        }
      ]
    }
  },
  {
    id: 'R2',
    name: '防火站烟火确认告警',
    desc: '烟火识别告警 且 非 设备故障状态，过滤误报',
    level: '紧急',
    hits: 1,
    enabled: true,
    notify: ['平台推送', '短信', '邮件'],
    contact: '防火指挥中心',
    tree: {
      op: 'AND',
      children: [
        { target: '森林草原防火组 · 摄像头', condition: '触发「烟火识别告警」（置信度>80%）', not: false },
        { target: '同设备', condition: '存在「传感器故障」告警', not: true }
      ]
    }
  },
  {
    id: 'R3',
    name: '卫星终端供电连锁预警',
    desc: '供电异常 且 电池电量低，预判终端即将下线',
    level: '重要',
    hits: 6,
    enabled: false,
    notify: ['平台推送'],
    contact: '运维一组',
    tree: {
      op: 'AND',
      children: [
        { target: '全部 · 卫星通信终端', condition: '触发「供电异常」告警', not: false },
        { target: '同终端', condition: '电池电量 < 30%', not: false }
      ]
    }
  }
])

const activeRule = ref('R1')
const current = computed(() => rules.value.find((r) => r.id === activeRule.value))

function leafText(n) {
  const t = `[${n.target}：${n.condition}]`
  return n.not ? `非${t}` : t
}

function nodeText(n) {
  if (!n.children) return leafText(n)
  const joiner = n.op === 'AND' ? ' 与 ' : ' 或 '
  return '( ' + n.children.map(nodeText).join(joiner) + ' )'
}

const exprText = computed(() => (current.value ? nodeText(current.value.tree) : ''))

const condTargets = ['地质灾害监测组 · 任一采集设备', '水文水利监测组 · 任一采集设备', '森林草原防火组 · 摄像头', '全部 · 卫星通信终端', '全部 · 网关设备', '同站点 · 卫星通信终端', '同站点 · 网关设备', '同设备']
const condOptions = ['触发「数据超限」告警', '触发「设备离线」告警', '触发「卫星链路中断」告警', '触发「供电异常」告警', '触发「烟火识别告警」（置信度>80%）', '电池电量 < 30%', '存在「传感器故障」告警']

const condVisible = ref(false)
const condForm = reactive({ target: condTargets[0], condition: condOptions[0] })
let condParent = null

function addCond(parent) {
  condParent = parent
  condVisible.value = true
}

function confirmCond() {
  condParent.children.push({ target: condForm.target, condition: condForm.condition, not: false })
  condVisible.value = false
}

function addGroup() {
  current.value.tree.children.push({ op: 'OR', children: [] })
}

function newRule() {
  ElMessageBox.prompt('输入业务规则名称', '新建业务规则', { confirmButtonText: '创建', cancelButtonText: '取消' })
    .then(({ value }) => {
      if (!value?.trim()) return
      const id = 'R' + (rules.value.length + 1)
      rules.value.push({
        id, name: value.trim(), desc: '自定义业务规则', level: '重要', hits: 0, enabled: false,
        notify: ['平台推送'], contact: '', tree: { op: 'AND', children: [] }
      })
      activeRule.value = id
    })
    .catch(() => {})
}

function saveRule() {
  ElMessage.success(`规则「${current.value.name}」已保存并下发至规则引擎`)
}

function testRule() {
  ElNotification({
    title: `业务告警（模拟）· ${current.value.level}`,
    message: `规则「${current.value.name}」条件满足，已生成业务告警并通过${current.value.notify.join('、')}通知${current.value.contact || '相关人员'}`,
    type: 'warning',
    duration: 4500
  })
}
</script>

<style scoped>
.rule-item {
  border: 1px solid var(--border-light);
  border-radius: 10px;
  padding: 12px 14px;
  margin-bottom: 10px;
  cursor: pointer;
  transition: all 0.15s;
}

.rule-item:hover { background: #f7fafe; }
.rule-item.active { border-color: #b9cdf7; background: #f3f7fe; box-shadow: 0 3px 12px rgba(37, 99, 235, 0.08); }

.r-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.r-name { font-size: 13.5px; font-weight: 600; }

.r-desc {
  font-size: 11.5px;
  color: var(--text-secondary);
  margin: 6px 0 8px;
  line-height: 1.5;
}

.r-meta {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 11px;
  color: var(--text-secondary);
}

.logic-canvas {
  background:
    radial-gradient(circle, #e2e9f4 1px, transparent 1px) 0 0 / 18px 18px,
    #fafcff;
  border: 1px solid var(--border-light);
  border-radius: 12px;
  padding: 18px;
  overflow-x: auto;
}

.logic-group {
  display: flex;
  align-items: stretch;
  gap: 0;
}

.logic-op-pill {
  display: flex;
  align-items: center;
  padding-right: 12px;
  position: relative;
  flex-shrink: 0;
}

.logic-op-pill::after {
  content: '';
  position: absolute;
  right: 0;
  top: 12%;
  bottom: 12%;
  width: 2px;
  border-radius: 1px;
  background: #c7d6ef;
}

.logic-op-pill.and :deep(.el-input__wrapper) { box-shadow: 0 0 0 1px #93c5fd inset; background: #eff6ff; }
.logic-op-pill.or :deep(.el-input__wrapper) { box-shadow: 0 0 0 1px #fcd34d inset; background: #fffbeb; }

.logic-children {
  display: flex;
  flex-direction: column;
  gap: 9px;
  padding-left: 14px;
  flex: 1;
}

.cond-card {
  display: flex;
  align-items: center;
  gap: 10px;
  background: #fff;
  border: 1px solid #dbe4f2;
  border-radius: 9px;
  padding: 9px 12px;
  max-width: 520px;
  transition: all 0.15s;
}

.cond-card.negated {
  border-color: #fda4af;
  background: #fff7f7;
}

.cond-not {
  width: 24px;
  height: 24px;
  border-radius: 6px;
  border: 1px dashed #cbd5e1;
  color: #94a3b8;
  font-size: 11px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
  user-select: none;
}

.cond-card.negated .cond-not {
  background: #f43f5e;
  border-color: #f43f5e;
  color: #fff;
}

.cond-body { flex: 1; min-width: 0; }

.cond-line1 { font-size: 12.5px; font-weight: 600; }

.cond-line2 { font-size: 11.5px; color: var(--text-secondary); margin-top: 1px; }

.cond-del {
  color: #b6c2d4;
  cursor: pointer;
  flex-shrink: 0;
}

.cond-del:hover { color: #ef4444; }

.rule-expr {
  margin-top: 14px;
  padding: 11px 14px;
  background: #f7f9fd;
  border-radius: 9px;
  font-size: 12.5px;
  display: flex;
  gap: 6px;
  align-items: baseline;
}

.expr-label { color: var(--text-secondary); flex-shrink: 0; }

.rule-expr code {
  font-family: Consolas, monospace;
  color: #1d4fc4;
  line-height: 1.7;
}
</style>
