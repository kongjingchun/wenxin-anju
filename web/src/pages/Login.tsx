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
  const isAdmin = tab === 'grid'

  useEffect(() => {
    if (tab === 'resident') {
      setAccount('zhangming')
    } else {
      setAccount(state.gridStaff[0]?.account ?? 'chenfang')
    }
    setPassword(DEMO_PASSWORD)
    setError(null)
  }, [tab, state.gridStaff])

  useEffect(() => {
    document.body.classList.toggle('theme-admin', false)
  }, [])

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
          key === 'grid' ||
          key === 'admin',
      )
      if (staff) {
        enterGrid(staff.id)
        return
      }
      setError('未找到管理员账号，可从下方选择账号登录')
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
    <div
      className={`relative min-h-screen overflow-hidden transition-colors ${
        isAdmin ? 'bg-[#e8eef4]' : ''
      }`}
    >
      <div
        className={`pointer-events-none absolute inset-0 ${
          isAdmin
            ? 'bg-[radial-gradient(ellipse_at_top_left,rgba(68,116,154,0.32),transparent_50%),radial-gradient(ellipse_at_bottom_right,rgba(30,74,110,0.22),transparent_45%)]'
            : 'bg-[radial-gradient(ellipse_at_top_left,rgba(107,164,136,0.28),transparent_50%),radial-gradient(ellipse_at_bottom_right,rgba(31,78,61,0.2),transparent_45%)]'
        }`}
      />
      <div className="relative mx-auto flex min-h-screen max-w-6xl flex-col justify-center gap-8 px-4 py-10 lg:flex-row lg:items-center lg:px-6">
        <div className={`flex-1 ${isAdmin ? 'text-admin-900' : 'text-brand-900'}`}>
          <Badge
            className={
              isAdmin
                ? 'bg-admin-100 text-admin-800'
                : 'bg-brand-100 text-brand-800'
            }
          >
            {isAdmin ? '管理端入口' : '住户端入口'}
          </Badge>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight md:text-5xl">
            温新公寓
          </h1>
          <p className="mt-3 max-w-lg text-base leading-relaxed text-slate-600">
            {isAdmin
              ? '管理员工作台：事件处置、用户与车辆管理、积分审核与需求调研汇总。'
              : '住户服务台：安全签署、车辆备案、诉求提报、需求问卷与公益积分。'}
          </p>
          <ul className="mt-6 space-y-2 text-sm text-slate-600">
            {isAdmin ? (
              <>
                <li>· 管理员登录：AI 研判、事件台账、用户与车辆管理</li>
                <li>· 蓝色界面为管理端，与住户绿色端区分</li>
                <li>· 两端权限分离，请使用管理员账号登录</li>
              </>
            ) : (
              <>
                <li>· 住户登录：车辆、安全签署、诉求、公益积分等服务</li>
                <li>· 绿色界面为住户端，与管理端区分</li>
                <li>· 两端权限分离，请使用住户账号登录</li>
              </>
            )}
          </ul>
        </div>

        <Card
          className={`flex h-[560px] w-full max-w-md flex-col p-6 shadow-xl ${
            isAdmin ? 'border-admin-200' : 'border-brand-200'
          }`}
        >
          <div
            className={`mb-5 flex shrink-0 rounded-xl p-1 ${
              isAdmin ? 'bg-admin-50' : 'bg-brand-50'
            }`}
          >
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
                  ? 'bg-admin-600 text-white'
                  : 'text-slate-600 hover:bg-white'
              }`}
              onClick={() => setTab('grid')}
            >
              管理员登录
            </button>
          </div>

          <form className="shrink-0 space-y-3" onSubmit={onSubmit}>
            <Field label={tab === 'resident' ? '账号 / 姓名' : '管理员账号'}>
              <Input
                value={account}
                onChange={(e) => setAccount(e.target.value)}
                placeholder={
                  tab === 'resident'
                    ? '如 zhangming / 张明'
                    : '如 chenfang / 陈芳'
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
            <Button
              type="submit"
              className={`w-full ${
                isAdmin
                  ? 'bg-admin-600 hover:bg-admin-700 disabled:bg-admin-300'
                  : ''
              }`}
            >
              登录进入系统
            </Button>
            {error ? (
              <div className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
                {error}
              </div>
            ) : null}
          </form>

          <div className="mt-6 flex min-h-0 flex-1 flex-col">
            <div className="mb-2 shrink-0 text-xs font-medium tracking-wide text-slate-500">
              选择账号快速登录
            </div>
            <div className="min-h-0 flex-1 space-y-2 overflow-y-auto pr-1">
              {tab === 'resident'
                ? state.residents.map((r) => (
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
                  ))
                : state.gridStaff.map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      disabled={!!g.disabled}
                      onClick={() => enterGrid(g.id)}
                      className={`flex w-full items-center justify-between rounded-xl border px-3 py-3 text-left transition ${
                        g.disabled
                          ? 'cursor-not-allowed border-slate-100 bg-slate-50 opacity-60'
                          : 'border-admin-100 bg-admin-50/70 hover:border-admin-300 hover:bg-admin-100'
                      }`}
                    >
                      <div>
                        <div className="text-sm font-semibold text-admin-800">
                          {g.name} · {g.title}
                          {g.disabled ? (
                            <span className="ml-2 text-xs font-normal text-rose-600">
                              已禁用
                            </span>
                          ) : null}
                        </div>
                        <div className="text-xs text-slate-500">
                          账号 {g.account} · {g.phone || g.phoneMasked}
                        </div>
                      </div>
                      <span className="text-xs text-admin-600">
                        {g.disabled ? '不可用' : '进入 →'}
                      </span>
                    </button>
                  ))}
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}
