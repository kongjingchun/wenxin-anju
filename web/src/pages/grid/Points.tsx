import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Badge,
  Button,
  Card,
  Empty,
  Input,
  PageHeader,
  Stat,
} from '../../components/ui'
import { formatDateTime, pointsStatusLabel } from '../../lib/format'
import { useDemoStore } from '../../store/demoStore'
import type { PointsSubmission } from '../../types'

function typeLabel(type: PointsSubmission['type']) {
  return type === 'photo' ? '随手拍' : '志愿签到'
}

function statusClass(status: PointsSubmission['status']) {
  if (status === 'approved') return 'bg-success-100 text-success-700'
  if (status === 'rejected') return 'bg-danger-100 text-danger-700'
  if (status === 'redeemed') return 'bg-brand-100 text-brand-800'
  return 'bg-warning-100 text-warning-700'
}

export function GridPoints() {
  const navigate = useNavigate()
  const { state, reviewPoints, pickupOrder, setRedeemStock } = useDemoStore()
  const pending = state.pointsSubmissions.filter((p) => p.status === 'pending')
  const others = state.pointsSubmissions.filter((p) => p.status !== 'pending')
  const approvedCount = state.pointsSubmissions.filter(
    (p) => p.status === 'approved' || p.status === 'redeemed',
  ).length
  const pickups = state.redeemOrders.filter((o) => o.status === 'pending_pickup')
  const [preview, setPreview] = useState<{
    src: string
    title: string
  } | null>(null)
  const [stockDrafts, setStockDrafts] = useState<Record<string, string>>({})
  const [stockMsg, setStockMsg] = useState<string | null>(null)

  const stockValue = (itemId: string, stock: number) =>
    stockDrafts[itemId] ?? String(stock)

  const saveStock = (itemId: string, name: string, stock: number) => {
    const raw = stockValue(itemId, stock).trim()
    if (!/^\d+$/.test(raw)) {
      setStockMsg('库存需为大于等于 0 的整数')
      return
    }
    const next = Number(raw)
    const err = setRedeemStock(itemId, next)
    if (err) {
      setStockMsg(err)
      return
    }
    setStockDrafts((prev) => {
      const copy = { ...prev }
      delete copy[itemId]
      return copy
    })
    setStockMsg(`已更新「${name}」库存为 ${next}`)
  }

  useEffect(() => {
    if (!preview) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPreview(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [preview])

  return (
    <div>
      <PageHeader
        title="积分运营"
        subtitle="随手拍和志愿签到经人工审核后发放积分；同一问题仅首位有效提交可获积分。兑换物资线下定点核销。"
        extra={
          <Button variant="secondary" onClick={() => navigate('/grid')}>
            返回工作台
          </Button>
        }
      />

      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        <Stat
          label="待审核提交"
          value={pending.length}
          hint="审核后发放积分"
        />
        <Stat
          label="待核销兑换"
          value={pickups.length}
          hint="线下定点领取"
        />
        <Stat label="已通过提交" value={approvedCount} hint="含已兑换记录" />
        <Stat
          label="兑换物品"
          value={state.redeemItems.length}
          hint="当前可兑品类"
        />
      </div>

      <div className="mb-6 grid gap-4 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h3 className="font-semibold text-brand-800">待审核提交</h3>
              <p className="mt-1 text-xs text-slate-500">
                随手拍通过发放 15 积分，志愿签到通过发放 10 积分
              </p>
            </div>
            <Badge className="bg-warning-100 text-warning-700">
              {pending.length} 条待审
            </Badge>
          </div>
          {pending.length === 0 ? (
            <Empty text="暂无待审" />
          ) : (
            <div className="space-y-3">
              {pending.map((p) => (
                <div
                  key={p.id}
                  className="rounded-2xl border border-brand-100 bg-brand-50/60 p-4"
                >
                  <div className="flex gap-3">
                    {p.imageDataUrl ? (
                      <button
                        type="button"
                        className="group relative shrink-0"
                        title="点击查看大图"
                        onClick={() =>
                          setPreview({ src: p.imageDataUrl!, title: p.title })
                        }
                      >
                        <img
                          src={p.imageDataUrl}
                          alt=""
                          className="h-20 w-20 rounded-xl object-cover ring-1 ring-brand-100 transition group-hover:ring-brand-400"
                        />
                        <span className="absolute inset-x-0 bottom-0 rounded-b-xl bg-black/45 py-0.5 text-center text-[10px] text-white opacity-0 transition group-hover:opacity-100">
                          查看大图
                        </span>
                      </button>
                    ) : (
                      <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl bg-white text-xs text-slate-400 ring-1 ring-brand-100">
                        {typeLabel(p.type)}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="font-medium text-brand-800">{p.title}</div>
                        <Badge className="bg-white text-brand-700 ring-1 ring-brand-100">
                          {typeLabel(p.type)}
                        </Badge>
                      </div>
                      <div className="mt-1 text-sm leading-relaxed text-slate-600">
                        {p.description}
                      </div>
                      <div className="mt-2 text-xs text-slate-400">
                        {p.residentName} · {formatDateTime(p.createdAt)}
                      </div>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <Button
                          onClick={() =>
                            reviewPoints(p.id, true, p.type === 'checkin' ? 10 : 15)
                          }
                        >
                          通过 +{p.type === 'checkin' ? 10 : 15}
                        </Button>
                        <Button
                          variant="secondary"
                          onClick={() => reviewPoints(p.id, false)}
                        >
                          驳回
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h3 className="font-semibold text-brand-800">待核销兑换</h3>
              <p className="mt-1 text-xs text-slate-500">住户到点领取后确认核销</p>
            </div>
            <Badge className="bg-brand-100 text-brand-800">
              {pickups.length} 单待领
            </Badge>
          </div>
          {pickups.length === 0 ? (
            <Empty text="暂无待领取兑换单" />
          ) : (
            <div className="space-y-3">
              {pickups.map((o) => {
                const item = state.redeemItems.find((g) => g.id === o.itemId)
                return (
                  <div
                    key={o.id}
                    className="flex items-center gap-3 rounded-2xl border border-line bg-slate-50/80 px-3 py-3"
                  >
                    {item ? (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-12 w-12 shrink-0 rounded-xl bg-white object-contain ring-1 ring-brand-100"
                      />
                    ) : null}
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-medium text-brand-800">
                        {o.itemName}
                      </div>
                      <div className="mt-1 text-xs text-slate-500">
                        {o.residentName} · {o.cost} 积分
                      </div>
                      <div className="text-xs text-slate-400">
                        {formatDateTime(o.createdAt)}
                      </div>
                    </div>
                    <Button
                      variant="secondary"
                      className="shrink-0"
                      onClick={() => pickupOrder(o.id)}
                    >
                      确认领取
                    </Button>
                  </div>
                )
              })}
            </div>
          )}
        </Card>
      </div>

      <Card className="mb-6 p-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h3 className="font-semibold text-brand-800">兑换物品</h3>
            <p className="mt-1 text-xs text-slate-500">
              可设置库存，保存后住户端同步展示
            </p>
          </div>
        </div>
        {stockMsg ? (
          <div className="mb-4 rounded-xl bg-brand-50 px-3 py-2 text-sm text-brand-800">
            {stockMsg}
          </div>
        ) : null}
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {state.redeemItems.map((item) => (
            <div
              key={item.id}
              className="overflow-hidden rounded-2xl border border-brand-100 bg-white"
            >
              <div className="flex h-28 items-center justify-center bg-brand-50/80">
                <img
                  src={item.image}
                  alt={item.name}
                  className="h-20 w-20 object-contain"
                />
              </div>
              <div className="p-4">
                <div className="font-medium text-brand-800">{item.name}</div>
                <div className="mt-1 text-xs text-slate-500">
                  {item.description}
                </div>
                <div className="mt-3 flex items-center justify-between text-sm">
                  <span className="font-medium text-brand-700">
                    {item.cost} 积分
                  </span>
                  <span className="text-xs text-slate-500">当前库存 {item.stock}</span>
                </div>
                <div className="mt-3 flex items-center gap-2">
                  <Input
                    type="number"
                    min={0}
                    step={1}
                    value={stockValue(item.id, item.stock)}
                    onChange={(e) =>
                      setStockDrafts((prev) => ({
                        ...prev,
                        [item.id]: e.target.value,
                      }))
                    }
                    aria-label={`${item.name}库存`}
                  />
                  <Button
                    variant="secondary"
                    className="shrink-0"
                    onClick={() => saveStock(item.id, item.name, item.stock)}
                  >
                    保存
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card className="overflow-hidden p-0">
        <div className="flex items-center justify-between gap-3 px-5 py-4">
          <div>
            <h3 className="font-semibold text-brand-800">历史提交</h3>
            <p className="mt-1 text-xs text-slate-500">已审核的随手拍与志愿签到</p>
          </div>
          <Badge className="bg-slate-100 text-slate-600">{others.length} 条</Badge>
        </div>
        {others.length === 0 ? (
          <div className="px-5 pb-5">
            <Empty text="暂无历史记录" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs text-slate-500">
                <tr>
                  <th className="px-5 py-2 font-medium">提交内容</th>
                  <th className="px-3 py-2 font-medium">住户</th>
                  <th className="px-3 py-2 font-medium">类型</th>
                  <th className="px-3 py-2 font-medium">状态</th>
                  <th className="px-3 py-2 font-medium">积分</th>
                  <th className="px-5 py-2 font-medium">时间</th>
                </tr>
              </thead>
              <tbody>
                {others.map((p) => (
                  <tr key={p.id} className="border-t border-line">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        {p.imageDataUrl ? (
                          <button
                            type="button"
                            className="shrink-0"
                            title="点击查看大图"
                            onClick={() =>
                              setPreview({
                                src: p.imageDataUrl!,
                                title: p.title,
                              })
                            }
                          >
                            <img
                              src={p.imageDataUrl}
                              alt=""
                              className="h-10 w-10 rounded-lg object-cover ring-1 ring-brand-100 transition hover:ring-brand-400"
                            />
                          </button>
                        ) : (
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-[10px] text-brand-700">
                            {typeLabel(p.type)}
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="font-medium text-brand-800">
                            {p.title}
                          </div>
                          <div className="truncate text-xs text-slate-500">
                            {p.description}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-3 py-3">{p.residentName}</td>
                    <td className="whitespace-nowrap px-3 py-3">
                      {typeLabel(p.type)}
                    </td>
                    <td className="px-3 py-3">
                      <Badge className={statusClass(p.status)}>
                        {pointsStatusLabel(p.status)}
                      </Badge>
                    </td>
                    <td className="whitespace-nowrap px-3 py-3">
                      {p.points ? `+${p.points}` : '—'}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 text-slate-500">
                      {formatDateTime(p.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {preview ? (
        <div
          className="ui-overlay fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-[2px]"
          onClick={() => setPreview(null)}
        >
          <div
            className="ui-dialog relative max-h-[90vh] w-full max-w-4xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between gap-3 text-white">
              <div className="truncate text-sm font-medium">{preview.title}</div>
              <button
                type="button"
                className="rounded-lg bg-white/15 px-3 py-1.5 text-sm transition duration-200 hover:bg-white/25"
                onClick={() => setPreview(null)}
              >
                关闭
              </button>
            </div>
            <img
              src={preview.src}
              alt={preview.title}
              className="max-h-[80vh] w-full rounded-2xl object-contain bg-black/30 shadow-2xl"
            />
          </div>
        </div>
      ) : null}
    </div>
  )
}
