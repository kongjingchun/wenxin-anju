import { FormEvent, useState } from 'react'
import {
  Badge,
  Button,
  Card,
  Empty,
  Field,
  Input,
  PageHeader,
} from '../../components/ui'
import { formatDateTime, vehicleStatusMeta } from '../../lib/format'
import { useDemoStore } from '../../store/demoStore'

export function ResidentVehicle() {
  const { state, currentResident, addVehicle } = useDemoStore()
  const list = state.vehicles.filter((v) => v.residentId === currentResident.id)
  const [brand, setBrand] = useState('')
  const [plateNo, setPlateNo] = useState('')
  const [copied, setCopied] = useState<string | null>(null)
  const [msg, setMsg] = useState<string | null>(null)

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!brand.trim() || !plateNo.trim()) return
    const exists = state.vehicles.some(
      (v) =>
        v.plateNo.trim().toLowerCase() === plateNo.trim().toLowerCase() &&
        v.status !== 'rejected',
    )
    if (exists) {
      setMsg('该车牌已有进行中或已通过的备案，请勿重复提交')
      return
    }
    addVehicle({ brand: brand.trim(), plateNo: plateNo.trim() })
    setBrand('')
    setPlateNo('')
    setMsg('已提交备案申请，请等待网格管理员审核')
  }

  return (
    <div>
      <PageHeader
        title="住户车辆安全管理"
        subtitle="提交电动车品牌与车牌号后进入审核；网格管理员通过后发放专属二维码，方可现场核验。"
      />

      {msg ? (
        <Card className="mb-4 border-brand-200 bg-brand-50 p-3 text-sm text-brand-900">
          {msg}
        </Card>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <Card className="p-5">
          <h3 className="mb-4 font-semibold text-brand-800">我的备案车辆</h3>
          {list.length === 0 ? (
            <Empty text="暂无备案车辆，请在右侧提交申请" />
          ) : (
            <div className="space-y-4">
              {list.map((v) => {
                const st = vehicleStatusMeta(v.status)
                return (
                  <div
                    key={v.id}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-brand-100 bg-brand-50/40 p-4"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <div className="text-lg font-semibold text-brand-800">
                          {v.plateNo}
                        </div>
                        <Badge className={st.className}>{st.text}</Badge>
                      </div>
                      <div className="mt-1 text-sm text-slate-600">{v.brand}</div>
                      <div className="mt-2 text-xs text-slate-400">
                        提交时间 {formatDateTime(v.registeredAt)}
                      </div>
                      {v.status === 'pending' ? (
                        <p className="mt-2 text-sm text-amber-800">
                          备案申请审核中，通过后将生成专属二维码。
                        </p>
                      ) : null}
                      {v.status === 'rejected' ? (
                        <p className="mt-2 text-sm text-rose-700">
                          未通过
                          {v.reviewNote ? `：${v.reviewNote}` : ''}
                          {v.reviewedBy ? `（审核人：${v.reviewedBy}）` : ''}
                          。可修改信息后重新提交。
                        </p>
                      ) : null}
                      {v.status === 'approved' ? (
                        <>
                          <div className="mt-1 text-xs text-slate-400">
                            审核通过
                            {v.reviewedAt
                              ? ` · ${formatDateTime(v.reviewedAt)}`
                              : ''}
                            {v.reviewedBy ? ` · ${v.reviewedBy}` : ''}
                          </div>
                          <button
                            type="button"
                            className="mt-2"
                            onClick={() => {
                              void navigator.clipboard?.writeText(v.qrCode)
                              setCopied(v.id)
                              window.setTimeout(() => setCopied(null), 1500)
                            }}
                          >
                            <Badge className="bg-white text-brand-700 ring-1 ring-brand-100 hover:bg-brand-50">
                              二维码：{v.qrCode}
                              {copied === v.id ? ' · 已复制' : ' · 点击复制'}
                            </Badge>
                          </button>
                        </>
                      ) : null}
                    </div>
                    {v.status === 'approved' ? (
                      <button
                        type="button"
                        className="flex h-28 w-28 flex-col items-center justify-center rounded-xl bg-white ring-1 ring-brand-100 transition hover:ring-brand-400"
                        title="点击复制二维码编号"
                        onClick={() => {
                          void navigator.clipboard?.writeText(v.qrCode)
                          setCopied(v.id)
                          window.setTimeout(() => setCopied(null), 1500)
                        }}
                      >
                        <div
                          className="grid h-16 w-16 grid-cols-4 grid-rows-4 gap-0.5"
                          aria-hidden
                        >
                          {Array.from({ length: 16 }).map((_, i) => (
                            <div
                              key={i}
                              className={`${
                                (v.qrCode.charCodeAt(i % v.qrCode.length) + i) %
                                2
                                  ? 'bg-brand-800'
                                  : 'bg-brand-100'
                              }`}
                            />
                          ))}
                        </div>
                        <div className="mt-2 text-[10px] text-slate-400">
                          {copied === v.id ? '已复制' : '点击复制'}
                        </div>
                      </button>
                    ) : (
                      <div className="flex h-28 w-28 items-center justify-center rounded-xl bg-slate-50 text-center text-xs text-slate-400 ring-1 ring-slate-100">
                        {v.status === 'pending' ? '审核中' : '未通过'}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </Card>

        <Card className="h-fit p-5">
          <h3 className="mb-3 font-semibold text-brand-800">提交备案申请</h3>
          <form className="space-y-3" onSubmit={onSubmit}>
            <Field label="电动车品牌">
              <Input
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder="如：雅迪 / 小牛"
              />
            </Field>
            <Field label="车牌号">
              <Input
                value={plateNo}
                onChange={(e) => setPlateNo(e.target.value)}
                placeholder="如：浙A·D8327"
              />
            </Field>
            <Button type="submit" className="w-full">
              提交审核
            </Button>
          </form>
          <p className="mt-3 text-xs leading-relaxed text-slate-500">
            提交后由网格管理员审核；通过后系统生成专属二维码，用于现场核验。
          </p>
        </Card>
      </div>
    </div>
  )
}
