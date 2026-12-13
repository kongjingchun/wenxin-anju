import { FormEvent, useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Timeline } from '../../components/Timeline'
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

const CATEGORIES = ['居住设施', '充电问题', '园区环境', '生活服务', '安全隐患', '邻里矛盾']

export function ResidentAppeal() {
  const { state, currentResident, submitAppeal } = useDemoStore()
  const [searchParams, setSearchParams] = useSearchParams()
  const myEvents = state.events.filter((e) => e.residentId === currentResident.id)
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState(CATEGORIES[0])
  const [content, setContent] = useState('')
  const [receipt, setReceipt] = useState<string | null>(null)
  const [activeId, setActiveId] = useState<string | null>(searchParams.get('id'))

  useEffect(() => {
    const id = searchParams.get('id')
    if (id) setActiveId(id)
  }, [searchParams])

  const selectEvent = (id: string) => {
    setActiveId(id)
    setSearchParams({ id })
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !content.trim()) return
    const event = submitAppeal({
      title: title.trim(),
      category,
      content: content.trim(),
    })
    setReceipt(event.id)
    selectEvent(event.id)
    setTitle('')
    setContent('')
  }

  const active = myEvents.find((e) => e.id === activeId) ?? myEvents[0]
  const hasPendingSurvey = state.surveys.some(
    (s) =>
      s.active && s.votesByResidentId?.[currentResident.id] === undefined,
  )

  return (
    <div>
      <PageHeader
        title="住户诉求闭环"
        subtitle="全天候提报、自动回执、全流程留痕。提交后可在本页查看处置进度时间轴。"
      />

      {receipt ? (
        <Card className="mb-6 border-success-200 bg-success-50/80 p-4 text-sm text-success-700">
          已接收您的诉求（单号 {receipt}）。社区管理员将尽快接单处置，可在下方查看进度时间轴。
        </Card>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
        <Card className="h-fit p-5">
          <h3 className="mb-3 font-semibold text-brand-800">新建诉求</h3>
          <form className="space-y-3" onSubmit={onSubmit}>
            <Field label="标题">
              <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="简要描述问题" />
            </Field>
            <Field label="分类">
              <Select value={category} onChange={(e) => setCategory(e.target.value)}>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="详情">
              <Textarea
                rows={5}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="请说明位置、现象与期望结果"
              />
            </Field>
            <Button type="submit" className="w-full">
              提交诉求
            </Button>
          </form>
        </Card>

        <div className="space-y-6">
          <Card className="p-5">
            <h3 className="mb-3 font-semibold text-brand-800">我的诉求列表</h3>
            {myEvents.length === 0 ? (
              <Empty text="暂无诉求，提交后将显示进度" />
            ) : (
              <div className="space-y-2">
                {myEvents.map((e) => {
                  const lv = levelBadge(e.level)
                  return (
                    <button
                      key={e.id}
                      type="button"
                      onClick={() => selectEvent(e.id)}
                      className={`w-full rounded-xl px-3 py-3 text-left transition ${
                        active?.id === e.id
                          ? 'bg-brand-600 text-white'
                          : 'bg-brand-50/80 hover:bg-brand-100'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-medium">{e.title}</span>
                        <span className="text-xs opacity-80">{statusLabel(e.status)}</span>
                      </div>
                      <div className={`mt-1 text-xs ${active?.id === e.id ? 'text-brand-50' : 'text-slate-500'}`}>
                        {formatDateTime(e.createdAt)} · {e.category}
                      </div>
                      {e.level ? (
                        <Badge
                          className={`mt-2 ${
                            active?.id === e.id ? 'bg-white/20 text-white' : lv.className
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

          {active ? (
            <Card className="p-5">
              <h3 className="mb-1 font-semibold text-brand-800">进度时间轴</h3>
              <p className="mb-4 text-sm text-slate-500">{active.content}</p>
              <Timeline items={active.timeline} />
            </Card>
          ) : null}

          {hasPendingSurvey ? (
            <Card className="border-brand-100 bg-brand-50/50 p-4 text-sm text-brand-900">
              社区需求问卷请前往
              <Link
                to="/resident/survey"
                className="mx-1 font-medium text-brand-700 underline"
              >
                需求问卷
              </Link>
              填写；每位住户每份问卷限投一票。
            </Card>
          ) : null}
        </div>
      </div>
    </div>
  )
}
