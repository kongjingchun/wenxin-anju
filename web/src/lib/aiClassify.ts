import type { EventLevel } from '../types'

export interface AiClassifyResult {
  level: EventLevel
  confidence: number
  reasons: string[]
  action: string
  label: string
  replyDraft: string
}

const LEVEL_META: Record<
  EventLevel,
  { label: string; action: string }
> = {
  1: {
    label: '一级事件·简易民生',
    action: '管理员当场处置答复',
  },
  2: {
    label: '二级事件·协同事项',
    action: '上报管理员，联动物业/所属公司协同处置',
  },
  3: {
    label: '三级事件·重大紧急',
    action: '上报社区，社区联动街道、职能部门处置',
  },
}

const RULES: Array<{
  level: EventLevel
  keywords: string[]
  reason: string
  weight: number
}> = [
  {
    level: 3,
    keywords: ['火灾', '着火', '燃气', '漏电', '过热', '焦糊', '爆炸', '倒塌', '危房', '信访', '群体', '打架', '受伤', '急救', '紧急', '隐患'],
    reason: '命中重大紧急/安全隐患关键词',
    weight: 3,
  },
  {
    level: 2,
    keywords: ['物业', '纠纷', '邻里', '噪音', '楼道', '堆放', '充电', '充电桩', '环境整治', '漏水', '停水', '电梯', '协同', '公司'],
    reason: '涉及多方协同或设施联动事项',
    weight: 2,
  },
  {
    level: 1,
    keywords: ['咨询', '政策', '告知', '通知', '材料', '办理', '补贴', '如何', '什么时候', '垃圾', '清理', '小修'],
    reason: '偏向政策咨询或简易民生诉求',
    weight: 1,
  },
]

const CATEGORY_HINT: Record<string, EventLevel> = {
  生活服务: 1,
  园区环境: 2,
  充电问题: 2,
  居住设施: 2,
  安全隐患: 3,
  邻里矛盾: 2,
}

export function classifyAppeal(input: {
  title: string
  content: string
  category?: string
}): AiClassifyResult {
  const text = `${input.title} ${input.content} ${input.category ?? ''}`.toLowerCase()
  const scores: Record<EventLevel, number> = { 1: 0.15, 2: 0.1, 3: 0.05 }
  const reasons: string[] = []

  for (const rule of RULES) {
    const hit = rule.keywords.filter((k) => text.includes(k.toLowerCase()))
    if (hit.length) {
      scores[rule.level] += rule.weight * hit.length
      reasons.push(`${rule.reason}：${hit.slice(0, 3).join('、')}`)
    }
  }

  if (input.category && CATEGORY_HINT[input.category]) {
    const lv = CATEGORY_HINT[input.category]
    scores[lv] += 1.2
    reasons.push(`诉求分类「${input.category}」倾向 ${LEVEL_META[lv].label}`)
  }

  let level: EventLevel = 1
  let best = -1
  ;([1, 2, 3] as EventLevel[]).forEach((lv) => {
    if (scores[lv] > best) {
      best = scores[lv]
      level = lv
    }
  })

  if (reasons.length === 0) {
    reasons.push('未命中强特征词，按简易民生默认研判，建议人工复核')
  }

  const total = scores[1] + scores[2] + scores[3]
  const confidence = Math.min(0.97, Math.max(0.62, scores[level] / total))

  return {
    level,
    confidence: Number(confidence.toFixed(2)),
    reasons: reasons.slice(0, 4),
    action: LEVEL_META[level].action,
    label: LEVEL_META[level].label,
    replyDraft: buildReplyDraft({
      title: input.title,
      content: input.content,
      category: input.category,
      level,
    }),
  }
}

export function buildReplyDraft(input: {
  title: string
  content: string
  category?: string
  level: EventLevel
}): string {
  const text = `${input.title} ${input.content} ${input.category ?? ''}`
  if (text.includes('噪音') || text.includes('扰民')) {
    return '您好，根据您的诉求，工作人员已第一时间查看，并提示相关住户注意邻里和谐，物业人员加强巡逻。如仍有影响，请继续反馈具体时段，我们将跟进处置。'
  }
  if (text.includes('充电')) {
    return '您好，根据您的诉求，工作人员已查看充电设施情况，并通知物业尽快检修。维修期间请改用其他可用充电点，感谢理解。'
  }
  if (text.includes('垃圾') || text.includes('堆放') || text.includes('环境')) {
    return '您好，根据您的诉求，工作人员已现场查看，并安排保洁/物业及时清理。后续将加强巡查，感谢您对园区环境的关注。'
  }
  if (text.includes('咨询') || text.includes('政策') || text.includes('材料') || input.category === '生活服务') {
    return '您好，根据您的咨询，工作人员已核对相关办理说明，并将通过电话或当面方式告知材料与窗口时间。如需补充材料，请保持电话畅通。'
  }
  if (input.level === 3 || text.includes('隐患') || text.includes('焦糊') || text.includes('漏电')) {
    return '您好，根据您反映的情况，工作人员已第一时间到场核查，并按安全应急流程联动处置。请先远离风险区域，等待进一步通知。'
  }
  if (input.level === 2) {
    return '您好，根据您的诉求，工作人员已登记受理，并将联动物业及相关单位协同处理。处理进展会及时反馈，请您留意回访。'
  }
  return '您好，根据您的诉求，工作人员已第一时间查看并登记处理。如情况有变化，欢迎继续补充说明，我们将尽快反馈结果。'
}

export function levelBadge(level?: EventLevel) {
  if (!level) return { text: '待研判', className: 'bg-sand-100 text-muted' }
  if (level === 1) return { text: '一级·简易民生', className: 'bg-success-100 text-success-700' }
  if (level === 2) return { text: '二级·协同事项', className: 'bg-warning-100 text-warning-700' }
  return { text: '三级·重大紧急', className: 'bg-danger-100 text-danger-700' }
}

export function statusLabel(status: string) {
  const map: Record<string, string> = {
    pending_verify: '待核查',
    pending_classify: '待分级',
    handling: '处置中',
    pending_followup: '待回访',
    archived: '已归档',
    reopened: '已回流',
  }
  return map[status] ?? status
}
