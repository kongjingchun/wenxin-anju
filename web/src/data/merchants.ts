import type { Merchant } from '../types'

const FAKE_CONTACTS = [
  '林晓',
  '周宁',
  '陈晨',
  '赵敏',
  '孙浩',
  '吴倩',
  '郑凯',
  '冯雪',
  '蒋楠',
  '沈悦',
  '韩磊',
  '曹婷',
  '彭宇',
  '董洁',
  '袁野',
  '邓琳',
]

export const DEFAULT_MERCHANT_SERVICES = ['免费热水', '免费充电']

type MerchantSeed = Omit<Merchant, 'id' | 'contact' | 'phone' | 'services'> & {
  renovating?: boolean
  freeHotWater?: boolean
  freeCharging?: boolean
}

function fakePhone(index: number) {
  return `1380001${String(index + 1).padStart(4, '0')}`
}

function buildMerchants(rows: MerchantSeed[]): Merchant[] {
  return rows.map((row, index) => {
    const open = !row.renovating && row.status !== 'renovating'
    return {
      id: `m${index + 1}`,
      venue: row.venue,
      doorNo: row.doorNo,
      name: row.name,
      category: row.category || '综合服务',
      contact: FAKE_CONTACTS[index % FAKE_CONTACTS.length],
      phone: fakePhone(index),
      address: row.address,
      status: open ? 'open' : 'renovating',
      services: [...DEFAULT_MERCHANT_SERVICES],
    }
  })
}

export function merchantServices(merchant: Pick<Merchant, 'services'>) {
  const source = Array.isArray(merchant.services)
    ? merchant.services
    : [...DEFAULT_MERCHANT_SERVICES]
  return DEFAULT_MERCHANT_SERVICES.filter((service) => source.includes(service))
}

const D15 = 'D15生活美学馆' as const
const XQH = '兴泉汇' as const

function d15Addr(doorNo: string) {
  return `北京市海淀区白家疃西路33号院1号楼 ${doorNo}`
}

function xqhAddr(doorNo: string) {
  return `北京市海淀区温泉镇兴泉汇 ${doorNo}`
}

