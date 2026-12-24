import { FormEvent, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Badge,
  Button,
  Card,
  ConfirmDialog,
  Empty,
  Field,
  Input,
  PageHeader,
  Select,
} from '../../components/ui'
import {
  DEFAULT_MERCHANT_SERVICES,
  merchantServices,
} from '../../data/merchants'
import { useDemoStore } from '../../store/demoStore'
import type { Merchant, MerchantStatus, MerchantVenue } from '../../types'

type FormMode = 'create' | 'edit'

const PAGE_SIZE = 10

const emptyForm = {
  venue: 'D15生活美学馆' as MerchantVenue,
  doorNo: '',
  name: '',
  category: '',
  contact: '',
  phone: '',
  address: '',
  status: 'open' as MerchantStatus,
  services: [...DEFAULT_MERCHANT_SERVICES],
}

export function GridMerchants() {
  const navigate = useNavigate()
  const { state, addMerchant, updateMerchant, removeMerchant } = useDemoStore()
  const merchants = state.merchants ?? []
  const [keyword, setKeyword] = useState('')
  const [venue, setVenue] = useState('全部')
  const [page, setPage] = useState(1)
  const [msg, setMsg] = useState<string | null>(null)
  const [open, setOpen] = useState(false)
  const [mode, setMode] = useState<FormMode>('create')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [formError, setFormError] = useState<string | null>(null)
  const [pendingDelete, setPendingDelete] = useState<Merchant | null>(null)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const list = useMemo(() => {
    const k = keyword.trim().toLowerCase()
    return merchants.filter((m) => {
      if (venue !== '全部' && m.venue !== venue) return false
      if (!k) return true
      return (
        m.name.toLowerCase().includes(k) ||
        m.doorNo.toLowerCase().includes(k) ||
        m.contact.toLowerCase().includes(k) ||
        m.phone.includes(k)
      )
    })
  }, [merchants, keyword, venue])

  const totalPages = Math.max(1, Math.ceil(list.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const pageList = list.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  )

  useEffect(() => {
    setPage(1)
  }, [keyword, venue])

  useEffect(() => {
    if (page > totalPages) setPage(totalPages)
  }, [page, totalPages])

  const openCreate = () => {
    setMode('create')
    setEditingId(null)
    setForm({ ...emptyForm, services: [...DEFAULT_MERCHANT_SERVICES] })
    setFormError(null)
    setOpen(true)
  }

  const openEdit = (merchant: Merchant) => {
    setMode('edit')
    setEditingId(merchant.id)
    setForm({
      venue: merchant.venue,
      doorNo: merchant.doorNo,
      name: merchant.name,
      category: merchant.category,
      contact: merchant.contact,
      phone: merchant.phone,
      address: merchant.address,
      status: merchant.status,
      services: [...merchantServices(merchant)],
    })
    setFormError(null)
    setOpen(true)
  }

  const toggleService = (service: string) => {
    if (!DEFAULT_MERCHANT_SERVICES.includes(service)) return
    setForm((f) => ({
      ...f,
      services: f.services.includes(service)
        ? f.services.filter((item) => item !== service)
        : [...f.services, service],
    }))
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!form.name.trim() || !form.doorNo.trim() || !form.category.trim()) {
      setFormError('请填写店名、门牌和类别')
      return
    }
    const payload = {
      ...form,
      name: form.name.trim(),
      doorNo: form.doorNo.trim(),
      category: form.category.trim(),
      contact: form.contact.trim() || '值班员',
      phone: form.phone.trim() || '13800019999',
      address:
        form.address.trim() ||
        `${form.venue === '兴泉汇' ? '北京市海淀区温泉镇兴泉汇' : '北京市海淀区白家疃西路33号院1号楼'} ${form.doorNo.trim()}`,
      services: DEFAULT_MERCHANT_SERVICES.filter((service) =>
        form.services.includes(service),
      ),
    }
    if (mode === 'create') {
      addMerchant(payload)
      setMsg(`已新增商户「${payload.name}」`)
    } else if (editingId) {
      const err = updateMerchant(editingId, payload)
      if (err) {
        setFormError(err)
        return
      }
      setMsg(`已更新商户「${payload.name}」`)
    }
    setOpen(false)
  }

  return (
    <div>
      <PageHeader
        title="商户管理"
        subtitle="维护温泉镇温新商户名录。服务目前仅可设置免费热水、免费充电；联系人与电话为演示模拟数据，住户端同步展示。"
        extra={
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => navigate('/grid')}>
              返回工作台
            </Button>
            <Button onClick={openCreate}>新增商户</Button>
          </div>
        }
      />

      {msg ? (
        <Card className="mb-4 border-success-200 bg-success-50 p-3 text-sm text-success-700">
          {msg}
        </Card>
      ) : null}

      <Card className="mb-4 p-4">
        <div className="grid gap-3 md:grid-cols-[1fr_220px]">
          <Input
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="搜索店名 / 门牌 / 联系人 / 电话"
          />
          <Select value={venue} onChange={(e) => setVenue(e.target.value)}>
            <option value="全部">全部场所</option>
            <option value="D15生活美学馆">D15生活美学馆</option>
            <option value="兴泉汇">兴泉汇</option>
          </Select>
        </div>
      </Card>

      <Card className="overflow-hidden p-0">
        {list.length === 0 ? (
          <div className="p-5">
            <Empty text="暂无商户" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs text-slate-500">
                <tr>
                  <th className="px-3 py-2">店名</th>
                  <th className="px-3 py-2">场所 / 门牌</th>
                  <th className="px-3 py-2">类别</th>
                  <th className="px-3 py-2">模拟联系人</th>
                  <th className="px-3 py-2">提供服务</th>
                  <th className="px-3 py-2">状态</th>
                  <th className="px-3 py-2">操作</th>
                </tr>
              </thead>
              <tbody>
                {pageList.map((m) => (
                  <tr key={m.id} className="border-t border-line">
                    <td className="px-3 py-3 font-medium text-brand-800">
                      {m.name}
                    </td>
                    <td className="px-3 py-3 text-slate-600">
                      {m.venue}
                      <div className="text-xs text-slate-400">{m.doorNo}</div>
                    </td>
                    <td className="px-3 py-3">{m.category}</td>
                    <td className="px-3 py-3">
                      {m.contact}
                      <div className="text-xs text-slate-400">{m.phone}</div>
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex max-w-[220px] flex-wrap gap-1">
                        {merchantServices(m).length === 0 ? (
                          <span className="text-xs text-slate-400">未配置</span>
                        ) : (
                          merchantServices(m).map((service) => (
                            <Badge
                              key={service}
                              className="bg-brand-100 text-brand-800"
                            >
                              {service}
                            </Badge>
                          ))
                        )}
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <Badge
                        className={
                          m.status === 'open'
                            ? 'bg-success-100 text-success-700'
                            : 'bg-sand-100 text-muted'
                        }
                      >
                        {m.status === 'open' ? '营业中' : '暂未营业'}
                      </Badge>
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex gap-2">
                        <Button variant="secondary" onClick={() => openEdit(m)}>
                          编辑
                        </Button>
                        <Button
                          variant="danger"
                          onClick={() => setPendingDelete(m)}
                        >
                          删除
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {list.length > 0 ? (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3 text-sm text-slate-600">
            <div>
              共 {list.length} 家 · 第 {currentPage} / {totalPages} 页
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                disabled={currentPage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                上一页
              </Button>
              <Button
                variant="secondary"
                disabled={currentPage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                下一页
              </Button>
            </div>
          </div>
        ) : null}
      </Card>

      {open ? (
        <div
          className="ui-overlay fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]"
          onClick={() => setOpen(false)}
        >
          <div
            className="ui-dialog max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-5 shadow-[0_24px_60px_rgba(15,36,54,0.22)]"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            <div className="mb-4 flex items-start justify-between gap-3">
              <h3 className="text-lg font-semibold text-brand-800">
                {mode === 'create' ? '新增商户' : '编辑商户'}
              </h3>
              <button
                type="button"
                className="rounded-lg px-2 py-1 text-slate-400 hover:bg-slate-100"
                onClick={() => setOpen(false)}
              >
                ✕
              </button>
            </div>
            <form className="space-y-3" onSubmit={onSubmit}>
              <Field label="场所">
                <Select
                  value={form.venue}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      venue: e.target.value as MerchantVenue,
                    }))
                  }
                >
                  <option value="D15生活美学馆">D15生活美学馆</option>
                  <option value="兴泉汇">兴泉汇</option>
                </Select>
              </Field>
              <Field label="店名">
                <Input
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                />
              </Field>
              <Field label="门牌号">
                <Input
                  value={form.doorNo}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, doorNo: e.target.value }))
                  }
                />
              </Field>
              <Field label="类别">
                <Input
                  value={form.category}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, category: e.target.value }))
                  }
                />
              </Field>
              <Field label="模拟联系人">
                <Input
                  value={form.contact}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, contact: e.target.value }))
                  }
                />
              </Field>
              <Field label="模拟电话">
                <Input
                  value={form.phone}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, phone: e.target.value }))
                  }
                />
              </Field>
              <Field label="地址">
                <Input
                  value={form.address}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, address: e.target.value }))
                  }
                />
              </Field>
              <Field label="营业状态">
                <Select
                  value={form.status}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      status: e.target.value as MerchantStatus,
                    }))
                  }
                >
                  <option value="open">营业中</option>
                  <option value="renovating">暂未营业</option>
                </Select>
              </Field>
              <div>
                <div className="mb-2 text-sm font-medium text-ink">提供服务</div>
                <div className="space-y-2">
                  {DEFAULT_MERCHANT_SERVICES.map((service) => (
                    <label key={service} className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={form.services.includes(service)}
                        onChange={() => toggleService(service)}
                      />
                      {service}
                    </label>
                  ))}
                </div>
                <p className="mt-2 text-xs text-slate-500">
                  目前仅可设置免费热水、免费充电。
                </p>
              </div>
              {formError ? (
                <p className="text-sm text-danger-700">{formError}</p>
              ) : null}
              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setOpen(false)}
                >
                  取消
                </Button>
                <Button type="submit">保存</Button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      <ConfirmDialog
        open={!!pendingDelete}
        title="删除商户"
        message={
          pendingDelete
            ? `确定删除「${pendingDelete.name}」？住户端将同步不再显示。`
            : ''
        }
        confirmText="删除"
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (!pendingDelete) return
          const err = removeMerchant(pendingDelete.id)
          setMsg(err ?? `已删除商户「${pendingDelete.name}」`)
          setPendingDelete(null)
        }}
      />
    </div>
  )
}
