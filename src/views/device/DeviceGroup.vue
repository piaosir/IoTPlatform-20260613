<template>
  <div class="page">
    <div class="page-header">
      <div>
        <div class="page-title">设备分组</div>
        <div class="page-sub">按连接关系两级分组：一层为自定义分组，二层为站点（与综合态势地图站点关联），支持图形化维护拓扑</div>
      </div>
      <el-button type="primary" @click="addL1"><el-icon style="margin-right: 5px"><Plus /></el-icon>新建一层分组</el-button>
    </div>

    <el-row :gutter="16">
      <!-- 左侧：两级分组树 -->
      <el-col :span="8">
        <div class="card" style="min-height: 620px">
          <div class="card-title">分组结构（一层分组 / 二层站点）</div>
          <div v-for="g in tree" :key="g.id" class="l1-block">
            <div class="group-item l1" :class="{ active: selected?.type === 'l1' && selected.id === g.id }" @click="selectL1(g)">
              <el-icon class="g-expand" :class="{ open: expanded.has(g.id) }" @click.stop="toggleExpand(g.id)"><CaretRight /></el-icon>
              <el-icon class="g-icon"><FolderOpened /></el-icon>
              <div class="g-info">
                <div class="g-name">{{ g.name }}</div>
                <div class="g-desc">{{ g.children.length }} 个站点 · {{ l1DevCount(g) }} 台设备</div>
              </div>
              <el-dropdown trigger="click" @command="(c) => l1Cmd(c, g)">
                <el-icon class="g-more" @click.stop><MoreFilled /></el-icon>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item command="addL2">新增二层站点</el-dropdown-item>
                    <el-dropdown-item command="rename">重命名</el-dropdown-item>
                    <el-dropdown-item command="delete" divided style="color: #ef4444">删除分组</el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </div>

            <template v-if="expanded.has(g.id)">
              <div
                v-for="s in g.children"
                :key="s.id"
                class="group-item l2"
                :class="{ active: selected?.type === 'l2' && selected.id === s.id }"
                @click="selectL2(g, s)"
              >
                <el-icon class="g-icon l2-icon"><LocationFilled /></el-icon>
                <div class="g-info">
                  <div class="g-name">{{ s.name }}</div>
                  <div class="g-desc">{{ s.province ? s.province + ' · ' + s.city + ' · ' : '' }}{{ devCount(s.id) }} 台设备</div>
                </div>
                <el-tooltip v-if="s.onMap" content="与综合态势地图站点关联展示" placement="top">
                  <span class="map-chip">地图站点</span>
                </el-tooltip>
                <el-dropdown trigger="click" @command="(c) => l2Cmd(c, g, s)">
                  <el-icon class="g-more" @click.stop><MoreFilled /></el-icon>
                  <template #dropdown>
                    <el-dropdown-menu>
                      <el-dropdown-item command="pick">选择纳入设备</el-dropdown-item>
                      <el-dropdown-item command="rename">重命名</el-dropdown-item>
                      <el-dropdown-item command="delete" divided style="color: #ef4444">删除站点</el-dropdown-item>
                    </el-dropdown-menu>
                  </template>
                </el-dropdown>
              </div>
            </template>
          </div>
        </div>
      </el-col>

      <!-- 右侧：拓扑展示 -->
      <el-col :span="16">
        <div class="card" style="min-height: 620px">
          <div class="card-title" style="display: flex; justify-content: space-between; align-items: center">
            <span v-if="selected?.type === 'l2'">{{ selected.site.name }} · 连接拓扑</span>
            <span v-else-if="selected?.type === 'l1'">{{ selected.group.name }} · 全部站点拓扑</span>
            <span v-else>连接拓扑</span>
            <el-button v-if="selected?.type === 'l2'" type="primary" size="small" plain @click="openPicker(selectedL1, selected.site)">
              <el-icon style="margin-right: 3px"><Connection /></el-icon>图形化选择设备
            </el-button>
          </div>
          <div class="rel-intro">
            采集设备经网关汇聚后，由卫星通信终端回传平台；二层站点的分组情况与综合态势大屏地图上的站点联动展示。
          </div>

          <template v-if="selected?.type === 'l2'">
            <SiteTopo :site="selected.site" :chains="chainsOf(selected.site.id)" />
          </template>

          <template v-else-if="selected?.type === 'l1'">
            <div v-for="s in selected.group.children" :key="s.id" class="site-section">
              <div class="site-head">
                <el-icon style="color: #2563eb"><LocationFilled /></el-icon>
                <b>{{ s.name }}</b>
                <span class="site-meta">{{ devCount(s.id) }} 台设备</span>
                <el-button link type="primary" size="small" style="margin-left: auto" @click="selectL2(selected.group, s)">查看站点</el-button>
              </div>
              <SiteTopo :site="s" :chains="chainsOf(s.id)" compact />
            </div>
            <el-empty v-if="!selected.group.children.length" description="该分组暂无二层站点" :image-size="80" />
          </template>

          <el-empty v-else description="请选择左侧一层分组或二层站点" :image-size="90" />
        </div>
      </el-col>
    </el-row>

    <!-- 图形化选择设备 -->
    <el-dialog v-model="pickerVisible" :title="`选择纳入「${pickerSite?.name}」的设备`" width="860px" top="6vh">
      <el-alert type="info" :closable="false" show-icon style="margin-bottom: 14px"
        title="点击设备卡片选中 / 取消，按采集设备 — 网关 — 卫星通信终端建立该站点的拓扑关系" />
      <div class="pick-cols">
        <div class="pick-col" v-for="col in pickerCols" :key="col.type">
          <div class="pick-col-head" :style="{ color: col.color }">
            <el-icon><component :is="col.icon" /></el-icon>{{ col.type }}
            <span class="pick-count">{{ col.list.filter((d) => picked.has(d.id)).length }}/{{ col.list.length }}</span>
          </div>
          <div class="pick-list">
            <div
              v-for="d in col.list"
              :key="d.id"
              class="pick-card"
              :class="{ on: picked.has(d.id) }"
              @click="togglePick(d.id)"
            >
              <i class="dot" :class="d.status"></i>
              <div class="pick-info">
                <div class="pick-name">{{ d.name }}</div>
                <div class="pick-meta">{{ d.id }}<span v-if="d.siteId !== pickerSite?.id" class="pick-from"> · 来自 {{ d.site }}</span></div>
              </div>
              <el-icon v-if="picked.has(d.id)" class="pick-check"><CircleCheckFilled /></el-icon>
            </div>
            <div v-if="!col.list.length" class="pick-empty">无可选设备</div>
          </div>
        </div>
      </div>
      <template #footer>
        <span style="float: left; font-size: 12.5px; color: var(--text-secondary); line-height: 32px">已选 {{ picked.size }} 台设备</span>
        <el-button @click="pickerVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmPick">保存拓扑关系</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, h, defineComponent } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { devices, buildGroupTree } from '../../mock/devices'

