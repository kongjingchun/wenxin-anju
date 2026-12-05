import { Link, useNavigate } from 'react-router-dom'
import { Badge, Button, Card, PageHeader, Select } from '../../components/ui'
import { formatDateTime, vehicleStatusMeta } from '../../lib/format'
import { statusLabel } from '../../lib/aiClassify'
import { useDemoStore } from '../../store/demoStore'

export function ResidentMine() {
  const { state, currentResident, bindResident, logout } = useDemoStore()
  const navigate = useNavigate()
  const vehicles = state.vehicles.filter((v) => v.residentId === currentResident.id)
  const appeals = state.events.filter((e) => e.residentId === currentResident.id)
  const pointsRecords = state.pointsSubmissions.filter(
    (p) => p.residentId === currentResident.id,
  )

  return (
    <div>
      <PageHeader
        title="个人中心"
        subtitle="仅本人可见备案资料与服务记录，支持查看与维护个人服务数据。"
        extra={
          <Button
            variant="secondary"
            onClick={() => {
              logout()
              navigate('/login')
            }}
          >
            退出登录
          </Button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
        <Card className="p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-xl font-semibold text-brand-800">
                {currentResident.name}
              </h3>
              <div className="mt-1 text-sm text-slate-500">
                {currentResident.gender} · {currentResident.room} · {currentResident.unit}
              </div>
            </div>
            <button type="button" onClick={() => navigate('/resident/points')}>
              <Badge className="bg-brand-100 text-brand-800 hover:bg-brand-200">
                积分 {currentResident.points} · 去兑换
              </Badge>
            </button>
          </div>

          <dl className="mt-5 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-brand-50/70 p-3">
              <dt className="text-xs text-slate-500">手机号</dt>
              <dd className="mt-1 text-sm font-medium">{currentResident.phoneMasked}</dd>
            </div>
            <div className="rounded-xl bg-brand-50/70 p-3">
              <dt className="text-xs text-slate-500">身份证</dt>
              <dd className="mt-1 text-sm font-medium">{currentResident.idCardMasked}</dd>
            </div>
            <button
              type="button"
              className="rounded-xl bg-brand-50/70 p-3 text-left transition hover:bg-brand-100"
              onClick={() => navigate('/resident/safety')}
            >
              <dt className="text-xs text-slate-500">安全承诺</dt>
              <dd className="mt-1 text-sm font-medium">
                {currentResident.safetySigned
                  ? `已签署${currentResident.safetySignedAt ? ` · ${formatDateTime(currentResident.safetySignedAt)}` : ''}`
                  : '未签署 · 点击去办理'}
              </dd>
            </button>
            <button
              type="button"
              className="rounded-xl bg-brand-50/70 p-3 text-left transition hover:bg-brand-100"
              onClick={() => navigate('/resident/appeal')}
            >
              <dt className="text-xs text-slate-500">诉求记录</dt>
              <dd className="mt-1 text-sm font-medium">{appeals.length} 条 · 查看</dd>
            </button>
          </dl>

          <div className="mt-5">
            <div className="mb-2 text-sm font-medium text-slate-700">切换当前住户</div>
            <div className="flex gap-2">
              <Select
                value={currentResident.id}
                onChange={(e) => bindResident(e.target.value)}
              >
                {state.residents.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name} · {r.room}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-2">
            <Button variant="secondary" onClick={() => navigate('/resident/vehicle')}>
              我的车辆
            </Button>
            <Button variant="secondary" onClick={() => navigate('/resident/appeal')}>
              我的诉求
            </Button>
          </div>
        </Card>

        <div className="space-y-6">
          <Card className="p-5">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-semibold text-brand-800">绑定车辆</h3>
              <Link to="/resident/vehicle" className="text-sm text-brand-600 hover:underline">
                管理
              </Link>
            </div>
            {vehicles.length === 0 ? (
              <button
                type="button"
                className="text-sm text-brand-600 hover:underline"
                onClick={() => navigate('/resident/vehicle')}
              >
                暂无车辆，去登记 →
              </button>
            ) : (
              <div className="space-y-2">
                {vehicles.map((v) => {
                  const st = vehicleStatusMeta(v.status)
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => navigate('/resident/vehicle')}
                      className="w-full rounded-xl bg-slate-50 px-3 py-2 text-left text-sm transition hover:bg-brand-50"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium">
                          {v.plateNo} · {v.brand}
                        </span>
                        <Badge className={st.className}>{st.text}</Badge>
                      </div>
                      <div className="text-xs text-slate-500">
                        {v.status === 'approved' ? v.qrCode : st.text}
                      </div>
                    </button>
                  )
                })}
              </div>
            )}
          </Card>

          <Card className="p-5">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-semibold text-brand-800">最近诉求</h3>
              <Link to="/resident/appeal" className="text-sm text-brand-600 hover:underline">
                全部
              </Link>
            </div>
            {appeals.length === 0 ? (
              <div className="text-sm text-slate-500">暂无</div>
            ) : (
              <div className="space-y-2">
                {appeals.slice(0, 3).map((e) => (
                  <button
                    key={e.id}
                    type="button"
                    onClick={() => navigate(`/resident/appeal?id=${e.id}`)}
                    className="flex w-full items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-left text-sm hover:bg-brand-50"
                  >
                    <span className="font-medium">{e.title}</span>
                    <span className="text-xs text-slate-500">{statusLabel(e.status)}</span>
                  </button>
                ))}
              </div>
            )}
          </Card>

          <Card className="p-5">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-semibold text-brand-800">服务记录聚合</h3>
              <Link to="/resident/points" className="text-sm text-brand-600 hover:underline">
                积分明细
              </Link>
            </div>
            <ul className="space-y-2 text-sm text-slate-600">
              <li>
                <button
                  type="button"
                  className="hover:text-brand-700 hover:underline"
                  onClick={() => navigate('/resident/safety')}
                >
                  承诺书签署状态：
                  {currentResident.safetySigned ? '已完成' : '待办理'}
                </button>
              </li>
              <li>诉求提交记录：{appeals.length} 条</li>
              <li>公益积分余额：{currentResident.points}</li>
              <li>积分明细：{pointsRecords.length} 条</li>
            </ul>
          </Card>
        </div>
      </div>
    </div>
  )
}
