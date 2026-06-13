import { sites } from './sites'
import { thingModels } from './thingModels'

// 设备清单（确定性生成，保证演示数据稳定）
const firstNames = ['01', '02', '03', '04', '05', '06']
const fwVersions = ['V2.3.1', 'V2.3.0', 'V2.2.5', 'V3.0.2', 'V3.1.0', 'V1.9.8']

function seeded(i, mod) {
  return ((i * 2654435761) >>> 8) % mod
}

const modelBySeq = [
  thingModels[0], thingModels[1], thingModels[2], thingModels[4],
  thingModels[3], thingModels[5], thingModels[0], thingModels[4],
  thingModels[1], thingModels[6], thingModels[2], thingModels[0]
]

export const devices = []
let seq = 1
for (let s = 0; s < sites.length; s++) {
  const site = sites[s]
  const count = 4 + seeded(s + 7, 3) // 每站 4~6 台代表设备
  for (let k = 0; k < count; k++) {
    const model = modelBySeq[(s + k) % modelBySeq.length]
    const i = seq
    const offline = seeded(i + 13, 17) === 0
    const alarm = !offline && seeded(i + 5, 23) === 0
    const id = `DEV-2026-${String(1000 + i)}`
    devices.push({
      id,
      name: `${model.name.replace('传感器', '').replace('高清球机摄像头', '球机').replace('智能边缘', '').replace('频段通信终端', '').replace('频段数据终端', '').slice(0, 6)}-${site.city.slice(0, 2)}${firstNames[k % 6]}`,
      modelId: model.id,
      modelName: model.name,
      deviceType: model.deviceType,
      subType: model.subType,
      protocol: model.accessProtocol,
      site: site.name,
      siteId: site.id,
      province: site.province,
      region: site.region,
      bizType: site.business,
      group: site.business,
      groupL1: site.business + '组',
      groupL2: site.name,
      enabled: seeded(i + 3, 19) !== 0,
      status: offline ? 'offline' : alarm ? 'alarm' : 'online',
      firmware: fwVersions[seeded(i, 6)],
      lastOnline: `2026-06-${String(10 + (i % 3)).padStart(2, '0')} ${String(8 + (i % 14)).padStart(2, '0')}:${String(i % 60).padStart(2, '0')}:${String((i * 7) % 60).padStart(2, '0')}`,
      activateDate: `2025-${String(1 + (i % 12)).padStart(2, '0')}-${String(1 + (i % 28)).padStart(2, '0')}`
    })
    seq++
  }
}

export const deviceStatusMeta = {
  online: { label: '在线', color: '#22c55e', tag: 'success' },
  offline: { label: '离线', color: '#94a3b8', tag: 'info' },
  alarm: { label: '告警', color: '#ef4444', tag: 'danger' }
}

export function deviceSummary() {
  const total = devices.length
  const online = devices.filter((d) => d.status === 'online').length
  const offline = devices.filter((d) => d.status === 'offline').length
  const alarm = devices.filter((d) => d.status === 'alarm').length
  return { total, online, offline, alarm, onlineRate: ((online / total) * 100).toFixed(1) }
}

export function summaryByType() {
  const types = ['采集设备', '网关设备', '卫星通信终端']
  return types.map((t) => {
    const list = devices.filter((d) => d.deviceType === t)
    return {
      type: t,
      total: list.length,
      online: list.filter((d) => d.status === 'online').length,
      offline: list.filter((d) => d.status === 'offline').length,
      alarm: list.filter((d) => d.status === 'alarm').length
    }
  })
}

// 设备分组：按连接关系的两级分组
// 一层：自定义名称的连接分组（可增删改查）；二层：站点（与综合态势地图站点关联）
export const deviceGroups = [
  { id: 'GRP-01', business: '水文水利监测', name: '水文水利监测组', desc: '水文站点全部监测设备', count: devices.filter((d) => d.group === '水文水利监测').length },
  { id: 'GRP-02', business: '地质灾害监测', name: '地质灾害监测组', desc: '地灾隐患点监测设备', count: devices.filter((d) => d.group === '地质灾害监测').length },
  { id: 'GRP-03', business: '森林草原防火', name: '森林草原防火组', desc: '防火瞭望与烟火识别设备', count: devices.filter((d) => d.group === '森林草原防火').length },
  { id: 'GRP-04', business: '电力设施监测', name: '电力设施监测组', desc: '输电走廊与场站监测设备', count: devices.filter((d) => d.group === '电力设施监测').length },
  { id: 'GRP-05', business: '应急通信保障', name: '应急通信保障组', desc: '应急通信卫星终端及配套', count: devices.filter((d) => d.group === '应急通信保障').length },
  { id: 'GRP-06', business: '生态环境监测', name: '生态环境监测组', desc: '生态要素长期观测设备', count: devices.filter((d) => d.group === '生态环境监测').length }
]

// 两级分组树：一层分组 → 二层站点（站点与综合态势地图联动）
export function buildGroupTree() {
  return deviceGroups.map((g) => ({
    ...g,
    children: sites
      .filter((s) => s.business === g.business)
      .map((s) => ({
        id: s.id,
        name: s.name,
        province: s.province,
        city: s.city,
        deviceCount: devices.filter((d) => d.siteId === s.id).length
      }))
  }))
}
