import { formatDateTime } from '../lib/format'
import type { TimelineItem } from '../types'

export function Timeline({ items }: { items: TimelineItem[] }) {
  const ordered = [...items].sort(
    (a, b) => new Date(b.at).getTime() - new Date(a.at).getTime(),
  )
  return (
    <ol className="relative space-y-0">
      {ordered.map((item, idx) => (
        <li
          key={`${item.at}-${idx}`}
          className="relative flex gap-3 pb-4 last:pb-0"
        >
          {idx < ordered.length - 1 ? (
            <span
              aria-hidden
              className="absolute left-[4.5px] top-3 h-[calc(100%-4px)] w-px bg-brand-200"
            />
          ) : null}
          <div
            className={`relative z-[1] mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-brand-500 ${
              idx === 0 ? 'ui-pulse-dot' : ''
            }`}
          />
          <div className="min-w-0 transition duration-200 hover:translate-x-0.5">
            <div className="text-sm font-medium text-brand-800">{item.title}</div>
            {item.detail ? (
              <div className="mt-0.5 text-sm text-slate-600">{item.detail}</div>
            ) : null}
            <div className="mt-1 text-xs text-slate-400">
              {formatDateTime(item.at)}
              {item.by ? ` · ${item.by}` : ''}
            </div>
          </div>
        </li>
      ))}
    </ol>
  )
}
