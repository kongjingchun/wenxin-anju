import { useEffect, useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useDemoStore } from '../store/demoStore'
import { Button, ConfirmDialog } from './ui'

const residentNav = [
  { to: '/resident', end: true, label: '首页' },
  { to: '/resident/vehicle', label: '车辆' },
  { to: '/resident/safety', label: '安全签署' },
  { to: '/resident/appeal', label: '诉求' },
  { to: '/resident/points', label: '公益积分' },
  { to: '/resident/life', label: '生活服务' },
  { to: '/resident/community', label: '问卷/活动' },
  { to: '/resident/mine', label: '我的' },
]

const gridNav = [
  { to: '/grid', end: true, label: '工作台' },
  { to: '/grid/events', label: '事件处置' },
  { to: '/grid/archive', label: '归档回头看' },
  { to: '/grid/users', label: '用户管理' },
  { to: '/grid/merchants', label: '商户管理' },
  { to: '/grid/vehicle', label: '车辆台账' },
  { to: '/grid/points', label: '积分运营' },
  { to: '/grid/survey', label: '问卷/活动' },
]

export function AppShell() {
  const { state, resetDemo, logout, currentResident, currentGridStaff } =
    useDemoStore()
  const navigate = useNavigate()
  const isResident = state.role === 'resident'
  const isAdmin = !isResident
  const nav = isResident ? residentNav : gridNav
  const safetyGate =
    isResident && currentResident && !currentResident.safetySigned
  const [resetConfirm, setResetConfirm] = useState(false)

  useEffect(() => {
    document.body.classList.toggle('theme-admin', isAdmin)
    return () => document.body.classList.remove('theme-admin')
  }, [isAdmin])

  const goHome = () => {
    if (safetyGate) return
    navigate(isResident ? '/resident' : '/grid')
  }

  return (
    <div className="min-h-screen">
      <header
        className={`sticky top-0 z-40 border-b backdrop-blur ${
          isAdmin
            ? 'border-admin-200/80 bg-[#f5f7fa]/95'
            : 'border-brand-200/80 bg-[#faf7f5]/95'
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 lg:px-6">
          <button
            type="button"
            onClick={goHome}
            disabled={safetyGate}
            className={`flex items-center gap-3 rounded-xl text-left transition duration-200 ${
              safetyGate ? 'cursor-default' : 'hover:opacity-90'
            }`}
          >
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-xl text-sm font-bold text-white shadow-sm transition duration-300 ${
                isAdmin
                  ? 'bg-admin-600 shadow-admin-600/25'
                  : 'bg-brand-600 shadow-brand-600/25'
              }`}
            >
              温新
            </div>
            <div>
              <div
                className={`text-sm font-semibold ${
                  isAdmin ? 'text-admin-800' : 'text-brand-800'
                }`}
              >
                温新公寓 · AI+社区治理
              </div>
              <div className="text-xs text-muted">
                {safetyGate
                  ? '请先完成安全签署'
                  : isResident
                    ? '住户服务端'
                    : '管理端'}
              </div>
            </div>
          </button>

          <div className="flex items-center gap-2">
            {safetyGate ? (
              <span className="hidden rounded-full bg-brand-100 px-3 py-1 text-xs font-medium text-brand-800 sm:inline-flex">
                签署后方可进入平台
              </span>
            ) : (
              <span
                className={`hidden rounded-full px-3 py-1 text-xs font-medium sm:inline-flex ${
                  isAdmin
                    ? 'bg-admin-100 text-admin-800'
                    : 'bg-brand-100 text-brand-800'
                }`}
              >
                {isResident ? '住户登录' : '管理员登录'}
              </span>
            )}
            {!safetyGate ? (
              <button
                type="button"
                onClick={() =>
                  navigate(isResident ? '/resident/mine' : '/grid')
                }
                className={`hidden rounded-xl px-2 py-1 text-right text-xs text-muted transition duration-200 hover:bg-white md:block ${
                  isAdmin ? 'hover:text-admin-700' : 'hover:text-brand-700'
                }`}
              >
                <div>
                  当前：
                  {isResident
                    ? `${currentResident.name} · ${currentResident.room}`
                    : `${currentGridStaff.title}·${currentGridStaff.name}`}
                </div>
                <div
                  className={`text-[10px] ${
                    isAdmin ? 'text-admin-600' : 'text-brand-600'
                  }`}
                >
                  {isResident ? '进入个人中心' : '返回工作台'}
                </div>
              </button>
            ) : (
              <span className="hidden text-xs text-muted md:inline">
                {currentResident.name} · {currentResident.room}
              </span>
            )}
            {!safetyGate ? (
              <Button
                variant="ghost"
                className="text-xs"
                onClick={() => setResetConfirm(true)}
              >
                恢复数据
              </Button>
            ) : null}
            <Button
              variant="secondary"
              className={`text-xs ${
                isAdmin
                  ? 'bg-admin-100 text-admin-800 hover:bg-admin-200'
                  : ''
              }`}
              onClick={() => {
                logout()
                navigate('/login')
              }}
            >
              退出登录
            </Button>
          </div>
        </div>

        {!safetyGate ? (
          <div
            className={`border-t ${
              isAdmin ? 'border-admin-100/80' : 'border-brand-100/80'
            }`}
          >
            <div className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 py-2 lg:px-6">
              {nav.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `whitespace-nowrap rounded-lg px-3 py-1.5 text-sm transition duration-200 ease-out ${
                      isActive
                        ? isAdmin
                          ? 'bg-admin-600 text-white shadow-sm shadow-admin-600/25'
                          : 'bg-brand-600 text-white shadow-sm shadow-brand-600/25'
                        : isAdmin
                          ? 'text-muted hover:bg-white hover:text-admin-700'
                          : 'text-muted hover:bg-white hover:text-brand-700'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </div>
          </div>
        ) : null}
      </header>

      <main className="ui-page mx-auto max-w-7xl px-4 py-6 lg:px-6">
        <Outlet />
      </main>

      <ConfirmDialog
        open={resetConfirm}
        title="恢复初始数据"
        message="确定恢复系统初始业务数据？当前登录状态将保留，其余演示数据会回到初始状态。"
        confirmText="确认恢复"
        tone="warning"
        onCancel={() => setResetConfirm(false)}
        onConfirm={() => {
          resetDemo()
          setResetConfirm(false)
        }}
      />
    </div>
  )
}
