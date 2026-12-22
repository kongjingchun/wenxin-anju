import { Link, useNavigate } from 'react-router-dom'
import { Badge, Card, PageHeader, Stat } from '../../components/ui'
import { formatDateTime } from '../../lib/format'
import { statusLabel } from '../../lib/aiClassify'
import { useDemoStore } from '../../store/demoStore'

const bannerPhrases = ['硬件提质', '服务增效', '管理规范', '暖心赋能', '基层融入']

const serviceHotlines = [
  { label: '镇长热线', phone: '62452345' },
  { label: '创客社区书记热线', phone: '62468594' },
  { label: '物业公司热线', phone: '82490015' },
]

const shortcuts = [
  { to: '/resident/appeal', title: '诉求提报', desc: '24小时一键直达社区' },
  { to: '/resident/vehicle', title: '车辆备案', desc: '电动车登记与审核进度' },
  { to: '/resident/safety', title: '安全签署', desc: '阅读告知并电子签名' },
  { to: '/resident/points', title: '顺手公益', desc: '随手拍与积分兑换' },
  { to: '/resident/life', title: '生活服务', desc: '商户、入学就医与居住证' },
  { to: '/resident/community', title: '问卷/活动', desc: '填写需求问卷与报名社区活动' },
  { to: '/resident/mine', title: '个人中心', desc: '档案与服务记录' },
]

