import { FormEvent, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Button,
  Card,
  Empty,
  Field,
  Input,
  PageHeader,
  Textarea,
} from '../../components/ui'
import { formatDateTime } from '../../lib/format'
import { useDemoStore } from '../../store/demoStore'

export function GridSurvey() {
  const navigate = useNavigate()
  const { state, publishSurvey } = useDemoStore()
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [options, setOptions] = useState('很满意\n一般\n不满意')
  const [msg, setMsg] = useState<string | null>(null)

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    const opts = options
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean)
    if (!title.trim() || opts.length < 1) return
    publishSurvey({
      title: title.trim(),
      description: description.trim(),
      options: opts,
    })
    setTitle('')
    setDescription('')
    setMsg('问卷已发布（自动包含「其他」填写项），住户可在「需求问卷」页提交')
  }

  return (
    <div>
      <PageHeader
        title="线上需求调研"
        subtitle="社区可发布全覆盖问卷，主动收集住户需求与服务建议，支撑未诉先办。"
        extra={
          <Button variant="secondary" onClick={() => navigate('/grid')}>
            返回工作台
          </Button>
        }
      />
      {msg ? (
        <Card className="mb-4 border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900">
          {msg}
        </Card>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
        <Card className="h-fit p-5">
          <h3 className="font-semibold text-brand-800">发布问卷</h3>
          <form className="mt-3 space-y-3" onSubmit={onSubmit}>
            <Field label="标题">
              <Input value={title} onChange={(e) => setTitle(e.target.value)} />
            </Field>
            <Field label="说明">
              <Textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </Field>
            <Field label="选项（每行一个）">
              <Textarea
                rows={4}
                value={options}
                onChange={(e) => setOptions(e.target.value)}
              />
            </Field>
            <p className="text-xs text-slate-500">
              发布后将自动追加「其他」选项，住户可填写不同意见。
            </p>
            <Button type="submit" className="w-full">
              发布
            </Button>
          </form>
        </Card>

        <Card className="p-5">
          <h3 className="mb-3 font-semibold text-brand-800">问卷结果</h3>
          {state.surveys.length === 0 ? (
            <Empty text="暂无问卷" />
          ) : (
            <div className="space-y-4">
              {state.surveys.map((survey) => {
                const total =
                  survey.options.reduce((a, b) => a + b.votes, 0) || 1
                const otherTexts = Object.entries(
                  survey.otherTextByResidentId ?? {},
                )
                return (
                  <div
                    key={survey.id}
                    className="rounded-2xl bg-brand-50/60 p-4"
                  >
                    <div className="font-medium text-brand-800">
                      {survey.title}
                    </div>
                    <div className="mt-1 text-xs text-slate-500">
                      发布于 {formatDateTime(survey.publishedAt)} · 共 {total}{' '}
                      票
                    </div>
                    <p className="mt-2 text-sm text-slate-600">
                      {survey.description}
                    </p>
                    <div className="mt-3 space-y-2">
                      {survey.options.map((opt) => (
                        <div key={opt.label}>
                          <div className="mb-1 flex justify-between text-sm">
                            <span>{opt.label}</span>
                            <span>
                              {opt.votes}（
                              {Math.round((opt.votes / total) * 100)}%）
                            </span>
                          </div>
                          <div className="h-2 rounded-full bg-white">
                            <div
                              className="h-2 rounded-full bg-brand-500"
                              style={{
                                width: `${(opt.votes / total) * 100}%`,
                              }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                    {otherTexts.length > 0 ? (
                      <div className="mt-3 rounded-xl bg-white/80 p-3">
                        <div className="text-sm font-medium text-brand-800">
                          「其他」意见汇总
                        </div>
                        <ul className="mt-2 space-y-1 text-sm text-slate-600">
                          {otherTexts.map(([residentId, text]) => {
                            const name =
                              state.residents.find((r) => r.id === residentId)
                                ?.name ?? residentId
                            return (
                              <li key={residentId}>
                                <span className="font-medium text-slate-700">
                                  {name}：
                                </span>
                                {text}
                              </li>
                            )
                          })}
                        </ul>
                      </div>
                    ) : null}
                  </div>
                )
              })}
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}
