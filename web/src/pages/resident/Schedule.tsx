import { useNavigate } from 'react-router-dom'
import { Button, Card, PageHeader, Stat } from '../../components/ui'
import { useDemoStore } from '../../store/demoStore'

export function ResidentSchedule() {
  const { state, currentResident } = useDemoStore()
  const navigate = useNavigate()
  const max = Math.max(...state.schedule.map((d) => d.openCount), 1)
  const alert = state.careAlerts.find(
    (c) => c.residentId === currentResident.id && !c.handled,
  )

  return (
    <div>
      <PageHeader
        title="住户作息与出入数据监测"
        subtitle="对接门锁公开操作数据，拟合开门频次与时间区间规律。不精准识别进出方向，不采集额外隐私信息。"
        extra={
          <Button variant="secondary" onClick={() => navigate('/resident/mine')}>
            返回个人中心
          </Button>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <Stat
          label="近7日开门次数"
          value={state.schedule.reduce((a, b) => a + b.openCount, 0)}
          hint="仅内部管理使用"
        />
        <Stat
          label="今日峰值时段"
          value={state.schedule.at(-1)?.peakHour ?? '-'}
          hint="规律拟合结果"
        />
        <Stat
          label="数据用途"
          value="社区内部管理"
          hint="查看关怀说明"
          onClick={() => {
            const el = document.getElementById('care-block')
            el?.scrollIntoView({ behavior: 'smooth' })
          }}
        />
      </div>

      {alert ? (
        <Card id="care-block" className="mb-6 border-amber-200 bg-amber-50/70 p-5">
          <div className="text-sm font-semibold text-amber-900">AI 未诉先办提示</div>
          <p className="mt-2 text-sm text-amber-900/90">{alert.reason}</p>
          <p className="mt-1 text-sm text-amber-800">{alert.suggestion}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => navigate('/resident/appeal')}>
              如有困难可提诉求
            </Button>
            <Button variant="ghost" onClick={() => navigate('/resident/mine')}>
              返回个人中心
            </Button>
          </div>
        </Card>
      ) : (
        <Card id="care-block" className="mb-6 p-4 text-sm text-slate-500">
          当前无未诉先办预警。作息数据仅用于社区内部精细化管理。
        </Card>
      )}

      <Card className="p-5">
        <h3 className="mb-4 font-semibold text-brand-800">近7日开门频次</h3>
        <div className="flex h-48 items-end gap-3">
          {state.schedule.map((d) => (
            <button
              key={d.date}
              type="button"
              title={`${d.date} · 开门 ${d.openCount} 次 · 峰值 ${d.peakHour}`}
              className="flex flex-1 flex-col items-center gap-2 rounded-lg p-1 transition hover:bg-brand-50"
              onClick={() =>
                window.alert(
                  `${d.date}\n开门次数：${d.openCount}\n峰值时段：${d.peakHour}`,
                )
              }
            >
              <div className="text-xs text-slate-500">{d.openCount}</div>
              <div
                className="w-full rounded-t-lg bg-gradient-to-t from-brand-700 to-brand-400"
                style={{ height: `${(d.openCount / max) * 100}%`, minHeight: 8 }}
              />
              <div className="text-[10px] text-slate-400">{d.date.slice(5)}</div>
            </button>
          ))}
        </div>
        <p className="mt-4 text-xs leading-relaxed text-slate-500">
          数据来自门锁时间戳与操作频次的智能拟合结果。点击柱状可查看当日详情。
        </p>
      </Card>
    </div>
  )
}
