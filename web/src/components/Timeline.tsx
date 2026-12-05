import { formatDateTime } from '../lib/format'
import type { TimelineItem } from '../types'

export function Timeline({ items }: { items: TimelineItem[] }) {
  const ordered = [...items].sort(
    (a, b) => new Date(b.at).getTime() - new Date(a.at).getTime(),
  )
  return (
    <ol className="space-y-3">
      {ordered.map((item, idx) => (
        <li key={`${item.at}-${idx}`} className="flex gap-3">
          <div className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-brand-500" />
          <div>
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
