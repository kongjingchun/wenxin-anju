import type { AppealEvent } from '../types'

const STEPS = [
  '事件来源',
  '首接核查',
  '分级研判',
  '分级处置',
  '居民回访',
  '台账归档',
]

function stepIndex(event: AppealEvent) {
  if (event.status === 'archived') return 5
  if (event.status === 'pending_followup') return 4
  if (event.status === 'handling') return 3
  if (event.status === 'pending_classify' || event.status === 'reopened') return 2
  if (event.status === 'pending_verify') return 1
  return 0
}

export function WorkflowStepper({ event }: { event: AppealEvent }) {
  const active = stepIndex(event)
  return (
    <div className="rounded-xl bg-brand-50/80 p-4">
      <div className="mb-3 text-xs font-medium tracking-wide text-brand-700">
        接诉即办闭环（对齐社区事件流程图）
      </div>
      <div className="ui-stagger grid grid-cols-2 gap-2 md:grid-cols-6">
        {STEPS.map((label, idx) => {
          const done = idx < active || event.status === 'archived'
          const current = idx === active && event.status !== 'archived'
          return (
            <div
              key={label}
              className={`rounded-lg px-2 py-2 text-center text-xs transition duration-300 ease-out ${
                current
                  ? 'scale-[1.02] bg-brand-600 text-white shadow-sm shadow-brand-600/30'
                  : done
                    ? 'bg-brand-200/80 text-brand-800'
                    : 'bg-white text-slate-400 ring-1 ring-brand-100'
              }`}
            >
              <div className="font-semibold">{idx + 1}</div>
              <div className="mt-0.5">{label}</div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
