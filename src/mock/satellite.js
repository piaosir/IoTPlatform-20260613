// 卫星通信终端、卫星网络服务、连接质量（中国卫通：中星6C / 中星6E / 中星26号）
// signal: 信号等级 1-5（5 最好）
export const satTerminals = [
  { id: 'SAT-1001', name: '卫通终端-林芝01', site: '雅鲁藏布江水文监测站', lng: 94.36, lat: 29.65, network: '中星6E', band: 'Ku频段', beam: 'Ku-B12', signal: 5, status: 'online', power: '主电源', rssi: -92, snr: 12.6, delay: 560, lossRate: 0.4 },
  { id: 'SAT-1002', name: '卫通终端-林芝02', site: '雅鲁藏布江水文监测站', lng: 94.72, lat: 29.88, network: '中星6E', band: 'Ku频段', beam: 'Ku-B12', signal: 4, status: 'online', power: '主电源', rssi: -97, snr: 10.2, delay: 580, lossRate: 0.8 },
  { id: 'SAT-1003', name: '卫通终端-玉树01', site: '三江源生态监测站', lng: 97.01, lat: 33.0, network: '中星6E', band: 'Ku频段', beam: 'Ku-B09', signal: 5, status: 'online', power: '主电源', rssi: -90, snr: 13.1, delay: 545, lossRate: 0.3 },
  { id: 'SAT-1004', name: '卫通终端-玉树02', site: '三江源生态监测站', lng: 96.62, lat: 32.71, network: '中星6C', band: 'C频段', beam: 'C-B03', signal: 4, status: 'online', power: '太阳能', rssi: -101, snr: 9.4, delay: 605, lossRate: 1.1 },
  { id: 'SAT-1005', name: '卫通终端-怒江01', site: '怒江峡谷地灾监测点', lng: 98.86, lat: 25.85, network: '中星6E', band: 'Ku频段', beam: 'Ku-B15', signal: 2, status: 'alarm', power: '备用电池', rssi: -113, snr: 4.2, delay: 890, lossRate: 6.5 },
  { id: 'SAT-1006', name: '卫通终端-漠河01', site: '大兴安岭防火瞭望站', lng: 124.12, lat: 51.67, network: '中星6E', band: 'Ku频段', beam: 'Ku-B02', signal: 4, status: 'online', power: '主电源', rssi: -98, snr: 9.8, delay: 610, lossRate: 0.9 },
  { id: 'SAT-1007', name: '卫通终端-漠河02', site: '大兴安岭防火瞭望站', lng: 123.55, lat: 51.32, network: '中星6C', band: 'C频段', beam: 'C-B01', signal: 4, status: 'online', power: '太阳能', rssi: -100, snr: 9.0, delay: 625, lossRate: 1.3 },
  { id: 'SAT-1008', name: '卫通终端-巴州01', site: '塔克拉玛干输电监测段', lng: 84.25, lat: 39.02, network: '中星6E', band: 'Ku频段', beam: 'Ku-B21', signal: 5, status: 'online', power: '主电源', rssi: -91, snr: 12.9, delay: 555, lossRate: 0.4 },
  { id: 'SAT-1009', name: '卫通终端-巴州02', site: '塔克拉玛干输电监测段', lng: 85.1, lat: 39.6, network: '中星6E', band: 'Ku频段', beam: 'Ku-B21', signal: 4, status: 'online', power: '主电源', rssi: -96, snr: 10.7, delay: 575, lossRate: 0.7 },
  { id: 'SAT-1010', name: '卫通终端-巴州03', site: '塔克拉玛干输电监测段', lng: 83.6, lat: 38.5, network: '中星6C', band: 'C频段', beam: 'C-B02', signal: 3, status: 'offline', power: '断电', rssi: -108, snr: 6.5, delay: 660, lossRate: 3.2 },
  { id: 'SAT-1011', name: '卫通终端-延安01', site: '黄河壶口水文监测站', lng: 110.45, lat: 36.15, network: '中星6E', band: 'Ku频段', beam: 'Ku-B07', signal: 4, status: 'online', power: '主电源', rssi: -95, snr: 11.0, delay: 565, lossRate: 0.6 },
  { id: 'SAT-1012', name: '卫通终端-汉中01', site: '秦岭山区地灾监测点', lng: 107.02, lat: 33.07, network: '中星6E', band: 'Ku频段', beam: 'Ku-B08', signal: 4, status: 'online', power: '太阳能', rssi: -97, snr: 10.1, delay: 590, lossRate: 0.8 },
  { id: 'SAT-1013', name: '卫通终端-甘孜01', site: '川西高原应急通信站', lng: 101.96, lat: 30.05, network: '中星6E', band: 'Ku频段', beam: 'Ku-B11', signal: 3, status: 'warn', power: '备用电池', rssi: -105, snr: 7.2, delay: 720, lossRate: 2.8 },
  { id: 'SAT-1014', name: '卫通终端-甘孜02', site: '川西高原应急通信站', lng: 101.5, lat: 30.4, network: '中星6E', band: 'Ku频段', beam: 'Ku-B11', signal: 4, status: 'online', power: '主电源', rssi: -94, snr: 11.3, delay: 570, lossRate: 0.5 },
  { id: 'SAT-1015', name: '卫通终端-甘孜03', site: '川西高原应急通信站', lng: 102.4, lat: 29.7, network: '中星6C', band: 'C频段', beam: 'C-B03', signal: 4, status: 'online', power: '太阳能', rssi: -99, snr: 9.2, delay: 615, lossRate: 1.0 },
  { id: 'SAT-1016', name: '卫通终端-万州01', site: '三峡库区岸坡监测站', lng: 108.41, lat: 30.81, network: '中星6E', band: 'Ku频段', beam: 'Ku-B10', signal: 5, status: 'online', power: '主电源', rssi: -92, snr: 12.4, delay: 550, lossRate: 0.4 },
  { id: 'SAT-1017', name: '卫通终端-岳阳01', site: '洞庭湖水域监测站', lng: 113.09, lat: 29.37, network: '中星6E', band: 'Ku频段', beam: 'Ku-B13', signal: 5, status: 'online', power: '主电源', rssi: -90, snr: 13.5, delay: 540, lossRate: 0.3 },
  { id: 'SAT-1018', name: '卫通终端-舟山01', site: '舟山海岛通信保障站', lng: 122.2, lat: 30.0, network: '中星6E', band: 'Ku频段', beam: 'Ku-B05', signal: 4, status: 'online', power: '主电源', rssi: -95, snr: 10.9, delay: 575, lossRate: 0.6 },
  { id: 'SAT-1019', name: '卫通终端-舟山02', site: '舟山海岛通信保障站', lng: 122.65, lat: 29.78, network: '中星26号', band: 'Ka频段', beam: 'Ka-S3', signal: 4, status: 'online', power: '主电源', rssi: -96, snr: 10.5, delay: 545, lossRate: 0.9 },
  { id: 'SAT-1020', name: '卫通终端-呼伦贝尔01', site: '呼伦贝尔草原防火站', lng: 119.77, lat: 49.21, network: '中星6E', band: 'Ku频段', beam: 'Ku-B03', signal: 4, status: 'online', power: '太阳能', rssi: -98, snr: 9.7, delay: 600, lossRate: 0.9 },
  { id: 'SAT-1021', name: '卫通终端-呼伦贝尔02', site: '呼伦贝尔草原防火站', lng: 120.4, lat: 48.9, network: '中星6C', band: 'C频段', beam: 'C-B01', signal: 3, status: 'online', power: '太阳能', rssi: -104, snr: 7.8, delay: 640, lossRate: 1.8 },
  { id: 'SAT-1022', name: '卫通终端-张掖01', site: '祁连山冰川监测站', lng: 100.45, lat: 38.93, network: '中星6E', band: 'Ku频段', beam: 'Ku-B16', signal: 3, status: 'warn', power: '备用电池', rssi: -106, snr: 6.9, delay: 750, lossRate: 3.1 },
  { id: 'SAT-1023', name: '卫通终端-张掖02', site: '祁连山冰川监测站', lng: 99.9, lat: 38.6, network: '中星6C', band: 'C频段', beam: 'C-B02', signal: 4, status: 'online', power: '太阳能', rssi: -100, snr: 8.9, delay: 620, lossRate: 1.2 },
  { id: 'SAT-1024', name: '卫通终端-三亚01', site: '海南环岛渔业监测站', lng: 109.51, lat: 18.25, network: '中星26号', band: 'Ka频段', beam: 'Ka-S8', signal: 5, status: 'online', power: '主电源', rssi: -89, snr: 13.8, delay: 535, lossRate: 0.3 },
  { id: 'SAT-1025', name: '卫通终端-三亚02', site: '海南环岛渔业监测站', lng: 110.2, lat: 18.6, network: '中星26号', band: 'Ka频段', beam: 'Ka-S8', signal: 4, status: 'online', power: '主电源', rssi: -94, snr: 11.2, delay: 545, lossRate: 0.7 },
  { id: 'SAT-1026', name: '卫通终端-延边01', site: '长白山天池监测站', lng: 128.06, lat: 42.0, network: '中星6E', band: 'Ku频段', beam: 'Ku-B01', signal: 4, status: 'online', power: '主电源', rssi: -96, snr: 10.4, delay: 585, lossRate: 0.7 },
  { id: 'SAT-1027', name: '卫通终端-迪庆01', site: '横断山应急通信站', lng: 99.7, lat: 27.82, network: '中星6E', band: 'Ku频段', beam: 'Ku-B14', signal: 4, status: 'online', power: '主电源', rssi: -97, snr: 10.0, delay: 595, lossRate: 0.8 },
  { id: 'SAT-1028', name: '卫通终端-迪庆02', site: '横断山应急通信站', lng: 99.3, lat: 28.1, network: '中星6E', band: 'Ku频段', beam: 'Ku-B14', signal: 3, status: 'online', power: '太阳能', rssi: -103, snr: 7.6, delay: 680, lossRate: 2.2 },
  { id: 'SAT-1029', name: '卫通终端-迪庆03', site: '横断山应急通信站', lng: 100.1, lat: 27.5, network: '中星6C', band: 'C频段', beam: 'C-B03', signal: 4, status: 'online', power: '太阳能', rssi: -101, snr: 8.7, delay: 610, lossRate: 1.4 },
  { id: 'SAT-1030', name: '卫通终端-连云港01', site: '黄海近岸浮标监测站', lng: 119.3, lat: 34.73, network: '中星26号', band: 'Ka频段', beam: 'Ka-S2', signal: 2, status: 'alarm', power: '备用电池', rssi: -112, snr: 4.8, delay: 940, lossRate: 7.2 },
  { id: 'SAT-1031', name: '卫通终端-神农架01', site: '神农架林区防火站', lng: 110.68, lat: 31.74, network: '中星6E', band: 'Ku频段', beam: 'Ku-B09', signal: 4, status: 'online', power: '主电源', rssi: -95, snr: 10.8, delay: 570, lossRate: 0.6 },
  { id: 'SAT-1032', name: '卫通终端-阿勒泰01', site: '阿尔泰山防火瞭望站', lng: 88.14, lat: 47.85, network: '中星6C', band: 'C频段', beam: 'C-B02', signal: 3, status: 'online', power: '太阳能', rssi: -105, snr: 7.4, delay: 645, lossRate: 2.0 }
]

