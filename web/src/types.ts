export type Role = 'resident' | 'grid'

export type EventSource =
  | '网格员巡查'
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
  }
  handleNote?: string
  followupSatisfied?: boolean | null
  followupNote?: string
  archivedAt?: string
  reviewed?: boolean
  timeline: TimelineItem[]
}

export interface PointsSubmission {
  id: string
  residentId: string
  residentName: string
  type: 'photo' | 'checkin'
  title: string
  description: string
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
  options: { label: string; votes: number }[]
  active: boolean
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
  surveys: Survey[]
  schedule: ScheduleDay[]
  careAlerts: CareAlert[]
}
