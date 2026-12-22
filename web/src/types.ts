export type Role = 'resident' | 'grid'

export type EventSource =
  | '管理员巡查'
  | '居民上报'
  | '微信群'
  | '12345热线'
  | '上级派单'

export type EventLevel = 1 | 2 | 3

export type EventStatus =
  | 'pending_verify'
  | 'pending_classify'
  | 'handling'
  | 'pending_followup'
  | 'archived'
  | 'reopened'

export interface Resident {
  id: string
  name: string
  gender: '男' | '女'
  /** 完整手机号（管理端可见） */
  phone: string
  /** 脱敏展示（住户端等） */
  phoneMasked: string
  room: string
  unit: string
  idCardMasked: string
  safetySigned: boolean
  safetySignedAt?: string
  signatureDataUrl?: string
  points: number
  disabled?: boolean
}

export interface GridStaff {
  id: string
  name: string
  gender: '男' | '女'
  /** 完整手机号（管理端可见） */
  phone: string
  phoneMasked: string
  title: string
  account: string
  disabled?: boolean
}

export type VehicleStatus = 'pending' | 'approved' | 'rejected'

export interface Vehicle {
  id: string
  residentId: string
  brand: string
  plateNo: string
  registeredAt: string
  qrCode: string
  status: VehicleStatus
  reviewNote?: string
  reviewedAt?: string
  reviewedBy?: string
}

export interface TimelineItem {
  at: string
  title: string
  detail?: string
  by?: string
}

export interface AppealEvent {
  id: string
  title: string
  category: string
  content: string
  source: EventSource
  residentId?: string
  residentName?: string
  room?: string
  createdAt: string
  status: EventStatus
  level?: EventLevel
  ai?: {
    level: EventLevel
    confidence: number
    reasons: string[]
    action: string
    /** AI 生成的住户回复话术，仅供管理员参考 */
    replyDraft?: string
  }
  handleNote?: string
  followupSatisfied?: boolean | null
  followupNote?: string
  archivedAt?: string
  reviewed?: boolean
  /** 当前负责处置的管理员 */
  assigneeId?: string
  assigneeName?: string
  timeline: TimelineItem[]
}

export interface PointsSubmission {
  id: string
  residentId: string
  residentName: string
  type: 'photo' | 'checkin'
  title: string
  description: string
  /** 随手拍图片（data URL） */
  imageDataUrl?: string
  createdAt: string
  status: 'pending' | 'approved' | 'rejected' | 'redeemed'
  points?: number
}

export interface RedeemItem {
  id: string
  name: string
  cost: number
  stock: number
  description: string
  image: string
}

export type MerchantVenue = 'D15生活美学馆' | '兴泉汇'
export type MerchantStatus = 'open' | 'renovating'

export interface Merchant {
  id: string
  venue: MerchantVenue
  doorNo: string
  name: string
  category: string
  contact: string
  phone: string
  address: string
  status: MerchantStatus
  /** 商户向三新人群提供的服务，如免费热水、免费充电 */
  services: string[]
}

export interface RedeemOrder {
  id: string
  residentId: string
  residentName: string
  itemId: string
  itemName: string
  cost: number
  createdAt: string
  status: 'pending_pickup' | 'picked'
}

export interface Survey {
  id: string
  title: string
  description: string
  publishedAt: string
  options: { label: string; votes: number; isOther?: boolean }[]
  /** 住户 id → 已选选项下标，用于限制一人一票 */
  votesByResidentId: Record<string, number>
  /** 选择「其他」时填写的意见 */
  otherTextByResidentId: Record<string, string>
  active: boolean
}

export interface ActivitySignup {
  residentId: string
  residentName: string
  room: string
  signedAt: string
}

export interface CommunityActivity {
  id: string
  title: string
  description: string
  timeText: string
  place: string
  capacity: number
  fee: string
  phone: string
  note: string
  image?: string
  publishedAt: string
  active: boolean
  signups: ActivitySignup[]
}

export interface ScheduleDay {
  date: string
  openCount: number
  peakHour: string
}

export interface CareAlert {
  id: string
  residentId: string
  residentName: string
  room: string
  reason: string
  suggestion: string
  createdAt: string
  handled: boolean
}

export interface DemoState {
  version: number
  loggedIn: boolean
  role: Role
  currentResidentId: string
  currentGridStaffId: string
  gridStaff: GridStaff[]
  residents: Resident[]
  vehicles: Vehicle[]
  events: AppealEvent[]
  pointsSubmissions: PointsSubmission[]
  redeemItems: RedeemItem[]
  redeemOrders: RedeemOrder[]
  merchants: Merchant[]
  surveys: Survey[]
  activities: CommunityActivity[]
  schedule: ScheduleDay[]
  careAlerts: CareAlert[]
}
