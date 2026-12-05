import { FormEvent, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Badge,
  Button,
  Card,
  Empty,
  Field,
  Input,
  PageHeader,
  Select,
} from '../../components/ui'
import { formatDateTime, maskName } from '../../lib/format'
import { useDemoStore } from '../../store/demoStore'

export function GridVehicle() {
  const { state, addVehicle, removeVehicle } = useDemoStore()
  const navigate = useNavigate()
  const [keyword, setKeyword] = useState('')
  const [scan, setScan] = useState('')
  const [hitId, setHitId] = useState<string | null>(null)
  const [openAdd, setOpenAdd] = useState(false)
  const [brand, setBrand] = useState('')
  const [plateNo, setPlateNo] = useState('')
  const [residentId, setResidentId] = useState(state.residents[0]?.id ?? '')
  const [formError, setFormError] = useState<string | null>(null)
  const [msg, setMsg] = useState<string | null>(null)

  useEffect(() => {
    if (!openAdd) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenAdd(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [openAdd])

  const list = useMemo(() => {
    const k = keyword.trim().toLowerCase()
    if (!k) return state.vehicles
    return state.vehicles.filter((v) => {
      const resident = state.residents.find((r) => r.id === v.residentId)
      return (
        v.plateNo.toLowerCase().includes(k) ||
        v.brand.toLowerCase().includes(k) ||
        v.qrCode.toLowerCase().includes(k) ||
        resident?.name.toLowerCase().includes(k) ||
        resident?.room.toLowerCase().includes(k)
      )
    })
  }, [keyword, state.vehicles, state.residents])

  const hit = state.vehicles.find((v) => v.id === hitId)

  const openModal = () => {
    setBrand('')
    setPlateNo('')
    setResidentId(state.residents[0]?.id ?? '')
    setFormError(null)
    setOpenAdd(true)
  }

  const doScan = () => {
    const q = scan.trim().toLowerCase()
    const found = state.vehicles.find(
      (v) =>
        v.plateNo.toLowerCase().includes(q) ||
        v.qrCode.toLowerCase() === q ||
        v.qrCode.toLowerCase().includes(q),
    )
    setHitId(found?.id ?? null)
  }

  const onAdd = (e: FormEvent) => {
    e.preventDefault()
    if (!brand.trim() || !plateNo.trim() || !residentId) {
      setFormError('请完整填写住户、品牌与车牌号')
      return
    }
    const exists = state.vehicles.some(
      (v) => v.plateNo.trim().toLowerCase() === plateNo.trim().toLowerCase(),
    )
    if (exists) {
      setFormError('该车牌已在台账中，请勿重复登记')
      return
    }
    addVehicle({
      brand: brand.trim(),
      plateNo: plateNo.trim(),
      residentId,
    })
    setOpenAdd(false)
    setMsg('电动车已登记入库')
  }

  const onDelete = (id: string, plate: string) => {
    if (!confirm(`确定删除电动车「${plate}」的备案记录？`)) return
    removeVehicle(id)
    if (hitId === id) setHitId(null)
    setMsg(`已删除车牌 ${plate}`)
  }

  return (
    <div>
      <PageHeader
        title="车辆台账与现场核验"
        subtitle="电子化台账动态更新；支持新增/删除电动车备案，以及扫码或输入车牌核验。"
        extra={
          <Button variant="secondary" onClick={() => navigate('/grid')}>
            返回工作台
          </Button>
        }
      />

      {msg ? (
        <Card className="mb-4 border-brand-200 bg-brand-50 p-3 text-sm text-brand-900">
          {msg}
        </Card>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <Card className="p-5">
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <Input
              className="max-w-sm"
              placeholder="搜索车牌 / 房号 / 姓名 / 二维码"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
            />
            <Button onClick={openModal}>新增电动车</Button>
          </div>
          {list.length === 0 ? (
            <Empty text="无匹配车辆" />
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="text-xs text-slate-500">
                  <tr>
                    <th className="px-2 py-2">车牌</th>
                    <th className="px-2 py-2">品牌</th>
                    <th className="px-2 py-2">住户（脱敏）</th>
                    <th className="px-2 py-2">房号</th>
                    <th className="px-2 py-2">备案时间</th>
                    <th className="px-2 py-2">二维码</th>
                    <th className="px-2 py-2">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {list.map((v) => {
                    const r = state.residents.find((x) => x.id === v.residentId)
                    return (
                      <tr
                        key={v.id}
                        className="border-t border-brand-50 hover:bg-brand-50/80"
                      >
                        <td
                          className="cursor-pointer px-2 py-3 font-medium"
                          onClick={() => {
                            setScan(v.plateNo)
                            setHitId(v.id)
                          }}
                        >
                          {v.plateNo}
                        </td>
                        <td className="px-2 py-3">{v.brand}</td>
                        <td className="px-2 py-3">{r ? maskName(r.name) : '-'}</td>
                        <td className="px-2 py-3">{r?.room ?? '-'}</td>
                        <td className="px-2 py-3 text-slate-500">
                          {formatDateTime(v.registeredAt)}
                        </td>
                        <td className="px-2 py-3">
                          <Badge className="bg-brand-50 text-brand-700">
                            {v.qrCode}
                          </Badge>
                        </td>
                        <td className="px-2 py-3">
                          <Button
                            variant="danger"
                            className="px-2 py-1 text-xs"
                            onClick={(e) => {
                              e.stopPropagation()
                              onDelete(v.id, v.plateNo)
                            }}
                          >
                            删除
                          </Button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <Card className="h-fit p-5">
          <h3 className="font-semibold text-brand-800">扫码核验</h3>
          <p className="mt-1 text-xs text-slate-500">
            输入车牌或二维码编号进行核验
          </p>
          <Field label="核验内容">
            <Input
              className="mt-1"
              value={scan}
              onChange={(e) => setScan(e.target.value)}
              placeholder="如：浙A·D8327 或 WX-VEH-001-R1"
            />
          </Field>
          <Button className="mt-3 w-full" onClick={doScan}>
            核验
          </Button>

          {scan && !hit ? (
            <div className="mt-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-800">
              未备案或未查询到匹配车辆
            </div>
          ) : null}

          {hit ? (
            <div className="mt-4 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-950">
              <div className="font-semibold">备案有效</div>
              <div className="mt-2 space-y-1">
                <div>车牌：{hit.plateNo}</div>
                <div>品牌：{hit.brand}</div>
                {(() => {
                  const r = state.residents.find((x) => x.id === hit.residentId)
                  return r ? (
                    <>
                      <div>住户：{maskName(r.name)}</div>
                      <div>房号：{r.room}</div>
                      <div>单位：{r.unit}</div>
                    </>
                  ) : null
                })()}
              </div>
              <Button
                variant="danger"
                className="mt-3 w-full"
                onClick={() => onDelete(hit.id, hit.plateNo)}
              >
                删除该备案
              </Button>
            </div>
          ) : null}
        </Card>
      </div>

      {openAdd ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={() => setOpenAdd(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-vehicle-title"
          >
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <h3
                  id="add-vehicle-title"
                  className="text-lg font-semibold text-brand-800"
                >
                  新增电动车备案
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  关联住户后写入电子台账
                </p>
              </div>
              <button
                type="button"
                className="rounded-lg px-2 py-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                onClick={() => setOpenAdd(false)}
                aria-label="关闭"
              >
                ✕
              </button>
            </div>

            <form className="space-y-3" onSubmit={onAdd}>
              <Field label="所属住户">
                <Select
                  value={residentId}
                  onChange={(e) => setResidentId(e.target.value)}
                >
                  {state.residents.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name} · {r.room}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="电动车品牌">
                <Input
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  placeholder="如：雅迪 / 小牛"
                  autoFocus
                />
              </Field>
              <Field label="车牌号">
                <Input
                  value={plateNo}
                  onChange={(e) => setPlateNo(e.target.value)}
                  placeholder="如：浙A·D8327"
                />
              </Field>
              {formError ? (
                <div className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
                  {formError}
                </div>
              ) : null}
              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setOpenAdd(false)}
                >
                  取消
                </Button>
                <Button type="submit">登记入库</Button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  )
}
