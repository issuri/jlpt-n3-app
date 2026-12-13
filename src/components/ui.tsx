import type { ComponentProps, ReactNode } from 'react'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'

const base =
  'inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl px-5 text-[15px] font-semibold transition-colors disabled:opacity-40'
const variants: Record<Variant, string> = {
  primary: 'bg-ai text-white hover:bg-ai-deep active:bg-ai-deep shadow-[0_1px_0_#141a4a]',
  secondary: 'bg-card text-ink ring-1 ring-line hover:ring-ai/40 hover:text-ai-deep',
  ghost: 'text-mute hover:text-ink hover:bg-paper-deep',
  danger: 'bg-card text-ng ring-1 ring-ng/30 hover:bg-ng-soft',
}

export function Button({
  variant = 'primary',
  className = '',
  ...rest
}: ComponentProps<'button'> & { variant?: Variant }) {
  return <button type="button" className={`${base} ${variants[variant]} ${className}`} {...rest} />
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-2xl bg-card ring-1 ring-line ${className}`}>{children}</section>
}

/** 히라가나 힌트 스위치 */
export function FuriganaSwitch({
  on,
  onChange,
  disabled,
  note,
}: {
  on: boolean
  onChange: (v: boolean) => void
  disabled?: boolean
  note?: string
}) {
  return (
    <label
      className={`inline-flex min-h-[40px] select-none items-center gap-2.5 rounded-full py-1 pl-3 pr-1.5 text-[13px] font-medium ${
        disabled ? 'text-faint' : 'text-mute'
      }`}
      title={note}
    >
      <span>
        히라가나 <span className="hidden sm:inline text-faint">(F)</span>
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label="히라가나 힌트 보기"
        disabled={disabled}
        onClick={() => onChange(!on)}
        className={`relative h-7 w-12 rounded-full transition-colors ${on ? 'bg-ai' : 'bg-paper-deep ring-1 ring-line'}`}
      >
        <span
          className={`absolute top-1 left-1 grid h-5 w-5 place-items-center rounded-full bg-white font-jp text-[11px] leading-none text-ai shadow transition-transform ${
            on ? 'translate-x-5' : ''
          }`}
        >
          あ
        </span>
      </button>
    </label>
  )
}

export function PosTag({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-md bg-ai-soft px-2 py-0.5 text-[12.5px] font-semibold text-ai-deep">
      {children}
    </span>
  )
}