const ver = ref(0) // 设备归属变更后触发重算

const tree = ref(
  buildGroupTree().map((g) => ({ ...g, children: g.children.map((s) => ({ ...s, onMap: true })) }))
)
const expanded = ref(new Set([tree.value[0].id]))
const selected = ref({ type: 'l1', id: tree.value[0].id, group: tree.value[0] })
const selectedL1 = computed(() => (selected.value?.type === 'l2' ? selected.value.group : selected.value?.group))

function toggleExpand(id) {
  expanded.value.has(id) ? expanded.value.delete(id) : expanded.value.add(id)
  expanded.value = new Set(expanded.value)
}

function selectL1(g) {
  selected.value = { type: 'l1', id: g.id, group: g }
  if (!expanded.value.has(g.id)) toggleExpand(g.id)
}

function selectL2(g, s) {
  selected.value = { type: 'l2', id: s.id, group: g, site: s }
}

function devCount(siteId) {
  ver.value
  return devices.filter((d) => d.siteId === siteId).length
}

function l1DevCount(g) {
  ver.value
  return g.children.reduce((sum, s) => sum + devices.filter((d) => d.siteId === s.id).length, 0)
}

/* ---------- 一层 / 二层 CRUD ---------- */
let l1Seq = 7
let l2Seq = 33

function addL1() {
  ElMessageBox.prompt('输入一层分组名称（自定义）', '新建一层分组', { confirmButtonText: '创建', cancelButtonText: '取消' })
    .then(({ value }) => {
      if (value && value.trim()) {
        const g = { id: 'GRP-' + String(l1Seq++).padStart(2, '0'), name: value.trim(), business: '', desc: '自定义分组', children: [] }
        tree.value.push(g)
        selectL1(g)
        ElMessage.success('一层分组已创建，可在其下新增二层站点')
      }
    })
    .catch(() => {})
}

