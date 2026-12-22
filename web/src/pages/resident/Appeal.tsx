import { FormEvent, useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Timeline } from '../../components/Timeline'
import {
  Badge,
  Button,
  Card,
  Empty,
  Field,
  Input,
  PageHeader,
  Select,
  Textarea,
} from '../../components/ui'
import { levelBadge, statusLabel } from '../../lib/aiClassify'
import { formatDateTime } from '../../lib/format'
import { useDemoStore } from '../../store/demoStore'

const CATEGORIES = ['居住设施', '充电问题', '园区环境', '生活服务', '安全隐患', '邻里矛盾']

type SpeechRecognitionLike = {
  lang: string
  continuous: boolean
  interimResults: boolean
  start: () => void
  stop: () => void
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null
  onerror: ((event: { error?: string }) => void) | null
  onend: (() => void) | null
}

function getSpeechRecognition(): (new () => SpeechRecognitionLike) | null {
  const w = window as Window & {
    SpeechRecognition?: new () => SpeechRecognitionLike
    webkitSpeechRecognition?: new () => SpeechRecognitionLike
  }
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null
}

export function ResidentAppeal() {
  const { state, currentResident, submitAppeal } = useDemoStore()
  const [searchParams, setSearchParams] = useSearchParams()
  const myEvents = state.events.filter((e) => e.residentId === currentResident.id)
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState(CATEGORIES[0])
  const [content, setContent] = useState('')
  const [receipt, setReceipt] = useState<string | null>(null)
  const [activeId, setActiveId] = useState<string | null>(searchParams.get('id'))
  const [voiceOpen, setVoiceOpen] = useState(false)
  const [listening, setListening] = useState(false)
  const [voiceHint, setVoiceHint] = useState<string | null>(null)
  const [liveTranscript, setLiveTranscript] = useState('')
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null)
  const transcriptRef = useRef('')
  const closingVoiceRef = useRef(false)
  const voiceOpenRef = useRef(false)
  const voiceFailedRef = useRef(false)

  useEffect(() => {
    const id = searchParams.get('id')
    if (id) setActiveId(id)
  }, [searchParams])

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop()
    }
  }, [])

  useEffect(() => {
    if (!voiceOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeVoiceAndConvert()
    }
    // closeVoiceAndConvert 在渲染期内定义，Escape 关闭时读取最新转写结果
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [voiceOpen])

  const selectEvent = (id: string) => {
    setActiveId(id)
    setSearchParams({ id })
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !content.trim()) return
    const event = submitAppeal({
      title: title.trim(),
      category,
      content: content.trim(),
    })
    setReceipt(event.id)
    selectEvent(event.id)
    setTitle('')
    setContent('')
    setVoiceHint(null)
  }

  const applyTranscript = (transcript: string) => {
    const text = transcript.trim()
    if (!text) {
      setVoiceHint((prev) => prev || '未识别到有效语音，请改用手输详情。')
      return
    }
    setContent((prev) => (prev.trim() ? `${prev.trim()} ${text}` : text))
    setVoiceHint('已写入语音识别结果，可继续修改后再提交。')
  }

  const startVoiceCapture = () => {
    const Ctor = getSpeechRecognition()
    recognitionRef.current = null
    voiceFailedRef.current = false
    if (!Ctor) {
      voiceFailedRef.current = true
      setListening(false)
      setVoiceHint('当前浏览器不支持语音输入，关闭弹窗后请改用手输详情。')
      return
    }
    const recognition = new Ctor()
    recognition.lang = 'zh-CN'
    recognition.continuous = true
    recognition.interimResults = true
    recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map((result) => result[0]?.transcript ?? '')
        .join('')
        .trim()
      transcriptRef.current = transcript
      setLiveTranscript(transcript)
    }
    recognition.onerror = (event) => {
      setListening(false)
      if (event.error === 'not-allowed') {
        voiceFailedRef.current = true
        setVoiceHint('未获得麦克风权限，关闭弹窗后请改用手输详情。')
      } else if (event.error !== 'aborted' && event.error !== 'no-speech') {
        voiceFailedRef.current = true
        setVoiceHint('语音识别未完成，关闭弹窗后请改用手输详情。')
      }
    }
    recognition.onend = () => {
      setListening(false)
      if (closingVoiceRef.current) {
        applyTranscript(transcriptRef.current)
        transcriptRef.current = ''
        setLiveTranscript('')
        closingVoiceRef.current = false
        return
      }
      if (voiceOpenRef.current && !voiceFailedRef.current) {
        try {
          recognition.start()
          setListening(true)
        } catch {
          // keep modal open; user can close to finish
        }
      }
    }
    recognitionRef.current = recognition
    try {
      recognition.start()
      setListening(true)
      setVoiceHint(null)
    } catch {
      voiceFailedRef.current = true
      setListening(false)
      setVoiceHint('语音输入启动失败，关闭弹窗后请改用手输详情。')
    }
  }

  const openVoiceModal = () => {
    closingVoiceRef.current = false
    voiceOpenRef.current = true
    transcriptRef.current = ''
    setLiveTranscript('')
    setVoiceHint(null)
    setVoiceOpen(true)
    startVoiceCapture()
  }

  const closeVoiceAndConvert = () => {
    closingVoiceRef.current = true
    voiceOpenRef.current = false
    setListening(false)
    setVoiceOpen(false)
    if (recognitionRef.current) {
      recognitionRef.current.stop()
      return
    }
    applyTranscript(transcriptRef.current)
    transcriptRef.current = ''
    setLiveTranscript('')
    closingVoiceRef.current = false
  }

  const active = myEvents.find((e) => e.id === activeId) ?? myEvents[0]
  const hasPendingSurvey = state.surveys.some(
    (s) =>
      s.active && s.votesByResidentId?.[currentResident.id] === undefined,
  )
  const showOfficialReply =
    !!active?.handleNote &&
    (active.status === 'pending_followup' || active.status === 'archived')

  return (
    <div>
      <PageHeader
        title="住户诉求闭环"
        subtitle="全天候提报、自动回执、全流程留痕。支持语音转文字，提交后可在本页查看处置进度时间轴。"
      />

      {receipt ? (
        <Card className="mb-6 border-success-200 bg-success-50/80 p-4 text-sm text-success-700">
          已接收您的诉求（单号 {receipt}）。社区管理员将尽快接单处置，可在下方查看进度时间轴。
        </Card>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
        <Card className="h-fit p-5">
          <h3 className="mb-3 font-semibold text-brand-800">新建诉求</h3>
          <form className="space-y-3" onSubmit={onSubmit}>
            <Field label="标题">
              <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="简要描述问题" />
            </Field>
            <Field label="分类">
              <Select value={category} onChange={(e) => setCategory(e.target.value)}>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="详情">
              <Textarea
                rows={5}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="请说明位置、现象与期望结果，也可使用语音输入"
              />
            </Field>
            <div className="flex flex-wrap items-center gap-2">
              <Button type="button" variant="secondary" onClick={openVoiceModal}>
                语音输入
              </Button>
              <span className="text-xs text-slate-500">
                打开弹窗后说话，关闭弹窗再转成文字
              </span>
            </div>
            {voiceHint && !voiceOpen ? (
              <p className="text-xs text-brand-700">{voiceHint}</p>
            ) : null}
            <Button type="submit" className="w-full">
              提交诉求
            </Button>
          </form>
        </Card>

        <div className="space-y-6">
          <Card className="p-5">
            <h3 className="mb-3 font-semibold text-brand-800">我的诉求列表</h3>
            {myEvents.length === 0 ? (
              <Empty text="暂无诉求，提交后将显示进度" />
            ) : (
              <div className="space-y-2">
                {myEvents.map((e) => {
                  const lv = levelBadge(e.level)
                  return (
                    <button
                      key={e.id}
                      type="button"
                      onClick={() => selectEvent(e.id)}
                      className={`w-full rounded-xl px-3 py-3 text-left transition ${
                        active?.id === e.id
                          ? 'bg-brand-600 text-white'
                          : 'bg-brand-50/80 hover:bg-brand-100'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-medium">{e.title}</span>
                        <span className="text-xs opacity-80">{statusLabel(e.status)}</span>
                      </div>
                      <div className={`mt-1 text-xs ${active?.id === e.id ? 'text-brand-50' : 'text-slate-500'}`}>
                        {formatDateTime(e.createdAt)} · {e.category}
                      </div>
                      {e.level ? (
                        <Badge
                          className={`mt-2 ${
                            active?.id === e.id ? 'bg-white/20 text-white' : lv.className
                          }`}
                        >
                          {lv.text}
                        </Badge>
                      ) : null}
                    </button>
                  )
                })}
              </div>
            )}
          </Card>

          {active ? (
            <Card className="p-5">
              <h3 className="mb-1 font-semibold text-brand-800">进度时间轴</h3>
              <p className="mb-4 text-sm text-slate-500">{active.content}</p>
              {showOfficialReply ? (
                <div className="mb-4 rounded-xl bg-brand-50 px-3 py-3 text-sm text-brand-900">
                  <div className="mb-1 font-medium">社区回复</div>
                  <p className="leading-relaxed">{active.handleNote}</p>
                </div>
              ) : null}
              <Timeline items={active.timeline} />
            </Card>
          ) : null}

          {hasPendingSurvey ? (
            <Card className="border-brand-100 bg-brand-50/50 p-4 text-sm text-brand-900">
              社区需求问卷请前往
              <Link
                to="/resident/community/survey"
                className="mx-1 font-medium text-brand-700 underline"
              >
                需求问卷
              </Link>
              填写；每位住户每份问卷限投一票。
            </Card>
          ) : null}
        </div>
      </div>

      {voiceOpen ? (
        <div
          className="ui-overlay fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]"
          onClick={closeVoiceAndConvert}
        >
          <div
            className="ui-dialog w-full max-w-md rounded-2xl bg-white p-5 shadow-[0_24px_60px_rgba(15,36,54,0.22)]"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="voice-dialog-title"
          >
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <h3
                  id="voice-dialog-title"
                  className="text-lg font-semibold text-brand-800"
                >
                  语音输入
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  请对着麦克风说出诉求。说完后关闭弹窗，系统会把语音转成文字写入详情。
                </p>
              </div>
              <button
                type="button"
                className="rounded-lg px-2 py-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                onClick={closeVoiceAndConvert}
              >
                ✕
              </button>
            </div>
            <div className="rounded-2xl bg-brand-50 px-4 py-8 text-center">
              <div
                className={`mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full text-2xl ${
                  listening
                    ? 'animate-pulse bg-brand-600 text-white'
                    : 'bg-brand-100 text-brand-800'
                }`}
              >
                麦
              </div>
              <div className="text-sm font-medium text-brand-800">
                {listening
                  ? '正在听写，请开始说话…'
                  : '听写已暂停，关闭弹窗后可手输详情'}
              </div>
              <p className="mt-3 min-h-12 text-sm leading-relaxed text-slate-600">
                {liveTranscript || '识别内容会显示在这里，关闭弹窗后写入详情。'}
              </p>
            </div>
            {voiceHint ? (
              <p className="mt-3 text-xs text-brand-700">{voiceHint}</p>
            ) : null}
            <div className="mt-5 flex justify-end">
              <Button type="button" onClick={closeVoiceAndConvert}>
                关闭并转文字
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
