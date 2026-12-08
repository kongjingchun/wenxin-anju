import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from 'react'

export function Card({
  children,
  className = '',
  id,
}: {
  children: ReactNode
  className?: string
  id?: string
}) {
  return (
    <div
      id={id}
      className={`rounded-2xl border border-brand-200/70 bg-white/90 shadow-[0_10px_30px_rgba(15,36,54,0.06)] backdrop-blur ${className}`}
    >
      {children}
    </div>
  )
}

export function PageHeader({
  title,
  subtitle,
  extra,
}: {
  title: string
  subtitle?: string
  extra?: ReactNode
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-brand-800">
          {title}
        </h1>
        {subtitle ? (
          <p className="mt-1 max-w-3xl text-sm leading-relaxed text-slate-600">
            {subtitle}
          </p>
        ) : null}
      </div>
      {extra}
    </div>
  )
}

export function Button({
  children,
  variant = 'primary',
  className = '',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
}) {
  const styles = {
    primary:
      'bg-brand-600 text-white hover:bg-brand-700 disabled:bg-brand-300',
    secondary:
      'bg-brand-100 text-brand-800 hover:bg-brand-200 disabled:opacity-50',
    ghost: 'bg-transparent text-brand-700 hover:bg-brand-50',
    danger: 'bg-rose-600 text-white hover:bg-rose-700',
  }[variant]
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition disabled:cursor-not-allowed ${styles} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`w-full rounded-xl border border-brand-200 bg-white px-3 py-2 text-sm outline-none ring-brand-400 focus:ring-2 ${props.className ?? ''}`}
    />
  )
}

export function Textarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={`w-full rounded-xl border border-brand-200 bg-white px-3 py-2 text-sm outline-none ring-brand-400 focus:ring-2 ${props.className ?? ''}`}
    />
  )
}

export function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className={`w-full rounded-xl border border-brand-200 bg-white px-3 py-2 text-sm outline-none ring-brand-400 focus:ring-2 ${props.className ?? ''}`}
    />
  )
}

export function Badge({
  children,
  className = '',
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${className}`}
    >
      {children}
    </span>
  )
}

export function Empty({ text }: { text: string }) {
  return (
    <div className="rounded-xl border border-dashed border-brand-200 bg-brand-50/50 px-4 py-10 text-center text-sm text-slate-500">
      {text}
    </div>
  )
}

export function Stat({
  label,
  value,
  hint,
  onClick,
  className = '',
}: {
  label: string
  value: string | number
  hint?: string
  onClick?: () => void
  className?: string
}) {
  const inner = (
    <>
      <div className="text-xs tracking-wide text-slate-500">{label}</div>
      <div className="mt-2 text-2xl font-semibold text-brand-800">{value}</div>
      {hint ? <div className="mt-1 text-xs text-slate-500">{hint}</div> : null}
      {onClick ? (
        <div className="mt-2 text-xs font-medium text-brand-600">点击查看 →</div>
      ) : null}
    </>
  )

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`w-full rounded-2xl border border-brand-200/70 bg-white/90 p-4 text-left shadow-[0_10px_30px_rgba(15,36,54,0.06)] transition hover:-translate-y-0.5 hover:border-brand-400 hover:shadow-md ${className}`}
      >
        {inner}
      </button>
    )
  }

  return <Card className={`p-4 ${className}`}>{inner}</Card>
}

export function Field({
  label,
  children,
}: {
  label: string
  children: ReactNode
}) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-medium text-slate-700">{label}</span>
      {children}
    </label>
  )
}
