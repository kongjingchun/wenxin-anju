import { FormEvent, useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Timeline } from '../../components/Timeline'
import { WorkflowStepper } from '../../components/WorkflowStepper'
import {
  Badge,
  Button,
  Card,
  Empty,
  Field,
  Input,
  PageHeader,
  Select,
  Textarea,
} from '../../components/ui'
import { levelBadge, statusLabel } from '../../lib/aiClassify'
import { formatDateTime } from '../../lib/format'
import { useDemoStore } from '../../store/demoStore'
import type { EventSource } from '../../types'

const SOURCES: EventSource[] = [
  '管理员巡查',
  '居民上报',
  '微信群',
  '12345热线',
  '上级派单',
]

function matchPerson(
  e: {
    title: string
    residentId?: string
    residentName?: string
    room?: string
  },
  keyword: string,
  residents: {
    id: string
    name: string
    phone?: string
    phoneMasked: string
    room: string
  }[],
) {
  const k = keyword.trim().toLowerCase()
  if (!k) return true
  const digits = k.replace(/\D/g, '')
  const resident = residents.find((r) => r.id === e.residentId)
  const phoneFull = (resident?.phone || resident?.phoneMasked || '').toLowerCase()
  const phoneDigits = phoneFull.replace(/\D/g, '')
  return (
    (e.residentName ?? '').toLowerCase().includes(k) ||
    (e.room ?? '').toLowerCase().includes(k) ||
    e.title.toLowerCase().includes(k) ||
    (resident?.name ?? '').toLowerCase().includes(k) ||
    phoneFull.includes(k) ||
    (!!digits && phoneDigits.includes(digits))
  )
}

