import { NavLink, Outlet } from 'react-router-dom'

const communityNav = [
  { to: 'survey', label: '需求问卷' },
  { to: 'activities', label: '社区活动' },
]

export function ResidentCommunity() {
  return (
    <>
      <nav aria-label="问卷与活动" className="mb-6 flex flex-wrap gap-2">
        {communityNav.map(({ to, label }) => (
          <NavLink
            key={to}
            to={to}
            end
            className={({ isActive }) =>
              `rounded-xl px-4 py-2 text-sm font-medium transition ${
                isActive
                  ? 'bg-brand-600 text-white'
                  : 'bg-brand-100 text-brand-800 hover:bg-brand-200'
              }`
            }
          >
            {label}
          </NavLink>
        ))}
      </nav>
      <Outlet />
    </>
  )
}
