/**
 * 底部 Tab 导航:首页 / 搭配室 / 我的
 */
import { NavLink } from 'react-router-dom'
import { Sparkles, Shirt, User } from 'lucide-react'

const tabs = [
  { to: '/', label: '灵感', icon: Sparkles, end: true },
  { to: '/studio', label: '搭配室', icon: Shirt, end: false },
  { to: '/profile', label: '我的', icon: User, end: false },
]

export default function BottomNav() {
  return (
    <nav className="absolute bottom-0 left-0 right-0 z-30 border-t border-black/5 bg-white/90 backdrop-blur-lg safe-bottom">
      <div className="flex h-16 items-stretch justify-around">
        {tabs.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex flex-1 flex-col items-center justify-center gap-0.5 text-[11px] btn-tap ${
                isActive ? 'text-gold-dark' : 'text-ink-muted'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon
                  size={22}
                  strokeWidth={isActive ? 2.4 : 1.8}
                  fill={isActive ? 'currentColor' : 'none'}
                  className={isActive ? 'opacity-100' : 'opacity-80'}
                />
                <span className={isActive ? 'font-medium' : ''}>{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
