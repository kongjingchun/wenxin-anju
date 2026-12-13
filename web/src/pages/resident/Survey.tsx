import { useState } from 'react'
import {
  Badge,
  Button,
  Card,
  Empty,
  Field,
  PageHeader,
  Textarea,
} from '../../components/ui'
import { formatDateTime } from '../../lib/format'
import { useDemoStore } from '../../store/demoStore'

export function ResidentSurvey() {
  const { state, currentResident, voteSurvey } = useDemoStore()
  const [toast, setToast] = useState<string | null>(null)
  const [otherDraft, setOtherDraft] = useState<Record<string, string>>({})
  const [pendingOtherId, setPendingOtherId] = useState<string | null>(null)

  const surveys = state.surveys.filter((s) => s.active)
  const pending = surveys.filter(
    (s) => s.votesByResidentId?.[currentResident.id] === undefined,
  )

  const onVote = (surveyId: string, optionIndex: number, otherText?: string) => {
    const err = voteSurvey(surveyId, optionIndex, otherText)
    setToast(err ?? '感谢参与，您的意见已提交')
    if (!err) {
      setPendingOtherId(null)
      setOtherDraft((d) => {
        const next = { ...d }
        delete next[surveyId]
        return next
      })
    }
  }

  return (
    <div>
      <PageHeader
        title="需求问卷"
        subtitle="参与社区线上调研，反馈服务体验与改善建议。"
        extra={
          pending.length > 0 ? (
            <Badge className="bg-warning-100 text-warning-700">
              {pending.length} 份待填写
            </Badge>
          ) : (
            <Badge className="bg-success-100 text-success-700">已全部参与</Badge>
          )
        }
      />

      {toast ? (
        <Card className="mb-4 border-brand-200 bg-brand-50 p-3 text-sm text-brand-900">
          {toast}
        </Card>
      ) : null}

      {surveys.length === 0 ? (
        <Card className="p-8">
          <Empty text="暂无进行中的问卷" />
        </Card>
      ) : (
        <div className="space-y-4">
          {surveys.map((survey) => {
            const myChoice = survey.votesByResidentId?.[currentResident.id]
            const voted = myChoice !== undefined
            const myOther = survey.otherTextByResidentId?.[currentResident.id]
            const showOtherForm = pendingOtherId === survey.id
            return (
              <Card key={survey.id} className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="text-lg font-semibold text-brand-800">
                      {survey.title}
                    </h3>
                    <div className="mt-1 text-xs text-slate-500">
                      发布于 {formatDateTime(survey.publishedAt)}
                    </div>
                  </div>
                  <Badge
                    className={
                      voted
                        ? 'bg-success-100 text-success-700'
                        : 'bg-warning-100 text-warning-700'
                    }
                  >
                    {voted ? '已填写' : '待填写'}
                  </Badge>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  {survey.description}
                </p>

                {!voted ? (
                  <div className="mt-4 space-y-2">
                    <div className="text-sm font-medium text-brand-800">
                      请选择一项后提交
                    </div>
                    {survey.options.map((opt, idx) => {
                      const isOther = !!opt.isOther || opt.label === '其他'
                      if (isOther) {
                        return (
                          <div key={opt.label} className="space-y-2">
                            <Button
                              variant="secondary"
                              className="w-full justify-start"
                              onClick={() =>
                                setPendingOtherId(
                                  showOtherForm ? null : survey.id,
                                )
                              }
                            >
                              {opt.label}
                            </Button>
                            {showOtherForm ? (
                              <div className="rounded-xl border border-brand-200 bg-brand-50/50 p-3">
                                <Field label="请填写您的意见">
                                  <Textarea
                                    rows={3}
                                    value={otherDraft[survey.id] ?? ''}
                                    onChange={(e) =>
                                      setOtherDraft((d) => ({
                                        ...d,
                                        [survey.id]: e.target.value,
                                      }))
                                    }
                                    placeholder="请输入不同于以上选项的具体意见"
                                  />
                                </Field>
                                <Button
                                  className="mt-2"
                                  onClick={() =>
                                    onVote(
                                      survey.id,
                                      idx,
                                      otherDraft[survey.id],
                                    )
                                  }
                                >
                                  提交「其他」意见
                                </Button>
                              </div>
                            ) : null}
                          </div>
                        )
                      }
                      return (
                        <Button
                          key={opt.label}
                          variant="secondary"
                          className="w-full justify-start"
                          onClick={() => onVote(survey.id, idx)}
                        >
                          {opt.label}
                        </Button>
                      )
                    })}
                  </div>
                ) : (
                  <div className="mt-4 rounded-xl bg-success-50 px-4 py-3 text-sm text-success-700">
                    您已提交本问卷，所选答案：
                    <span className="font-medium">
                      {survey.options[myChoice]?.label}
                    </span>
                    {myOther ? (
                      <div className="mt-2 text-success-700">
                        补充意见：{myOther}
                      </div>
                    ) : null}
                  </div>
                )}
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
