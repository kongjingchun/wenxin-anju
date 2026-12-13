import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Badge,
  Button,
  Card,
  Empty,
  Input,
  PageHeader,
} from '../../components/ui'
import { levelBadge } from '../../lib/aiClassify'
import { formatDateTime } from '../../lib/format'
import { useDemoStore } from '../../store/demoStore'

export function GridArchive() {
  const { state, markReviewed } = useDemoStore()
  const navigate = useNavigate()
  const [personQuery, setPersonQuery] = useState('')

  const archived = useMemo(() => {
    const list = state.events.filter((e) => e.status === 'archived')
    const k = personQuery.trim().toLowerCase()
    if (!k) return list
    const digits = k.replace(/\D/g, '')
    return list.filter((e) => {
      const resident = state.residents.find((r) => r.id === e.residentId)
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
    })
  }, [state.events, state.residents, personQuery])

  return (
    <div>
      <PageHeader
        title="台账归档与隐患回头看"
        subtitle="已解决案件进入归档；可按姓名或电话快速检索诉求，并对历史隐患做回头看复查标记。"
        extra={
          <Button
            variant="secondary"
            onClick={() => navigate('/grid/events?filter=open')}
          >
            返回在办事件
          </Button>
        }
      />

      <Card className="mb-4 p-4">
        <Input
          value={personQuery}
          placeholder="按姓名 / 电话搜索归档诉求"
          onChange={(e) => setPersonQuery(e.target.value)}
        />
      </Card>

      <Card className="p-5">
        {archived.length === 0 ? (
          <Empty text="暂无匹配的归档案件" />
        ) : (
          <div className="space-y-3">
            {archived.map((e) => {
              const lv = levelBadge(e.level)
              const resident = state.residents.find((r) => r.id === e.residentId)
              return (
                <div
                  key={e.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-brand-100 bg-brand-50/40 px-4 py-4"
                >
                  <button
                    type="button"
                    className="min-w-0 flex-1 text-left"
                    onClick={() =>
                      navigate(`/grid/events?id=${e.id}&filter=archived`)
                    }
                  >
                    <div className="font-medium text-brand-800 hover:underline">
                      {e.title}
                    </div>
                    <div className="mt-1 text-xs text-slate-500">
                      归档于{' '}
                      {e.archivedAt ? formatDateTime(e.archivedAt) : '-'}
                      {e.residentName ? ` · ${e.residentName}` : ''}
                      {resident?.phone || resident?.phoneMasked
                        ? ` · ${resident.phone || resident.phoneMasked}`
                        : ''}
                      <span className="ml-2 text-brand-600">查看详情 →</span>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <Badge className={lv.className}>{lv.text}</Badge>
                      {e.reviewed ? (
                        <Badge className="bg-success-100 text-success-700">
                          已回头看
                        </Badge>
                      ) : (
                        <Badge className="bg-warning-100 text-warning-700">
                          待复查
                        </Badge>
                      )}
                    </div>
                  </button>
                  {!e.reviewed ? (
                    <Button
                      variant="secondary"
                      onClick={() => markReviewed(e.id)}
                    >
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
