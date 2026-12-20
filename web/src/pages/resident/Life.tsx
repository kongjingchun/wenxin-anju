import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Badge,
  Button,
  Card,
  Empty,
  Input,
  PageHeader,
  Select,
} from '../../components/ui'
import { merchantMapUrl, merchantServices } from '../../data/merchants'
import { MEDICAL_POLICY, SCHOOL_POLICY } from '../../data/lifePolicies'
import { useDemoStore } from '../../store/demoStore'

const LIFE_ENTRIES = [
  {
    to: '/resident/life/shops',
    title: '温馨商户',
    desc: '查看温泉镇合作商户、提供服务与前往路线',
  },
  {
    to: '/resident/life/school',
    title: '子女上学',
    desc: '了解异地子女入学分类、材料与办理流程',
  },
  {
    to: '/resident/life/medical',
    title: '异地就医',
    desc: '了解异地备案、直接结算与咨询渠道',
  },
] as const

function PolicyBlock({
  title,
  disclaimer,
  sections,
}: {
  title: string
  disclaimer: string
  sections: { heading: string; items: string[] }[]
}) {
  return (
    <Card className="p-5">
      <h3 className="font-semibold text-brand-800">{title}</h3>
      <div className="mt-4 space-y-5">
        {sections.map((section) => (
          <div key={section.heading}>
            <div className="mb-2 text-sm font-medium text-brand-800">
              {section.heading}
            </div>
            <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-slate-600">
              {section.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <p className="mt-5 text-xs leading-relaxed text-slate-500">{disclaimer}</p>
    </Card>
  )
}

function LifeBackButton() {
  const navigate = useNavigate()
  return (
    <Button variant="secondary" onClick={() => navigate('/resident/life')}>
      返回生活服务
    </Button>
  )
}

export function ResidentLife() {
  return (
    <div>
      <PageHeader
        title="生活服务"
        subtitle="选择一项服务后进入对应功能。演示数据，具体以现场公示为准。"
      />
      <div className="grid gap-3 md:grid-cols-3">
        {LIFE_ENTRIES.map((item) => (
          <Link key={item.to} to={item.to}>
            <Card className="h-full p-5 transition hover:-translate-y-0.5 hover:border-brand-300">
              <div className="text-lg font-semibold text-brand-800">
                {item.title}
              </div>
              <div className="mt-2 text-sm leading-relaxed text-slate-500">
                {item.desc}
              </div>
              <div className="mt-4 text-xs font-medium text-brand-600">
                进入功能 →
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  )
}

export function ResidentLifeSchool() {
  return (
    <div>
      <PageHeader
        title="子女上学"
        subtitle="异地子女上学政策导览，材料与时间以海淀教育官方最新通知为准。"
        extra={<LifeBackButton />}
      />
      <PolicyBlock
        title={SCHOOL_POLICY.title}
        disclaimer={SCHOOL_POLICY.disclaimer}
        sections={SCHOOL_POLICY.sections}
      />
    </div>
  )
}

export function ResidentLifeMedical() {
  return (
    <div>
      <PageHeader
        title="异地就医"
        subtitle="异地就医备案与结算导览，规则以参保地医保政策和官方最新通知为准。"
        extra={<LifeBackButton />}
      />
      <PolicyBlock
        title={MEDICAL_POLICY.title}
        disclaimer={MEDICAL_POLICY.disclaimer}
        sections={MEDICAL_POLICY.sections}
      />
    </div>
  )
}

export function ResidentLifeShops() {
  const { state } = useDemoStore()
  const [venue, setVenue] = useState('全部')
  const [category, setCategory] = useState('全部')
  const [keyword, setKeyword] = useState('')
  const merchants = state.merchants ?? []

  const categories = useMemo(() => {
    return ['全部', ...Array.from(new Set(merchants.map((m) => m.category)))]
  }, [merchants])

  const list = useMemo(() => {
    const k = keyword.trim().toLowerCase()
    return merchants.filter((m) => {
      if (venue !== '全部' && m.venue !== venue) return false
      if (category !== '全部' && m.category !== category) return false
      if (!k) return true
      return (
        m.name.toLowerCase().includes(k) ||
        m.doorNo.toLowerCase().includes(k) ||
        m.category.toLowerCase().includes(k)
      )
    })
  }, [merchants, venue, category, keyword])

  return (
    <div>
      <PageHeader
        title="温馨商户"
        subtitle="三新人群可前往歇脚，获取商户提供的温馨服务。联系人与电话为演示模拟数据。"
        extra={<LifeBackButton />}
      />
      <Card className="mb-4 p-4">
        <div className="grid gap-3 md:grid-cols-3">
          <Input
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="搜索店名 / 门牌 / 类别"
          />
          <Select value={venue} onChange={(e) => setVenue(e.target.value)}>
            <option value="全部">全部场所</option>
            <option value="D15生活美学馆">D15生活美学馆</option>
            <option value="兴泉汇">兴泉汇</option>
          </Select>
          <Select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                {c === '全部' ? '全部类别' : c}
              </option>
            ))}
          </Select>
        </div>
        <p className="mt-3 text-xs text-slate-500">
          共 {list.length} 家。默认均提供对应温馨服务，具体以管理端配置为准。
        </p>
      </Card>

      {list.length === 0 ? (
        <Empty text="没有符合条件的商户" />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {list.map((m) => {
            const open = m.status === 'open'
            return (
              <Card key={m.id} className="p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="text-base font-semibold text-brand-800">
                      {m.name}
                    </div>
                    <div className="mt-1 text-xs text-slate-500">
                      {m.venue} · {m.doorNo} · {m.category}
                    </div>
                  </div>
                  <Badge
                    className={
                      open
                        ? 'bg-success-100 text-success-700'
                        : 'bg-sand-100 text-muted'
                    }
                  >
                    {open ? '营业中' : '暂未营业'}
                  </Badge>
                </div>
                <div className="mt-3">
                  <div className="mb-1.5 text-xs font-medium text-slate-500">
                    提供服务
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {merchantServices(m).length === 0 ? (
                      <Badge className="bg-sand-100 text-muted">
                        暂未配置服务
                      </Badge>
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
                </div>
                <div className="mt-3 text-sm text-slate-600">
                  联系人 {m.contact} · {m.phone}
                </div>
                <div className="mt-1 text-xs text-slate-400">{m.address}</div>
                {open ? (
                  <a
                    href={merchantMapUrl(m)}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 inline-flex"
                  >
                    <Button variant="secondary">一键前往</Button>
                  </a>
                ) : (
                  <p className="mt-3 text-xs text-slate-500">
                    装修未营业，暂不开放前往。
                  </p>
                )}
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
