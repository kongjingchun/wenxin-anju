import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { createSeedState, SEED_VERSION } from '../data/seed'
import { classifyAppeal } from '../lib/aiClassify'
import { maskIdCard, maskPhone, uid } from '../lib/format'
import type {
  AppealEvent,
  CareAlert,
  DemoState,
  EventSource,
  EventStatus,
  GridStaff,
  CommunityActivity,
  Merchant,
  PointsSubmission,
  RedeemOrder,
  Resident,
  Role,
  Survey,
  Vehicle,
} from '../types'

const STORAGE_KEY = 'wenxin_anju_demo_v1'

function staffActor(s: DemoState) {
  const staff =
    s.gridStaff.find((g) => g.id === s.currentGridStaffId) ?? s.gridStaff[0]
  return {
    id: staff?.id,
    name: staff?.name ?? '管理员',
    label: staff ? `${staff.title}·${staff.name}` : '管理员',
  }
}

function loadState(): DemoState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return createSeedState()
    const parsed = JSON.parse(raw) as DemoState
    if (!parsed || parsed.version !== SEED_VERSION) return createSeedState()
    return parsed
  } catch {
    return createSeedState()
  }
}

interface DemoStoreValue {
  state: DemoState
  currentResident: DemoState['residents'][number]
  currentGridStaff: GridStaff
  setRole: (role: Role) => void
  loginAsResident: (residentId: string) => string | null
  loginAsGrid: (staffId?: string) => string | null
  logout: () => void
  resetDemo: () => void
  bindResident: (residentId: string) => void
  updateResident: (residentId: string, patch: Partial<DemoState['residents'][number]>) => void
  addResident: (input: {
    name: string
    gender: '男' | '女'
    phone: string
    room: string
    unit: string
    idCard: string
  }) => Resident
  removeResident: (residentId: string) => string | null
  setResidentDisabled: (residentId: string, disabled: boolean) => string | null
  addGridStaff: (input: {
    name: string
    gender: '男' | '女'
    phone: string
    title: string
    account: string
  }) => GridStaff | string
  updateGridStaff: (staffId: string, patch: Partial<GridStaff>) => string | null
  removeGridStaff: (staffId: string) => string | null
  setGridStaffDisabled: (staffId: string, disabled: boolean) => string | null
  signSafety: (signatureDataUrl: string) => void
  addVehicle: (input: {
    brand: string
    plateNo: string
    residentId?: string
    autoApprove?: boolean
  }) => void
  reviewVehicle: (
    vehicleId: string,
    approve: boolean,
    note?: string,
  ) => string | null
  removeVehicle: (vehicleId: string) => void
  submitAppeal: (input: {
    title: string
    category: string
    content: string
  }) => AppealEvent
  verifyEvent: (eventId: string, note: string) => void
  classifyEvent: (eventId: string) => AppealEvent | null
  handleEvent: (eventId: string, note: string) => void
  followupEvent: (eventId: string, satisfied: boolean, note: string) => void
  markReviewed: (eventId: string) => void
  createGridEvent: (input: {
    title: string
    category: string
    content: string
    source: EventSource
  }) => AppealEvent
  submitPhoto: (input: {
    title: string
    description: string
    imageDataUrl?: string
  }) => void
  submitCheckin: (title: string) => string | null
  reviewPoints: (id: string, approve: boolean, points?: number) => void
  redeemItem: (itemId: string) => string | null
  setRedeemStock: (itemId: string, stock: number) => string | null
  pickupOrder: (orderId: string) => void
  voteSurvey: (
    surveyId: string,
    optionIndex: number,
    otherText?: string,
  ) => string | null
  publishSurvey: (input: {
    title: string
    description: string
    options: string[]
  }) => void
  publishActivity: (input: Omit<CommunityActivity, 'id' | 'publishedAt' | 'active' | 'signups'>) => string | null
  updateActivity: (activityId: string, input: Omit<CommunityActivity, 'id' | 'publishedAt' | 'active' | 'signups'>) => string | null
  removeActivity: (activityId: string) => void
  signupActivity: (activityId: string) => string | null
  handleCareAlert: (id: string) => void
  addMerchant: (input: Omit<Merchant, 'id'>) => Merchant
  updateMerchant: (merchantId: string, patch: Partial<Omit<Merchant, 'id'>>) => string | null
  removeMerchant: (merchantId: string) => string | null
}

