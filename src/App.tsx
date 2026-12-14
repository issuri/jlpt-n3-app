import { useCallback, useMemo, useState } from 'react'
import { DAYS, getWord, type Word } from './data'
import { buildQuiz, rebuild, type Question } from './lib/quiz'
import { emptyStore, useStore } from './lib/storage'
import { KanaContext } from './lib/furigana'
import { Flashcards } from './components/Flashcards'
import { Home } from './components/Home'
import { Quiz } from './components/Quiz'
import { Result } from './components/Result'
import { WrongNotes } from './components/WrongNotes'

type Tab = 'home' | 'cards' | 'notes'
type Mode = 'day' | 'wrong'

interface Session {
  mode: Mode
  day: number
  label: string
  /** 처음부터 다시 풀기에 쓰는 원본 단어 */
  source: Word[]
  count: number
  questions: Question[]
  /** 퀴즈를 시작할 때마다 바뀌어 Quiz 상태를 초기화 */
  key: number
  /** 틀린 문제만 다시 풀기 중인지 (Day 기록에 반영하지 않음) */
  retry?: boolean
  picks?: number[]
}

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'home', label: '학습', icon: 'M4 10.5L12 4l8 6.5V20h-5.5v-5h-5v5H4z' },
  { id: 'cards', label: '단어 카드', icon: 'M5 6h11a2 2 0 012 2v10H7a2 2 0 01-2-2zM8 3h11a2 2 0 012 2v10' },
  { id: 'notes', label: '오답노트', icon: 'M6 4h12v16l-6-4-6 4z' },
]

