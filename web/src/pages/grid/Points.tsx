import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Badge, Button, Card, Empty, PageHeader } from '../../components/ui'
import { formatDateTime, pointsStatusLabel } from '../../lib/format'
import { useDemoStore } from '../../store/demoStore'

export function GridPoints() {
  const navigate = useNavigate()
  const { state, reviewPoints, pickupOrder } = useDemoStore()
  const pending = state.pointsSubmissions.filter((p) => p.status === 'pending')
  const others = state.pointsSubmissions.filter((p) => p.status !== 'pending')
  const pickups = state.redeemOrders.filter((o) => o.status === 'pending_pickup')
  const [preview, setPreview] = useState<{
    src: string
    title: string
  } | null>(null)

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
        subtitle="随手拍经人工核实后发放积分；同一问题仅首位有效提交可获积分。兑换物资线下定点核销。"
        extra={
          <Button variant="secondary" onClick={() => navigate('/grid')}>
            返回工作台
          </Button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-5">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-semibold text-brand-800">待审核随手拍</h3>
            <Badge className="bg-warning-100 text-warning-700">{pending.length}</Badge>
          </div>
          {pending.length === 0 ? (
            <Empty text="暂无待审" />
          ) : (
            <div className="space-y-3">
              {pending.map((p) => (
                <div key={p.id} className="rounded-xl bg-brand-50/70 p-4">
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
                          className="h-20 w-20 rounded-lg object-cover ring-1 ring-brand-100 transition group-hover:ring-brand-400"
                        />
                        <span className="absolute inset-x-0 bottom-0 rounded-b-lg bg-black/45 py-0.5 text-center text-[10px] text-white opacity-0 transition group-hover:opacity-100">
                          查看大图
                        </span>
                      </button>
                    ) : null}
                    <div className="min-w-0 flex-1">
                      <div className="font-medium text-brand-800">{p.title}</div>
                      <div className="mt-1 text-sm text-slate-600">
                        {p.description}
                      </div>
                      <div className="mt-1 text-xs text-slate-400">
                        {p.residentName} · {formatDateTime(p.createdAt)}
                      </div>
                    </div>
                  </div>
                  <div className="mt-3 flex gap-2">
                    <Button onClick={() => reviewPoints(p.id, true, 15)}>
                      通过 +15
                    </Button>
                    <Button
                      variant="secondary"
                      onClick={() => reviewPoints(p.id, false)}
                    >
                      驳回
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="p-5">
          <h3 className="mb-3 font-semibold text-brand-800">待核销兑换</h3>
          {pickups.length === 0 ? (
            <Empty text="暂无待领取兑换单" />
          ) : (
            <div className="space-y-3">
              {pickups.map((o) => (
                <div
                  key={o.id}
                  className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-3 py-3"
                >
                  <div>
                    <div className="font-medium">
                      {o.itemName} · {o.residentName}
                    </div>
                    <div className="text-xs text-slate-500">
                      {formatDateTime(o.createdAt)} · {o.cost} 积分
                    </div>
                  </div>
                  <Button variant="secondary" onClick={() => pickupOrder(o.id)}>
                    确认领取
                  </Button>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="p-5 lg:col-span-2">
          <h3 className="mb-3 font-semibold text-brand-800">历史提交</h3>
          {others.length === 0 ? (
            <Empty text="暂无" />
          ) : (
            <div className="grid gap-2 md:grid-cols-2">
              {others.map((p) => (
                <div
                  key={p.id}
                  className="flex gap-3 rounded-xl bg-slate-50 px-3 py-2 text-sm"
                >
                  {p.imageDataUrl ? (
                    <button
                      type="button"
                      className="shrink-0"
                      title="点击查看大图"
                      onClick={() =>
                        setPreview({ src: p.imageDataUrl!, title: p.title })
                      }
                    >
                      <img
                        src={p.imageDataUrl}
                        alt=""
                        className="h-12 w-12 rounded-lg object-cover ring-1 ring-brand-100 transition hover:ring-brand-400"
                      />
                    </button>
                  ) : null}
                  <div className="min-w-0">
                    <div className="font-medium">{p.title}</div>
                    <div className="text-xs text-slate-500">
                      {p.residentName} · {pointsStatusLabel(p.status)}
                      {p.points ? ` · +${p.points}` : ''} ·{' '}
                      {formatDateTime(p.createdAt)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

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
