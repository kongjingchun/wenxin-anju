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
    setMsg('已提交备案申请，请等待管理员审核')
  }

  return (
    <div>
      <PageHeader
        title="住户车辆安全管理"
        subtitle="提交电动车品牌与车牌号后进入审核，管理员通过后完成备案。"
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
            <div className="space-y-3">
              {list.map((v) => {
                const st = vehicleStatusMeta(v.status)
                return (
                  <div
                    key={v.id}
                    className="rounded-2xl border border-brand-100 bg-brand-50/40 px-4 py-3"
                  >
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
                      <p className="mt-2 text-sm text-warning-700">
                        备案申请审核中，请耐心等待管理员处理。
                      </p>
                    ) : null}
                    {v.status === 'rejected' ? (
                      <p className="mt-2 text-sm text-danger-700">
                        未通过
                        {v.reviewNote ? `：${v.reviewNote}` : ''}
                        {v.reviewedBy ? `（审核人：${v.reviewedBy}）` : ''}
                        。可修改信息后重新提交。
                      </p>
                    ) : null}
                    {v.status === 'approved' ? (
                      <div className="mt-1 text-xs text-slate-400">
                        审核通过
                        {v.reviewedAt
                          ? ` · ${formatDateTime(v.reviewedAt)}`
                          : ''}
                        {v.reviewedBy ? ` · ${v.reviewedBy}` : ''}
                      </div>
                    ) : null}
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
                placeholder="如：京A·D8327"
              />
            </Field>
            <Button type="submit" className="w-full">
              提交审核
            </Button>
          </form>
          <p className="mt-3 text-xs leading-relaxed text-slate-500">
            提交后由管理员审核，通过后即完成车辆备案。
          </p>
        </Card>
      </div>

      <Card className="mt-6 p-5">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-semibold text-brand-800">
            海淀区温泉镇电动车商户联动
          </h3>
          <Badge className="bg-warning-100 text-warning-700">后续可增加 · 当前为愿景</Badge>
        </div>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-600">
          规划中的服务方向：方便温新公寓新就业群体就近前往电动车商户，开展免费电池检测。本期仅作愿景展示，尚未接通真实商户名单与实时地图。
        </p>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          <div className="rounded-xl bg-brand-50/80 px-3 py-3 text-sm text-brand-900">
            就近查找镇域电动车服务点
          </div>
          <div className="rounded-xl bg-brand-50/80 px-3 py-3 text-sm text-brand-900">
            预约或到店进行免费电池检测
          </div>
          <div className="rounded-xl bg-brand-50/80 px-3 py-3 text-sm text-brand-900">
            与车辆备案、安全宣传联动提醒
          </div>
        </div>
      </Card>
    </div>
  )
}
