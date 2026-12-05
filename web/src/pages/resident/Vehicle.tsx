import { FormEvent, useState } from 'react'
import { Badge, Button, Card, Empty, Field, Input, PageHeader } from '../../components/ui'
import { formatDateTime } from '../../lib/format'
import { useDemoStore } from '../../store/demoStore'

export function ResidentVehicle() {
  const { state, currentResident, addVehicle } = useDemoStore()
  const list = state.vehicles.filter((v) => v.residentId === currentResident.id)
  const [brand, setBrand] = useState('')
  const [plateNo, setPlateNo] = useState('')
  const [copied, setCopied] = useState<string | null>(null)

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!brand.trim() || !plateNo.trim()) return
    addVehicle({ brand: brand.trim(), plateNo: plateNo.trim() })
    setBrand('')
    setPlateNo('')
  }

  return (
    <div>
      <PageHeader
        title="住户车辆安全管理"
        subtitle="仅采集电动车品牌、车牌号两大核心字段，生成专属二维码，支撑现场核验与违规溯源。"
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <Card className="p-5">
          <h3 className="mb-4 font-semibold text-brand-800">我的备案车辆</h3>
          {list.length === 0 ? (
            <Empty text="暂无备案车辆，请在右侧登记" />
          ) : (
            <div className="space-y-4">
              {list.map((v) => (
                <div
                  key={v.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-brand-100 bg-brand-50/40 p-4"
                >
                  <div>
                    <div className="text-lg font-semibold text-brand-800">{v.plateNo}</div>
                    <div className="mt-1 text-sm text-slate-600">{v.brand}</div>
                    <div className="mt-2 text-xs text-slate-400">
                      备案时间 {formatDateTime(v.registeredAt)}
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
                  </div>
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
                            (v.qrCode.charCodeAt(i % v.qrCode.length) + i) % 2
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
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="h-fit p-5">
          <h3 className="mb-3 font-semibold text-brand-800">车辆信息登记</h3>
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
              提交备案
            </Button>
          </form>
          <p className="mt-3 text-xs leading-relaxed text-slate-500">
            可由运营单位批量导入住户基础信息并关联车辆，现场粘贴唯一二维码。
          </p>
        </Card>
      </div>
    </div>
  )
}
