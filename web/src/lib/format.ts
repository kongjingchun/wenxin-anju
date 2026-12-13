export function formatDateTime(iso: string) {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export function formatDate(iso: string) {
  return formatDateTime(iso).slice(0, 10)
}

export function uid(prefix: string) {
  return `${prefix}_${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36).slice(-4)}`
}

export function maskName(name: string) {
  if (name.length <= 1) return '*'
  if (name.length === 2) return `${name[0]}*`
  return `${name[0]}${'*'.repeat(name.length - 2)}${name[name.length - 1]}`
}

export function maskPhone(phone: string) {
  const digits = phone.replace(/\D/g, '')
  if (digits.length < 7) return phone
  return `${digits.slice(0, 3)}****${digits.slice(-4)}`
}

export function maskIdCard(idCard: string) {
  const raw = idCard.trim()
  if (raw.length < 8) return raw
  return `${raw.slice(0, 4)}${'*'.repeat(Math.max(raw.length - 8, 4))}${raw.slice(-4)}`
}

export function vehicleStatusMeta(status: 'pending' | 'approved' | 'rejected') {
  if (status === 'approved') {
    return { text: '已通过', className: 'bg-success-100 text-success-700' }
  }
  if (status === 'rejected') {
    return { text: '已驳回', className: 'bg-danger-100 text-danger-700' }
  }
  return { text: '待审核', className: 'bg-warning-100 text-warning-700' }
}

/** 公益积分提交状态中文 */
export function pointsStatusLabel(
  status: 'pending' | 'approved' | 'rejected' | 'redeemed',
) {
  const map = {
    pending: '待审核',
    approved: '已通过',
    rejected: '已驳回',
    redeemed: '已兑换',
  } as const
  return map[status] ?? status
}
