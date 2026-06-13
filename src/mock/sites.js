// 全国业务站点分布（综合态势地图）
// status: normal 正常 / warn 预警 / alarm 告警
export const businessTypes = ['水文水利监测', '地质灾害监测', '森林草原防火', '电力设施监测', '应急通信保障', '生态环境监测']

export const sites = [
  { id: 'ST-0001', name: '雅鲁藏布江水文监测站', province: '西藏', city: '林芝市', lng: 94.36, lat: 29.65, business: '水文水利监测', status: 'normal', deviceTotal: 26, online: 24, alarmCount: 0, gateway: 2, satTerminal: 2, owner: '张志远' },
  { id: 'ST-0002', name: '三江源生态监测站', province: '青海', city: '玉树州', lng: 97.01, lat: 33.0, business: '生态环境监测', status: 'normal', deviceTotal: 31, online: 29, alarmCount: 0, gateway: 3, satTerminal: 2, owner: '马青林' },
  { id: 'ST-0003', name: '怒江峡谷地灾监测点', province: '云南', city: '怒江州', lng: 98.86, lat: 25.85, business: '地质灾害监测', status: 'alarm', deviceTotal: 18, online: 15, alarmCount: 3, gateway: 2, satTerminal: 1, owner: '和晓军' },
  { id: 'ST-0004', name: '大兴安岭防火瞭望站', province: '黑龙江', city: '大兴安岭', lng: 124.12, lat: 51.67, business: '森林草原防火', status: 'warn', deviceTotal: 22, online: 20, alarmCount: 1, gateway: 2, satTerminal: 2, owner: '刘建波' },
  { id: 'ST-0005', name: '塔克拉玛干输电监测段', province: '新疆', city: '巴音郭楞', lng: 84.25, lat: 39.02, business: '电力设施监测', status: 'normal', deviceTotal: 35, online: 33, alarmCount: 0, gateway: 4, satTerminal: 3, owner: '艾力江' },
  { id: 'ST-0006', name: '黄河壶口水文监测站', province: '陕西', city: '延安市', lng: 110.45, lat: 36.15, business: '水文水利监测', status: 'normal', deviceTotal: 24, online: 23, alarmCount: 0, gateway: 2, satTerminal: 1, owner: '高建国' },
  { id: 'ST-0007', name: '秦岭山区地灾监测点', province: '陕西', city: '汉中市', lng: 107.02, lat: 33.07, business: '地质灾害监测', status: 'normal', deviceTotal: 16, online: 15, alarmCount: 0, gateway: 1, satTerminal: 1, owner: '陈思源' },
  { id: 'ST-0008', name: '川西高原应急通信站', province: '四川', city: '甘孜州', lng: 101.96, lat: 30.05, business: '应急通信保障', status: 'warn', deviceTotal: 14, online: 12, alarmCount: 1, gateway: 1, satTerminal: 3, owner: '泽仁多吉' },
  { id: 'ST-0009', name: '三峡库区岸坡监测站', province: '重庆', city: '万州区', lng: 108.41, lat: 30.81, business: '地质灾害监测', status: 'normal', deviceTotal: 28, online: 27, alarmCount: 0, gateway: 3, satTerminal: 1, owner: '谭文斌' },
  { id: 'ST-0010', name: '洞庭湖水域监测站', province: '湖南', city: '岳阳市', lng: 113.09, lat: 29.37, business: '水文水利监测', status: 'normal', deviceTotal: 30, online: 28, alarmCount: 0, gateway: 3, satTerminal: 1, owner: '周立群' },
  { id: 'ST-0011', name: '武夷山生态监测站', province: '福建', city: '南平市', lng: 118.03, lat: 27.72, business: '生态环境监测', status: 'normal', deviceTotal: 21, online: 20, alarmCount: 0, gateway: 2, satTerminal: 1, owner: '林子昂' },
  { id: 'ST-0012', name: '舟山海岛通信保障站', province: '浙江', city: '舟山市', lng: 122.2, lat: 30.0, business: '应急通信保障', status: 'normal', deviceTotal: 12, online: 12, alarmCount: 0, gateway: 1, satTerminal: 2, owner: '王海峰' },
  { id: 'ST-0013', name: '太行山输电走廊监测段', province: '河北', city: '石家庄市', lng: 114.0, lat: 38.2, business: '电力设施监测', status: 'normal', deviceTotal: 27, online: 26, alarmCount: 0, gateway: 3, satTerminal: 1, owner: '赵铁柱' },
  { id: 'ST-0014', name: '呼伦贝尔草原防火站', province: '内蒙古', city: '呼伦贝尔', lng: 119.77, lat: 49.21, business: '森林草原防火', status: 'normal', deviceTotal: 19, online: 18, alarmCount: 0, gateway: 2, satTerminal: 2, owner: '巴特尔' },
  { id: 'ST-0015', name: '祁连山冰川监测站', province: '甘肃', city: '张掖市', lng: 100.45, lat: 38.93, business: '生态环境监测', status: 'warn', deviceTotal: 17, online: 15, alarmCount: 1, gateway: 2, satTerminal: 2, owner: '宋明轩' },
  { id: 'ST-0016', name: '南岭山区地灾监测点', province: '广东', city: '韶关市', lng: 113.6, lat: 24.81, business: '地质灾害监测', status: 'normal', deviceTotal: 15, online: 14, alarmCount: 0, gateway: 1, satTerminal: 1, owner: '黄启明' },
  { id: 'ST-0017', name: '海南环岛渔业监测站', province: '海南', city: '三亚市', lng: 109.51, lat: 18.25, business: '生态环境监测', status: 'normal', deviceTotal: 13, online: 12, alarmCount: 0, gateway: 1, satTerminal: 2, owner: '吴朝阳' },
  { id: 'ST-0018', name: '长白山天池监测站', province: '吉林', city: '延边州', lng: 128.06, lat: 42.0, business: '生态环境监测', status: 'normal', deviceTotal: 20, online: 19, alarmCount: 0, gateway: 2, satTerminal: 1, owner: '朴成哲' },
  { id: 'ST-0019', name: '淮河蚌埠水文监测站', province: '安徽', city: '蚌埠市', lng: 117.39, lat: 32.92, business: '水文水利监测', status: 'normal', deviceTotal: 23, online: 22, alarmCount: 0, gateway: 2, satTerminal: 1, owner: '孙德海' },
  { id: 'ST-0020', name: '贺兰山输电监测段', province: '宁夏', city: '银川市', lng: 106.0, lat: 38.6, business: '电力设施监测', status: 'normal', deviceTotal: 25, online: 24, alarmCount: 0, gateway: 3, satTerminal: 1, owner: '马文军' },
  { id: 'ST-0021', name: '乌蒙山区地灾监测点', province: '贵州', city: '毕节市', lng: 105.28, lat: 27.3, business: '地质灾害监测', status: 'alarm', deviceTotal: 16, online: 13, alarmCount: 2, gateway: 2, satTerminal: 1, owner: '杨胜军' },
  { id: 'ST-0022', name: '桂林漓江水文监测站', province: '广西', city: '桂林市', lng: 110.29, lat: 25.27, business: '水文水利监测', status: 'normal', deviceTotal: 18, online: 17, alarmCount: 0, gateway: 2, satTerminal: 1, owner: '蒙志成' },
  { id: 'ST-0023', name: '神农架林区防火站', province: '湖北', city: '神农架', lng: 110.68, lat: 31.74, business: '森林草原防火', status: 'normal', deviceTotal: 21, online: 20, alarmCount: 0, gateway: 2, satTerminal: 2, owner: '向东林' },
  { id: 'ST-0024', name: '泰山气象生态监测站', province: '山东', city: '泰安市', lng: 117.1, lat: 36.25, business: '生态环境监测', status: 'normal', deviceTotal: 19, online: 19, alarmCount: 0, gateway: 2, satTerminal: 1, owner: '李泰然' },
  { id: 'ST-0025', name: '伏牛山输电走廊监测段', province: '河南', city: '南阳市', lng: 112.53, lat: 33.0, business: '电力设施监测', status: 'normal', deviceTotal: 26, online: 25, alarmCount: 0, gateway: 3, satTerminal: 1, owner: '郑卫东' },
  { id: 'ST-0026', name: '阿尔泰山防火瞭望站', province: '新疆', city: '阿勒泰', lng: 88.14, lat: 47.85, business: '森林草原防火', status: 'normal', deviceTotal: 15, online: 14, alarmCount: 0, gateway: 1, satTerminal: 2, owner: '叶尔兰' },
  { id: 'ST-0027', name: '鄱阳湖湿地监测站', province: '江西', city: '九江市', lng: 116.22, lat: 29.45, business: '生态环境监测', status: 'normal', deviceTotal: 22, online: 21, alarmCount: 0, gateway: 2, satTerminal: 1, owner: '徐鹏飞' },
  { id: 'ST-0028', name: '燕山山区地灾监测点', province: '北京', city: '密云区', lng: 116.98, lat: 40.53, business: '地质灾害监测', status: 'normal', deviceTotal: 14, online: 14, alarmCount: 0, gateway: 1, satTerminal: 1, owner: '冯立诚' },
  { id: 'ST-0029', name: '辽河油田设施监测站', province: '辽宁', city: '盘锦市', lng: 122.07, lat: 41.12, business: '电力设施监测', status: 'normal', deviceTotal: 29, online: 28, alarmCount: 0, gateway: 3, satTerminal: 1, owner: '崔向阳' },
  { id: 'ST-0030', name: '横断山应急通信站', province: '云南', city: '迪庆州', lng: 99.7, lat: 27.82, business: '应急通信保障', status: 'normal', deviceTotal: 11, online: 10, alarmCount: 0, gateway: 1, satTerminal: 3, owner: '次仁扎西' },
  { id: 'ST-0031', name: '黄海近岸浮标监测站', province: '江苏', city: '连云港市', lng: 119.3, lat: 34.73, business: '生态环境监测', status: 'warn', deviceTotal: 16, online: 14, alarmCount: 1, gateway: 2, satTerminal: 2, owner: '顾远航' },
  { id: 'ST-0032', name: '太湖蓝藻监测站', province: '江苏', city: '无锡市', lng: 120.13, lat: 31.34, business: '水文水利监测', status: 'normal', deviceTotal: 25, online: 24, alarmCount: 0, gateway: 2, satTerminal: 1, owner: '钱江涛' }
]

export const siteStatusMeta = {
  normal: { label: '运行正常', color: '#22c55e' },
  warn: { label: '存在预警', color: '#f59e0b' },
  alarm: { label: '告警中', color: '#ef4444' }
}

// 设备区域分布：按省份归属七大区域
export const regions = ['华北', '东北', '华东', '华中', '华南', '西南', '西北']

const regionByProvince = {
  北京: '华北', 天津: '华北', 河北: '华北', 山西: '华北', 内蒙古: '华北',
  辽宁: '东北', 吉林: '东北', 黑龙江: '东北',
  上海: '华东', 江苏: '华东', 浙江: '华东', 安徽: '华东', 福建: '华东', 江西: '华东', 山东: '华东',
  河南: '华中', 湖北: '华中', 湖南: '华中',
  广东: '华南', 广西: '华南', 海南: '华南',
  重庆: '西南', 四川: '西南', 贵州: '西南', 云南: '西南', 西藏: '西南',
  陕西: '西北', 甘肃: '西北', 青海: '西北', 宁夏: '西北', 新疆: '西北'
}

sites.forEach((s) => { s.region = regionByProvince[s.province] || '其他' })