export default function App() {
  const [store, update, setStore] = useStore()
  const [tab, setTab] = useState<Tab>('home')
  const [session, setSession] = useState<Session | null>(null)

  const day = DAYS.find((d) => d.day === store.settings.day) ?? DAYS[0]
  const wrongCount = Object.keys(store.wrong).length
  const kana = !!store.settings.kana

  const start = useCallback((mode: Mode, source: Word[], count: number, label: string, dayNo: number) => {
    if (source.length === 0) return
    setSession({ mode, day: dayNo, label, source, count, questions: buildQuiz(source, count, { kana }), key: Date.now() })
    window.scrollTo({ top: 0 })
  }, [kana])

  const startDay = () => start('day', day.words, store.settings.count, `Day ${day.day}`, day.day)
  const startWrong = () => {
    const words = Object.keys(store.wrong)
      .map((id) => getWord(Number(id)))
      .filter((w): w is Word => !!w)
    start('wrong', words, Math.min(words.length, 50), '오답 복습', day.day)
  }

  const onAnswer = useCallback(
    (q: Question, correct: boolean) => {
      if (correct) return
      update((s) => {
        const prev = s.wrong[q.word.id]
        s.wrong[q.word.id] = { count: (prev?.count ?? 0) + 1, lastAt: new Date().toISOString() }
        return s
      })
    },
    [update],
  )

  const onFinish = (picks: number[]) => {
    if (!session) return
    const correct = session.questions.filter((q, i) => q.answer === picks[i]).length
    const total = session.questions.length
    if (session.mode === 'day' && !session.retry) {
      update((s) => {
        const r = s.days[session.day] ?? { attempts: 0, best: 0, completed: false }
        const rate = Math.round((correct / total) * 100)
        s.days[session.day] = {
          attempts: r.attempts + 1,
          best: Math.max(r.best, rate),
          completed: r.completed || total >= 50,
          last: { correct, total, at: new Date().toISOString() },
        }
        return s
      })
    }
    setSession({ ...session, picks })
    window.scrollTo({ top: 0 })
  }

  const dayPicker = useMemo(
    () =>
      DAYS.length > 1 ? (
        <select
          value={day.day}
          onChange={(e) => update((s) => ({ ...s, settings: { ...s.settings, day: Number(e.target.value) } }))}
          className="min-h-[40px] rounded-lg bg-card px-3 text-[14px] font-semibold ring-1 ring-line"
          aria-label="회차 선택"
        >
          {DAYS.map((d) => (
            <option key={d.day} value={d.day}>
              Day {d.day}
            </option>
          ))}
        </select>
      ) : null,
    [day.day, update],
  )

  // ── 퀴즈 / 결과 화면 (탭 바 숨김) ──
  if (session && !session.picks) {
    return (
      <KanaContext.Provider value={kana}>
      <Quiz
        key={session.key}
        label={session.label}
        questions={session.questions}
        onAnswer={onAnswer}
        onFinish={onFinish}
        onExit={() => setSession(null)}
      />
      </KanaContext.Provider>
    )
  }
  if (session?.picks) {
    const wrongQs = session.questions.filter((q, i) => q.answer !== session.picks![i])
    return (
      <KanaContext.Provider value={kana}>
      <Result
        label={session.label}
        questions={session.questions}
        picks={session.picks}
        isWrongReview={session.mode === 'wrong'}
        onRetryWrong={() =>
          setSession({
            ...session,
            label: session.label.replace(/ \(다시 풀기\)$/, '') + ' (다시 풀기)',
            questions: rebuild(wrongQs, { kana }),
            retry: true,
            picks: undefined,
            key: Date.now(),
          })
        }
        onRestart={() =>
          start(session.mode, session.source, session.count, session.label.replace(/ \(다시 풀기\)$/, ''), session.day)
        }
        onHome={() => {
          setSession(null)
          setTab('home')
        }}
        onClearCorrect={(ids) =>
          update((s) => {
            ids.forEach((id) => delete s.wrong[id])
            return s
          })
        }
      />
      </KanaContext.Provider>
    )
  }

  // ── 탭 화면 ──
  return (
    <KanaContext.Provider value={kana}>
    <div className="min-h-dvh pb-[calc(env(safe-area-inset-bottom)+76px)] sm:pb-12">
      <header className="pt-safe sm:sticky sm:top-0 sm:z-20 sm:border-b sm:border-line sm:bg-paper/90 sm:backdrop-blur">
        <div className="mx-auto flex h-14 max-w-2xl items-center justify-between px-4 sm:h-16 sm:px-6">
          <p className="flex items-baseline gap-2">
            <span className="font-jp text-[22px] font-bold text-ai">単語</span>
            <span className="text-[15px] font-bold tracking-tight">N3 하루 50단어</span>
          </p>
          <nav className="hidden gap-1 sm:flex" aria-label="메뉴">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                aria-current={tab === t.id ? 'page' : undefined}
                className={`relative min-h-[40px] rounded-lg px-3.5 text-[14.5px] font-semibold transition-colors ${
                  tab === t.id ? 'bg-ai-soft text-ai-deep' : 'text-mute hover:text-ink'
                }`}
              >
                {t.label}
                {t.id === 'notes' && wrongCount > 0 && (
                  <span className="ml-1.5 rounded-full bg-ng px-1.5 py-px text-[11px] font-bold text-white tabular-nums">
                    {wrongCount}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 pt-2 sm:px-6 sm:pt-8">
        {tab === 'home' && (
          <Home
            day={day}
            store={store}
            onSelectDay={(n) => update((s) => ({ ...s, settings: { ...s.settings, day: n } }))}
            onCount={(c) => update((s) => ({ ...s, settings: { ...s.settings, count: c } }))}
            onKana={(v) => update((s) => ({ ...s, settings: { ...s.settings, kana: v } }))}
            onStart={startDay}
            onCards={() => setTab('cards')}
            onNotes={() => setTab('notes')}
            onImport={(s) => setStore({ ...emptyStore(), ...s })}
            onReset={() => setStore(emptyStore())}
          />
        )}
        {tab === 'cards' && (
          <>
            <h1 className="mb-3 text-[20px] font-extrabold tracking-tight text-ai-deep">Day {day.day} 단어 카드</h1>
            <Flashcards
              words={day.words}
              dayPicker={dayPicker}
              inNotes={(id) => !!store.wrong[id]}
              onToggleNote={(id) =>
                update((s) => {
                  if (s.wrong[id]) delete s.wrong[id]
                  else s.wrong[id] = { count: 0, lastAt: new Date().toISOString() }
                  return s
                })
              }
              onStartQuiz={startDay}
            />
          </>
        )}
        {tab === 'notes' && (
          <>
            <h1 className="mb-3 text-[20px] font-extrabold tracking-tight text-ai-deep">오답노트</h1>
            <WrongNotes
              wrong={store.wrong}
              onRemove={(id) =>
                update((s) => {
                  delete s.wrong[id]
                  return s
                })
              }
              onClear={() => update((s) => ({ ...s, wrong: {} }))}
              onQuiz={startWrong}
            />
          </>
        )}
      </main>

      {/* 모바일 하단 탭 바 */}
      <nav
        className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-card/95 pb-safe backdrop-blur sm:hidden"
        aria-label="메뉴"
      >
        <div className="mx-auto grid h-[64px] max-w-md grid-cols-3">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setTab(t.id)
                window.scrollTo({ top: 0 })
              }}
              aria-current={tab === t.id ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center gap-1 text-[12px] font-semibold ${
                tab === t.id ? 'text-ai' : 'text-faint'
              }`}
            >
              <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden>
                <path
                  d={t.icon}
                  fill={tab === t.id ? 'currentColor' : 'none'}
                  fillOpacity={0.15}
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />
              </svg>
              {t.label}
              {t.id === 'notes' && wrongCount > 0 && (
                <span className="absolute top-2 left-[calc(50%+6px)] min-w-[18px] rounded-full bg-ng px-1 text-[10.5px] leading-[18px] font-bold text-white tabular-nums">
                  {wrongCount}
                </span>
              )}
            </button>
          ))}
        </div>
      </nav>
    </div>
    </KanaContext.Provider>
  )
}