function l1Cmd(cmd, g) {
  if (cmd === 'rename') {
    ElMessageBox.prompt('输入新的分组名称', '重命名一层分组', { inputValue: g.name })
      .then(({ value }) => { if (value && value.trim()) { g.name = value.trim(); ElMessage.success('已重命名') } })
      .catch(() => {})
  } else if (cmd === 'delete') {
    ElMessageBox.confirm(`删除「${g.name}」将同时移除其下 ${g.children.length} 个二层站点的分组关系，确认？`, '删除一层分组', { type: 'warning' })
      .then(() => {
        tree.value = tree.value.filter((x) => x.id !== g.id)
        if (selected.value?.group?.id === g.id) selected.value = tree.value[0] ? { type: 'l1', id: tree.value[0].id, group: tree.value[0] } : null
        ElMessage.success('一层分组已删除')
      })
      .catch(() => {})
  } else if (cmd === 'addL2') {
    ElMessageBox.prompt('输入二层站点名称', `在「${g.name}」下新增二层站点`, { confirmButtonText: '创建', cancelButtonText: '取消' })
      .then(({ value }) => {
        if (value && value.trim()) {
          g.children.push({ id: 'ST-' + String(l2Seq++).padStart(4, '0'), name: value.trim(), province: '', city: '', onMap: false })
          if (!expanded.value.has(g.id)) toggleExpand(g.id)
          ElMessage.success('二层站点已创建，可通过「选择纳入设备」建立拓扑')
        }
      })
      .catch(() => {})
  }
}

function l2Cmd(cmd, g, s) {
  if (cmd === 'rename') {
    ElMessageBox.prompt('输入新的站点名称', '重命名二层站点', { inputValue: s.name })
      .then(({ value }) => { if (value && value.trim()) { s.name = value.trim(); ElMessage.success('已重命名') } })
      .catch(() => {})
  } else if (cmd === 'delete') {
    ElMessageBox.confirm(`删除二层站点「${s.name}」？其下设备将变为未分组。`, '删除二层站点', { type: 'warning' })
      .then(() => {
        g.children = g.children.filter((x) => x.id !== s.id)
        if (selected.value?.type === 'l2' && selected.value.id === s.id) selectL1(g)
        ElMessage.success('二层站点已删除')
      })
      .catch(() => {})
  } else if (cmd === 'pick') {
    openPicker(g, s)
  }
}

/* ---------- 拓扑链路计算 ---------- */
function chainsOf(siteId) {
  ver.value
  const devs = devices.filter((d) => d.siteId === siteId)
  const collectors = devs.filter((d) => d.deviceType === '采集设备')
  const gateways = devs.filter((d) => d.deviceType === '网关设备')
  const sats = devs.filter((d) => d.deviceType === '卫星通信终端')
  const chains = []
  if (gateways.length) {
    gateways.forEach((gw, i) => {
      const myCollect = collectors.filter((_, k) => k % gateways.length === i)
      chains.push({
        collectors: myCollect,
        gateway: gw,
        sat: sats.length ? sats[i % sats.length] : null
      })
    })
  } else if (collectors.length || sats.length) {
    chains.push({ collectors, gateway: null, sat: sats[0] || null })
  }
  return chains
}

