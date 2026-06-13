// 告警记录
// level: critical 紧急 / major 重要 / minor 次要 / hint 提示
export const alarms = [
  { id: 'AL-20260612-001', time: '2026-06-12 09:21:03', level: 'critical', site: '怒江峡谷地灾监测点', device: '卫通终端-怒江01', deviceType: '卫星通信终端', type: '卫星链路中断', content: 'Ku频段链路连续中断 12 分钟，已自动切换至C频段备份通道', status: 'pending' },
  { id: 'AL-20260612-002', time: '2026-06-12 08:47:55', level: 'major', site: '怒江峡谷地灾监测点', device: '水文-怒江02', deviceType: '采集设备', type: '数据超限', content: '位移速率 4.2mm/h，超过预警阈值 3.0mm/h', status: 'processing' },
  { id: 'AL-20260612-003', time: '2026-06-12 08:32:10', level: 'major', site: '黄海近岸浮标监测站', device: '卫通终端-连云港01', deviceType: '卫星通信终端', type: '流量达量', content: '当月流量已使用 97%，即将触发限速', status: 'pending' },
  { id: 'AL-20260612-004', time: '2026-06-12 07:58:41', level: 'minor', site: '祁连山冰川监测站', device: '卫通终端-张掖01', deviceType: '卫星通信终端', type: '供电异常', content: '主电源失电，已切换至备用电池供电', status: 'processing' },
  { id: 'AL-20260612-005', time: '2026-06-12 07:12:33', level: 'critical', site: '乌蒙山区地灾监测点', device: '雨量-毕节01', deviceType: '采集设备', type: '强降雨告警', content: '10 分钟雨量 28.5mm，达到红色预警等级', status: 'processing' },
  { id: 'AL-20260612-006', time: '2026-06-12 06:40:19', level: 'major', site: '乌蒙山区地灾监测点', device: '网关-毕节01', deviceType: '网关设备', type: '设备离线', content: '边缘网关心跳丢失，下挂 8 台设备数据中断', status: 'pending' },
  { id: 'AL-20260611-007', time: '2026-06-11 23:05:48', level: 'minor', site: '川西高原应急通信站', device: '卫通终端-甘孜01', deviceType: '卫星通信终端', type: '链路降级', content: '信噪比降至 7.2dB，链路质量等级降为中', status: 'resolved' },
  { id: 'AL-20260611-008', time: '2026-06-11 21:50:02', level: 'hint', site: '三江源生态监测站', device: '墒情-玉树03', deviceType: '采集设备', type: '低电量提示', content: '电池电量 18%，建议安排现场维护', status: 'resolved' },
  { id: 'AL-20260611-009', time: '2026-06-11 20:14:27', level: 'major', site: '大兴安岭防火瞭望站', device: '球机-大兴01', deviceType: '采集设备', type: '烟火识别告警', content: '东北方向识别疑似烟雾，置信度 82%，已联动抓拍', status: 'resolved' },
  { id: 'AL-20260611-010', time: '2026-06-11 18:33:56', level: 'minor', site: '塔克拉玛干输电监测段', device: '卫通终端-巴州03', deviceType: '卫星通信终端', type: '设备离线', content: '终端断电离线，最后在线 2026-06-11 18:31', status: 'pending' },
  { id: 'AL-20260611-011', time: '2026-06-11 16:08:11', level: 'hint', site: '黄河壶口水文监测站', device: '水文-延安01', deviceType: '采集设备', type: '数据波动', content: '水位 10 分钟变化 0.45m，超出常规波动范围', status: 'resolved' },
  { id: 'AL-20260611-012', time: '2026-06-11 14:27:39', level: 'major', site: '怒江峡谷地灾监测点', device: '卫通终端-怒江01', deviceType: '卫星通信终端', type: '部组件故障', content: '功放模块温度异常（78℃），存在过热风险', status: 'processing' },
  { id: 'AL-20260611-013', time: '2026-06-11 11:42:50', level: 'hint', site: '舟山海岛通信保障站', device: '卫通终端-舟山02', deviceType: '卫星通信终端', type: '服务临近到期', content: 'Ka高通量宽带套餐将于 2026-06-15 到期，请及时续订', status: 'pending' },
  { id: 'AL-20260611-014', time: '2026-06-11 09:55:24', level: 'minor', site: '黄海近岸浮标监测站', device: '浮标-连云港02', deviceType: '采集设备', type: '设备离线', content: '浮标传感器离线 35 分钟后自动恢复', status: 'resolved' },
  { id: 'AL-20260610-015', time: '2026-06-10 22:18:07', level: 'major', site: '呼伦贝尔草原防火站', device: '卫通终端-呼伦贝尔02', deviceType: '卫星通信终端', type: '数据回传失败', content: 'C频段数据回传连续失败 5 次，信号等级 3 级', status: 'resolved' },
  { id: 'AL-20260610-016', time: '2026-06-10 19:36:45', level: 'hint', site: '三峡库区岸坡监测站', device: '网关-万州01', deviceType: '网关设备', type: '链路切换', content: '上联链路由 4G 切换至卫星通道', status: 'resolved' },
  { id: 'AL-20260610-017', time: '2026-06-10 15:02:31', level: 'minor', site: '泰山气象生态监测站', device: '球机-泰安01', deviceType: '采集设备', type: '存储告警', content: '本地存储占用 91%，建议清理或扩容', status: 'resolved' },
  { id: 'AL-20260610-018', time: '2026-06-10 12:44:58', level: 'critical', site: '黄海近岸浮标监测站', device: '卫通终端-连云港01', deviceType: '卫星通信终端', type: '卫星链路中断', content: 'Ka 波束信号丢失，链路中断 26 分钟', status: 'resolved' },
  { id: 'AL-20260610-019', time: '2026-06-10 10:21:14', level: 'hint', site: '武夷山生态监测站', device: '墒情-南平02', deviceType: '采集设备', type: '低电量提示', content: '电池电量 22%，太阳能充电效率偏低', status: 'resolved' },
  { id: 'AL-20260610-020', time: '2026-06-10 08:09:36', level: 'minor', site: '阿尔泰山防火瞭望站', device: '卫通终端-阿勒泰01', deviceType: '卫星通信终端', type: '流量余量不足', content: '本月套餐流量剩余 14%，预计 6 月 24 日耗尽', status: 'pending' }
]

export const alarmLevelMeta = {
  critical: { label: '紧急', color: '#ef4444', tag: 'danger' },
  major: { label: '重要', color: '#f97316', tag: 'warning' },
  minor: { label: '次要', color: '#eab308', tag: 'warning' },
  hint: { label: '提示', color: '#3b82f6', tag: 'info' }
}

export const alarmStatusMeta = {
  pending: { label: '未处理', tag: 'danger' },
  processing: { label: '处理中', tag: 'warning' },
  resolved: { label: '已处理', tag: 'success' }
}

export function alarmSummary() {
  const total = 821
  const resolved = 798
  return { total, resolved, pending: total - resolved, rate: ((resolved / total) * 100).toFixed(1) }
}

// 近30天事件趋势（总览图表用）
export const alarmTrend = {
  dates: ['05-29', '05-30', '05-31', '06-01', '06-02', '06-03', '06-04', '06-05', '06-06', '06-07', '06-08', '06-09', '06-10', '06-11', '06-12'],
  totals: [42, 38, 51, 45, 39, 58, 62, 47, 41, 36, 49, 55, 44, 38, 33],
  resolved: [40, 37, 49, 44, 38, 55, 60, 46, 40, 35, 47, 52, 43, 36, 30]
}
