import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import { useNavigate } from 'react-router-dom'
import { Badge, Button, Card, PageHeader } from '../../components/ui'
import { formatDateTime } from '../../lib/format'
import { useDemoStore } from '../../store/demoStore'

const SECTIONS = [
  {
    title: '居住安全',
    body: '请妥善保管房间钥匙与门禁权限，勿将房卡转借他人；发现陌生人员长时间逗留楼道、破坏公共设施等情况，请立即通过本平台或管理员报告。禁止在楼道堆放易燃杂物，保持消防通道畅通。',
  },
  {
    title: '电动车充电安全',
    body: '电动车须完成备案登记；严禁楼道、室内私拉电线充电。请使用园区合规充电设施，离开时确认断电。发现充电桩异常发热、焦糊味或指示灯故障，请立即停用并上报。',
  },
]

const COMMITMENT =
  '本人已充分阅读上述告知内容，承诺遵守公寓安全管理规定，对因违规行为造成的风险承担责任。'

function ContentBody() {
  return (
    <div className="space-y-4">
      {SECTIONS.map((s) => (
        <section key={s.title}>
          <h3 className="font-semibold text-brand-800">{s.title}</h3>
          <p className="mt-2 text-sm leading-7 text-slate-600">{s.body}</p>
        </section>
      ))}
      <p className="text-sm leading-7 text-slate-600">{COMMITMENT}</p>
    </div>
  )
}