/* ---------- 站点拓扑子组件（图形化展示） ---------- */
const SiteTopo = defineComponent({
  props: { site: Object, chains: Array, compact: Boolean },
  setup(props) {
    return () => {
      if (!props.chains.length) {
        return h('div', { class: 'topo-empty' }, '该站点暂未纳入设备，点击「图形化选择设备」建立拓扑')
      }
      return h('div', { class: ['topo-wrap', { compact: props.compact }] },
        props.chains.map((c, i) =>
          h('div', { class: 'topo', key: i }, [
            h('div', { class: 'topo-node collect' }, [
              h('div', { class: 'n-badge' }, '采'),
              h('div', [
                h('div', { class: 'n-name' }, c.collectors.length ? `${c.collectors[0].name}${c.collectors.length > 1 ? ' 等' : ''}` : '（无采集设备）'),
                h('div', { class: 'n-type' }, `采集设备 ×${c.collectors.length}`)
              ])
            ]),
            h('div', { class: 'topo-link' }, [h('span', { class: 'link-label' }, '现场汇聚')]),
            c.gateway
              ? h('div', { class: 'topo-node gateway' }, [
                  h('div', { class: 'n-badge' }, '关'),
                  h('div', [h('div', { class: 'n-name' }, c.gateway.name), h('div', { class: 'n-type' }, '网关设备')])
                ])
              : h('div', { class: 'topo-node gateway dashed' }, [
                  h('div', { class: 'n-badge' }, '关'),
                  h('div', [h('div', { class: 'n-name' }, '直连回传'), h('div', { class: 'n-type' }, '无网关')])
                ]),
            h('div', { class: 'topo-link' }, [h('span', { class: 'link-label' }, '卫星链路')]),
            c.sat
              ? h('div', { class: 'topo-node sat' }, [
                  h('div', { class: 'n-badge' }, '星'),
                  h('div', [h('div', { class: 'n-name' }, c.sat.name), h('div', { class: 'n-type' }, '卫星通信终端')])
                ])
              : h('div', { class: 'topo-node sat dashed' }, [
                  h('div', { class: 'n-badge' }, '星'),
                  h('div', [h('div', { class: 'n-name' }, '待配置'), h('div', { class: 'n-type' }, '卫星通信终端')])
                ])
          ])
        )
      )
    }
  }
})

/* ---------- 图形化选择设备 ---------- */
const pickerVisible = ref(false)
const pickerSite = ref(null)
const pickerGroup = ref(null)
const picked = ref(new Set())

const pickerCols = computed(() => {
  if (!pickerSite.value) return []
  ver.value
  // 候选：本站点设备 + 同一一层分组内其他站点设备
  const siteIds = new Set((pickerGroup.value?.children || []).map((s) => s.id))
  const candidates = devices.filter((d) => d.siteId === pickerSite.value.id || siteIds.has(d.siteId))
  return [
    { type: '采集设备', icon: 'Odometer', color: '#0e9f6e', list: candidates.filter((d) => d.deviceType === '采集设备') },
    { type: '网关设备', icon: 'Connection', color: '#b45309', list: candidates.filter((d) => d.deviceType === '网关设备') },
    { type: '卫星通信终端', icon: 'Position', color: '#7c3aed', list: candidates.filter((d) => d.deviceType === '卫星通信终端') }
  ]
})

function openPicker(g, s) {
  pickerGroup.value = g
  pickerSite.value = s
  picked.value = new Set(devices.filter((d) => d.siteId === s.id).map((d) => d.id))
  pickerVisible.value = true
}

function togglePick(id) {
  picked.value.has(id) ? picked.value.delete(id) : picked.value.add(id)
  picked.value = new Set(picked.value)
}

function confirmPick() {
  const s = pickerSite.value
  const g = pickerGroup.value
  devices.forEach((d) => {
    if (picked.value.has(d.id)) {
      d.siteId = s.id
      d.site = s.name
      d.groupL1 = g.name
      d.groupL2 = s.name
    } else if (d.siteId === s.id) {
      d.siteId = ''
      d.site = '未分组'
      d.groupL2 = '未分组'
    }
  })
  ver.value++
  pickerVisible.value = false
  ElMessage.success(`「${s.name}」拓扑关系已更新，共纳入 ${picked.value.size} 台设备`)
}
</script>

<style scoped>
.l1-block {
  margin-bottom: 4px;
}

.group-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 10px;
  border-radius: 9px;
  cursor: pointer;
  border: 1px solid transparent;
  transition: all 0.15s;
  margin-bottom: 3px;
}

.group-item:hover {
  background: #f5f8fe;
}

.group-item.active {
  background: #edf3fe;
  border-color: #c2d4fa;
}

.group-item.l2 {
  margin-left: 26px;
  padding: 8px 10px;
}

.g-expand {
  color: #9aa6b8;
  font-size: 13px;
  transition: transform 0.18s;
  flex-shrink: 0;
}

.g-expand.open {
  transform: rotate(90deg);
}

.g-icon {
  color: #2563eb;
  font-size: 17px;
  flex-shrink: 0;
}

.l2-icon {
  color: #8b5cf6;
  font-size: 14px;
}

.g-info {
  flex: 1;
  min-width: 0;
}

