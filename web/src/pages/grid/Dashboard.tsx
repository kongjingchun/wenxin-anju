import { Link, useNavigate } from 'react-router-dom'
import { Badge, Card, PageHeader, Stat } from '../../components/ui'
import { eventLevelStats, useDemoStore } from '../../store/demoStore'

export function GridDashboard() {
  const { state, handleCareAlert } = useDemoStore()
  const navigate = useNavigate()
  const open = state.events.filter((e) => e.status !== 'archived')
  const pendingVerify = open.filter(
    (e) => e.status === 'pending_verify' || e.status === 'reopened',
  )
  const pendingClassify = open.filter((e) => e.status === 'pending_classify')
  const pendingFollowup = open.filter((e) => e.status === 'pending_followup')
  const stats = eventLevelStats(state.events)
  const pendingPoints = state.pointsSubmissions.filter((p) => p.status === 'pending')
  const care = state.careAlerts.filter((c) => !c.handled)
  const pickups = state.redeemOrders.filter((o) => o.status === 'pending_pickup')

  return (
    <div>
      <PageHeader
        title="管理工作台"
        subtitle="汇总待办、三级事件分布与 AI 未诉先办关怀提示，支撑接诉即办与主动治理。"
      />

      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        <Stat
          label="在办事件"
          value={open.length}
          hint="进入事件台账"
          onClick={() => navigate('/grid/events?filter=open')}
        />
        <Stat
          label="待核查 / 回流"
          value={pendingVerify.length}
          hint="去完成首接核查"
          onClick={() => navigate('/grid/events?filter=pending_verify')}
        />
        <Stat
          label="待 AI 分级"
          value={pendingClassify.length}
          hint="启动智能研判"
          onClick={() => navigate('/grid/events?filter=pending_classify')}
        />
        <Stat
          label="待回访"
          value={pendingFollowup.length}
          hint="完成居民回访"
          onClick={() => navigate('/grid/events?filter=pending_followup')}
        />
      </div>

      <div className="mb-6 grid gap-4 lg:grid-cols-3">
        <Card className="p-5">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-semibold text-brand-800">事件等级分布</h3>
            <button
              type="button"
              className="text-xs text-brand-600 hover:underline"
              onClick={() => navigate('/grid/events')}
            >
              全部事件
            </button>
          </div>
          <div className="mt-2 space-y-3">
            {[
              { label: '一级·简易民生', value: stats[1], color: 'bg-success-500', filter: 'level1' },
              { label: '二级·协同事项', value: stats[2], color: 'bg-warning-500', filter: 'level2' },
              { label: '三级·重大紧急', value: stats[3], color: 'bg-danger-500', filter: 'level3' },
              { label: '尚未分级', value: stats.unset, color: 'bg-brand-300', filter: 'unclassified' },
            ].map((row) => (
              <button
                key={row.label}
                type="button"
                className="w-full text-left"
                onClick={() => navigate(`/grid/events?filter=${row.filter}`)}
              >
                <div className="mb-1 flex justify-between text-sm">
                  <span className="hover:text-brand-700">{row.label}</span>
                  <span className="font-medium">{row.value}</span>
                </div>
                <div className="h-2 rounded-full bg-slate-100">
                  <div
                    className={`h-2 rounded-full ${row.color}`}
                    style={{
                      width: `${Math.min(100, (row.value / Math.max(state.events.length, 1)) * 100)}%`,
                    }}
                  />
                </div>
              </button>
            ))}
          </div>
        </Card>

        <Card className="p-5 lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-semibold text-brand-800">AI 未诉先办 · 关怀预警</h3>
            <Badge className="bg-warning-100 text-warning-700">{care.length} 条待处理</Badge>
          </div>
          {care.length === 0 ? (
            <div className="text-sm text-slate-500">
              暂无未处理预警。
              <button
                type="button"
                className="ml-2 text-brand-600 hover:underline"
                onClick={() => navigate('/grid/archive')}
              >
                去归档回头看
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {care.map((c) => (
                <div
                  key={c.id}
                  className="rounded-xl border border-warning-100 bg-warning-50/70 p-4"
                >
                  <div>
                    <div className="font-medium text-warning-700">
                      {c.residentName} · {c.room}
                    </div>
                    <p className="mt-1 text-sm text-warning-700/90">{c.reason}</p>
                    <p className="mt-1 text-sm text-warning-700">{c.suggestion}</p>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-3">
                    <button
                      type="button"
                      className="text-sm font-medium text-brand-700 hover:underline"
                      onClick={() => handleCareAlert(c.id)}
                    >
                      标记已上门关怀
                    </button>
                    <button
                      type="button"
                      className="text-sm text-slate-600 hover:underline"
                      onClick={() => navigate('/grid/events?filter=open')}
                    >
                      同步登记事件
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <div className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-5">
        <Link to="/grid/events">
          <Card className="h-full p-5 transition hover:-translate-y-0.5 hover:border-brand-300">
            <div className="font-semibold text-brand-800">事件处置</div>
            <p className="mt-2 text-sm text-slate-500">
              首接核查 → AI 分级 → 一二三级处置 → 回访归档
            </p>
            <div className="mt-3 text-xs font-medium text-brand-600">进入 →</div>
          </Card>
        </Link>
        <Link to="/grid/users">
          <Card className="h-full p-5 transition hover:-translate-y-0.5 hover:border-brand-300">
            <div className="font-semibold text-brand-800">用户管理</div>
            <p className="mt-2 text-sm text-slate-500">
              住户 {state.residents.length} · 管理员 {state.gridStaff.length}
            </p>
            <div className="mt-3 text-xs font-medium text-brand-600">进入 →</div>
          </Card>
        </Link>
        <Link to="/grid/points">
          <Card className="h-full p-5 transition hover:-translate-y-0.5 hover:border-brand-300">
            <div className="font-semibold text-brand-800">积分审核</div>
            <p className="mt-2 text-sm text-slate-500">
              待审提交 {pendingPoints.length} 条 · 待核销 {pickups.length} 单
            </p>
            <div className="mt-3 text-xs font-medium text-brand-600">进入 →</div>
          </Card>
        </Link>
        <Link to="/grid/vehicle">
          <Card className="h-full p-5 transition hover:-translate-y-0.5 hover:border-brand-300">
            <div className="font-semibold text-brand-800">车辆台账</div>
            <p className="mt-2 text-sm text-slate-500">备案审核与台账维护</p>
            <div className="mt-3 text-xs font-medium text-brand-600">进入 →</div>
          </Card>
        </Link>
        <Link to="/grid/survey">
          <Card className="h-full p-5 transition hover:-translate-y-0.5 hover:border-brand-300">
            <div className="font-semibold text-brand-800">问卷 / 活动</div>
            <p className="mt-2 text-sm text-slate-500">
              已发布问卷 {state.surveys.length} 份 · 活动{' '}
              {(state.activities ?? []).length} 场
            </p>
            <div className="mt-3 text-xs font-medium text-brand-600">进入 →</div>
          </Card>
        </Link>
      </div>
    </div>
  )
}
