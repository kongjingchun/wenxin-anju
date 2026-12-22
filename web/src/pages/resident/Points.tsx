import { FormEvent, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Badge,
  Button,
  Card,
  Empty,
  Field,
  Input,
  PageHeader,
  Textarea,
} from '../../components/ui'
import { formatDateTime, pointsStatusLabel } from '../../lib/format'
import { useDemoStore } from '../../store/demoStore'

export function ResidentPoints() {
  const navigate = useNavigate()
  const {
    state,
    currentResident,
    submitPhoto,
    submitCheckin,
    redeemItem,
  } = useDemoStore()
  const mine = state.pointsSubmissions.filter(
    (p) => p.residentId === currentResident.id,
  )
  const orders = state.redeemOrders.filter(
    (o) => o.residentId === currentResident.id,
  )
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [imageDataUrl, setImageDataUrl] = useState<string | null>(null)
  const [msg, setMsg] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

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
    const reader = new FileReader()
    reader.onload = () => {
      setImageDataUrl(String(reader.result))
      setMsg(null)
    }
    reader.readAsDataURL(file)
  }

  const onPhoto = (e: FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    if (!imageDataUrl) {
      setMsg('请添加随手拍图片后再提交')
      return
    }
    submitPhoto({
      title: title.trim(),
      description: description.trim(),
      imageDataUrl,
    })
    setTitle('')
    setDescription('')
    setImageDataUrl(null)
    if (fileRef.current) fileRef.current.value = ''
    setMsg('随手拍已提交，等待社区现场核实后发放积分')
  }

  return (
    <div>
      <PageHeader
        title="顺手公益积分"
        subtitle="积分获取仅开放园区环境治理随手拍、社区志愿活动现场签到两类场景，均需社区审核后发放；兑换物资线下定点核销。"
        extra={
          <div className="flex items-center gap-2">
            <Badge className="bg-brand-100 text-brand-800">
              当前积分 {currentResident.points}
            </Badge>
            <Button
              variant="secondary"
              onClick={() => navigate('/resident/mine')}
            >
              个人中心
            </Button>
          </div>
        }
      />

      {msg ? (
        <Card className="mb-4 border-success-200 bg-success-50 p-3 text-sm text-success-700">
          {msg}
        </Card>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-5">
          <h3 className="font-semibold text-brand-800">园区随手拍</h3>
          <form className="mt-3 space-y-3" onSubmit={onPhoto}>
            <Field label="问题标题">
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="如：北门垃圾桶满溢"
              />
            </Field>
            <Field label="说明">
              <Textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="简要描述位置与情况"
              />
            </Field>
            <Field label="现场照片">
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                capture="environment"
                className="mt-1 block w-full text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-brand-100 file:px-3 file:py-2 file:text-sm file:font-medium file:text-brand-800 hover:file:bg-brand-200"
                onChange={(e) => onPickImage(e.target.files?.[0] ?? null)}
              />
            </Field>
            {imageDataUrl ? (
              <div className="relative overflow-hidden rounded-xl border border-brand-100">
                <img
                  src={imageDataUrl}
                  alt="随手拍预览"
                  className="max-h-48 w-full object-cover"
                />
                <button
                  type="button"
                  className="absolute right-2 top-2 rounded-lg bg-white/90 px-2 py-1 text-xs text-slate-600"
                  onClick={() => {
                    setImageDataUrl(null)
                    if (fileRef.current) fileRef.current.value = ''
                  }}
                >
                  移除
                </button>
              </div>
            ) : (
              <p className="text-xs text-slate-500">
                可拍照或从相册选择图片（建议 3MB 以内）
              </p>
            )}
            <Button type="submit">提交审核</Button>
          </form>
          <div className="mt-6">
            <Button
              variant="secondary"
              onClick={() => {
                const err = submitCheckin('社区志愿活动现场签到')
                setMsg(err ?? '签到已提交，等待社区审核后发放 10 积分')
              }}
            >
              志愿活动现场签到
            </Button>
          </div>
        </Card>

        <Card className="p-5">
          <h3 className="font-semibold text-brand-800">积分兑换</h3>
          <div className="mt-3 space-y-3">
            {state.redeemItems.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 rounded-xl bg-brand-50/70 px-3 py-3"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-16 w-16 shrink-0 rounded-xl bg-white object-contain ring-1 ring-brand-100"
                  />
                  <div className="min-w-0">
                    <div className="font-medium text-brand-800">{item.name}</div>
                    <div className="text-xs text-slate-500">
                      {item.cost} 积分 · 库存 {item.stock} · {item.description}
                    </div>
                  </div>
                </div>
                <Button
                  variant="secondary"
                  onClick={() => {
                    const err = redeemItem(item.id)
                    setMsg(
                      err ??
                        `已申请兑换「${item.name}」，请前往社区/物业点位领取`,
                    )
                  }}
                >
                  兑换
                </Button>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-5">
          <h3 className="mb-3 font-semibold text-brand-800">我的提交记录</h3>
          {mine.length === 0 ? (
            <Empty text="暂无记录" />
          ) : (
            <div className="space-y-2">
              {mine.map((p) => (
                <div
                  key={p.id}
                  className="rounded-xl bg-slate-50 px-3 py-2 text-sm"
                >
                  <div className="flex gap-3">
                    {p.imageDataUrl ? (
                      <img
                        src={p.imageDataUrl}
                        alt=""
                        className="h-14 w-14 shrink-0 rounded-lg object-cover"
                      />
                    ) : null}
                    <div className="min-w-0">
                      <div className="font-medium">{p.title}</div>
                      <div className="text-xs text-slate-500">
                        {formatDateTime(p.createdAt)} ·{' '}
                        {pointsStatusLabel(p.status)}
                        {p.points ? ` · +${p.points}` : ''}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="p-5">
          <h3 className="mb-3 font-semibold text-brand-800">兑换核销状态</h3>
          {orders.length === 0 ? (
            <Empty text="暂无兑换单" />
          ) : (
            <div className="space-y-2">
              {orders.map((o) => (
                <div
                  key={o.id}
                  className="rounded-xl bg-slate-50 px-3 py-2 text-sm"
                >
                  <div className="font-medium">{o.itemName}</div>
                  <div className="text-xs text-slate-500">
                    {formatDateTime(o.createdAt)} ·{' '}
                    {o.status === 'picked' ? '已领取' : '待线下领取'}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}
