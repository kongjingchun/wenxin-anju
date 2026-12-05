import { useNavigate } from 'react-router-dom'
import { Badge, Button, Card, Empty, PageHeader } from '../../components/ui'
import { levelBadge } from '../../lib/aiClassify'
import { formatDateTime } from '../../lib/format'
import { useDemoStore } from '../../store/demoStore'

export function GridArchive() {
  const { state, markReviewed } = useDemoStore()
  const navigate = useNavigate()
  const archived = state.events.filter((e) => e.status === 'archived')

  return (
    <div>
      <PageHeader
        title="台账归档与隐患回头看"
        subtitle="已解决案件进入归档；网格常态化巡查可对历史隐患做回头看复查标记。"
        extra={
          <Button variant="secondary" onClick={() => navigate('/grid/events?filter=open')}>
            返回在办事件
          </Button>
        }
      />

      <Card className="p-5">
        {archived.length === 0 ? (
          <Empty text="暂无归档案件" />
        ) : (
          <div className="space-y-3">
            {archived.map((e) => {
              const lv = levelBadge(e.level)
              return (
                <div
                  key={e.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-brand-100 bg-brand-50/40 px-4 py-4"
                >
                  <button
                    type="button"
                    className="min-w-0 flex-1 text-left"
                    onClick={() => navigate(`/grid/events?id=${e.id}&filter=archived`)}
                  >
                    <div className="font-medium text-brand-800 hover:underline">
                      {e.title}
                    </div>
                    <div className="mt-1 text-xs text-slate-500">
                      归档于 {e.archivedAt ? formatDateTime(e.archivedAt) : '-'}
                      {e.residentName ? ` · ${e.residentName}` : ''}
                      <span className="ml-2 text-brand-600">查看详情 →</span>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <Badge className={lv.className}>{lv.text}</Badge>
                      {e.reviewed ? (
                        <Badge className="bg-emerald-100 text-emerald-800">
                          已回头看
                        </Badge>
                      ) : (
                        <Badge className="bg-amber-100 text-amber-900">
                          待复查
                        </Badge>
                      )}
                    </div>
                  </button>
                  {!e.reviewed ? (
                    <Button variant="secondary" onClick={() => markReviewed(e.id)}>
                      标记隐患回头看完成
                    </Button>
                  ) : null}
                </div>
              )
            })}
          </div>
        )}
      </Card>
    </div>
  )
}
