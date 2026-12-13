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
    document.body.classList.toggle('theme-admin', isAdmin)
    return () => document.body.classList.remove('theme-admin')
  }, [isAdmin])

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
      className={`relative min-h-screen overflow-hidden transition-colors duration-500 ${
        isAdmin ? 'bg-[#f5f7fa]' : 'bg-[#faf7f5]'
      }`}
    >
      <div
        className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${
          isAdmin
            ? 'bg-[radial-gradient(ellipse_at_top_left,rgba(74,127,196,0.2),transparent_52%),radial-gradient(ellipse_at_bottom_right,rgba(91,143,208,0.12),transparent_48%)]'
            : 'bg-[radial-gradient(ellipse_at_top_left,rgba(232,146,106,0.2),transparent_52%),radial-gradient(ellipse_at_bottom_right,rgba(217,123,82,0.12),transparent_48%)]'
        }`}
      />
      {/* soft community atmosphere */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-white/50 to-transparent" />

      <div className="relative mx-auto flex min-h-screen max-w-6xl flex-col justify-center gap-10 px-4 py-10 lg:flex-row lg:items-center lg:gap-12 lg:px-6">
        {/* Cover / brand panel */}
        <div className="ui-page flex flex-1 flex-col justify-center">
          <Badge
            className={
              isAdmin
                ? 'bg-admin-100 text-admin-800'
                : 'bg-brand-100 text-brand-800'
            }
          >
            {isAdmin ? '管理端 · 社区治理' : '住户端 · 安心入住'}
          </Badge>

          <h1
            className={`mt-5 text-[2.75rem] font-semibold leading-[1.1] tracking-tight md:text-6xl ${
              isAdmin ? 'text-admin-800' : 'text-brand-800'
            }`}
          >
            温新公寓
          </h1>

          <p
            className={`mt-5 max-w-xl text-xl font-medium leading-snug tracking-wide md:text-2xl ${
              isAdmin ? 'text-admin-700' : 'text-brand-700'
            }`}
          >
            做好「三新人群」的最后一公里
          </p>

          <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted md:text-[15px]">
            {isAdmin
              ? '面向外卖小哥、快递员等新就业群体，以 AI 助力接诉即办、安全共治与积分激励。'
              : '外卖骑手与快递员安心入住的智慧社区：安全签署、车辆备案、诉求提报与公益积分。'}
          </p>

          <div
            key={isAdmin ? 'admin' : 'resident'}
            className="cover-float relative mt-8 max-w-xl overflow-hidden rounded-[1.75rem]"
          >
            <div
              className={`absolute inset-0 opacity-80 ${
                isAdmin
                  ? 'bg-gradient-to-br from-admin-100/70 via-transparent to-admin-50/40'
                  : 'bg-gradient-to-br from-brand-100/70 via-transparent to-brand-50/40'
              }`}
            />
            <img
              src={
                isAdmin
                  ? '/illustrations/cover-admin-community.jpg'
                  : '/illustrations/cover-sanxin-community.jpg'
              }
              alt={
                isAdmin
                  ? '社区工作者在温新公寓开展服务'
                  : '外卖骑手与快递员在温新公寓社区'
              }
              className="relative z-[1] w-full object-cover object-center"
              draggable={false}
            />
          </div>
        </div>

        {/* Login panel */}
        <Card
          className={`ui-dialog flex h-[560px] w-full max-w-md shrink-0 flex-col p-6 shadow-xl ${
            isAdmin ? 'border-admin-200' : 'border-brand-200'
          }`}
        >
          <div
            className={`mb-5 flex shrink-0 rounded-xl p-1 transition-colors duration-300 ${
              isAdmin ? 'bg-admin-50' : 'bg-brand-50'
            }`}
          >
            <button
              type="button"
              className={`flex-1 rounded-lg py-2 text-sm font-medium transition duration-200 ${
                tab === 'resident'
                  ? 'bg-brand-600 text-white shadow-sm shadow-brand-600/25'
                  : 'text-muted hover:bg-white'
              }`}
              onClick={() => setTab('resident')}
            >
              住户登录
            </button>
            <button
              type="button"
              className={`flex-1 rounded-lg py-2 text-sm font-medium transition duration-200 ${
                tab === 'grid'
                  ? 'bg-admin-600 text-white shadow-sm shadow-admin-600/25'
                  : 'text-muted hover:bg-white'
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
                  ? 'bg-admin-600 shadow-admin-600/20 hover:bg-admin-700 disabled:bg-admin-300'
                  : ''
              }`}
            >
              登录进入系统
            </Button>
            {error ? (
              <div className="ui-rise rounded-lg bg-danger-50 px-3 py-2 text-sm text-danger-700">
                {error}
              </div>
            ) : null}
          </form>

          <div className="mt-6 flex min-h-0 flex-1 flex-col">
            <div className="mb-2 shrink-0 text-xs font-medium tracking-wide text-muted">
              选择账号快速登录
            </div>
            <div className="ui-stagger min-h-0 flex-1 space-y-2 overflow-y-auto pr-1">
              {tab === 'resident'
                ? state.residents.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      disabled={!!r.disabled}
                      onClick={() => enterResident(r.id)}
                      className={`flex w-full items-center justify-between rounded-xl border px-3 py-3 text-left transition duration-200 ease-out ${
                        r.disabled
                          ? 'cursor-not-allowed border-line bg-sand-100 opacity-60'
                          : 'border-brand-100 bg-brand-50/60 hover:-translate-y-0.5 hover:border-brand-300 hover:bg-brand-100 hover:shadow-sm active:translate-y-0'
                      }`}
                    >
                      <div>
                        <div className="text-sm font-semibold text-brand-800">
                          {r.name} · {r.room}
                          {r.disabled ? (
                            <span className="ml-2 text-xs font-normal text-danger-600">
                              已禁用
                            </span>
                          ) : null}
                        </div>
                        <div className="text-xs text-muted">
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
                      className={`flex w-full items-center justify-between rounded-xl border px-3 py-3 text-left transition duration-200 ease-out ${
                        g.disabled
                          ? 'cursor-not-allowed border-line bg-sand-100 opacity-60'
                          : 'border-admin-100 bg-admin-50/70 hover:-translate-y-0.5 hover:border-admin-300 hover:bg-admin-100 hover:shadow-sm active:translate-y-0'
                      }`}
                    >
                      <div>
                        <div className="text-sm font-semibold text-admin-800">
                          {g.name} · {g.title}
                          {g.disabled ? (
                            <span className="ml-2 text-xs font-normal text-danger-600">
                              已禁用
                            </span>
                          ) : null}
                        </div>
                        <div className="text-xs text-muted">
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
