<template>
  <div class="page">
    <div class="page-header">
      <div>
        <div class="page-title">业务类型管理</div>
        <div class="page-sub">维护平台业务类型，设备接入时从中选择业务标签，综合态势按标签统计设备数量</div>
      </div>
      <el-button type="primary" @click="openAdd"><el-icon style="margin-right: 5px"><Plus /></el-icon>新增业务类型</el-button>
    </div>

    <div class="card">
      <div class="toolbar">
        <el-input v-model="kw" placeholder="搜索业务类型名称 / 编码" clearable style="width: 250px" :prefix-icon="Search" />
      </div>

      <el-table :data="filtered" stripe>
        <el-table-column prop="id" label="类型编号" width="100">
          <template #default="{ row }"><code class="biz-id">{{ row.id }}</code></template>
        </el-table-column>
        <el-table-column prop="name" label="业务类型名称" min-width="150" />
        <el-table-column prop="code" label="类型编码" width="130">
          <template #default="{ row }"><code class="biz-code">{{ row.code }}</code></template>
        </el-table-column>
        <el-table-column prop="desc" label="业务描述" min-width="280" show-overflow-tooltip />
        <el-table-column label="关联设备" width="100" align="center">
          <template #default="{ row }">
            <el-tag size="small" effect="plain" type="primary">{{ deviceCountOf(row.name) }} 台</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="165" />
        <el-table-column label="启用" width="76">
          <template #default="{ row }"><el-switch v-model="row.enabled" size="small" /></template>
        </el-table-column>
        <el-table-column label="操作" width="130" align="center" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="openEdit(row)">编辑</el-button>
            <el-popconfirm :title="deviceCountOf(row.name) ? `仍有 ${deviceCountOf(row.name)} 台设备配置该标签，确认删除？` : '确认删除该业务类型？'" @confirm="remove(row)">
              <template #reference><el-button link type="danger" size="small">删除</el-button></template>
            </el-popconfirm>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 新增 / 编辑 -->
    <el-dialog v-model="dlgVisible" :title="editRow ? '编辑业务类型' : '新增业务类型'" width="500px">
      <el-form :model="form" label-width="96px">
        <el-form-item label="类型名称" required>
          <el-input v-model="form.name" placeholder="如：水文水利监测" maxlength="16" />
        </el-form-item>
        <el-form-item label="类型编码" required>
          <el-input v-model="form.code" placeholder="英文编码，如 hydrology" />
        </el-form-item>
        <el-form-item label="业务描述">
          <el-input v-model="form.desc" type="textarea" :rows="3" placeholder="描述该业务类型覆盖的监测对象与场景" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dlgVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmSave">{{ editRow ? '保存' : '创建' }}</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import { Search } from '@element-plus/icons-vue'
import { bizTypes } from '../../mock/bizTypes'
import { devices } from '../../mock/devices'

const list = ref([...bizTypes])
const kw = ref('')

const filtered = computed(() =>
  list.value.filter((t) => !kw.value || t.name.includes(kw.value) || t.code.includes(kw.value.toLowerCase()))
)

function deviceCountOf(name) {
  return devices.filter((d) => d.bizType === name).length
}

const dlgVisible = ref(false)
const editRow = ref(null)
const form = reactive({ name: '', code: '', desc: '' })

function openAdd() {
  editRow.value = null
  Object.assign(form, { name: '', code: '', desc: '' })
  dlgVisible.value = true
}

function openEdit(row) {
  editRow.value = row
  Object.assign(form, { name: row.name, code: row.code, desc: row.desc })
  dlgVisible.value = true
}

function confirmSave() {
  if (!form.name.trim()) return ElMessage.warning('请输入类型名称')
  if (!form.code.trim()) return ElMessage.warning('请输入类型编码')
  if (editRow.value) {
    Object.assign(editRow.value, { name: form.name.trim(), code: form.code.trim(), desc: form.desc })
    ElMessage.success('业务类型已更新')
  } else {
    const d = new Date()
    const p = (n) => String(n).padStart(2, '0')
    list.value.push({
      id: 'BT-' + String(list.value.length + 1).padStart(2, '0'),
      name: form.name.trim(),
      code: form.code.trim(),
      desc: form.desc,
      createTime: `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`,
      enabled: true
    })
    ElMessage.success('业务类型已创建，设备接入时可选择该标签')
  }
  dlgVisible.value = false
}

function remove(row) {
  list.value = list.value.filter((t) => t.id !== row.id)
  ElMessage.success('业务类型已删除')
}
</script>

<style scoped>
.biz-id {
  font-family: Consolas, monospace;
  font-size: 12px;
  color: #1d4fc4;
  background: #edf3fe;
  padding: 2px 7px;
  border-radius: 5px;
}

.biz-code {
  font-family: Consolas, monospace;
  font-size: 12px;
  color: #0e9f6e;
  background: #f0fbf7;
  padding: 2px 7px;
  border-radius: 5px;
}
</style>
