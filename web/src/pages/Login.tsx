import { FormEvent, useEffect, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { Badge, Button, Card, Field, Input } from '../components/ui'
import { useDemoStore } from '../store/demoStore'

const DEMO_PASSWORD = '123456'

export function LoginPage() {
  const { state, loginAsResident, loginAsGrid } = useDemoStore()
  const navigate = useNavigate()
  const [tab, setTab] = useState<'resident' | 'grid'>('resident')
  const [account, setAccount] = useState('zhangming')
  const [password, setPassword] = useState(DEMO_PASSWORD)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (tab === 'resident') {
      setAccount('zhangming')
    } else {
      setAccount(state.gridStaff[0]?.account ?? 'chenfang')
    }
    setPassword(DEMO_PASSWORD)
    setError(null)
  }, [tab, state.gridStaff])

  if (state.loggedIn) {
    const resident =
      state.role === 'resident'
        ? state.residents.find((r) => r.id === state.currentResidentId)
        : null
    const residentHome =
      resident && !resident.safetySigned
        ? '/resident/safety'
        : '/resident'
    return (
      <Navigate
        to={state.role === 'grid' ? '/grid' : residentHome}
        replace
      />
    )
  }

  const enterResident = (residentId: string) => {
    const err = loginAsResident(residentId)
    if (err) {
      setError(err)
      return
    }
    const resident = state.residents.find((r) => r.id === residentId)
    navigate(
      resident && !resident.safetySigned
        ? '/resident/safety'
        : '/resident',
    )
  }

  const enterGrid = (staffId: string) => {
    const err = loginAsGrid(staffId)
    if (err) {
      setError(err)
      return
    }
    navigate('/grid')
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    if (password !== DEMO_PASSWORD) {
      setError('密码错误，请重试')
      return
    }

    const key = account.trim().toLowerCase()

    if (tab === 'grid') {
      const staff = state.gridStaff.find(
        (g) =>
          g.account.toLowerCase() === key ||
          g.name === account.trim() ||
          key === 'grid',
      )
      if (staff) {
        enterGrid(staff.id)
        return
      }
      setError('未找到网格账号，可从下方选择账号登录')
      return
    }

    const byName = state.residents.find(
      (r) => r.name === account.trim() || r.id === key,
    )
    if (byName) {
      enterResident(byName.id)
      return
    }

    const map: Record<string, string> = {
      zhangming: 'r1',
      张明: 'r1',
      liwan: 'r2',
      李婉: 'r2',
      wanglei: 'r3',
      王磊: 'r3',
    }
    const id = map[key]
    if (id && state.residents.some((r) => r.id === id)) {
      enterResident(id)
      return
    }
    setError('未找到住户账号，可从下方选择账号登录')
  }

  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(107,164,136,0.28),transparent_50%),radial-gradient(ellipse_at_bottom_right,rgba(31,78,61,0.2),transparent_45%)]" />
      <div className="relative mx-auto flex min-h-screen max-w-6xl flex-col justify-center gap-8 px-4 py-10 lg:flex-row lg:items-center lg:px-6">
        <div className="flex-1 text-brand-900">
          <Badge className="bg-brand-100 text-brand-800">AI + 社区治理</Badge>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight md:text-5xl">
            温新公寓
          </h1>
          <p className="mt-3 max-w-lg text-base leading-relaxed text-slate-600">
            新就业群体专项轻量化治理平台，覆盖住户服务与网格处置，支撑诉求闭环与
            AI 三级事件研判。
          </p>
          <ul className="mt-6 space-y-2 text-sm text-slate-600">
            <li>· 住户登录：车辆、安全签署、诉求、公益积分等服务</li>
            <li>· 网格登录：AI 研判、事件台账、用户与车辆管理等能力</li>
            <li>· 住户端与网格端权限分离，请使用对应身份登录</li>
          </ul>
        </div>

        <Card className="w-full max-w-md p-6 shadow-xl">
          <div className="mb-5 flex rounded-xl bg-brand-50 p-1">
            <button
              type="button"
              className={`flex-1 rounded-lg py-2 text-sm font-medium ${
                tab === 'resident'
                  ? 'bg-brand-600 text-white'
                  : 'text-slate-600 hover:bg-white'
              }`}
              onClick={() => setTab('resident')}
            >
              住户登录
            </button>
            <button
              type="button"
              className={`flex-1 rounded-lg py-2 text-sm font-medium ${
                tab === 'grid'
                  ? 'bg-brand-600 text-white'
                  : 'text-slate-600 hover:bg-white'
              }`}
              onClick={() => setTab('grid')}
            >
              网格登录
            </button>
          </div>

          <form className="space-y-3" onSubmit={onSubmit}>
            <Field label={tab === 'resident' ? '账号 / 姓名' : '网格账号'}>
              <Input
                value={account}
                onChange={(e) => setAccount(e.target.value)}
                placeholder={
                  tab === 'resident' ? '如 zhangming / 张明' : '如 chenfang / 陈芳'
                }
              />
            </Field>
            <Field label="密码">
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="请输入密码"
              />
            </Field>
            {error ? (
              <div className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
                {error}
              </div>
            ) : null}
            <Button type="submit" className="w-full">
              登录进入系统
            </Button>
          </form>

          <div className="mt-6">
            <div className="mb-2 text-xs font-medium tracking-wide text-slate-500">
              选择账号快速登录
            </div>
            {tab === 'resident' ? (
              <div className="space-y-2">
                {state.residents.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    disabled={!!r.disabled}
                    onClick={() => enterResident(r.id)}
                    className={`flex w-full items-center justify-between rounded-xl border px-3 py-3 text-left transition ${
                      r.disabled
                        ? 'cursor-not-allowed border-slate-100 bg-slate-50 opacity-60'
                        : 'border-brand-100 bg-brand-50/60 hover:border-brand-300 hover:bg-brand-100'
                    }`}
                  >
                    <div>
                      <div className="text-sm font-semibold text-brand-800">
                        {r.name} · {r.room}
                        {r.disabled ? (
                          <span className="ml-2 text-xs font-normal text-rose-600">
                            已禁用
                          </span>
                        ) : null}
                      </div>
                      <div className="text-xs text-slate-500">
                        {r.unit} · {r.phoneMasked}
                      </div>
                    </div>
                    <span className="text-xs text-brand-600">
                      {r.disabled ? '不可用' : '进入 →'}
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <div className="space-y-2">
                {state.gridStaff.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    disabled={!!g.disabled}
                    onClick={() => enterGrid(g.id)}
                    className={`flex w-full items-center justify-between rounded-xl border px-3 py-3 text-left transition ${
                      g.disabled
                        ? 'cursor-not-allowed border-slate-100 bg-slate-50 opacity-60'
                        : 'border-brand-100 bg-brand-50/60 hover:border-brand-300 hover:bg-brand-100'
                    }`}
                  >
                    <div>
                      <div className="text-sm font-semibold text-brand-800">
                        {g.name} · {g.title}
                        {g.disabled ? (
                          <span className="ml-2 text-xs font-normal text-rose-600">
                            已禁用
                          </span>
                        ) : null}
                      </div>
                      <div className="text-xs text-slate-500">
                        账号 {g.account} · {g.phoneMasked}
                      </div>
                    </div>
                    <span className="text-xs text-brand-600">
                      {g.disabled ? '不可用' : '进入 →'}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  )
}
