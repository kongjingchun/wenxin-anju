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
  ConfirmDialog,
} from '../../components/ui'
import { formatDateTime } from '../../lib/format'
import { useDemoStore } from '../../store/demoStore'

export function GridSurvey() {
  const navigate = useNavigate()
  const { state, publishSurvey, publishActivity, updateActivity, removeActivity } = useDemoStore()
  const [tab, setTab] = useState<'survey' | 'activity'>('survey')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [options, setOptions] = useState('很满意\n一般\n不满意')
  const [activityTitle, setActivityTitle] = useState('')
  const [activityDesc, setActivityDesc] = useState('')
  const [timeText, setTimeText] = useState('')
  const [place, setPlace] = useState('创客小镇7号楼二层温新空间')
  const [capacity, setCapacity] = useState('30')
  const [fee, setFee] = useState('公益课程，免费参与')
  const [phone, setPhone] = useState('62468594')
  const [note, setNote] = useState('')
  const [imageDataUrl, setImageDataUrl] = useState<string | undefined>()
  const [imagePending, setImagePending] = useState(false)
  const [editingActivityId, setEditingActivityId] = useState<string | null>(null)
  const [deletingActivityId, setDeletingActivityId] = useState<string | null>(null)
  const [msg, setMsg] = useState<string | null>(null)

  const onSubmitSurvey = (e: FormEvent) => {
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
    setMsg('问卷已发布（自动包含「其他」填写项），住户可在「问卷/活动 → 需求问卷」中提交')
  }

  const onPickImage = (file: File | null) => {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setMsg('请选择图片文件')
      return
    }
    if (file.size > 3 * 1024 * 1024) {
      setMsg('图片请控制在 3MB 以内')
      return
    }
    setImagePending(true)
    const reader = new FileReader()
    reader.onload = () => {
      setImageDataUrl(String(reader.result))
      setImagePending(false)
      setMsg(null)
    }
    reader.onerror = () => {
      setImagePending(false)
      setMsg('图片读取失败，请重新选择')
    }
    reader.readAsDataURL(file)
  }

  const onSubmitActivity = (e: FormEvent) => {
    e.preventDefault()
    const activityInput = {
      title: activityTitle,
      description: activityDesc,
      timeText,
      place,
      capacity: Number(capacity),
      fee,
      phone,
      note,
      image: imageDataUrl ?? undefined,
    }
    const err = editingActivityId
      ? updateActivity(editingActivityId, activityInput)
      : publishActivity(activityInput)
    if (err) {
      setMsg(err)
      return
    }
    setActivityTitle('')
    setActivityDesc('')
    setTimeText('')
    setPlace('创客小镇7号楼二层温新空间')
    setCapacity('30')
    setFee('公益课程，免费参与')
    setPhone('62468594')
    setNote('')
    setImageDataUrl(undefined)
    setImagePending(false)
    setEditingActivityId(null)
    setMsg(
      editingActivityId
        ? '活动信息已更新，原有报名记录已保留'
        : '活动已发布，住户可在「问卷/活动 → 社区活动」中查看并报名接龙',
    )
  }

  const editActivity = (activity: (typeof state.activities)[number]) => {
    setEditingActivityId(activity.id)
    setActivityTitle(activity.title)
    setActivityDesc(activity.description)
    setTimeText(activity.timeText)
    setPlace(activity.place)
    setCapacity(String(activity.capacity))
    setFee(activity.fee)
    setPhone(activity.phone)
    setNote(activity.note)
    setImageDataUrl(undefined)
    setMsg(null)
  }

  const cancelActivityEdit = () => {
    setEditingActivityId(null)
    setActivityTitle('')
    setActivityDesc('')
    setTimeText('')
    setPlace('创客小镇7号楼二层温新空间')
    setCapacity('30')
    setFee('公益课程，免费参与')
    setPhone('62468594')
    setNote('')
    setImageDataUrl(undefined)
    setImagePending(false)
  }

  const editingActivity = (state.activities ?? []).find(
    (activity) => activity.id === editingActivityId,
  )
  const imagePreview = imageDataUrl ?? editingActivity?.image

  return (
    <div>
      <PageHeader
        title="问卷 / 活动"
        subtitle="社区可发布需求问卷和社区活动。问卷用于收集意见，活动发布后住户可报名接龙。"
        extra={
          <Button variant="secondary" onClick={() => navigate('/grid')}>
            返回工作台
          </Button>
        }
      />
      {msg ? (
        <Card className="mb-4 border-success-200 bg-success-50 p-3 text-sm text-success-700">
          {msg}
        </Card>
      ) : null}

      <div className="mb-4 flex rounded-xl bg-brand-50 p-1">
        <button
          type="button"
          className={`flex-1 rounded-lg py-2 text-sm font-medium transition ${
            tab === 'survey'
              ? 'bg-brand-600 text-white shadow-sm'
              : 'text-muted hover:bg-white'
          }`}
          onClick={() => setTab('survey')}
        >
          需求问卷
        </button>
        <button
          type="button"
          className={`flex-1 rounded-lg py-2 text-sm font-medium transition ${
            tab === 'activity'
              ? 'bg-brand-600 text-white shadow-sm'
              : 'text-muted hover:bg-white'
          }`}
          onClick={() => setTab('activity')}
        >
          发布活动
        </button>
      </div>

      {tab === 'survey' ? (
        <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
          <Card className="h-fit p-5">
            <h3 className="font-semibold text-brand-800">发布问卷</h3>
            <form className="mt-3 space-y-3" onSubmit={onSubmitSurvey}>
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
      ) : (
        <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
          <Card className="h-fit p-5">
            <h3 className="font-semibold text-brand-800">{editingActivityId ? '编辑活动' : '发布活动'}</h3>
            <form className="mt-3 space-y-3" onSubmit={onSubmitActivity}>
              <Field label="活动标题">
                <Input
                  value={activityTitle}
                  onChange={(e) => setActivityTitle(e.target.value)}
                  placeholder="如 创客社区夜校活动招募"
                />
              </Field>
              <Field label="活动介绍">
                <Textarea
                  rows={4}
                  value={activityDesc}
                  onChange={(e) => setActivityDesc(e.target.value)}
                />
              </Field>
              <Field label="活动时间">
                <Input
                  value={timeText}
                  onChange={(e) => setTimeText(e.target.value)}
                  placeholder="如 12月4日（周五）19:30-20:30"
                />
              </Field>
              <Field label="活动地点">
                <Input
                  value={place}
                  onChange={(e) => setPlace(e.target.value)}
                />
              </Field>
              <Field label="招募人数">
                <Input
                  type="number"
                  min={1}
                  value={capacity}
                  onChange={(e) => setCapacity(e.target.value)}
                />
              </Field>
              <Field label="课程费用">
                <Input value={fee} onChange={(e) => setFee(e.target.value)} />
              </Field>
              <Field label="咨询电话">
                <Input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </Field>
              <Field label="注意事项">
                <Textarea
                  rows={3}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="如未成年人须有家长全程陪同"
                />
              </Field>
              <Field label="活动图片（可选）">
                <Input
                  type="file"
                  accept="image/*"
                  onChange={(e) => onPickImage(e.target.files?.[0] ?? null)}
                />
              </Field>
              {imagePreview ? (
                <div className="rounded-xl border border-brand-100 bg-brand-50/60 p-2">
                  <img
                    src={imagePreview}
                    alt="活动封面预览"
                    className="h-40 w-full rounded-lg bg-white object-contain"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    className="mt-2 w-full"
                    onClick={() => setImageDataUrl('')}
                  >
                    移除活动图片
                  </Button>
                </div>
              ) : null}
              <div className="flex gap-2">
                <Button type="submit" className="flex-1" disabled={imagePending}>
                  {imagePending ? '正在处理图片…' : editingActivityId ? '保存修改' : '发布活动'}
                </Button>
                {editingActivityId || imagePending ? (
                  <Button type="button" variant="secondary" onClick={cancelActivityEdit}>
                    取消
                  </Button>
                ) : null}
              </div>
            </form>
          </Card>

          <Card className="p-5">
            <h3 className="mb-3 font-semibold text-brand-800">已发布活动</h3>
            {(state.activities ?? []).length === 0 ? (
              <Empty text="暂无活动" />
            ) : (
              <div className="space-y-4">
                {(state.activities ?? []).map((activity) => (
                  <div
                    key={activity.id}
                    className="rounded-2xl bg-brand-50/60 p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="font-medium text-brand-800">
                          {activity.title}
                        </div>
                        <div className="mt-1 text-xs text-slate-500">
                          发布于 {formatDateTime(activity.publishedAt)} · 已报{' '}
                          {activity.signups.length} / {activity.capacity}
                        </div>
                      </div>
                      {activity.image ? (
                        <img
                          src={activity.image}
                          alt={activity.title}
                          className="h-20 w-20 rounded-xl bg-white object-contain ring-1 ring-brand-100"
                        />
                      ) : null}
                    </div>
                    <p className="mt-2 text-sm text-slate-600">
                      {activity.description}
                    </p>
                    <div className="mt-2 text-xs leading-relaxed text-slate-500">
                      {activity.timeText} · {activity.place} · {activity.fee}
                      {activity.phone ? ` · ${activity.phone}` : ''}
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <Button type="button" variant="secondary" onClick={() => editActivity(activity)}>
                        编辑活动
                      </Button>
                      <Button type="button" variant="danger" onClick={() => setDeletingActivityId(activity.id)}>
                        删除活动
                      </Button>
                    </div>
                    <div className="mt-3 rounded-xl bg-white/80 p-3">
                      <div className="text-sm font-medium text-brand-800">
                        报名接龙
                      </div>
                      {activity.signups.length === 0 ? (
                        <p className="mt-2 text-sm text-slate-500">暂无人报名</p>
                      ) : (
                        <ol className="mt-2 space-y-1 text-sm text-slate-600">
                          {activity.signups.map((item, index) => (
                            <li key={`${item.residentId}-${item.signedAt}`}>
                              {index + 1}. {item.residentName} · {item.room}
                            </li>
                          ))}
                        </ol>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}
      <ConfirmDialog
        open={deletingActivityId !== null}
        title="删除已发布活动"
        message="删除后住户将无法查看或报名，此活动的报名名单也会一并移除。"
        confirmText="确认删除"
        onCancel={() => setDeletingActivityId(null)}
        onConfirm={() => {
          if (deletingActivityId) {
            removeActivity(deletingActivityId)
            if (editingActivityId === deletingActivityId) cancelActivityEdit()
            setMsg('活动已删除')
          }
          setDeletingActivityId(null)
        }}
      />
    </div>
  )
}
