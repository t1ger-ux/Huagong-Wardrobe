/**
 * 我的(个人中心)—— 占位页
 */
import { User, Heart, Shirt, Settings } from 'lucide-react'

export default function ProfilePage() {
  const tiles = [
    { icon: Shirt, label: '衣橱管理', desc: '管理你的服装单品' },
    { icon: Heart, label: '我的收藏', desc: '收藏的穿搭方案' },
    { icon: Settings, label: '设置', desc: '偏好与隐私' },
  ]

  return (
    <div className="flex h-full flex-col">
      <header className="safe-top px-4 pb-2 pt-4">
        <h1 className="text-2xl font-bold text-ink">我的</h1>
      </header>

      <div className="no-scrollbar flex-1 overflow-y-auto px-4 pb-24">
        {/* 用户卡 */}
        <div className="mt-2 flex items-center gap-4 rounded-2xl bg-gradient-to-br from-gold/15 to-gold/5 p-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white shadow-sm">
            <User size={30} className="text-gold-dark" />
          </div>
          <div>
            <p className="text-[16px] font-semibold text-ink">穿搭爱好者</p>
            <p className="text-[12px] text-ink-muted">未登录</p>
          </div>
        </div>

        {/* 即将上线占位 */}
        <div className="mt-4 flex flex-col items-center justify-center rounded-2xl border border-dashed border-black/10 bg-white py-12">
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-gold/10">
            <Heart size={26} className="text-gold" />
          </div>
          <p className="text-[15px] font-medium text-ink-soft">即将上线</p>
          <p className="mt-1 px-10 text-center text-[12px] leading-relaxed text-ink-muted">
            衣橱管理与收藏功能正在开发中,敬请期待
          </p>
        </div>

        {/* 功能入口(占位,均提示"即将上线") */}
        <div className="mt-4 flex flex-col gap-2">
          {tiles.map(({ icon: Icon, label, desc }) => (
            <button
              key={label}
              onClick={() => alert('该功能即将上线 ✨')}
              className="flex items-center gap-3 rounded-xl bg-white p-3.5 text-left shadow-sm btn-tap"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-canvas">
                <Icon size={19} className="text-ink-soft" />
              </span>
              <div className="flex-1">
                <p className="text-[14px] font-medium text-ink">{label}</p>
                <p className="text-[12px] text-ink-muted">{desc}</p>
              </div>
              <span className="rounded-full bg-black/5 px-2 py-0.5 text-[10px] text-ink-muted">
                即将上线
              </span>
            </button>
          ))}
        </div>

        <p className="mt-6 text-center text-[11px] text-ink-muted">
          Outfit Studio v1.0.0
        </p>
      </div>
    </div>
  )
}
