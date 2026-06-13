// 业务类型（物模型管理 — 业务类型管理，支持增删改查）
// 设备接入时从此列表选择业务标签，综合态势按标签统计设备数量
export const bizTypes = [
  { id: 'BT-01', name: '水文水利监测', code: 'hydrology', desc: '江河湖库水位、流速、雨量等水文要素监测业务', createTime: '2025-10-12 09:30:00', enabled: true },
  { id: 'BT-02', name: '地质灾害监测', code: 'geohazard', desc: '滑坡、泥石流等地灾隐患点位移与降雨监测业务', createTime: '2025-10-12 09:32:00', enabled: true },
  { id: 'BT-03', name: '森林草原防火', code: 'fireproof', desc: '林区草原烟火识别、瞭望监控与气象监测业务', createTime: '2025-10-18 14:05:00', enabled: true },
  { id: 'BT-04', name: '电力设施监测', code: 'power', desc: '输电走廊、变电场站设备状态与环境监测业务', createTime: '2025-10-25 11:18:00', enabled: true },
  { id: 'BT-05', name: '应急通信保障', code: 'emergency', desc: '应急场景卫星通信链路保障与便携站接入业务', createTime: '2025-11-02 16:40:00', enabled: true },
  { id: 'BT-06', name: '生态环境监测', code: 'ecology', desc: '生态保护区气象、水质、物候等长期观测业务', createTime: '2025-11-10 10:02:00', enabled: true }
]