export function ResidentHome() {
  const { currentResident, state } = useDemoStore()
  const navigate = useNavigate()
  const myEvents = state.events.filter((e) => e.residentId === currentResident.id)
  const openEvents = myEvents.filter((e) => e.status !== 'archived')
  const myVehicles = state.vehicles.filter(
    (v) => v.residentId === currentResident.id,
  )
  const vehicleCount = myVehicles.filter((v) => v.status === 'approved').length
  const pendingVehicles = myVehicles.filter((v) => v.status === 'pending').length

  return (
    <div>
      <PageHeader
        title={`你好，${currentResident.name}`}
        subtitle="欢迎回到温新公寓，创客社区、小镇物业、小镇公租房服务站竭诚为您提供舒适便捷、安全幸福的居住环境。"
      />

      <div className="mb-6 overflow-hidden rounded-3xl bg-gradient-to-br from-brand-700 via-brand-600 to-brand-500 text-white shadow-lg">
        <div className="grid gap-6 p-6 md:grid-cols-[1.4fr_1fr] md:p-8">
          <div>
            <div className="text-sm text-brand-100">AI + 社区治理 · 场景落地</div>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight">温新公寓</h2>
            <div className="mt-4 grid max-w-xl grid-cols-3 gap-x-3 gap-y-2 text-sm font-medium tracking-[0.08em] text-white sm:flex sm:flex-wrap sm:items-center sm:gap-y-2">
              {bannerPhrases.map((phrase, index) => (
                <span key={phrase} className="inline-flex items-center whitespace-nowrap">
                  {phrase}
                  {index < bannerPhrases.length - 1 ? (
                    <span
                      className="mx-3 hidden h-3.5 w-px bg-white/40 sm:block"
                      aria-hidden
                    />
                  ) : null}
                </span>
              ))}
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => navigate('/resident/appeal')}
                className="rounded-full bg-white/15 px-3 py-1 text-xs text-white transition hover:bg-white/25"
              >
                接诉即办
              </button>
              <button
                type="button"
                onClick={() => navigate('/resident/points')}
                className="rounded-full bg-white/15 px-3 py-1 text-xs text-white transition hover:bg-white/25"
              >
                顺手公益
              </button>
              <button
                type="button"
                onClick={() => navigate('/resident/appeal')}
                className="rounded-full bg-white/15 px-3 py-1 text-xs text-white transition hover:bg-white/25"
              >
                诉求闭环
              </button>
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => navigate('/resident/appeal')}
                className="inline-flex items-center justify-center rounded-xl bg-white px-4 py-2 text-sm font-semibold text-brand-800 shadow-sm transition hover:bg-brand-50"
              >
                立即提诉求
              </button>
              {!currentResident.safetySigned ? (
                <button
                  type="button"
                  onClick={() => navigate('/resident/safety')}
                  className="inline-flex items-center justify-center rounded-xl border border-white/70 bg-transparent px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/15"
                >
                  去签署安全告知
                </button>
              ) : null}
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('/resident/mine')}
            className="rounded-2xl bg-white/10 p-4 text-left backdrop-blur transition hover:bg-white/15"
          >
            <div className="text-sm text-brand-50">当前住户（点击进入个人中心）</div>
            <div className="mt-2 text-xl font-semibold">
              {currentResident.name} · {currentResident.room}
            </div>
            <div className="mt-1 text-sm text-brand-100">{currentResident.unit}</div>
            <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
              <div
                role="link"
                tabIndex={0}
                onClick={(e) => {
                  e.stopPropagation()
                  navigate('/resident/safety')
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.stopPropagation()
                    navigate('/resident/safety')
                  }
                }}
                className="rounded-xl bg-black/10 p-3 transition duration-200 hover:bg-black/25 hover:shadow-sm"
              >
                <div className="text-brand-100">安全签署</div>
                <div className="mt-1 font-medium">
                  {currentResident.safetySigned ? '已完成' : '待签署'}
                </div>
              </div>
              <div
                role="link"
                tabIndex={0}
                onClick={(e) => {
                  e.stopPropagation()
                  navigate('/resident/points')
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.stopPropagation()
                    navigate('/resident/points')
                  }
                }}
                className="rounded-xl bg-black/10 p-3 transition duration-200 hover:bg-black/25 hover:shadow-sm"
              >
                <div className="text-brand-100">公益积分</div>
                <div className="mt-1 font-medium">{currentResident.points}</div>
              </div>
            </div>
          </button>
        </div>
      </div>

      <div
        className={`mb-6 grid grid-cols-2 gap-3 sm:gap-4 ${
          currentResident.safetySigned ? '' : 'sm:grid-cols-3'
        }`}
      >
        <Stat
          label="进行中诉求"
          value={openEvents.length}
          hint="查看我的诉求进度"
          onClick={() => navigate('/resident/appeal')}
        />
        <Stat
          label="已备案车辆"
          value={vehicleCount}
          hint={
            pendingVehicles > 0
              ? `${pendingVehicles} 辆待审核`
              : '管理电动车备案'
          }
          onClick={() => navigate('/resident/vehicle')}
        />
        {!currentResident.safetySigned ? (
          <Stat
            label="待办提醒"
            value="安全告知未签"
            hint="点击去签署"
            onClick={() => navigate('/resident/safety')}
          />
        ) : null}
      </div>

      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {shortcuts.map((item) => (
          <Link key={item.to} to={item.to}>
            <Card className="h-full p-4 transition hover:-translate-y-0.5 hover:border-brand-300">
              <div className="text-base font-semibold text-brand-800">{item.title}</div>
              <div className="mt-1 text-sm text-slate-500">{item.desc}</div>
              <div className="mt-3 text-xs font-medium text-brand-600">进入模块 →</div>
            </Card>
          </Link>
        ))}
      </div>

      <Card className="p-5">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-semibold text-brand-800">我的诉求动态</h3>
          <Link to="/resident/appeal" className="text-sm text-brand-600 hover:underline">
            去提报 / 查看全部
          </Link>
        </div>
        {myEvents.length === 0 ? (
          <div className="text-sm text-slate-500">
            暂无诉求记录。
            <button
              type="button"
              className="ml-2 text-brand-600 hover:underline"
              onClick={() => navigate('/resident/appeal')}
            >
              立即提报
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {myEvents.slice(0, 4).map((e) => (
              <button
                key={e.id}
                type="button"
                onClick={() => navigate(`/resident/appeal?id=${e.id}`)}
                className="flex w-full flex-wrap items-center justify-between gap-2 rounded-xl bg-brand-50/70 px-3 py-3 text-left transition hover:bg-brand-100"
              >
                <div>
                  <div className="font-medium text-brand-800">{e.title}</div>
                  <div className="text-xs text-slate-500">
                    {formatDateTime(e.createdAt)} · {e.category}
                  </div>
                </div>
                <Badge className="bg-white text-brand-700 ring-1 ring-brand-100">
                  {statusLabel(e.status)}
                </Badge>
              </button>
            ))}
          </div>
        )}
      </Card>

      <Card className="mt-6 overflow-hidden p-0">
        <div className="bg-gradient-to-r from-brand-700 to-brand-500 px-5 py-4 text-white">
          <div className="text-sm text-brand-100">海淀温泉</div>
          <h3 className="mt-1 text-xl font-semibold tracking-tight">便民服务卡</h3>
        </div>
        <div className="p-5">
          <p className="text-sm leading-relaxed text-slate-600">
            为保障您在温泉镇居住、生活和工作更加舒适便捷、安全幸福，当您遇到困难时，请拨打以下热线：
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {serviceHotlines.map((item) => (
              <a
                key={item.phone}
                href={`tel:${item.phone}`}
                className="rounded-xl bg-brand-50/80 px-4 py-3 transition hover:bg-brand-100"
              >
                <div className="text-xs text-slate-500">{item.label}</div>
                <div className="mt-1 text-lg font-semibold tracking-wide text-brand-800">
                  {item.phone}
                </div>
              </a>
            ))}
          </div>
        </div>
      </Card>
    </div>
  )
}