.g-name {
  font-size: 13px;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.g-desc {
  font-size: 11px;
  color: var(--text-secondary);
  margin-top: 1px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.g-more {
  color: #9aa6b8;
  cursor: pointer;
  flex-shrink: 0;
}

.map-chip {
  flex-shrink: 0;
  font-size: 10px;
  color: #0e9f6e;
  background: #f0fbf7;
  border: 1px solid #a7e3cd;
  border-radius: 4px;
  padding: 1px 6px;
}

.rel-intro {
  font-size: 12.5px;
  color: var(--text-secondary);
  background: #f7f9fd;
  border: 1px dashed #dde5f0;
  border-radius: 8px;
  padding: 9px 13px;
  margin-bottom: 16px;
}

/* 站点小节（一层视角） */
.site-section {
  margin-bottom: 18px;
}

.site-head {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 13.5px;
  margin-bottom: 9px;
}

.site-meta {
  font-size: 11.5px;
  color: var(--text-secondary);
}

/* 拓扑链 */
:deep(.topo-wrap.compact .topo) {
  padding: 10px 13px;
}

:deep(.topo) {
  display: flex;
  align-items: center;
  padding: 14px 16px;
  border: 1px solid var(--border-light);
  border-radius: 10px;
  margin-bottom: 10px;
  background: linear-gradient(90deg, #fafcff, #fff);
}

:deep(.topo-node) {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 9px 13px;
  border-radius: 9px;
  border: 1px solid;
  min-width: 172px;
}

:deep(.topo-node.dashed) {
  border-style: dashed;
  opacity: 0.65;
}

:deep(.topo-node.collect) { border-color: #a7e3cd; background: #f0fbf7; color: #0e9f6e; }
:deep(.topo-node.gateway) { border-color: #fcd9a0; background: #fef9ef; color: #b45309; }
:deep(.topo-node.sat) { border-color: #d2c5fa; background: #f6f3fe; color: #7c3aed; }

:deep(.n-badge) {
  width: 26px;
  height: 26px;
  border-radius: 7px;
  background: currentColor;
  position: relative;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
}

:deep(.topo-node.collect .n-badge) { background: #d8f3e8; color: #0e9f6e; }
:deep(.topo-node.gateway .n-badge) { background: #fdeed2; color: #b45309; }
:deep(.topo-node.sat .n-badge) { background: #e9e1fd; color: #7c3aed; }

:deep(.n-name) {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--text-main);
  max-width: 150px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

:deep(.n-type) {
  font-size: 11px;
  opacity: 0.8;
}

:deep(.topo-link) {
  flex: 1;
  min-width: 48px;
  height: 2px;
  background: repeating-linear-gradient(90deg, #b9c8e2 0 6px, transparent 6px 12px);
  position: relative;
  margin: 0 8px;
}

:deep(.topo-link::after) {
  content: '▸';
  position: absolute;
  right: -4px;
  top: -9px;
  color: #8da3c8;
  font-size: 12px;
}

:deep(.link-label) {
  position: absolute;
  top: -20px;
  left: 50%;
  transform: translateX(-50%);
  font-size: 10.5px;
  color: #7d8da6;
  white-space: nowrap;
  background: #fff;
  padding: 0 6px;
}

:deep(.topo-empty) {
  padding: 40px 0;
  text-align: center;
  font-size: 12.5px;
  color: var(--text-secondary);
}

/* 图形化设备选择 */
.pick-cols {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

.pick-col-head {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  font-weight: 600;
  margin-bottom: 9px;
}

.pick-count {
  margin-left: auto;
  font-size: 11px;
  font-weight: 400;
  color: var(--text-secondary);
}

.pick-list {
  display: flex;
  flex-direction: column;
  gap: 7px;
  max-height: 380px;
  overflow-y: auto;
  padding-right: 2px;
}

.pick-card {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 9px 11px;
  border: 1px solid var(--border-light);
  border-radius: 9px;
  cursor: pointer;
  transition: all 0.15s;
}

.pick-card:hover {
  border-color: #b9cdf7;
}

.pick-card.on {
  border-color: #2563eb;
  background: #f3f7fe;
}

.pick-info {
  flex: 1;
  min-width: 0;
}

.pick-name {
  font-size: 12.5px;
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.pick-meta {
  font-size: 10.5px;
  color: var(--text-secondary);
  margin-top: 1px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.pick-from {
  color: #b45309;
}

.pick-check {
  color: #2563eb;
  font-size: 16px;
  flex-shrink: 0;
}

.pick-empty {
  font-size: 12px;
  color: var(--text-secondary);
  text-align: center;
  padding: 18px 0;
}
</style>
