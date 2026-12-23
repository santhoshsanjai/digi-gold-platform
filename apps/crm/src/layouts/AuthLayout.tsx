import { Moon, Sun } from 'lucide-react'
import { Outlet, useLocation } from 'react-router-dom'
import antiqueGoldHero from '../assets/antique-gold-hero.jpg'
import { BrandMark } from '../components/common/BrandMark.tsx'
import { useTheme } from '../providers/themeContext.ts'

export const AuthLayout = () => {
  const { brand, mode, toggleTheme } = useTheme()
  const { pathname } = useLocation()

  return (
    <div className="min-h-screen grid lg:grid-cols-[1.12fr_0.88fr] bg-[var(--crm-bg)] text-[var(--crm-ink)]">
      {/* Left editorial jewellery showcase (desktop) */}
      <aside className="hidden lg:flex relative overflow-hidden bg-[#090705] text-stone-100 p-10 xl:p-14 flex-col justify-between">
        <img
          src={antiqueGoldHero}
          alt="Handcrafted antique 22K gold necklace and bangles"
          className="absolute inset-0 w-full h-full object-cover object-center crm-hero-settle select-none"
        />

        {/* Editorial vignette so jewellery gleams in the center while edges stay legible */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(9, 7, 5, 0.84) 0%, rgba(9, 7, 5, 0.16) 36%, rgba(9, 7, 5, 0.14) 58%, rgba(9, 7, 5, 0.92) 100%)',
          }}
        />

        {/* Classic catalogue plate hairline frame */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-5 rounded-2xl border border-amber-200/15"
        />

        {/* Top jeweller hallmark */}
        <div className="relative z-10 flex items-center gap-3.5 crm-stagger">
          <BrandMark size={44} framed />
          <div>
            <div className="font-display text-2xl font-semibold tracking-tight text-white leading-tight">
              {brand.name}
            </div>
            <div className="text-[11px] uppercase tracking-[0.22em] text-amber-200/80 font-medium mt-0.5">
              Fine Jewellery · Staff Portal
            </div>
          </div>
        </div>

        {/* Bottom editorial caption */}
        <div className="relative z-10 max-w-md crm-stagger crm-delay-2">
          <div
            aria-hidden
            className="w-12 h-[1px] mb-4"
            style={{ background: 'linear-gradient(90deg, var(--brand-primary), transparent)' }}
          />
          <h1 className="font-display text-3xl xl:text-[2.35rem] font-medium italic leading-[1.15] text-stone-50 m-0">
            Crafted in heritage, governed with precision.
          </h1>
          <p className="mt-2.5 mb-0 text-xs xl:text-[13px] leading-relaxed text-stone-300/85">
            Daily bullion rates, verified customer holdings, and showroom redemptions.
          </p>
          <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between text-[11px] uppercase tracking-[0.18em] text-amber-100/70">
            <span>22K &amp; 24K Bullion</span>
            <span>Private Access</span>
          </div>
        </div>
      </aside>

      {/* Right interactive authentication column */}
      <main className="relative flex flex-col min-h-screen px-4 sm:px-8 py-6">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-60 dark:opacity-35"
          style={{
            background:
              'radial-gradient(circle at 80% 12%, color-mix(in oklab, var(--brand-primary) 10%, transparent) 0%, transparent 45%)',
          }}
        />

        {/* Top bar */}
        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-2.5 lg:invisible">
            <BrandMark size={36} />
            <div>
              <div className="font-display font-semibold text-lg leading-tight">{brand.name}</div>
              <div className="text-[11px] uppercase tracking-[0.16em] text-[var(--crm-muted)]">
                Staff Portal
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={mode === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
            className="inline-flex items-center gap-2 rounded-full border border-[var(--crm-border)] bg-[var(--crm-surface)] px-3.5 py-1.5 text-xs font-medium text-[var(--crm-muted)] hover:text-[var(--crm-ink)] hover:border-primary-400/60 transition-all cursor-pointer shadow-xs"
          >
            {mode === 'light' ? <Moon size={14} /> : <Sun size={14} />}
            <span>{mode === 'light' ? 'Obsidian mode' : 'Ivory mode'}</span>
          </button>
        </div>

        {/* Centered Auth Card */}
        <div className="relative z-10 flex-1 flex items-center justify-center py-8">
          <div className="w-full max-w-[416px]">
            <div className="hidden lg:flex flex-col items-center text-center mb-6 crm-stagger">
              <div className="text-[11px] uppercase tracking-[0.22em] font-semibold text-primary-600 dark:text-primary-400">
                {brand.name}
              </div>
            </div>

            <div
              key={pathname}
              className="relative overflow-hidden rounded-2xl border border-[var(--crm-border)] bg-[var(--crm-surface)] p-7 sm:p-8 crm-page-enter"
              style={{ boxShadow: 'var(--crm-shadow-elevated)' }}
            >
              {/* Classic top gold-leaf hairline */}
              <div
                aria-hidden
                className="absolute inset-x-0 top-0 h-[3px]"
                style={{
                  background:
                    'linear-gradient(90deg, transparent 0%, var(--brand-primary) 50%, transparent 100%)',
                }}
              />
              <Outlet />
            </div>

            {(brand.supportEmail || brand.supportPhone) && (
              <p className="mt-6 text-center text-xs text-[var(--crm-muted)] crm-stagger crm-delay-2">
                Need assistance?{' '}
                <span className="font-medium text-[var(--crm-ink)]">
                  {[brand.supportPhone, brand.supportEmail].filter(Boolean).join(' · ')}
                </span>
              </p>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
