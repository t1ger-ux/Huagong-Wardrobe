/**
 * App 主框架:手机壳容器 + 路由 + 底部导航
 */
import { Routes, Route, useLocation } from 'react-router-dom'
import HomePage from './pages/HomePage'
import DetailPage from './pages/DetailPage'
import StudioPage from './pages/StudioPage'
import ProfilePage from './pages/ProfilePage'
import BottomNav from './components/layout/BottomNav'

export default function App() {
  const location = useLocation()
  const path = location.pathname
  // 详情页是子页面、搭配室有自己的操作栏 → 不显示底部 Tab 导航
  const showNav = !path.startsWith('/outfit/') && path !== '/studio'

  return (
    <div className="app-shell">
      <div className="absolute inset-0 flex flex-col">
        <main className="relative flex-1 overflow-hidden">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/outfit/:id" element={<DetailPage />} />
            <Route path="/studio" element={<StudioPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="*" element={<HomePage />} />
          </Routes>
        </main>
        {showNav && <BottomNav />}
      </div>
    </div>
  )
}