const RAW: MerchantSeed[] = [
  { venue: D15, doorNo: 'B1-02', name: '荣和堂健康管理', category: '医疗健康', address: d15Addr('B1-02'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: D15, doorNo: 'B1-03、04', name: '蝶美膜力小铺', category: '美容美发', address: d15Addr('B1-03、04'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: D15, doorNo: 'B1-05', name: '芸湖工坊', category: '综合服务', address: d15Addr('B1-05'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: D15, doorNo: 'B1-06', name: '平运钟表维修', category: '钟表维修', address: d15Addr('B1-06'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: D15, doorNo: 'B1-07', name: '中诺口腔', category: '医疗健康', address: d15Addr('B1-07'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: D15, doorNo: 'B1-08', name: '悦刻电子烟', category: '医疗健康', address: d15Addr('B1-08'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: D15, doorNo: 'B1-09', name: '益和坊', category: '医疗健康', address: d15Addr('B1-09'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: D15, doorNo: 'B1-10', name: '纤香玉指美甲美睫', category: '美容美发', address: d15Addr('B1-10'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: D15, doorNo: 'B1-11/12/13', name: '麓客时光', category: '综合服务', address: d15Addr('B1-11/12/13'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: D15, doorNo: 'B1-14', name: '洋洋摄影', category: '摄影', address: d15Addr('B1-14'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: D15, doorNo: 'B1-15', name: '智享楼下洗衣', category: '智能家居', address: d15Addr('B1-15'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: D15, doorNo: 'B1-16', name: '洗脸熊', category: '美容美发', address: d15Addr('B1-16'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: D15, doorNo: 'B1-17', name: '二十四季艾灸', category: '医疗健康', address: d15Addr('B1-17'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: D15, doorNo: 'B1-18', name: 'Aso Artist Beauty美甲美睫', category: '美容美发', address: d15Addr('B1-18'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: D15, doorNo: 'B1-19', name: '天福号酱肉铺', category: '美食餐饮', address: d15Addr('B1-19'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: D15, doorNo: 'B1-20', name: 'LINLEE林里柠檬茶', category: '美食餐饮', address: d15Addr('B1-20'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: D15, doorNo: 'B1-21', name: '筷子优先', category: '商超', address: d15Addr('B1-21'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: D15, doorNo: 'F1-01', name: '平凡爱视明眼镜店', category: '日用百货', address: d15Addr('F1-01'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: D15, doorNo: 'F1-02', name: '轻甜贝果手工坊', category: '美食餐饮', address: d15Addr('F1-02'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: D15, doorNo: 'F1-03', name: '山城初见', category: '美食餐饮', address: d15Addr('F1-03'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: D15, doorNo: 'F1-04', name: 'SWANS沙龙剪发', category: '美容美发', address: d15Addr('F1-04'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: D15, doorNo: 'F1-05', name: '肯德基', category: '美食餐饮', address: d15Addr('F1-05'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: D15, doorNo: 'F1-06', name: '小米', category: '智能家居', address: d15Addr('F1-06'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: D15, doorNo: 'F1-07', name: '味多美', category: '美食餐饮', address: d15Addr('F1-07'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: D15, doorNo: 'F1-09', name: '植得花咖花店', category: '日用百货', address: d15Addr('F1-09'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: D15, doorNo: 'F1-11', name: '石泉大排档', category: '美食餐饮', address: d15Addr('F1-11'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: D15, doorNo: 'F1-13、14', name: '瑞鼎岛姐', category: '美食餐饮', address: d15Addr('F1-13、14'), status: 'renovating', freeHotWater: false, freeCharging: false, renovating: true },
  { venue: D15, doorNo: 'F1-15', name: '中粮名庄荟', category: '烟酒店', address: d15Addr('F1-15'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: D15, doorNo: 'F1-16', name: 'MY HOT 华家曼', category: '家居服饰', address: d15Addr('F1-16'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: D15, doorNo: 'F2-01、02、03、04', name: '青蛙健身', category: '运动健身', address: d15Addr('F2-01、02、03、04'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: D15, doorNo: 'F2-05、06', name: '腰妖', category: '美容美发', address: d15Addr('F2-05、06'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: D15, doorNo: 'F2-07', name: '珊妮', category: '美容美发', address: d15Addr('F2-07'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: D15, doorNo: 'F2-08', name: '镜面', category: '养生保健', address: d15Addr('F2-08'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: D15, doorNo: 'F2-12', name: '娃趣', category: '运动健身', address: d15Addr('F2-12'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: D15, doorNo: 'F2-13', name: '佳嘉萌芽舞蹈培训', category: '教育培训', address: d15Addr('F2-13'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: D15, doorNo: 'F2-14', name: 'ME觅生活家居', category: '家具家装', address: d15Addr('F2-14'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: D15, doorNo: 'F2-15', name: '游游教育', category: '教育培训', address: d15Addr('F2-15'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: D15, doorNo: 'F2-16、17、18', name: '童创圣地', category: '教育培训', address: d15Addr('F2-16、17、18'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: D15, doorNo: 'F2-19', name: '古莲书屋', category: '教育培训', address: d15Addr('F2-19'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: D15, doorNo: 'F3-01', name: '鲁悦·山海阁', category: '美食餐饮', address: d15Addr('F3-01'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: D15, doorNo: 'F3-02、03', name: '百福寻味川菜·水煮鱼', category: '美食餐饮', address: d15Addr('F3-02、03'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: D15, doorNo: 'F3-04', name: '仙座重庆市井火锅', category: '美食餐饮', address: d15Addr('F3-04'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: D15, doorNo: 'F3-05、06、07', name: '四合京韵·北平宴', category: '美食餐饮', address: d15Addr('F3-05、06、07'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: XQH, doorNo: 'LG501-503', name: '喆季城市奥莱', category: '服装箱包', address: xqhAddr('LG501-503'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: XQH, doorNo: 'LG601', name: '琢里', category: '服务配套类', address: xqhAddr('LG601'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: XQH, doorNo: 'LG602、603', name: '好特卖', category: '零售', address: xqhAddr('LG602、603'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: XQH, doorNo: 'LG604', name: '菲米', category: '服务配套类', address: xqhAddr('LG604'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: XQH, doorNo: 'LG701', name: '龙焰铁板烧', category: '餐饮', address: xqhAddr('LG701'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: XQH, doorNo: 'LG702', name: '小肠陈', category: '餐饮', address: xqhAddr('LG702'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: XQH, doorNo: 'LG703', name: '朴大叔', category: '餐饮', address: xqhAddr('LG703'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: XQH, doorNo: 'LG704A', name: '库迪', category: '餐饮', address: xqhAddr('LG704A'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: XQH, doorNo: 'LG704B', name: '茶百道', category: '餐饮', address: xqhAddr('LG704B'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: XQH, doorNo: 'LG801B', name: '沪上阿姨', category: '餐饮', address: xqhAddr('LG801B'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: XQH, doorNo: 'LG801A', name: '陕味食足', category: '餐饮', address: xqhAddr('LG801A'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: XQH, doorNo: 'LG802、803', name: '御香鲜饺坊', category: '餐饮', address: xqhAddr('LG802、803'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: XQH, doorNo: 'LG804', name: '麻辣代表', category: '餐饮', address: xqhAddr('LG804'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: XQH, doorNo: 'LG901、902', name: '和庆斋', category: '餐饮', address: xqhAddr('LG901、902'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: XQH, doorNo: 'LG1001-1002', name: '星典影院', category: '影院娱乐体验业态', address: xqhAddr('LG1001-1002'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: XQH, doorNo: 'LG1201A、1201B、1202C', name: '超市发市集', category: '超市百货', address: xqhAddr('LG1201A、1201B、1202C'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: XQH, doorNo: 'LG1101、1102', name: '87烧烤', category: '餐饮', address: xqhAddr('LG1101、1102'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: XQH, doorNo: '6-301、30、401、402、501、502', name: '水咖体验馆', category: '餐饮', address: xqhAddr('6-301、30、401、402、501、502'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: XQH, doorNo: '8-201', name: 'beni', category: '餐饮', address: xqhAddr('8-201'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: XQH, doorNo: '8-301', name: '巧膳坊', category: '餐饮', address: xqhAddr('8-301'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: XQH, doorNo: '9-201、202、301、302', name: '鼎圣鲜-小', category: '餐饮', address: xqhAddr('9-201、202、301、302'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: XQH, doorNo: '10-整栋', name: '锦沐阁汤泉', category: '娱乐体验业态', address: xqhAddr('10-整栋'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: XQH, doorNo: '11-101B、102', name: '金凤成祥+咖啡', category: '餐饮', address: xqhAddr('11-101B、102'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: XQH, doorNo: '11-005、007-010', name: '名创优品', category: '零售', address: xqhAddr('11-005、007-010'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: XQH, doorNo: '11-111', name: '樊文花', category: '服务配套类', address: xqhAddr('11-111'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: XQH, doorNo: '11-201A、201B、202', name: 'NOVi轻氧生活家', category: '服务配套类', address: xqhAddr('11-201A、201B、202'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: XQH, doorNo: '11-212', name: '延鹰功夫馆', category: '教培类', address: xqhAddr('11-212'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: XQH, doorNo: '11-213', name: '邦岁堂', category: '服务配套类', address: xqhAddr('11-213'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: XQH, doorNo: '11-203、204、205、206、207、208、209、210', name: '孩子王母婴', category: '零售', address: xqhAddr('11-203至210'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: XQH, doorNo: '11-211', name: '洗鹊', category: '服务配套类', address: xqhAddr('11-211'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: XQH, doorNo: '11-301', name: '恩特宝体能-301', category: '教培类', address: xqhAddr('11-301'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: XQH, doorNo: '11-302', name: '恩特宝体能-302', category: '教培类', address: xqhAddr('11-302'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: XQH, doorNo: '11-303', name: '爱迪堡', category: '教培类', address: xqhAddr('11-303'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: XQH, doorNo: '11-005、006、007', name: '恩特宝青少年科创培训中心', category: '教培类', address: xqhAddr('11-005、006、007'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: XQH, doorNo: '11-402', name: '幸福里照相馆', category: '服务配套类', address: xqhAddr('11-402'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: XQH, doorNo: '11-002、003、004、006、007', name: '时乐奇九号卡丁车', category: '娱乐体验业态', address: xqhAddr('11-002至007'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: XQH, doorNo: '12-101', name: '必胜客', category: '餐饮', address: xqhAddr('12-101'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: XQH, doorNo: '12-102A', name: '肯德基', category: '餐饮', address: xqhAddr('12-102A'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: XQH, doorNo: '12-107', name: '汉堡王', category: '餐饮', address: xqhAddr('12-107'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: XQH, doorNo: '12-108A', name: '多乐之日', category: '餐饮', address: xqhAddr('12-108A'), status: 'open', freeHotWater: true, freeCharging: true },
  { venue: XQH, doorNo: '12-106A 106B', name: '瑞幸', category: '餐饮', address: xqhAddr('12-106A 106B'), status: 'open', freeHotWater: true, freeCharging: true },
]

export const SEED_MERCHANTS = buildMerchants(RAW)

export function merchantMapUrl(merchant: Pick<Merchant, 'venue' | 'name' | 'address'>) {
  const keyword = encodeURIComponent(`${merchant.venue} ${merchant.name} ${merchant.address}`)
  return `https://uri.amap.com/search?keyword=${keyword}`
}
