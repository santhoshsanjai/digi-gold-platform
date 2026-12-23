import React from 'react'
import { useTheme } from '../../providers/themeContext.ts'

/** The client's logo, or a classic jeweller monogram seal on the brand colour when no logo is set. */
export const BrandMark: React.FC<{ size?: number; framed?: boolean }> = ({
  size = 40,
  framed = false,
}) => {
  const { brand } = useTheme()
  if (brand.logoUrl) {
    return (
      <div
        className={
          framed
            ? 'inline-flex items-center justify-center rounded-2xl p-2 bg-white/95 dark:bg-white/10 border border-white/20 shadow-sm backdrop-blur-sm shrink-0'
            : 'inline-flex items-center shrink-0'
        }
      >
        <img
          src={brand.logoUrl}
          alt={brand.name}
          style={{ height: size, maxWidth: size * 3 }}
          className="object-contain"
        />
      </div>
    )
  }
  return (
    <div
      style={{
        width: size,
        height: size,
        fontSize: size * 0.48,
        background:
          'linear-gradient(145deg, var(--color-primary-400) 0%, var(--color-primary-500) 52%, var(--color-primary-700) 100%)',
        boxShadow:
          'inset 0 1px 1px rgba(255, 255, 255, 0.35), 0 6px 16px -6px color-mix(in oklab, var(--brand-primary) 65%, transparent)',
      }}
      className="relative rounded-xl text-white grid place-items-center font-display font-bold shrink-0 select-none ring-1 ring-white/25"
    >
      <span
        aria-hidden
        className="pointer-events-none absolute inset-[3px] rounded-[9px] border border-white/25"
      />
      <span className="relative leading-none">{brand.name.charAt(0).toUpperCase()}</span>
    </div>
  )
}
