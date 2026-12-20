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
import { maskIdCard, maskPhone } from '../../lib/format'
import { useDemoStore } from '../../store/demoStore'
import type { GridStaff, Resident } from '../../types'

type Tab = 'resident' | 'grid'
type FormMode = 'create' | 'edit'

const emptyResidentForm = {
  name: '',
  gender: '男' as '男' | '女',
  phone: '',
  room: '',
  unit: '',
  idCard: '',
}

const emptyStaffForm = {
  name: '',
  gender: '女' as '男' | '女',
  phone: '',
  title: '管理员',
  account: '',
}

export function GridUsers() {
  const navigate = useNavigate()
  const {
    state,
    addResident,
    updateResident,
    removeResident,
    setResidentDisabled,
    addGridStaff,
    updateGridStaff,
    removeGridStaff,
    setGridStaffDisabled,
  } = useDemoStore()

  const [tab, setTab] = useState<Tab>('resident')
  const [keyword, setKeyword] = useState('')
  const [msg, setMsg] = useState<string | null>(null)
  const [open, setOpen] = useState(false)
  const [mode, setMode] = useState<FormMode>('create')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [residentForm, setResidentForm] = useState(emptyResidentForm)
  const [staffForm, setStaffForm] = useState(emptyStaffForm)
  const [formError, setFormError] = useState<string | null>(null)
  const [confirmBox, setConfirmBox] = useState<{
    title: string
    message: string
    confirmText: string
    tone: 'danger' | 'primary' | 'warning'
    onConfirm: () => void
  } | null>(null)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const residents = useMemo(() => {
    const k = keyword.trim().toLowerCase()
    if (!k) return state.residents
    return state.residents.filter(
      (r) =>
        r.name.toLowerCase().includes(k) ||
        r.room.toLowerCase().includes(k) ||
        r.unit.toLowerCase().includes(k) ||
        (r.phone || r.phoneMasked).toLowerCase().includes(k) ||
        (r.phone || '').replace(/\D/g, '').includes(k.replace(/\D/g, '')),
    )
  }, [keyword, state.residents])

  const staffList = useMemo(() => {
    const k = keyword.trim().toLowerCase()
    if (!k) return state.gridStaff
    return state.gridStaff.filter(
      (g) =>
        g.name.toLowerCase().includes(k) ||
        g.account.toLowerCase().includes(k) ||
        g.title.toLowerCase().includes(k) ||
        (g.phone || g.phoneMasked).toLowerCase().includes(k) ||
        (g.phone || '').replace(/\D/g, '').includes(k.replace(/\D/g, '')),
    )
  }, [keyword, state.gridStaff])

  const vehicleCount = (residentId: string) =>
    state.vehicles.filter((v) => v.residentId === residentId).length

  const openCreate = () => {
    setMode('create')
    setEditingId(null)
    setFormError(null)
    if (tab === 'resident') setResidentForm(emptyResidentForm)
    else setStaffForm(emptyStaffForm)
    setOpen(true)
  }

  const openEditResident = (r: Resident) => {
    setMode('edit')
    setEditingId(r.id)
    setResidentForm({
      name: r.name,
      gender: r.gender,
      phone: r.phone || '',
      room: r.room,
      unit: r.unit,
      idCard: '',
    })
    setFormError(null)
    setOpen(true)
  }

  const openEditStaff = (g: GridStaff) => {
    setMode('edit')
    setEditingId(g.id)
    setStaffForm({
      name: g.name,
      gender: g.gender,
      phone: g.phone || '',
      title: g.title,
      account: g.account,
    })
    setFormError(null)
    setOpen(true)
  }

  const onSubmitResident = (e: FormEvent) => {
    e.preventDefault()
    if (
      !residentForm.name.trim() ||
      !residentForm.room.trim() ||
      !residentForm.unit.trim()
    ) {
      setFormError('请填写姓名、房号与单位')
      return
    }
    if (mode === 'create') {
      if (!residentForm.phone.trim() || !residentForm.idCard.trim()) {
        setFormError('新增时请填写手机号与身份证号')
        return
      }
      const created = addResident({
        name: residentForm.name,
        gender: residentForm.gender,
        phone: residentForm.phone,
        room: residentForm.room,
        unit: residentForm.unit,
        idCard: residentForm.idCard,
      })
      setOpen(false)
      setMsg(`已新增住户 ${created.name}`)
      return
    }
    if (!editingId) return
    const patch: Partial<Resident> = {
      name: residentForm.name.trim(),
      gender: residentForm.gender,
      room: residentForm.room.trim(),
      unit: residentForm.unit.trim(),
    }
    if (residentForm.phone.trim()) {
      const phoneDigits = residentForm.phone.replace(/\D/g, '')
      patch.phone = phoneDigits
      patch.phoneMasked = maskPhone(phoneDigits)
    }
    if (residentForm.idCard.trim()) {
      patch.idCardMasked = maskIdCard(residentForm.idCard)
    }
    updateResident(editingId, patch)
    setOpen(false)
    setMsg(`已更新住户 ${residentForm.name.trim()}`)
  }

  const onSubmitStaff = (e: FormEvent) => {
    e.preventDefault()
    if (!staffForm.name.trim() || !staffForm.account.trim()) {
      setFormError('请填写姓名与登录账号')
      return
    }
    if (mode === 'create') {
      if (!staffForm.phone.trim()) {
        setFormError('新增时请填写手机号')
        return
      }
      const result = addGridStaff({
        name: staffForm.name,
        gender: staffForm.gender,
        phone: staffForm.phone,
        title: staffForm.title,
        account: staffForm.account,
      })
      if (typeof result === 'string') {
        setFormError(result)
        return
      }
      setOpen(false)
      setMsg(`已新增管理员 ${result.name}（账号 ${result.account}）`)
      return
    }
    if (!editingId) return
    const patch: Partial<GridStaff> = {
      name: staffForm.name.trim(),
      gender: staffForm.gender,
      title: staffForm.title.trim() || '管理员',
      account: staffForm.account.trim().toLowerCase(),
    }
    if (staffForm.phone.trim()) {
      const phoneDigits = staffForm.phone.replace(/\D/g, '')
      patch.phone = phoneDigits
      patch.phoneMasked = maskPhone(phoneDigits)
    }
    const err = updateGridStaff(editingId, patch)
    if (err) {
      setFormError(err)
      return
    }
    setOpen(false)
    setMsg(`已更新管理员 ${staffForm.name.trim()}`)
  }

  const onDeleteResident = (r: Resident) => {
    const count = vehicleCount(r.id)
    setConfirmBox({
      title: '删除住户',
      message:
        count > 0
          ? `确定删除住户「${r.name}」？其名下 ${count} 辆电动车备案将一并清除，此操作不可恢复。`
          : `确定删除住户「${r.name}」？删除后将无法恢复。`,
      confirmText: '确认删除',
      tone: 'danger',
      onConfirm: () => {
        const err = removeResident(r.id)
        setMsg(err ?? `已删除住户 ${r.name}`)
        setConfirmBox(null)
      },
    })
  }

  const onToggleResident = (r: Resident) => {
    const next = !r.disabled
    setConfirmBox({
      title: next ? '禁用住户' : '启用住户',
      message: next
        ? `确定禁用住户「${r.name}」？禁用后该账号将无法登录平台。`
        : `确定启用住户「${r.name}」？启用后可正常登录使用。`,
      confirmText: next ? '确认禁用' : '确认启用',
      tone: next ? 'warning' : 'primary',
      onConfirm: () => {
        const err = setResidentDisabled(r.id, next)
        setMsg(err ?? (next ? `已禁用住户 ${r.name}` : `已启用住户 ${r.name}`))
        setConfirmBox(null)
      },
    })
  }

  const onDeleteStaff = (g: GridStaff) => {
    setConfirmBox({
      title: '删除管理员',
      message: `确定删除管理员「${g.name}」？删除后该账号将无法登录，此操作不可恢复。`,
      confirmText: '确认删除',
      tone: 'danger',
      onConfirm: () => {
        const err = removeGridStaff(g.id)
        setMsg(err ?? `已删除管理员 ${g.name}`)
        setConfirmBox(null)
      },
    })
  }

  const onToggleStaff = (g: GridStaff) => {
    const next = !g.disabled
    setConfirmBox({
      title: next ? '禁用管理员' : '启用管理员',
      message: next
        ? `确定禁用管理员「${g.name}」？禁用后该账号将无法登录管理端。`
        : `确定启用管理员「${g.name}」？启用后可正常登录管理端。`,
      confirmText: next ? '确认禁用' : '确认启用',
      tone: next ? 'warning' : 'primary',
      onConfirm: () => {
        const err = setGridStaffDisabled(g.id, next)
        setMsg(
          err ?? (next ? `已禁用管理员 ${g.name}` : `已启用管理员 ${g.name}`),
        )
        setConfirmBox(null)
      },
    })
  }

  return (
    <div>
      <PageHeader
        title="用户管理"
        subtitle="管理住户与管理员账号：支持新增、编辑、禁用与删除。"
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

      <Card className="p-5">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <div className="flex rounded-xl bg-brand-50 p-1">
            <button
              type="button"
              className={`rounded-lg px-3 py-1.5 text-sm ${
                tab === 'resident'
                  ? 'bg-brand-600 text-white'
                  : 'text-slate-600 hover:bg-white'
              }`}
              onClick={() => {
                setTab('resident')
                setKeyword('')
              }}
            >
              住户（{state.residents.length}）
            </button>
            <button
              type="button"
              className={`rounded-lg px-3 py-1.5 text-sm ${
                tab === 'grid'
                  ? 'bg-brand-600 text-white'
                  : 'text-slate-600 hover:bg-white'
              }`}
              onClick={() => {
                setTab('grid')
                setKeyword('')
              }}
            >
              管理员（{state.gridStaff.length}）
            </button>
          </div>
          <Input
            className="max-w-sm"
            placeholder={
              tab === 'resident'
                ? '搜索姓名 / 房号 / 单位 / 手机号'
                : '搜索姓名 / 账号 / 职务 / 手机号'
            }
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
          />
          <Button onClick={openCreate}>
            {tab === 'resident' ? '新增住户' : '新增管理员'}
          </Button>
        </div>

        {tab === 'resident' ? (
          residents.length === 0 ? (
            <Empty text="无匹配住户" />
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="text-xs text-slate-500">
                  <tr>
                    <th className="sticky left-0 z-20 bg-white px-2 py-2 shadow-[6px_0_8px_-6px_rgba(15,36,54,0.12)]">
                      姓名
                    </th>
                    <th className="px-2 py-2">性别</th>
                    <th className="px-2 py-2">房号</th>
                    <th className="px-2 py-2">单位</th>
                    <th className="px-2 py-2">手机号</th>
                    <th className="px-2 py-2">身份证</th>
                    <th className="px-2 py-2">状态</th>
                    <th className="px-2 py-2">安全签署</th>
                    <th className="px-2 py-2">积分</th>
                    <th className="px-2 py-2">车辆</th>
                    <th className="px-2 py-2">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {residents.map((r) => (
                    <tr
                      key={r.id}
                      className={`border-t border-brand-50 hover:bg-brand-50/60 ${
                        r.disabled ? 'opacity-70' : ''
                      }`}
                    >
                      <td className="sticky left-0 z-10 whitespace-nowrap bg-white px-2 py-3 font-medium text-brand-800 shadow-[6px_0_8px_-6px_rgba(15,36,54,0.12)]">
                        {r.name}
                      </td>
                      <td className="whitespace-nowrap px-2 py-3">{r.gender}</td>
                      <td className="whitespace-nowrap px-2 py-3">{r.room}</td>
                      <td className="whitespace-nowrap px-2 py-3">{r.unit}</td>
                      <td className="whitespace-nowrap px-2 py-3">
                        {r.phone || r.phoneMasked}
                      </td>
                      <td className="whitespace-nowrap px-2 py-3">
                        {r.idCardMasked}
                      </td>
                      <td className="whitespace-nowrap px-2 py-3">
                        {r.disabled ? (
                          <Badge className="bg-danger-100 text-danger-700">已禁用</Badge>
                        ) : (
                          <Badge className="bg-success-100 text-success-700">
                            启用中
                          </Badge>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-2 py-3">
                        {r.safetySigned ? (
                          <Badge className="bg-success-100 text-success-700">
                            已签署
                          </Badge>
                        ) : (
                          <Badge className="bg-warning-100 text-warning-700">
                            未签署
                          </Badge>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-2 py-3">{r.points}</td>
                      <td className="whitespace-nowrap px-2 py-3">
                        {vehicleCount(r.id)}
                      </td>
                      <td className="px-2 py-3">
                        <div className="flex flex-nowrap items-center gap-1 whitespace-nowrap">
                          <Button
                            variant="secondary"
                            className="shrink-0 px-2 py-1 text-xs"
                            onClick={() => openEditResident(r)}
                          >
                            编辑
                          </Button>
                          <Button
                            variant="secondary"
                            className="shrink-0 px-2 py-1 text-xs"
                            onClick={() => onToggleResident(r)}
                          >
                            {r.disabled ? '启用' : '禁用'}
                          </Button>
                          <Button
                            variant="danger"
                            className="shrink-0 px-2 py-1 text-xs"
                            onClick={() => onDeleteResident(r)}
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
          )
        ) : staffList.length === 0 ? (
          <Empty text="无匹配管理员" />
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="text-xs text-slate-500">
                <tr>
                  <th className="sticky left-0 z-20 bg-white px-2 py-2 shadow-[6px_0_8px_-6px_rgba(15,36,54,0.12)]">
                    姓名
                  </th>
                  <th className="px-2 py-2">性别</th>
                  <th className="px-2 py-2">职务</th>
                  <th className="px-2 py-2">登录账号</th>
                  <th className="px-2 py-2">手机号</th>
                  <th className="px-2 py-2">状态</th>
                  <th className="px-2 py-2">操作</th>
                </tr>
              </thead>
              <tbody>
                {staffList.map((g) => (
                  <tr
                    key={g.id}
                    className={`border-t border-brand-50 hover:bg-brand-50/60 ${
                      g.disabled ? 'opacity-70' : ''
                    }`}
                  >
                    <td className="sticky left-0 z-10 whitespace-nowrap bg-white px-2 py-3 font-medium text-brand-800 shadow-[6px_0_8px_-6px_rgba(15,36,54,0.12)]">
                      {g.name}
                      {g.id === state.currentGridStaffId && state.loggedIn ? (
                        <Badge className="ml-2 bg-brand-100 text-brand-800">
                          当前登录
                        </Badge>
                      ) : null}
                    </td>
                    <td className="whitespace-nowrap px-2 py-3">{g.gender}</td>
                    <td className="whitespace-nowrap px-2 py-3">{g.title}</td>
                    <td className="whitespace-nowrap px-2 py-3">{g.account}</td>
                    <td className="whitespace-nowrap px-2 py-3">
                      {g.phone || g.phoneMasked}
                    </td>
                    <td className="whitespace-nowrap px-2 py-3">
                      {g.disabled ? (
                        <Badge className="bg-danger-100 text-danger-700">已禁用</Badge>
                      ) : (
                        <Badge className="bg-success-100 text-success-700">
                          启用中
                        </Badge>
                      )}
                    </td>
                    <td className="px-2 py-3">
                      <div className="flex flex-nowrap items-center gap-1 whitespace-nowrap">
                        <Button
                          variant="secondary"
                          className="shrink-0 px-2 py-1 text-xs"
                          onClick={() => openEditStaff(g)}
                        >
                          编辑
                        </Button>
                        <Button
                          variant="secondary"
                          className="shrink-0 px-2 py-1 text-xs"
                          onClick={() => onToggleStaff(g)}
                        >
                          {g.disabled ? '启用' : '禁用'}
                        </Button>
                        <Button
                          variant="danger"
                          className="shrink-0 px-2 py-1 text-xs"
                          onClick={() => onDeleteStaff(g)}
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
      </Card>

      {open ? (
        <div
          className="ui-overlay fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]"
          onClick={() => setOpen(false)}
        >
          <div
            className="ui-dialog w-full max-w-lg rounded-2xl bg-white p-5 shadow-[0_24px_60px_rgba(15,36,54,0.22)]"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-semibold text-brand-800">
                  {tab === 'resident'
                    ? mode === 'create'
                      ? '新增住户'
                      : '编辑住户'
                    : mode === 'create'
                      ? '新增管理员'
                      : '编辑管理员'}
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  {tab === 'grid'
                    ? '登录账号用于管理端登录；手机号将脱敏存档'
                    : mode === 'edit'
                      ? '手机号、身份证留空则保持原脱敏信息不变'
                      : '手机号与身份证将按规则脱敏存档'}
                </p>
              </div>
              <button
                type="button"
                className="rounded-lg px-2 py-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                onClick={() => setOpen(false)}
              >
                ✕
              </button>
            </div>

            {tab === 'resident' ? (
              <form
                className="grid gap-3 sm:grid-cols-2"
                onSubmit={onSubmitResident}
              >
                <Field label="姓名">
                  <Input
                    value={residentForm.name}
                    onChange={(e) =>
                      setResidentForm((f) => ({ ...f, name: e.target.value }))
                    }
                    autoFocus
                  />
                </Field>
                <Field label="性别">
                  <Select
                    value={residentForm.gender}
                    onChange={(e) =>
                      setResidentForm((f) => ({
                        ...f,
                        gender: e.target.value as '男' | '女',
                      }))
                    }
                  >
                    <option value="男">男</option>
                    <option value="女">女</option>
                  </Select>
                </Field>
                <Field label="房号">
                  <Input
                    value={residentForm.room}
                    onChange={(e) =>
                      setResidentForm((f) => ({ ...f, room: e.target.value }))
                    }
                    placeholder="如：A栋-603"
                  />
                </Field>
                <Field label="单位">
                  <Input
                    value={residentForm.unit}
                    onChange={(e) =>
                      setResidentForm((f) => ({ ...f, unit: e.target.value }))
                    }
                  />
                </Field>
                <Field label={mode === 'edit' ? '手机号（可选更新）' : '手机号'}>
                  <Input
                    value={residentForm.phone}
                    onChange={(e) =>
                      setResidentForm((f) => ({ ...f, phone: e.target.value }))
                    }
                  />
                </Field>
                <Field
                  label={mode === 'edit' ? '身份证号（可选更新）' : '身份证号'}
                >
                  <Input
                    value={residentForm.idCard}
                    onChange={(e) =>
                      setResidentForm((f) => ({ ...f, idCard: e.target.value }))
                    }
                  />
                </Field>
                {formError ? (
                  <div className="rounded-lg bg-danger-50 px-3 py-2 text-sm text-danger-700 sm:col-span-2">
                    {formError}
                  </div>
                ) : null}
                <div className="flex justify-end gap-2 pt-2 sm:col-span-2">
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => setOpen(false)}
                  >
                    取消
                  </Button>
                  <Button type="submit">
                    {mode === 'create' ? '确认新增' : '保存修改'}
                  </Button>
                </div>
              </form>
            ) : (
              <form className="grid gap-3 sm:grid-cols-2" onSubmit={onSubmitStaff}>
                <Field label="姓名">
                  <Input
                    value={staffForm.name}
                    onChange={(e) =>
                      setStaffForm((f) => ({ ...f, name: e.target.value }))
                    }
                    autoFocus
                  />
                </Field>
                <Field label="性别">
                  <Select
                    value={staffForm.gender}
                    onChange={(e) =>
                      setStaffForm((f) => ({
                        ...f,
                        gender: e.target.value as '男' | '女',
                      }))
                    }
                  >
                    <option value="男">男</option>
                    <option value="女">女</option>
                  </Select>
                </Field>
                <Field label="职务">
                  <Input
                    value={staffForm.title}
                    onChange={(e) =>
                      setStaffForm((f) => ({ ...f, title: e.target.value }))
                    }
                    placeholder="管理员"
                  />
                </Field>
                <Field label="登录账号">
                  <Input
                    value={staffForm.account}
                    onChange={(e) =>
                      setStaffForm((f) => ({ ...f, account: e.target.value }))
                    }
                    placeholder="如：chenfang"
                  />
                </Field>
                <Field
                  label={mode === 'edit' ? '手机号（可选更新）' : '手机号'}
                  >
                  <Input
                    className="sm:col-span-2"
                    value={staffForm.phone}
                    onChange={(e) =>
                      setStaffForm((f) => ({ ...f, phone: e.target.value }))
                    }
                  />
                </Field>
                {formError ? (
                  <div className="rounded-lg bg-danger-50 px-3 py-2 text-sm text-danger-700 sm:col-span-2">
                    {formError}
                  </div>
                ) : null}
                <div className="flex justify-end gap-2 pt-2 sm:col-span-2">
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => setOpen(false)}
                  >
                    取消
                  </Button>
                  <Button type="submit">
                    {mode === 'create' ? '确认新增' : '保存修改'}
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      ) : null}

      <ConfirmDialog
        open={!!confirmBox}
        title={confirmBox?.title ?? ''}
        message={confirmBox?.message ?? ''}
        confirmText={confirmBox?.confirmText}
        tone={confirmBox?.tone}
        onCancel={() => setConfirmBox(null)}
        onConfirm={() => confirmBox?.onConfirm()}
      />
    </div>
  )
}
