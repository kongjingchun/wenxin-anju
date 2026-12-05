import { useNavigate } from 'react-router-dom'
import { Badge, Button, Card, Empty, PageHeader } from '../../components/ui'
import { formatDateTime } from '../../lib/format'
import { useDemoStore } from '../../store/demoStore'

export function GridPoints() {
  const navigate = useNavigate()
  const { state, reviewPoints, pickupOrder } = useDemoStore()
  const pending = state.pointsSubmissions.filter((p) => p.status === 'pending')
  const others = state.pointsSubmissions.filter((p) => p.status !== 'pending')
  const pickups = state.redeemOrders.filter((o) => o.status === 'pending_pickup')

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
            <Badge className="bg-amber-100 text-amber-900">{pending.length}</Badge>
          </div>
          {pending.length === 0 ? (
            <Empty text="暂无待审" />
          ) : (
            <div className="space-y-3">
              {pending.map((p) => (
                <div key={p.id} className="rounded-xl bg-brand-50/70 p-4">
                  <div className="font-medium text-brand-800">{p.title}</div>
                  <div className="mt-1 text-sm text-slate-600">{p.description}</div>
                  <div className="mt-1 text-xs text-slate-400">
                    {p.residentName} · {formatDateTime(p.createdAt)}
                  </div>
                  <div className="mt-3 flex gap-2">
                    <Button onClick={() => reviewPoints(p.id, true, 15)}>通过 +15</Button>
                    <Button variant="secondary" onClick={() => reviewPoints(p.id, false)}>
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
                <div key={p.id} className="rounded-xl bg-slate-50 px-3 py-2 text-sm">
                  <div className="font-medium">{p.title}</div>
                  <div className="text-xs text-slate-500">
                    {p.residentName} · {p.status}
                    {p.points ? ` · +${p.points}` : ''} · {formatDateTime(p.createdAt)}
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
