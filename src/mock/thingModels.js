// 物模型（对标 OneNet：功能定义 = 属性 / 事件 / 服务）
export const deviceTypes = ['采集设备', '网关设备', '卫星通信终端']
export const collectSubTypes = ['传感器', '摄像头']

export const thingModels = [
  {
    id: 'TM-001',
    name: '多要素水文传感器',
    deviceType: '采集设备',
    subType: '传感器',
    accessProtocol: 'MQTT',
    dataProtocol: '标准物模型 JSON',
    deviceCount: 86,
    createTime: '2025-11-03 10:22:18',
    desc: '集成水位、流速、水温等要素的一体化水文监测传感器',
    properties: [
      { identifier: 'water_level', name: '水位', dataType: 'float', unit: 'm', accessMode: 'r', range: '0 ~ 50' },
      { identifier: 'flow_velocity', name: '流速', dataType: 'float', unit: 'm/s', accessMode: 'r', range: '0 ~ 15' },
      { identifier: 'water_temp', name: '水温', dataType: 'float', unit: '℃', accessMode: 'r', range: '-10 ~ 60' },
      { identifier: 'battery', name: '电池电量', dataType: 'int32', unit: '%', accessMode: 'r', range: '0 ~ 100' },
      { identifier: 'report_interval', name: '上报周期', dataType: 'int32', unit: 'min', accessMode: 'rw', range: '1 ~ 1440' }
    ],
    events: [
      { identifier: 'level_over_limit', name: '水位超限告警', type: 'alert', outputs: 'water_level, 阈值, 时间戳' },
      { identifier: 'low_battery', name: '低电量提示', type: 'info', outputs: 'battery' },
      { identifier: 'sensor_fault', name: '传感器故障', type: 'fault', outputs: '故障码, 故障描述' }
    ],
    services: [
      { identifier: 'set_interval', name: '设置上报周期', callType: 'sync', inputs: 'interval(int32, min)', desc: '远程调整数据上报周期' },
      { identifier: 'manual_sample', name: '立即采样', callType: 'async', inputs: '—', desc: '触发一次立即采样上报' },
      { identifier: 'reboot', name: '设备重启', callType: 'async', inputs: '—', desc: '远程重启传感器' }
    ]
  },
  {
    id: 'TM-002',
    name: '雨量监测传感器',
    deviceType: '采集设备',
    subType: '传感器',
    accessProtocol: 'LwM2M',
    dataProtocol: '标准物模型 JSON',
    deviceCount: 64,
    createTime: '2025-11-08 14:35:02',
    desc: '翻斗式雨量计，支持分钟级降雨量统计上报',
    properties: [
      { identifier: 'rainfall_10min', name: '10分钟雨量', dataType: 'float', unit: 'mm', accessMode: 'r', range: '0 ~ 200' },
      { identifier: 'rainfall_day', name: '日累计雨量', dataType: 'float', unit: 'mm', accessMode: 'r', range: '0 ~ 1000' },
      { identifier: 'battery', name: '电池电量', dataType: 'int32', unit: '%', accessMode: 'r', range: '0 ~ 100' }
    ],
    events: [
      { identifier: 'rain_alert', name: '强降雨告警', type: 'alert', outputs: 'rainfall_10min, 等级' },
      { identifier: 'heartbeat_lost', name: '心跳丢失', type: 'fault', outputs: '最后心跳时间' }
    ],
    services: [
      { identifier: 'clear_count', name: '清零累计值', callType: 'sync', inputs: '—', desc: '清零日累计雨量' },
      { identifier: 'reboot', name: '设备重启', callType: 'async', inputs: '—', desc: '远程重启' }
    ]
  },
  {
    id: 'TM-003',
    name: '高清球机摄像头',
    deviceType: '采集设备',
    subType: '摄像头',
    accessProtocol: 'GB/T 28181',
    dataProtocol: '视频流 + 物模型 JSON',
    deviceCount: 42,
    createTime: '2025-11-15 09:10:44',
    desc: '支持云台控制与智能识别的野外高清球机',
    properties: [
      { identifier: 'online_state', name: '在线状态', dataType: 'bool', unit: '—', accessMode: 'r', range: '0/1' },
      { identifier: 'ptz_position', name: '云台位置', dataType: 'struct', unit: '—', accessMode: 'rw', range: 'pan/tilt/zoom' },
      { identifier: 'storage_usage', name: '存储占用', dataType: 'int32', unit: '%', accessMode: 'r', range: '0 ~ 100' }
    ],
    events: [
      { identifier: 'motion_detect', name: '移动侦测', type: 'info', outputs: '抓拍图片, 时间戳' },
      { identifier: 'fire_detect', name: '烟火识别告警', type: 'alert', outputs: '置信度, 抓拍图片' },
      { identifier: 'video_lost', name: '视频丢失', type: 'fault', outputs: '通道号' }
    ],
    services: [
      { identifier: 'ptz_control', name: '云台控制', callType: 'sync', inputs: 'direction(enum), speed(int32)', desc: '控制云台转动' },
      { identifier: 'snapshot', name: '远程抓拍', callType: 'async', inputs: '—', desc: '触发一次抓拍' },
      { identifier: 'preset_goto', name: '调用预置位', callType: 'sync', inputs: 'preset_id(int32)', desc: '转到指定预置位' }
    ]
  },
  {
    id: 'TM-004',
    name: '土壤墒情传感器',
    deviceType: '采集设备',
    subType: '传感器',
    accessProtocol: 'CoAP',
    dataProtocol: 'Modbus RTU 透传',
    deviceCount: 38,
    createTime: '2025-12-02 16:48:30',
    desc: '多层土壤水分、温度一体化监测',
    properties: [
      { identifier: 'soil_moisture', name: '土壤含水率', dataType: 'float', unit: '%', accessMode: 'r', range: '0 ~ 100' },
      { identifier: 'soil_temp', name: '土壤温度', dataType: 'float', unit: '℃', accessMode: 'r', range: '-30 ~ 70' },
      { identifier: 'battery', name: '电池电量', dataType: 'int32', unit: '%', accessMode: 'r', range: '0 ~ 100' }
    ],
    events: [
      { identifier: 'drought_alert', name: '干旱预警', type: 'alert', outputs: 'soil_moisture' }
    ],
    services: [
      { identifier: 'calibrate', name: '远程校准', callType: 'async', inputs: 'offset(float)', desc: '下发校准偏移量' }
    ]
  },
  {
    id: 'TM-005',
    name: '智能边缘网关',
    deviceType: '网关设备',
    subType: '—',
    accessProtocol: 'MQTT',
    dataProtocol: '标准物模型 JSON',
    deviceCount: 52,
    createTime: '2025-10-21 11:05:12',
    desc: '汇聚下挂采集设备数据，支持边缘计算与断点续传',
    properties: [
      { identifier: 'cpu_usage', name: 'CPU 使用率', dataType: 'int32', unit: '%', accessMode: 'r', range: '0 ~ 100' },
      { identifier: 'mem_usage', name: '内存使用率', dataType: 'int32', unit: '%', accessMode: 'r', range: '0 ~ 100' },
      { identifier: 'sub_device_count', name: '下挂设备数', dataType: 'int32', unit: '台', accessMode: 'r', range: '0 ~ 128' },
      { identifier: 'link_type', name: '上联链路', dataType: 'enum', unit: '—', accessMode: 'r', range: '4G/5G/卫星/有线' },
      { identifier: 'cache_size', name: '缓存数据量', dataType: 'int32', unit: 'MB', accessMode: 'r', range: '0 ~ 2048' }
    ],
    events: [
      { identifier: 'link_switch', name: '链路切换', type: 'info', outputs: '原链路, 新链路' },
      { identifier: 'offline_alert', name: '网关离线告警', type: 'alert', outputs: '最后在线时间' },
      { identifier: 'high_load', name: '负载过高', type: 'fault', outputs: 'cpu_usage, mem_usage' }
    ],
    services: [
      { identifier: 'reboot', name: '网关重启', callType: 'async', inputs: '—', desc: '远程重启网关' },
      { identifier: 'switch_link', name: '切换上联链路', callType: 'sync', inputs: 'link(enum)', desc: '手动切换上联链路' },
      { identifier: 'sync_cache', name: '补传缓存数据', callType: 'async', inputs: 'time_range', desc: '断点续传缓存数据' }
    ]
  },
  {
    id: 'TM-006',
    name: '卫通Ku频段通信终端',
    deviceType: '卫星通信终端',
    subType: '—',
    accessProtocol: 'DVB-S2X',
    dataProtocol: '自定义二进制',
    deviceCount: 20,
    createTime: '2025-10-25 15:30:55',
    desc: '基于中星6E（Ku频段）的高速数据回传终端，支持语音与数据业务',
    properties: [
      { identifier: 'rssi', name: '信号强度', dataType: 'int32', unit: 'dBm', accessMode: 'r', range: '-120 ~ -60' },
      { identifier: 'snr', name: '信噪比', dataType: 'float', unit: 'dB', accessMode: 'r', range: '0 ~ 20' },
      { identifier: 'power_source', name: '供电状态', dataType: 'enum', unit: '—', accessMode: 'r', range: '主电源/太阳能/备用电池' },
      { identifier: 'antenna_state', name: '天线状态', dataType: 'enum', unit: '—', accessMode: 'r', range: '正常/未对星/故障' },
      { identifier: 'traffic_month', name: '当月流量', dataType: 'float', unit: 'MB', accessMode: 'r', range: '0 ~ 51200' }
    ],
    events: [
      { identifier: 'link_down', name: '卫星链路中断', type: 'alert', outputs: '中断时刻, 原因码' },
      { identifier: 'power_switch', name: '供电切换', type: 'info', outputs: '原供电, 新供电' },
      { identifier: 'module_fault', name: '部组件故障', type: 'fault', outputs: '部件名, 故障码' }
    ],
    services: [
      { identifier: 'link_test', name: '链路质量测试', callType: 'async', inputs: 'packet_count(int32)', desc: '发起端到端链路测试' },
      { identifier: 'reboot', name: '终端重启', callType: 'async', inputs: '—', desc: '远程重启终端' },
      { identifier: 'antenna_reset', name: '天线重新对星', callType: 'async', inputs: '—', desc: '触发天线重新捕获卫星' }
    ]
  },
  {
    id: 'TM-007',
    name: '卫通C频段数据终端',
    deviceType: '卫星通信终端',
    subType: '—',
    accessProtocol: 'DVB-S2X',
    dataProtocol: '自定义二进制',
    deviceCount: 8,
    createTime: '2025-11-20 10:12:40',
    desc: '基于中星6C（C频段）的广覆盖数据回传终端，抗雨衰能力强',
    properties: [
      { identifier: 'signal_level', name: '信号等级', dataType: 'int32', unit: '级', accessMode: 'r', range: '0 ~ 5' },
      { identifier: 'traffic_quota', name: '本月剩余流量', dataType: 'float', unit: 'GB', accessMode: 'r', range: '0 ~ 50' },
      { identifier: 'power_source', name: '供电状态', dataType: 'enum', unit: '—', accessMode: 'r', range: '太阳能/备用电池' }
    ],
    events: [
      { identifier: 'send_fail', name: '数据回传失败', type: 'alert', outputs: '失败次数' },
      { identifier: 'quota_low', name: '流量余量不足', type: 'info', outputs: 'msg_quota' }
    ],
    services: [
      { identifier: 'link_check', name: '链路连通测试', callType: 'async', inputs: 'packet_count(int32)', desc: '发起链路连通性测试' },
      { identifier: 'reboot', name: '终端重启', callType: 'async', inputs: '—', desc: '远程重启终端' }
    ]
  }
]

export const dataTypeColors = {
  int32: '#2563eb',
  float: '#0ea5e9',
  double: '#0ea5e9',
  bool: '#8b5cf6',
  enum: '#f59e0b',
  string: '#10b981',
  struct: '#ef4444'
}

export const eventTypeMeta = {
  info: { label: '信息', type: 'info' },
  alert: { label: '告警', type: 'warning' },
  fault: { label: '故障', type: 'danger' }
}

export function buildTSL(model) {
  return {
    schema: 'https://iot-platform.example.com/schema/thing-model.json',
    profile: { productId: model.id, version: '1.0', deviceType: model.deviceType },
    properties: model.properties.map((p) => ({
      identifier: p.identifier,
      name: p.name,
      accessMode: p.accessMode,
      dataType: { type: p.dataType, specs: { unit: p.unit, range: p.range } }
    })),
    events: model.events.map((e) => ({ identifier: e.identifier, name: e.name, type: e.type, outputData: e.outputs })),
    services: model.services.map((s) => ({ identifier: s.identifier, name: s.name, callType: s.callType, inputData: s.inputs }))
  }
}