export const satNetworks = [
  { name: '中星6E', band: 'Ku频段', orbit: '东经125°E', terminals: 20, online: 18, bandUsage: 62, status: 'normal' },
  { name: '中星6C', band: 'C频段', orbit: '东经130°E', terminals: 8, online: 7, bandUsage: 38, status: 'normal' },
  { name: '中星26号', band: 'Ka频段', orbit: '东经125.05°E', terminals: 4, online: 3, bandUsage: 51, status: 'warn' }
]

// 卫星网络服务（套餐）
export const satServices = [
  { id: 'SVC-2024-0118', terminal: 'SAT-1001', terminalName: '卫通终端-林芝01', plan: 'Ku频段宽带包月 5GB', network: '中星6E', openDate: '2025-03-12', expireDate: '2026-09-12', used: 3.2, total: 5, unit: 'GB', status: '正常' },
  { id: 'SVC-2024-0119', terminal: 'SAT-1003', terminalName: '卫通终端-玉树01', plan: 'Ku频段宽带包月 10GB', network: '中星6E', openDate: '2025-01-20', expireDate: '2026-07-20', used: 8.7, total: 10, unit: 'GB', status: '临近达量' },
  { id: 'SVC-2024-0120', terminal: 'SAT-1005', terminalName: '卫通终端-怒江01', plan: 'Ku频段语音+数据 3GB', network: '中星6E', openDate: '2025-06-01', expireDate: '2026-06-30', used: 2.9, total: 3, unit: 'GB', status: '临近达量' },
  { id: 'SVC-2024-0121', terminal: 'SAT-1004', terminalName: '卫通终端-玉树02', plan: 'C频段数据专线 20GB', network: '中星6C', openDate: '2025-02-15', expireDate: '2027-02-15', used: 8.3, total: 20, unit: 'GB', status: '正常' },
  { id: 'SVC-2024-0122', terminal: 'SAT-1008', terminalName: '卫通终端-巴州01', plan: 'Ku频段宽带包月 10GB', network: '中星6E', openDate: '2024-11-05', expireDate: '2026-06-20', used: 6.1, total: 10, unit: 'GB', status: '临近到期' },
  { id: 'SVC-2024-0123', terminal: 'SAT-1013', terminalName: '卫通终端-甘孜01', plan: 'Ku频段应急保障 20GB', network: '中星6E', openDate: '2025-04-18', expireDate: '2026-10-18', used: 11.4, total: 20, unit: 'GB', status: '正常' },
  { id: 'SVC-2024-0124', terminal: 'SAT-1019', terminalName: '卫通终端-舟山02', plan: 'Ka高通量宽带 30GB', network: '中星26号', openDate: '2025-05-30', expireDate: '2026-06-15', used: 22.8, total: 30, unit: 'GB', status: '临近到期' },
  { id: 'SVC-2024-0125', terminal: 'SAT-1020', terminalName: '卫通终端-呼伦贝尔01', plan: 'Ku频段宽带包月 5GB', network: '中星6E', openDate: '2025-07-22', expireDate: '2026-12-22', used: 1.8, total: 5, unit: 'GB', status: '正常' },
  { id: 'SVC-2024-0126', terminal: 'SAT-1024', terminalName: '卫通终端-三亚01', plan: 'Ka高通量宽带 50GB', network: '中星26号', openDate: '2025-02-08', expireDate: '2026-08-08', used: 31.5, total: 50, unit: 'GB', status: '正常' },
  { id: 'SVC-2024-0127', terminal: 'SAT-1030', terminalName: '卫通终端-连云港01', plan: 'Ka高通量宽带 30GB', network: '中星26号', openDate: '2025-03-25', expireDate: '2026-09-25', used: 29.1, total: 30, unit: 'GB', status: '已达量' },
  { id: 'SVC-2024-0128', terminal: 'SAT-1010', terminalName: '卫通终端-巴州03', plan: 'C频段数据专线 10GB', network: '中星6C', openDate: '2025-08-14', expireDate: '2026-08-14', used: 2.1, total: 10, unit: 'GB', status: '正常' },
  { id: 'SVC-2024-0129', terminal: 'SAT-1032', terminalName: '卫通终端-阿勒泰01', plan: 'C频段数据专线 20GB', network: '中星6C', openDate: '2025-09-02', expireDate: '2027-09-02', used: 5.7, total: 20, unit: 'GB', status: '正常' }
]

export const signalMeta = {
  5: { label: '优', color: '#22c55e' },
  4: { label: '良', color: '#60d394' },
  3: { label: '中', color: '#f59e0b' },
  2: { label: '差', color: '#ef4444' },
  1: { label: '极差', color: '#b91c1c' }
}

export const satStatusMeta = {
  online: { label: '在线', color: '#22c55e' },
  warn: { label: '链路降级', color: '#f59e0b' },
  alarm: { label: '链路告警', color: '#ef4444' },
  offline: { label: '离线', color: '#94a3b8' }
}