export function GridEvents() {
  const {
    state,
    verifyEvent,
    classifyEvent,
    handleEvent,
    followupEvent,
    createGridEvent,
  } = useDemoStore()
  const [searchParams, setSearchParams] = useSearchParams()

  const [filter, setFilter] = useState(searchParams.get('filter') || 'all')
  const [residentFilter, setResidentFilter] = useState(
    searchParams.get('resident') || 'all',
  )
  const [searchQuery, setSearchQuery] = useState(
    searchParams.get('q') || searchParams.get('person') || '',
  )
  const [selectedId, setSelectedId] = useState<string | null>(
    searchParams.get('id') || state.events[0]?.id || null,
  )
  const [verifyNote, setVerifyNote] = useState('现场核查属实，已拍照留痕')
  const [handleNote, setHandleNote] = useState('')
  const [followNote, setFollowNote] = useState('居民认可处置结果')
  const [aiLoading, setAiLoading] = useState(false)
  const [toast, setToast] = useState<string | null>(null)

  const [newTitle, setNewTitle] = useState('')
  const [newCategory, setNewCategory] = useState('园区环境')
  const [newContent, setNewContent] = useState('')
  const [newSource, setNewSource] = useState<EventSource>('管理员巡查')

  useEffect(() => {
    const id = searchParams.get('id')
    const f = searchParams.get('filter')
    const r = searchParams.get('resident')
    const q = searchParams.get('q') ?? searchParams.get('person')
    if (id) setSelectedId(id)
    if (f) setFilter(f)
    if (r) setResidentFilter(r)
    if (q !== null) setSearchQuery(q)
  }, [searchParams])

  const syncParams = (next: {
    id?: string | null
    filter?: string
    resident?: string
    q?: string
  }) => {
    const params = new URLSearchParams(searchParams)
    params.delete('person')
    if (next.filter !== undefined) {
      if (!next.filter || next.filter === 'all') params.delete('filter')
      else params.set('filter', next.filter)
    }
    if (next.resident !== undefined) {
      if (!next.resident || next.resident === 'all') params.delete('resident')
      else params.set('resident', next.resident)
    }
    if (next.q !== undefined) {
      const trimmed = next.q.trim()
      if (!trimmed) params.delete('q')
      else params.set('q', trimmed)
    }
    if (next.id !== undefined) {
      if (!next.id) params.delete('id')
      else params.set('id', next.id)
    }
    setSearchParams(params)
  }

  const list = useMemo(() => {
    return state.events.filter((e) => {
      if (residentFilter === 'none') {
        if (e.residentId) return false
      } else if (residentFilter !== 'all') {
        if (e.residentId !== residentFilter) return false
      }

      if (!matchPerson(e, searchQuery, state.residents)) return false

      if (filter === 'all') return true
      if (filter === 'open') return e.status !== 'archived'
      if (filter === 'level1') return e.level === 1
      if (filter === 'level2') return e.level === 2
      if (filter === 'level3') return e.level === 3
      if (filter === 'unclassified') return !e.level && e.status !== 'archived'
      if (filter === 'pending_verify') {
        return e.status === 'pending_verify' || e.status === 'reopened'
      }
      return e.status === filter
    })
  }, [state.events, state.residents, filter, residentFilter, searchQuery])

  const selected = state.events.find((e) => e.id === selectedId) ?? list[0]

  const runClassify = async () => {
    if (!selected) return
    setAiLoading(true)
    setToast('AI 正在研判事件等级与处置路径…')
    await new Promise((r) => setTimeout(r, 900))
    const updated = classifyEvent(selected.id)
    setAiLoading(false)
    if (updated?.ai) {
      setToast(
        `研判完成：${levelBadge(updated.ai.level).text}（置信度 ${Math.round(updated.ai.confidence * 100)}%）`,
      )
      setHandleNote(updated.ai.action)
    }
  }

  const onCreate = (e: FormEvent) => {
    e.preventDefault()
    if (!newTitle.trim() || !newContent.trim()) return
    const created = createGridEvent({
      title: newTitle.trim(),
      category: newCategory,
      content: newContent.trim(),
      source: newSource,
    })
    setNewTitle('')
    setNewContent('')
    setFilter('pending_verify')
    setSelectedId(created.id)
    setToast('事件已写入台账，可继续完成核查与 AI 研判')
    syncParams({ filter: 'pending_verify', id: created.id })
  }

  return (
    <div>
      <PageHeader
        title="事件台账与分级处置"
        subtitle="对齐社区流程图：事件来源 → 首接核查 → AI 分级研判 → 一二三级处置 → 回访 → 归档/回流。"
        extra={
          <Link to="/grid/archive" className="text-sm text-brand-600 hover:underline">
            查看归档回头看 →
          </Link>
        }
      />

      {toast ? (
        <Card className="mb-4 border-brand-200 bg-brand-50 p-3 text-sm text-brand-900">
          {toast}
        </Card>
      ) : null}

      <div className="grid gap-6 xl:grid-cols-[320px_1fr_300px]">
        <Card className="p-4">
          <div className="mb-3 space-y-2">
            <h3 className="whitespace-nowrap font-semibold text-brand-800">
              事件列表
            </h3>
            <Select
              value={filter}
              onChange={(e) => {
                setFilter(e.target.value)
                syncParams({ filter: e.target.value })
              }}
            >
              <option value="all">状态：全部</option>
              <option value="open">在办</option>
              <option value="pending_verify">待核查/回流</option>
              <option value="pending_classify">待分级</option>
              <option value="handling">处置中</option>
              <option value="pending_followup">待回访</option>
              <option value="level1">一级</option>
              <option value="level2">二级</option>
              <option value="level3">三级</option>
              <option value="unclassified">未分级</option>
              <option value="archived">已归档</option>
            </Select>
            <Select
              value={residentFilter}
              onChange={(e) => {
                setResidentFilter(e.target.value)
                syncParams({ resident: e.target.value })
              }}
            >
              <option value="all">住户：全部</option>
              <option value="none">无关联住户</option>
              {state.residents.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name} · {r.room}
                  {r.disabled ? '（已禁用）' : ''}
                </option>
              ))}
            </Select>
            <Input
              value={searchQuery}
              placeholder="搜索姓名 / 电话 / 房号 / 标题"
              onChange={(e) => {
                const value = e.target.value
                setSearchQuery(value)
                syncParams({ q: value })
              }}
            />
          </div>
          {list.length === 0 ? (
            <Empty text="无匹配事件" />
          ) : (
            <div className="max-h-[70vh] space-y-2 overflow-y-auto">
              {list.map((e) => {
                const lv = levelBadge(e.level)
                return (
                  <button
                    key={e.id}
                    type="button"
                    onClick={() => {
                      setSelectedId(e.id)
                      syncParams({ id: e.id })
                    }}
                    className={`w-full rounded-xl px-3 py-3 text-left ${
                      selected?.id === e.id
                        ? 'bg-brand-600 text-white'
                        : 'bg-brand-50/80 hover:bg-brand-100'
                    }`}
                  >
                    <div className="text-sm font-medium">{e.title}</div>
                    <div
                      className={`mt-1 text-xs ${
                        selected?.id === e.id ? 'text-brand-50' : 'text-slate-500'
                      }`}
                    >
                      {statusLabel(e.status)} · {e.source}
                      {e.residentName
                        ? ` · ${e.residentName}`
                        : ' · 无关联住户'}
                    </div>
                    {e.level ? (
                      <Badge
                        className={`mt-2 ${
                          selected?.id === e.id
                            ? 'bg-white/20 text-white'
                            : lv.className
                        }`}
                      >
                        {lv.text}
                      </Badge>
                    ) : null}
                  </button>
                )
              })}
            </div>
          )}
        </Card>

        <div className="space-y-4">
          {selected ? (
            <>
              <Card className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-semibold text-brand-800">
                      {selected.title}
                    </h2>
                    <div className="mt-1 text-sm text-slate-500">
                      {formatDateTime(selected.createdAt)} · {selected.category} ·{' '}
                      {selected.source}
                      {selected.residentName
                        ? ` · ${selected.residentName}/${selected.room}`
                        : ' · 无关联住户'}
                      {(() => {
                        const r = state.residents.find(
                          (x) => x.id === selected.residentId,
                        )
                        const phone = r?.phone || r?.phoneMasked
                        return phone ? ` · ${phone}` : ''
                      })()}
                    </div>
                  </div>
                  <Badge className="bg-slate-100 text-slate-700">
                    {statusLabel(selected.status)}
                  </Badge>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-slate-700">
                  {selected.content}
                </p>
                <div className="mt-4">
                  <WorkflowStepper event={selected} />
                </div>
              </Card>

              {selected.ai ? (
                <Card className="border-brand-200 bg-gradient-to-br from-brand-50 to-white p-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge className={levelBadge(selected.ai.level).className}>
                      {levelBadge(selected.ai.level).text}
                    </Badge>
                    <span className="text-sm text-slate-600">
                      置信度 {Math.round(selected.ai.confidence * 100)}%
                    </span>
                  </div>
                  <div className="mt-3 text-sm font-medium text-brand-800">
                    建议路径：{selected.ai.action}
                  </div>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-600">
                    {selected.ai.reasons.map((r) => (
                      <li key={r}>{r}</li>
                    ))}
                  </ul>
                  {selected.ai.replyDraft ? (
                    <div className="mt-4 rounded-xl bg-white/80 p-3">
                      <div className="mb-1 text-sm font-medium text-brand-800">
                        回复话术（参考稿，确认后再告知住户）
                      </div>
                      <p className="text-sm leading-relaxed text-slate-700">
                        {selected.ai.replyDraft}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <Button
                          variant="secondary"
                          onClick={async () => {
                            try {
                              await navigator.clipboard.writeText(
                                selected.ai?.replyDraft ?? '',
                              )
                              setToast('已复制回复话术')
                            } catch {
                              setToast('复制失败，请手动选择话术文本')
                            }
                          }}
                        >
                          复制话术
                        </Button>
                        <Button
                          variant="secondary"
                          onClick={() => {
                            setHandleNote(selected.ai?.replyDraft ?? '')
                            setToast('已填入处置说明，确认后可标记处置完成')
                          }}
                        >
                          填入处置说明
                        </Button>
                      </div>
                    </div>
                  ) : null}
                </Card>
              ) : null}

              <Card className="p-5">
                <h3 className="mb-3 font-semibold text-brand-800">处置操作</h3>
                <div className="space-y-4">
                  {(selected.status === 'pending_verify' ||
                    selected.status === 'reopened') && (
                    <div className="rounded-xl bg-slate-50 p-4">
                      <div className="mb-2 text-sm font-medium">1. 首接登记 / 现场核查</div>
                      <Textarea
                        rows={2}
                        value={verifyNote}
                        onChange={(e) => setVerifyNote(e.target.value)}
                      />
                      <Button
                        className="mt-2"
                        onClick={() => {
                          verifyEvent(selected.id, verifyNote)
                          setToast('核查完成，进入分级研判')
                        }}
                      >
                        完成核查
                      </Button>
                    </div>
                  )}

                  {selected.status === 'pending_classify' && (
                    <div className="rounded-xl bg-slate-50 p-4">
                      <div className="mb-2 text-sm font-medium">2. AI 分级研判</div>
                      <p className="mb-3 text-xs text-slate-500">
                        基于诉求文本与分类特征，自动映射一级/二级/三级并推荐处置路径。
                      </p>
                      <Button disabled={aiLoading} onClick={runClassify}>
                        {aiLoading ? '研判中…' : '启动 AI 研判'}
                      </Button>
                    </div>
                  )}

                  {selected.status === 'handling' && (
                    <div className="rounded-xl bg-slate-50 p-4">
                      <div className="mb-2 text-sm font-medium">
                        3. 按级处置
                        {selected.level === 1
                          ? '（管理员当场答复）'
                          : selected.level === 2
                            ? '（联动物业/公司）'
                            : '（联动街道职能部门）'}
                      </div>
                      <Textarea
                        rows={3}
                        value={handleNote}
                        onChange={(e) => setHandleNote(e.target.value)}
                        placeholder="填写处置过程与结果"
                      />
                      <Button
                        className="mt-2"
                        onClick={() => {
                          handleEvent(selected.id, handleNote || '已按建议路径完成处置')
                          setToast('处置完成，进入居民回访')
                        }}
                      >
                        标记处置完成
                      </Button>
                    </div>
                  )}

                  {selected.status === 'pending_followup' && (
                    <div className="rounded-xl bg-slate-50 p-4">
                      <div className="mb-2 text-sm font-medium">4. 居民回访</div>
                      <Textarea
                        rows={2}
                        value={followNote}
                        onChange={(e) => setFollowNote(e.target.value)}
                      />
                      <div className="mt-2 flex flex-wrap gap-2">
                        <Button
                          onClick={() => {
                            followupEvent(selected.id, true, followNote)
                            setToast('居民认可，已归档')
                          }}
                        >
                          已解决 / 无异议 → 归档
                        </Button>
                        <Button
                          variant="danger"
                          onClick={() => {
                            followupEvent(
                              selected.id,
                              false,
                              followNote || '居民不满意，需重新处置',
                            )
                            setToast('未解决，已回流至首接核查')
                          }}
                        >
                          未解决 → 回流
                        </Button>
                      </div>
                    </div>
                  )}

                    {selected.status === 'archived' && (
                    <div className="rounded-xl bg-success-50 p-4 text-sm text-success-700">
                      本案已归档。
                      <Link
                        to="/grid/archive"
                        className="ml-2 font-medium text-brand-700 hover:underline"
                      >
                        去归档回头看标记复查 →
                      </Link>
                    </div>
                  )}
                </div>
              </Card>

              <Card className="p-5">
                <h3 className="mb-3 font-semibold text-brand-800">全流程时间轴</h3>
                <Timeline items={selected.timeline} />
              </Card>
            </>
          ) : (
            <Empty text="请选择事件" />
          )}
        </div>

        <Card className="h-fit p-4">
          <h3 className="font-semibold text-brand-800">登记新事件</h3>
          <p className="mt-1 text-xs text-slate-500">
            登记巡查、热线、上级派单等来源事件
          </p>
          <form className="mt-3 space-y-3" onSubmit={onCreate}>
            <Field label="来源">
              <Select
                value={newSource}
                onChange={(e) => setNewSource(e.target.value as EventSource)}
              >
                {SOURCES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="分类">
              <Select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
              >
                {['园区环境', '充电问题', '居住设施', '生活服务', '安全隐患', '邻里矛盾'].map(
                  (c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ),
                )}
              </Select>
            </Field>
            <Field label="标题">
              <Input value={newTitle} onChange={(e) => setNewTitle(e.target.value)} />
            </Field>
            <Field label="内容">
              <Textarea
                rows={4}
                value={newContent}
                onChange={(e) => setNewContent(e.target.value)}
              />
            </Field>
            <Button type="submit" className="w-full">
              写入台账
            </Button>
          </form>
        </Card>
      </div>
    </div>
  )
}