const DemoStoreContext = createContext<DemoStoreValue | null>(null)

export function DemoStoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DemoState>(() => loadState())

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  }, [state])

  const patch = useCallback((updater: (prev: DemoState) => DemoState) => {
    setState((prev) => updater(prev))
  }, [])

  const currentResident = useMemo(() => {
    return (
      state.residents.find((r) => r.id === state.currentResidentId) ??
      state.residents[0]
    )
  }, [state.residents, state.currentResidentId])

  const currentGridStaff = useMemo(() => {
    return (
      state.gridStaff.find((g) => g.id === state.currentGridStaffId) ??
      state.gridStaff[0]
    )
  }, [state.gridStaff, state.currentGridStaffId])

  const value = useMemo<DemoStoreValue>(() => {
    return {
      state,
      currentResident,
      currentGridStaff,
      setRole: (role) => patch((s) => ({ ...s, role })),
      loginAsResident: (residentId) => {
        const target = state.residents.find((r) => r.id === residentId)
        if (!target) return '住户不存在'
        if (target.disabled) return '该住户账号已禁用，无法登录'
        patch((s) => ({
          ...s,
          loggedIn: true,
          role: 'resident',
          currentResidentId: residentId,
        }))
        return null
      },
      loginAsGrid: (staffId) => {
        const id =
          staffId && state.gridStaff.some((g) => g.id === staffId)
            ? staffId
            : state.currentGridStaffId || state.gridStaff[0]?.id
        const target = state.gridStaff.find((g) => g.id === id)
        if (!target) return '管理员不存在'
        if (target.disabled) return '该管理员账号已禁用，无法登录'
        patch((s) => ({
          ...s,
          loggedIn: true,
          role: 'grid',
          currentGridStaffId: id,
        }))
        return null
      },
      logout: () =>
        patch((s) => ({
          ...s,
          loggedIn: false,
        })),
      resetDemo: () =>
        setState((prev) => {
          const next = createSeedState()
          next.loggedIn = prev.loggedIn
          next.role = prev.role
          next.currentResidentId = prev.currentResidentId
          next.currentGridStaffId = prev.currentGridStaffId
          if (!next.gridStaff.some((g) => g.id === next.currentGridStaffId)) {
            next.currentGridStaffId = next.gridStaff[0]?.id ?? 'g1'
          }
          if (!next.residents.some((r) => r.id === next.currentResidentId)) {
            next.currentResidentId = next.residents[0]?.id ?? 'r1'
          }
          return next
        }),
      bindResident: (residentId) =>
        patch((s) => ({ ...s, currentResidentId: residentId })),
      updateResident: (residentId, data) =>
        patch((s) => ({
          ...s,
          residents: s.residents.map((r) =>
            r.id === residentId ? { ...r, ...data } : r,
          ),
        })),
      addResident: ({ name, gender, phone, room, unit, idCard }) => {
        const phoneDigits = phone.replace(/\D/g, '')
        const resident: Resident = {
          id: uid('r'),
          name: name.trim(),
          gender,
          phone: phoneDigits,
          phoneMasked: maskPhone(phoneDigits),
          room: room.trim(),
          unit: unit.trim(),
          idCardMasked: maskIdCard(idCard),
          safetySigned: false,
          points: 0,
          disabled: false,
        }
        patch((s) => ({
          ...s,
          residents: [resident, ...s.residents],
        }))
        return resident
      },
      setResidentDisabled: (residentId, disabled) => {
        let err: string | null = null
        patch((s) => {
          const target = s.residents.find((r) => r.id === residentId)
          if (!target) {
            err = '住户不存在'
            return s
          }
          if (disabled) {
            const enabledCount = s.residents.filter((r) => !r.disabled).length
            if (enabledCount <= 1 && !target.disabled) {
              err = '至少保留一名启用状态的住户'
              return s
            }
          }
          return {
            ...s,
            residents: s.residents.map((r) =>
              r.id === residentId ? { ...r, disabled } : r,
            ),
            loggedIn:
              disabled &&
              s.loggedIn &&
              s.role === 'resident' &&
              s.currentResidentId === residentId
                ? false
                : s.loggedIn,
          }
        })
        return err
      },
      removeResident: (residentId) => {
        let err: string | null = null
        patch((s) => {
          if (s.residents.length <= 1) {
            err = '至少保留一名住户'
            return s
          }
          const nextResidents = s.residents.filter((r) => r.id !== residentId)
          const nextCurrent =
            s.currentResidentId === residentId
              ? nextResidents[0]?.id ?? s.currentResidentId
              : s.currentResidentId
          return {
            ...s,
            residents: nextResidents,
            currentResidentId: nextCurrent,
            vehicles: s.vehicles.filter((v) => v.residentId !== residentId),
            careAlerts: s.careAlerts.filter((c) => c.residentId !== residentId),
          }
        })
        return err
      },
      addGridStaff: ({ name, gender, phone, title, account }) => {
        const accountKey = account.trim().toLowerCase()
        if (!accountKey) return '请填写登录账号'
        let created: GridStaff | null = null
        let err: string | null = null
        patch((s) => {
          if (
            s.gridStaff.some(
              (g) => g.account.toLowerCase() === accountKey || g.name === name.trim(),
            )
          ) {
            err = '账号或姓名已存在'
            return s
          }
          const phoneDigits = phone.replace(/\D/g, '')
          created = {
            id: uid('g'),
            name: name.trim(),
            gender,
            phone: phoneDigits,
            phoneMasked: maskPhone(phoneDigits),
            title: title.trim() || '管理员',
            account: accountKey,
            disabled: false,
          }
          return { ...s, gridStaff: [created, ...s.gridStaff] }
        })
        return err ?? created!
      },
      setGridStaffDisabled: (staffId, disabled) => {
        let err: string | null = null
        patch((s) => {
          const target = s.gridStaff.find((g) => g.id === staffId)
          if (!target) {
            err = '管理员不存在'
            return s
          }
          if (disabled) {
            const enabledCount = s.gridStaff.filter((g) => !g.disabled).length
            if (enabledCount <= 1 && !target.disabled) {
              err = '至少保留一名启用状态的管理员'
              return s
            }
          }
          return {
            ...s,
            gridStaff: s.gridStaff.map((g) =>
              g.id === staffId ? { ...g, disabled } : g,
            ),
            loggedIn:
              disabled &&
              s.loggedIn &&
              s.role === 'grid' &&
              s.currentGridStaffId === staffId
                ? false
                : s.loggedIn,
          }
        })
        return err
      },
      updateGridStaff: (staffId, data) => {
        let err: string | null = null
        patch((s) => {
          if (data.account) {
            const key = data.account.trim().toLowerCase()
            if (
              s.gridStaff.some(
                (g) => g.id !== staffId && g.account.toLowerCase() === key,
              )
            ) {
              err = '登录账号已被占用'
              return s
            }
            data = { ...data, account: key }
          }
          return {
            ...s,
            gridStaff: s.gridStaff.map((g) =>
              g.id === staffId ? { ...g, ...data } : g,
            ),
          }
        })
        return err
      },
      removeGridStaff: (staffId) => {
        let err: string | null = null
        patch((s) => {
          if (s.gridStaff.length <= 1) {
            err = '至少保留一名管理员'
            return s
          }
          const next = s.gridStaff.filter((g) => g.id !== staffId)
          return {
            ...s,
            gridStaff: next,
            currentGridStaffId:
              s.currentGridStaffId === staffId
                ? next[0]?.id ?? s.currentGridStaffId
                : s.currentGridStaffId,
          }
        })
        return err
      },
      signSafety: (signatureDataUrl) =>
        patch((s) => ({
          ...s,
          residents: s.residents.map((r) =>
            r.id === s.currentResidentId
              ? {
                  ...r,
                  safetySigned: true,
                  safetySignedAt: new Date().toISOString(),
                  signatureDataUrl,
                }
              : r,
          ),
        })),
      addVehicle: ({ brand, plateNo, residentId, autoApprove }) =>
        patch((s) => {
          const approved = !!autoApprove
          const staff =
            s.gridStaff.find((g) => g.id === s.currentGridStaffId)?.name ??
            '管理员'
          const vehicle: Vehicle = {
            id: uid('v'),
            residentId: residentId || s.currentResidentId,
            brand,
            plateNo,
            registeredAt: new Date().toISOString(),
            qrCode: approved
              ? `WX-VEH-${Date.now().toString().slice(-6)}`
              : '待审核发放',
            status: approved ? 'approved' : 'pending',
            reviewedAt: approved ? new Date().toISOString() : undefined,
            reviewedBy: approved ? staff : undefined,
          }
          return { ...s, vehicles: [vehicle, ...s.vehicles] }
        }),
      reviewVehicle: (vehicleId, approve, note) => {
        let err: string | null = null
        patch((s) => {
          const target = s.vehicles.find((v) => v.id === vehicleId)
          if (!target) {
            err = '车辆记录不存在'
            return s
          }
          if (target.status !== 'pending') {
            err = '仅待审核车辆可操作'
            return s
          }
          const staff =
            s.gridStaff.find((g) => g.id === s.currentGridStaffId)?.name ??
            '管理员'
          return {
            ...s,
            vehicles: s.vehicles.map((v) =>
              v.id !== vehicleId
                ? v
                : {
                    ...v,
                    status: approve ? 'approved' : 'rejected',
                    reviewNote: note?.trim() || undefined,
                    reviewedAt: new Date().toISOString(),
                    reviewedBy: staff,
                    qrCode: approve
                      ? `WX-VEH-${Date.now().toString().slice(-6)}`
                      : v.qrCode,
                  },
            ),
          }
        })
        return err
      },
      removeVehicle: (vehicleId) =>
        patch((s) => ({
          ...s,
          vehicles: s.vehicles.filter((v) => v.id !== vehicleId),
        })),
      submitAppeal: ({ title, category, content }) => {
        const resident = state.residents.find(
          (r) => r.id === state.currentResidentId,
        )!
        const event: AppealEvent = {
          id: uid('e'),
          title,
          category,
          content,
          source: '居民上报',
          residentId: resident.id,
          residentName: resident.name,
          room: resident.room,
          createdAt: new Date().toISOString(),
          status: 'pending_verify',
          timeline: [
            {
              at: new Date().toISOString(),
              title: '住户提交诉求',
              detail: '系统自动回执：已接收，社区将尽快处置',
              by: resident.name,
            },
          ],
        }
        patch((s) => ({ ...s, events: [event, ...s.events] }))
        return event
      },
      verifyEvent: (eventId, note) =>
        patch((s) => {
          const actor = staffActor(s)
          return {
            ...s,
            events: s.events.map((e) => {
              if (e.id !== eventId) return e
              return {
                ...e,
                status: 'pending_classify' as EventStatus,
                assigneeId: e.assigneeId || actor.id,
                assigneeName: e.assigneeName || actor.name,
                timeline: [
                  ...e.timeline,
                  {
                    at: new Date().toISOString(),
                    title: '管理员首接登记、现场核查',
                    detail: note || '现场核查完成',
                    by: actor.label,
                  },
                ],
              }
            }),
          }
        }),
      classifyEvent: (eventId) => {
        let updated: AppealEvent | null = null
        patch((s) => ({
          ...s,
          events: s.events.map((e) => {
            if (e.id !== eventId) return e
            const ai = classifyAppeal({
              title: e.title,
              content: e.content,
              category: e.category,
            })
            updated = {
              ...e,
              level: ai.level,
              ai: {
                level: ai.level,
                confidence: ai.confidence,
                reasons: ai.reasons,
                action: ai.action,
                replyDraft: ai.replyDraft,
              },
              status: 'handling',
              timeline: [
                ...e.timeline,
                {
                  at: new Date().toISOString(),
                  title: `AI 分级研判：${ai.label}`,
                  detail: `置信度 ${Math.round(ai.confidence * 100)}%｜建议：${ai.action}`,
                  by: 'AI 助手',
                },
              ],
            }
            return updated
          }),
        }))
        return updated
      },
      handleEvent: (eventId, note) =>
        patch((s) => {
          const actor = staffActor(s)
          return {
            ...s,
            events: s.events.map((e) => {
              if (e.id !== eventId) return e
              const levelText =
                e.level === 1
                  ? '一级当场处置'
                  : e.level === 2
                    ? '二级协同处置'
                    : '三级联动处置'
              return {
                ...e,
                handleNote: note,
                status: 'pending_followup' as EventStatus,
                assigneeId: e.assigneeId || actor.id,
                assigneeName: e.assigneeName || actor.name,
                timeline: [
                  ...e.timeline,
                  {
                    at: new Date().toISOString(),
                    title: `处置完成（${levelText}）`,
                    detail: note,
                    by: e.level === 3 ? '社区·联动处置' : actor.label,
                  },
                ],
              }
            }),
          }
        }),
      followupEvent: (eventId, satisfied, note) =>
        patch((s) => {
          const actor = staffActor(s)
          return {
            ...s,
            events: s.events.map((e) => {
              if (e.id !== eventId) return e
              if (!satisfied) {
                return {
                  ...e,
                  followupSatisfied: false,
                  followupNote: note,
                  status: 'reopened' as EventStatus,
                  level: undefined,
                  ai: undefined,
                  timeline: [
                    ...e.timeline,
                    {
                      at: new Date().toISOString(),
                      title: '居民回访：未解决/不满意，回流首接',
                      detail: note,
                      by: actor.label,
                    },
                  ],
                }
              }
              return {
                ...e,
                followupSatisfied: true,
                followupNote: note,
                status: 'archived' as EventStatus,
                archivedAt: new Date().toISOString(),
                timeline: [
                  ...e.timeline,
                  {
                    at: new Date().toISOString(),
                    title: '居民回访：已解决、无异议',
                    detail: note,
                    by: actor.label,
                  },
                  {
                    at: new Date().toISOString(),
                    title: '台账录入、资料归档',
                    by: '系统',
                  },
                ],
              }
            }),
          }
        }),
      markReviewed: (eventId) =>
        patch((s) => ({
          ...s,
          events: s.events.map((e) =>
            e.id === eventId ? { ...e, reviewed: true } : e,
          ),
        })),
      createGridEvent: ({ title, category, content, source }) => {
        const actor = staffActor(state)
        const event: AppealEvent = {
          id: uid('e'),
          title,
          category,
          content,
          source,
          createdAt: new Date().toISOString(),
          status: 'pending_verify',
          assigneeId: actor.id,
          assigneeName: actor.name,
          timeline: [
            {
              at: new Date().toISOString(),
              title: `事件来源：${source}`,
              detail: '已写入事件台账',
              by: actor.label,
            },
          ],
        }
        patch((s) => ({ ...s, events: [event, ...s.events] }))
        return event
      },
      submitPhoto: ({ title, description, imageDataUrl }) =>
        patch((s) => {
          const item: PointsSubmission = {
            id: uid('p'),
            residentId: s.currentResidentId,
            residentName:
              s.residents.find((r) => r.id === s.currentResidentId)?.name ?? '',
            type: 'photo',
            title,
            description,
            imageDataUrl,
            createdAt: new Date().toISOString(),
            status: 'pending',
          }
          return { ...s, pointsSubmissions: [item, ...s.pointsSubmissions] }
        }),
      submitCheckin: (title) => {
        const pending = state.pointsSubmissions.some(
          (p) =>
            p.residentId === state.currentResidentId &&
            p.type === 'checkin' &&
            p.status === 'pending',
        )
        if (pending) return '已有待审核的志愿签到，请等待社区审核'
        patch((s) => {
          const item: PointsSubmission = {
            id: uid('p'),
            residentId: s.currentResidentId,
            residentName:
              s.residents.find((r) => r.id === s.currentResidentId)?.name ?? '',
            type: 'checkin',
            title,
            description: '已提交志愿活动现场签到，等待社区审核',
            createdAt: new Date().toISOString(),
            status: 'pending',
          }
          return { ...s, pointsSubmissions: [item, ...s.pointsSubmissions] }
        })
        return null
      },
      reviewPoints: (id, approve, points = 15) =>
        patch((s) => {
          const target = s.pointsSubmissions.find((p) => p.id === id)
          if (!target || target.status !== 'pending') return s
          return {
            ...s,
            pointsSubmissions: s.pointsSubmissions.map((p) =>
              p.id === id
                ? {
                    ...p,
                    status: approve ? 'approved' : 'rejected',
                    points: approve ? points : 0,
                    description:
                      p.type === 'checkin'
                        ? approve
                          ? '志愿活动现场签到审核通过'
                          : '志愿活动现场签到未通过审核'
                        : p.description,
                  }
                : p,
            ),
            residents: approve
              ? s.residents.map((r) =>
                  r.id === target.residentId
                    ? { ...r, points: r.points + points }
                    : r,
                )
              : s.residents,
          }
        }),
      redeemItem: (itemId) => {
        let err: string | null = null
        patch((s) => {
          const item = s.redeemItems.find((g) => g.id === itemId)
          const resident = s.residents.find((r) => r.id === s.currentResidentId)
          if (!item || !resident) {
            err = '商品不存在'
            return s
          }
          if (item.stock <= 0) {
            err = '库存不足'
            return s
          }
          if (resident.points < item.cost) {
            err = '积分不足'
            return s
          }
          const order: RedeemOrder = {
            id: uid('o'),
            residentId: resident.id,
            residentName: resident.name,
            itemId: item.id,
            itemName: item.name,
            cost: item.cost,
            createdAt: new Date().toISOString(),
            status: 'pending_pickup',
          }
          return {
            ...s,
            redeemOrders: [order, ...s.redeemOrders],
            redeemItems: s.redeemItems.map((g) =>
              g.id === itemId ? { ...g, stock: g.stock - 1 } : g,
            ),
            residents: s.residents.map((r) =>
              r.id === resident.id
                ? { ...r, points: r.points - item.cost }
                : r,
            ),
          }
        })
        return err
      },
      setRedeemStock: (itemId, stock) => {
        const next = Number(stock)
        if (!Number.isInteger(next) || next < 0) return '库存需为大于等于 0 的整数'
        const exists = state.redeemItems.some((g) => g.id === itemId)
        if (!exists) return '兑换物品不存在'
        patch((s) => ({
          ...s,
          redeemItems: s.redeemItems.map((g) =>
            g.id === itemId ? { ...g, stock: next } : g,
          ),
        }))
        return null
      },
      pickupOrder: (orderId) =>
        patch((s) => ({
          ...s,
          redeemOrders: s.redeemOrders.map((o) =>
            o.id === orderId ? { ...o, status: 'picked' } : o,
          ),
        })),
      voteSurvey: (surveyId, optionIndex, otherText) => {
        const residentId = state.currentResidentId
        const survey = state.surveys.find((s) => s.id === surveyId)
        if (!survey || !survey.active) return '问卷不存在或已结束'
        if (survey.votesByResidentId?.[residentId] !== undefined) {
          return '您已参与过该问卷，每位住户限投一票'
        }
        if (optionIndex < 0 || optionIndex >= survey.options.length) {
          return '选项无效'
        }
        const option = survey.options[optionIndex]
        if (option.isOther || option.label === '其他') {
          if (!otherText?.trim()) return '请填写「其他」意见后再提交'
        }
        patch((s) => ({
          ...s,
          surveys: s.surveys.map((item) => {
            if (item.id !== surveyId) return item
            const nextOther = { ...(item.otherTextByResidentId ?? {}) }
            if (option.isOther || option.label === '其他') {
              nextOther[residentId] = otherText!.trim()
            }
            return {
              ...item,
              votesByResidentId: {
                ...(item.votesByResidentId ?? {}),
                [residentId]: optionIndex,
              },
              otherTextByResidentId: nextOther,
              options: item.options.map((opt, idx) =>
                idx === optionIndex ? { ...opt, votes: opt.votes + 1 } : opt,
              ),
            }
          }),
        }))
        return null
      },
      publishSurvey: ({ title, description, options }) =>
        patch((s) => {
          const cleaned = options
            .map((o) => o.trim())
            .filter(Boolean)
            .filter((o) => o !== '其他')
          const surveyOptions = [
            ...cleaned.map((label) => ({ label, votes: 0 })),
            { label: '其他', votes: 0, isOther: true },
          ]
          const survey: Survey = {
            id: uid('s'),
            title,
            description,
            publishedAt: new Date().toISOString(),
            active: true,
            votesByResidentId: {},
            otherTextByResidentId: {},
            options: surveyOptions,
          }
          return { ...s, surveys: [survey, ...s.surveys] }
        }),
      publishActivity: (input) => {
        const title = input.title.trim()
        const timeText = input.timeText.trim()
        const place = input.place.trim()
        if (!title) return '请填写活动标题'
        if (!timeText) return '请填写活动时间'
        if (!place) return '请填写活动地点'
        if (!Number.isFinite(input.capacity) || input.capacity < 1) {
          return '招募人数至少为 1'
        }
        patch((s) => {
          const activity: CommunityActivity = {
            id: uid('a'),
            title,
            description: input.description.trim(),
            timeText,
            place,
            capacity: Math.floor(input.capacity),
            fee: input.fee.trim() || '公益课程，免费参与',
            phone: input.phone.trim(),
            note: input.note.trim(),
            image: input.image,
            publishedAt: new Date().toISOString(),
            active: true,
            signups: [],
          }
          return { ...s, activities: [activity, ...(s.activities ?? [])] }
        })
        return null
      },
      updateActivity: (activityId, input) => {
        const title = input.title.trim()
        const timeText = input.timeText.trim()
        const place = input.place.trim()
        if (!title) return '请填写活动标题'
        if (!timeText) return '请填写活动时间'
        if (!place) return '请填写活动地点'
        if (!Number.isFinite(input.capacity) || input.capacity < 1) {
          return '招募人数至少为 1'
        }
        if (!(state.activities ?? []).some((item) => item.id === activityId)) {
          return '活动不存在或已删除'
        }
        patch((s) => ({
          ...s,
          activities: (s.activities ?? []).map((activity) =>
            activity.id === activityId
              ? {
                  ...activity,
                  title,
                  description: input.description.trim(),
                  timeText,
                  place,
                  capacity: Math.max(Math.floor(input.capacity), activity.signups.length),
                  fee: input.fee.trim() || '公益课程，免费参与',
                  phone: input.phone.trim(),
                  note: input.note.trim(),
                  image: input.image === undefined ? activity.image : input.image || undefined,
                }
              : activity,
          ),
        }))
        return null
      },
      removeActivity: (activityId) =>
        patch((s) => ({
          ...s,
          activities: (s.activities ?? []).filter((activity) => activity.id !== activityId),
        })),
      signupActivity: (activityId) => {
        const resident = state.residents.find(
          (r) => r.id === state.currentResidentId,
        )
        const activity = (state.activities ?? []).find((a) => a.id === activityId)
        if (!activity || !activity.active) return '活动不存在或已结束'
        if (!resident) return '未找到当前住户'
        if (activity.signups.some((item) => item.residentId === resident.id)) {
          return '您已报名该活动'
        }
        if (activity.signups.length >= activity.capacity) return '名额已满'
        patch((s) => ({
          ...s,
          activities: (s.activities ?? []).map((item) =>
            item.id === activityId
              ? {
                  ...item,
                  signups: [
                    ...item.signups,
                    {
                      residentId: resident.id,
                      residentName: resident.name,
                      room: resident.room,
                      signedAt: new Date().toISOString(),
                    },
                  ],
                }
              : item,
          ),
        }))
        return null
      },
      handleCareAlert: (id) =>
        patch((s) => ({
          ...s,
          careAlerts: s.careAlerts.map((c: CareAlert) =>
            c.id === id ? { ...c, handled: true } : c,
          ),
        })),
      addMerchant: (input) => {
        const merchant: Merchant = { ...input, id: uid('m') }
        patch((s) => ({ ...s, merchants: [merchant, ...(s.merchants ?? [])] }))
        return merchant
      },
      updateMerchant: (merchantId, next) => {
        const exists = (state.merchants ?? []).some((m) => m.id === merchantId)
        if (!exists) return '商户不存在'
        patch((s) => ({
          ...s,
          merchants: (s.merchants ?? []).map((m) =>
            m.id === merchantId ? { ...m, ...next } : m,
          ),
        }))
        return null
      },
      removeMerchant: (merchantId) => {
        const exists = (state.merchants ?? []).some((m) => m.id === merchantId)
        if (!exists) return '商户不存在'
        patch((s) => ({
          ...s,
          merchants: (s.merchants ?? []).filter((m) => m.id !== merchantId),
        }))
        return null
      },
    }
  }, [state, currentResident, currentGridStaff, patch])

  return (
    <DemoStoreContext.Provider value={value}>
      {children}
    </DemoStoreContext.Provider>
  )
}

export function useDemoStore() {
  const ctx = useContext(DemoStoreContext)
  if (!ctx) throw new Error('useDemoStore must be used within DemoStoreProvider')
  return ctx
}

export function eventLevelStats(events: AppealEvent[]) {
  const stats = { 1: 0, 2: 0, 3: 0, unset: 0 }
  for (const e of events) {
    if (e.level === 1 || e.level === 2 || e.level === 3) stats[e.level] += 1
    else stats.unset += 1
  }
  return stats
}

export function isOpenStatus(status: EventStatus) {
  return status !== 'archived'
}