export function ResidentSafety() {
  const navigate = useNavigate()
  const { currentResident, signSafety, logout } = useDemoStore()
  const signed = currentResident.safetySigned
  const mustSign = !signed

  const [seconds, setSeconds] = useState(5)
  const [atBottom, setAtBottom] = useState(false)
  const [checked, setChecked] = useState(false)
  const [drawing, setDrawing] = useState(false)
  const [hasInk, setHasInk] = useState(false)
  const [tip, setTip] = useState<string | null>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (signed) return
    if (seconds <= 0) return
    const t = window.setTimeout(() => setSeconds((s) => s - 1), 1000)
    return () => window.clearTimeout(t)
  }, [seconds, signed])

  useEffect(() => {
    if (signed) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.strokeStyle = '#D97B52'
    ctx.lineWidth = 2.5
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    setHasInk(false)
  }, [signed, currentResident.id])

  useEffect(() => {
    if (signed) return
    const el = scrollRef.current
    if (!el) return
    // 内容不足一屏时也视为已读到底
    if (el.scrollHeight <= el.clientHeight + 2) setAtBottom(true)
  }, [signed, currentResident.id])

  const onScroll = () => {
    const el = scrollRef.current
    if (!el) return
    setAtBottom(el.scrollTop + el.clientHeight >= el.scrollHeight - 8)
  }

  const getPos = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const canvas = e.currentTarget
    const rect = canvas.getBoundingClientRect()
    const scaleX = canvas.width / rect.width
    const scaleY = canvas.height / rect.height
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    }
  }

  const startDraw = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (signed) return
    e.currentTarget.setPointerCapture(e.pointerId)
    const ctx = canvasRef.current?.getContext('2d')
    if (!ctx) return
    setDrawing(true)
    const { x, y } = getPos(e)
    ctx.beginPath()
    ctx.moveTo(x, y)
  }

  const moveDraw = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!drawing || signed) return
    const ctx = canvasRef.current?.getContext('2d')
    if (!ctx) return
    const { x, y } = getPos(e)
    ctx.lineTo(x, y)
    ctx.stroke()
    setHasInk(true)
  }

  const endDraw = () => setDrawing(false)

  const clearSign = () => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    setHasInk(false)
    setTip(null)
  }

  const canSign = seconds <= 0 && atBottom && checked && hasInk && !signed

  const submit = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    if (seconds > 0 || !atBottom) {
      setTip('请先完成阅读倒计时并滚动至内容底部')
      return
    }
    if (!checked) {
      setTip('请勾选「我已阅读并了解全部内容」')
      return
    }
    if (!hasInk) {
      setTip('请在签名区手写签名后再提交')
      return
    }
    signSafety(canvas.toDataURL('image/png'))
    setTip(null)
    navigate('/resident', { replace: true })
  }

  return (
    <div>
      <PageHeader
        title="入住安全告知与承诺签署"
        subtitle={
          signed
            ? '您已完成安全告知阅读与电子签署，下方可随时查阅签署内容与签名留档。'
            : '完成签署后方可进入平台服务。请完整阅读安全告知（含倒计时与翻页到底），勾选确认后手写签名并提交承诺书。'
        }
        extra={
          signed ? (
            <Badge className="bg-success-100 text-success-700">已签署</Badge>
          ) : (
            <Badge className="bg-warning-100 text-warning-700">
              倒计时 {seconds > 0 ? `${seconds}s` : '已完成'}
            </Badge>
          )
        }
      />

      {mustSign ? (
        <Card className="mb-4 border-warning-200 bg-warning-50/90 p-4 text-sm text-warning-700">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p>
              您尚未完成入住安全告知与承诺签署，签署前无法使用平台其他功能。如需稍后办理，可退出登录。
            </p>
            <Button
              variant="secondary"
              className="shrink-0"
              onClick={() => {
                logout()
                navigate('/login', { replace: true })
              }}
            >
              退出登录
            </Button>
          </div>
        </Card>
      ) : null}

      {signed ? (
        <Card className="mb-4 border-success-200 bg-success-50/80 p-4 text-sm text-success-700">
          签署完成。签署时间：
          {currentResident.safetySignedAt
            ? formatDateTime(currentResident.safetySignedAt)
            : '-'}
          。以下为已确认的告知全文与签名留档。
        </Card>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <Card className="p-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h3 className="font-semibold text-brand-800">安全告知全文</h3>
            {signed ? (
              <Badge className="bg-success-100 text-success-700">内容已确认</Badge>
            ) : null}
          </div>

          {signed ? (
            <div className="rounded-xl bg-brand-50/50 p-4">
              <ContentBody />
            </div>
          ) : (
            <>
              <div
                ref={scrollRef}
                onScroll={onScroll}
                className="h-80 space-y-4 overflow-y-auto rounded-xl bg-brand-50/50 p-4"
              >
                <ContentBody />
              </div>
              <label className="mt-4 flex items-start gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  className="mt-1"
                  disabled={seconds > 0 || !atBottom}
                  checked={checked}
                  onChange={(e) => setChecked(e.target.checked)}
                />
                <span>
                  我已阅读并了解全部内容
                  {seconds > 0 || !atBottom
                    ? '（请完成倒计时并滚动至底部）'
                    : ''}
                </span>
              </label>
            </>
          )}
        </Card>

        <Card className="h-fit p-5">
          <h3 className="font-semibold text-brand-800">
            {signed ? '电子签名留档' : '手写电子签署'}
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            {signed
              ? '以下为提交时保存的手写签名'
              : '请在白色区域用鼠标或触控手写签名'}
          </p>

          {signed ? (
            currentResident.signatureDataUrl ? (
              <img
                src={currentResident.signatureDataUrl}
                alt="手写签名"
                className="mt-3 w-full rounded-xl border border-brand-200 bg-white"
              />
            ) : (
              <div className="mt-3 rounded-xl border border-dashed border-brand-200 bg-brand-50/40 px-4 py-10 text-center text-sm text-slate-500">
                历史签署记录已确认，未留存手写笔迹图片
              </div>
            )
          ) : (
            <>
              <canvas
                ref={canvasRef}
                width={420}
                height={180}
                className="mt-3 w-full touch-none rounded-xl border border-brand-200 bg-white"
                onPointerDown={startDraw}
                onPointerMove={moveDraw}
                onPointerUp={endDraw}
                onPointerLeave={endDraw}
              />
              {tip ? (
                <div className="mt-3 rounded-lg bg-danger-50 px-3 py-2 text-sm text-danger-700">
                  {tip}
                </div>
              ) : null}
              <div className="mt-3 flex flex-wrap gap-2">
                <Button variant="secondary" onClick={clearSign}>
                  清空签名
                </Button>
                <Button disabled={!canSign} onClick={submit}>
                  提交承诺书
                </Button>
              </div>
            </>
          )}

          {signed ? (
            <div className="mt-4 flex flex-wrap gap-2">
              <Button onClick={() => navigate('/resident')}>返回首页</Button>
              <Button
                variant="secondary"
                onClick={() => navigate('/resident/mine')}
              >
                个人中心
              </Button>
            </div>
          ) : null}
        </Card>
      </div>
    </div>
  )
}
