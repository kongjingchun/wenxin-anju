import { useRef, useState } from 'react'
import { Badge, Button, Card, Empty, PageHeader } from '../../components/ui'
import { formatDateTime } from '../../lib/format'
import { useDemoStore } from '../../store/demoStore'

export function ResidentActivities() {
  const { state, currentResident, signupActivity } = useDemoStore()
  const [msg, setMsg] = useState<string | null>(null)
  const [poster, setPoster] = useState<{ src: string; title: string } | null>(null)
  const posterDialog = useRef<HTMLDialogElement>(null)
  const activities = (state.activities ?? []).filter((item) => item.active)

  return (
    <div>
      <PageHeader
        title="社区活动"
        subtitle="查看社区活动安排，按报名接龙参与。名额先报先得。"
      />

      {msg ? (
        <Card className="mb-4 border-brand-200 bg-brand-50 p-3 text-sm text-brand-900">
          {msg}
        </Card>
      ) : null}

      {activities.length === 0 ? (
        <Card className="p-8">
          <Empty text="暂无进行中的社区活动" />
        </Card>
      ) : (
        <div className="space-y-4">
          {activities.map((activity) => {
            const signed = activity.signups.some(
              (item) => item.residentId === currentResident.id,
            )
            const full = activity.signups.length >= activity.capacity
            const image = activity.image
            return (
              <Card key={activity.id} className="overflow-hidden p-0">
                {image ? (
                  <button
                    type="button"
                    aria-label={`查看${activity.title}的完整活动图片`}
                    className="group block w-full cursor-zoom-in bg-brand-50 px-3 pt-3 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-600"
                    onClick={() => {
                      setPoster({ src: image, title: activity.title })
                      posterDialog.current?.showModal()
                    }}
                  >
                    <img
                      src={image}
                      alt=""
                      className="h-52 w-full object-contain sm:h-64"
                    />
                    <span className="block py-2 text-center text-sm font-medium text-brand-700 group-hover:underline">
                      查看大图
                    </span>
                  </button>
                ) : null}
                <div className="p-5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h3 className="text-lg font-semibold text-brand-800">
                      {activity.title}
                    </h3>
                    <Badge
                      className={
                        signed
                          ? 'bg-success-100 text-success-700'
                          : full
                            ? 'bg-sand-100 text-muted'
                            : 'bg-warning-100 text-warning-700'
                      }
                    >
                      {signed ? '已报名' : full ? '名额已满' : '可报名'}
                    </Badge>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">
                    {activity.description}
                  </p>
                  <div className="mt-4 grid gap-2 text-sm text-slate-600 sm:grid-cols-2">
                    <div>活动时间：{activity.timeText}</div>
                    <div>活动地点：{activity.place}</div>
                    <div>
                      招募人数：每场限 {activity.capacity} 人，先报先得
                    </div>
                    <div>课程费用：{activity.fee}</div>
                    {activity.phone ? (
                      <div>咨询电话：{activity.phone}</div>
                    ) : null}
                    <div className="text-xs text-slate-400">
                      发布于 {formatDateTime(activity.publishedAt)}
                    </div>
                  </div>
                  {activity.note ? (
                    <p className="mt-3 text-xs leading-relaxed text-slate-500">
                      {activity.note}
                    </p>
                  ) : null}

                  <div className="mt-4 rounded-xl bg-brand-50/70 p-4">
                    <div className="text-sm font-medium text-brand-800">
                      报名接龙 · 已报 {activity.signups.length} /{' '}
                      {activity.capacity}
                    </div>
                    {activity.signups.length === 0 ? (
                      <p className="mt-2 text-sm text-slate-500">
                        还没有人报名，欢迎成为第一位。
                      </p>
                    ) : (
                      <ol className="mt-2 space-y-1 text-sm text-slate-600">
                        {activity.signups.map((item, index) => (
                          <li key={`${item.residentId}-${item.signedAt}`}>
                            {index + 1}. {item.residentName}
                            {item.residentId === currentResident.id
                              ? '（我）'
                              : ''}
                          </li>
                        ))}
                      </ol>
                    )}
                  </div>

                  <div className="mt-4">
                    <Button
                      disabled={signed || full}
                      onClick={() => {
                        const err = signupActivity(activity.id)
                        setMsg(err ?? '报名成功，已加入接龙名单')
                      }}
                    >
                      {signed ? '已报名' : full ? '名额已满' : '报名接龙'}
                    </Button>
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      <dialog
        ref={posterDialog}
        aria-labelledby="activity-poster-title"
        className="m-auto max-h-[90dvh] w-[92vw] max-w-5xl overflow-hidden rounded-2xl bg-white p-0 text-ink shadow-2xl backdrop:bg-black/70 open:flex open:flex-col"
        onClose={() => setPoster(null)}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close()
        }}
      >
        <div className="flex min-h-0 flex-col">
          <div className="flex shrink-0 items-center justify-between gap-3 border-b border-line px-4 py-2">
            <h2 id="activity-poster-title" className="min-w-0 truncate font-semibold">
              {poster?.title}
            </h2>
            <Button
              type="button"
              variant="secondary"
              className="shrink-0"
              onClick={() => posterDialog.current?.close()}
            >
              关闭
            </Button>
          </div>
          {poster ? (
            <div className="min-h-0 overflow-auto overscroll-contain bg-brand-50 p-3 sm:p-4">
              <img
                src={poster.src}
                alt={`${poster.title}活动图片`}
                className="mx-auto block h-auto max-w-full rounded-lg"
              />
            </div>
          ) : null}
        </div>
      </dialog>
    </div>
  )
}
