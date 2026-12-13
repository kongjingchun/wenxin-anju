import {
  useEffect,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  type TextareaHTMLAttributes,
} from 'react'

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
      className={`rounded-2xl border border-line bg-white shadow-[0_10px_30px_rgba(31,41,55,0.05)] backdrop-blur transition duration-300 hover:shadow-[0_14px_36px_rgba(31,41,55,0.08)] ${className}`}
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
        <h1 className="text-2xl font-semibold tracking-tight text-ink">
          {title}
        </h1>
        {subtitle ? (
          <p className="mt-1 max-w-3xl text-sm leading-relaxed text-muted">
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
      'bg-brand-600 text-white shadow-sm shadow-brand-600/20 hover:bg-brand-700 hover:shadow-md hover:shadow-brand-600/25 active:bg-brand-800 disabled:bg-brand-300 disabled:shadow-none',
    secondary:
      'bg-brand-100 text-brand-800 hover:bg-brand-200 active:bg-brand-300/80 disabled:opacity-50',
    ghost:
      'bg-transparent text-brand-700 hover:bg-brand-50 active:bg-brand-100',
    danger:
      'bg-danger-600 text-white shadow-sm shadow-danger-600/20 hover:bg-danger-700 hover:shadow-md active:bg-danger-700',
  }[variant]
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition duration-200 ease-out hover:-translate-y-px active:translate-y-0 active:scale-[0.98] disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:active:scale-100 ${styles} ${className}`}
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
      className={`w-full rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink outline-none transition duration-200 hover:border-brand-300 focus:border-brand-400 focus:ring-2 focus:ring-brand-400/30 ${props.className ?? ''}`}
    />
  )
}

export function Textarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={`w-full rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink outline-none transition duration-200 hover:border-brand-300 focus:border-brand-400 focus:ring-2 focus:ring-brand-400/30 ${props.className ?? ''}`}
    />
  )
}

export function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className={`w-full rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink outline-none transition duration-200 hover:border-brand-300 focus:border-brand-400 focus:ring-2 focus:ring-brand-400/30 ${props.className ?? ''}`}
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
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium transition duration-200 ${className}`}
    >
      {children}
    </span>
  )
}

export function Empty({ text }: { text: string }) {
  return (
    <div className="rounded-xl border border-dashed border-line bg-brand-50/50 px-4 py-10 text-center text-sm text-muted transition duration-300">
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
      <div className="text-xs tracking-wide text-muted">{label}</div>
      <div className="mt-2 text-2xl font-semibold text-ink transition duration-300 group-hover:tracking-tight">
        {value}
      </div>
      {hint ? <div className="mt-1 text-xs text-muted">{hint}</div> : null}
      {onClick ? (
        <div className="mt-2 text-xs font-medium text-brand-600 transition group-hover:translate-x-0.5">
          点击查看 →
        </div>
      ) : null}
    </>
  )

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`group w-full rounded-2xl border border-line bg-white p-4 text-left shadow-[0_10px_30px_rgba(31,41,55,0.05)] transition duration-300 ease-out hover:-translate-y-1 hover:border-brand-300 hover:shadow-[0_16px_40px_rgba(31,41,55,0.1)] active:translate-y-0 ${className}`}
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
      <span className="text-sm font-medium text-ink">{label}</span>
      {children}
    </label>
  )
}

/** 删除 / 禁用等操作的统一确认弹窗 */
export function ConfirmDialog({
  open,
  title,
  message,
  confirmText = '确定',
  cancelText = '取消',
  tone = 'danger',
  onConfirm,
  onCancel,
}: {
  open: boolean
  title: string
  message: string
  confirmText?: string
  cancelText?: string
  tone?: 'danger' | 'primary' | 'warning'
  onConfirm: () => void
  onCancel: () => void
}) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onCancel])

  if (!open) return null

  const confirmVariant =
    tone === 'danger' ? 'danger' : tone === 'warning' ? 'primary' : 'primary'
  const iconWrap =
    tone === 'danger'
      ? 'bg-danger-100 text-danger-700'
      : tone === 'warning'
        ? 'bg-warning-100 text-warning-700'
        : 'bg-brand-100 text-brand-800'

  return (
    <div
      className="ui-overlay fixed inset-0 z-[60] flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]"
      onClick={onCancel}
    >
      <div
        className="ui-dialog w-full max-w-md rounded-2xl bg-white p-5 shadow-[0_24px_60px_rgba(15,36,54,0.22)]"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
      >
        <div className="flex gap-3">
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-lg font-semibold transition ${iconWrap}`}
          >
            !
          </div>
          <div className="min-w-0 flex-1">
            <h3
              id="confirm-dialog-title"
              className="text-lg font-semibold text-ink"
            >
              {title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              {message}
            </p>
          </div>
        </div>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="secondary" onClick={onCancel}>
            {cancelText}
          </Button>
          <Button
            variant={confirmVariant}
            className={
              tone === 'warning'
                ? 'bg-warning-500 text-white hover:bg-warning-600'
                : ''
            }
            onClick={onConfirm}
          >
            {confirmText}
          </Button>
        </div>
      </div>
    </div>
  )
}
