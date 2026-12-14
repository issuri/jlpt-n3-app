import { useRef, useState } from 'react'
import type { Day } from '../data'
import { isPassed, isStore, type Store } from '../lib/storage'
import { CourseMap } from './CourseMap'
import { Button, Card } from './ui'

const COUNTS = [10, 20, 50] as const

export function Home({
  day,
  store,
  onSelectDay,
  onCount,
  onKana,
  onStart,
  onCards,
  onNotes,
  onImport,
  onReset,
}: {
  day: Day
  store: Store
  onSelectDay: (day: number) => void
  onCount: (c: 10 | 20 | 50) => void
  onKana: (v: boolean) => void
  onStart: () => void
  onCards: () => void
  onNotes: () => void
  onImport: (s: Store) => void
  onReset: () => void
}) {
  const rec = store.days[day.day]
  const count = store.settings.count
  const kana = !!store.settings.kana
  const wrongCount = Object.keys(store.wrong).length
  const dayWrong = day.words.filter((w) => store.wrong[w.id]).length
  const fileRef = useRef<HTMLInputElement>(null)
  const [msg, setMsg] = useState<string | null>(null)
  const [confirmReset, setConfirmReset] = useState(false)

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(store, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `n3-daily50-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(a.href)
    setMsg('백업 파일을 저장했어요.')
  }

  const importJson = async (f: File) => {
    try {
      const data = JSON.parse(await f.text())
      if (!isStore(data)) throw new Error()
      onImport(data)
      setMsg('학습 기록을 복원했어요.')
    } catch {
      setMsg('이 파일은 복원할 수 없어요. 이 앱에서 백업한 JSON 파일인지 확인해 주세요.')
    }
  }

  return (
    <div className="space-y-4">
      <CourseMap store={store} current={day.day} onSelect={onSelectDay} />

      {/* 선택한 Day: 50단어 지도 */}
      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-start justify-between gap-3 px-5 pt-5 sm:px-7 sm:pt-6">
          <div>
            <h1 className="text-[28px] font-extrabold leading-tight tracking-tight text-ai-deep sm:text-[32px]">
              Day {day.day}
            </h1>
            <p className="mt-0.5 text-[14.5px] text-mute">
              {day.title}, {day.words.length}단어 (No.{day.words[0].id}~{day.words[day.words.length - 1].id})
            </p>
          </div>
        </div>

        <ul className="mt-4 flex flex-wrap gap-x-3.5 gap-y-1 px-5 pb-5 font-jp text-[17px] leading-[1.9] sm:px-7" aria-label="이번 회차 단어">
          {day.words.map((w) => (
            <li key={w.id} className={store.wrong[w.id] ? 'font-bold text-ng' : 'text-ink/35'}>
              {kana ? w.reading : w.word}
            </li>
          ))}
        </ul>

        <dl className="grid grid-cols-3 border-t border-line text-center">
          <div className="px-2 py-3.5">
            <dt className="text-[12.5px] text-mute">최고 정답률</dt>
            <dd className="mt-0.5 text-[19px] font-bold tabular-nums">{rec ? `${rec.best}%` : '-'}</dd>
          </div>
          <div className="border-x border-line px-2 py-3.5">
            <dt className="text-[12.5px] text-mute">퀴즈 도전</dt>
            <dd className="mt-0.5 text-[19px] font-bold tabular-nums">{rec?.attempts ?? 0}회</dd>
          </div>
          <div className="px-2 py-3.5">
            <dt className="text-[12.5px] text-mute">헷갈린 단어</dt>
            <dd className={`mt-0.5 text-[19px] font-bold tabular-nums ${dayWrong ? 'text-ng' : ''}`}>{dayWrong}개</dd>
          </div>
        </dl>
        {rec?.completed && (
          <p className={`border-t border-line px-5 py-2.5 text-center text-[13.5px] font-semibold ${isPassed(rec) ? 'bg-ok-soft text-ok' : 'bg-ai-soft text-ai-deep'}`}>
            {isPassed(rec) ? '통과했어요. 50문제 정답률 80% 이상' : '50문제를 끝까지 풀었어요. 정답률 80% 이상이면 통과예요'}
          </p>
        )}
      </Card>

      {/* 표시 설정 */}
      <Card className="px-5 py-4 sm:px-7">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 id="kana-label" className="text-[15.5px] font-bold">
              히라가나만 보기
            </h2>
            <p className="mt-1 text-[13.5px] leading-relaxed text-mute">
              한자 대신 읽기(히라가나)로 보여줘요. 한자를 아직 못 읽을 때 뜻부터 외우기 좋아요.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={kana}
            aria-labelledby="kana-label"
            onClick={() => onKana(!kana)}
            className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${kana ? 'bg-ai' : 'bg-paper-deep ring-1 ring-line'}`}
          >
            <span
              className={`absolute top-1 left-1 grid h-5 w-5 place-items-center rounded-full bg-white font-jp text-[11px] leading-none text-ai shadow transition-transform ${
                kana ? 'translate-x-5' : ''
              }`}
            >
              あ
            </span>
          </button>
        </div>
        {kana && (
          <p className="mt-3 rounded-lg bg-ai-soft px-3 py-2 text-[13px] leading-relaxed text-ai-deep">
            '한자 읽기' 문제는 쉬어 가요. 단어 카드와 오답노트도 히라가나로 보이고, 카드 뒷면과 해설에는 한자를 함께 보여줘요.
          </p>
        )}
      </Card>

      {/* 퀴즈 시작 */}
      <Card className="px-5 py-5 sm:px-7">
        <h2 className="text-[16px] font-bold">퀴즈 풀기</h2>
        <p className="mt-1 text-[14px] text-mute">
          {kana
            ? '단어 뜻, 문맥 빈칸 문제가 섞여 나와요. (히라가나만 보기라서 한자 읽기 문제는 빠져요)'
            : '한자 읽기, 단어 뜻, 문맥 빈칸 문제가 고르게 섞여 나와요.'}
        </p>
        <div role="radiogroup" aria-label="문항 수" className="mt-4 grid grid-cols-3 gap-1 rounded-xl bg-paper p-1">
          {COUNTS.map((c) => (
            <button
              key={c}
              type="button"
              role="radio"
              aria-checked={count === c}
              onClick={() => onCount(c)}
              className={`min-h-[44px] rounded-lg text-[15px] font-semibold transition-colors ${
                count === c ? 'bg-card text-ai-deep shadow-sm ring-1 ring-line' : 'text-mute hover:text-ink'
              }`}
            >
              {c}문제
            </button>
          ))}
        </div>
        <p className="mt-2 text-[13px] text-faint">
          {count === 50 ? '오늘의 목표 50단어를 모두 풀어요.' : `자투리 시간용: 50단어 중 ${count}개를 무작위로 골라요.`}
        </p>
        <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
          <Button onClick={onStart} className="sm:flex-1">
            Day {day.day} 퀴즈 시작
          </Button>
          <Button variant="secondary" onClick={onCards} className="sm:flex-1">
            단어 카드로 먼저 외우기
          </Button>
        </div>
      </Card>

      {wrongCount > 0 && (
        <button
          type="button"
          onClick={onNotes}
          className="flex w-full items-center justify-between gap-3 rounded-2xl bg-ng-soft px-5 py-4 text-left ring-1 ring-ng/15 hover:ring-ng/40"
        >
          <span className="text-[15px]">
            오답노트에 <b className="text-ng">{wrongCount}개</b> 단어가 쌓여 있어요
          </span>
          <span className="shrink-0 text-[14px] font-semibold text-ng">복습하기</span>
        </button>
      )}

      {/* 기록 관리 */}
      <details className="group rounded-2xl ring-1 ring-line open:bg-card">
        <summary className="flex min-h-[52px] cursor-pointer list-none items-center justify-between px-5 text-[14.5px] text-mute">
          학습 기록 관리
          <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden className="transition-transform group-open:rotate-180">
            <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </summary>
        <div className="space-y-3 px-5 pb-5">
          <p className="text-[13.5px] text-mute">
            기록은 이 브라우저에 자동 저장돼요. 다른 기기로 옮기려면 백업 파일을 만들어 복원하세요.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={exportJson} className="min-h-[44px]">
              JSON 백업
            </Button>
            <Button variant="secondary" onClick={() => fileRef.current?.click()} className="min-h-[44px]">
              백업에서 복원
            </Button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0]
                if (f) importJson(f)
                e.target.value = ''
              }}
            />
            {confirmReset ? (
              <Button
                variant="danger"
                className="min-h-[44px]"
                onClick={() => {
                  onReset()
                  setConfirmReset(false)
                  setMsg('학습 기록을 초기화했어요.')
                }}
              >
                정말 초기화할까요?
              </Button>
            ) : (
              <Button variant="ghost" className="min-h-[44px]" onClick={() => setConfirmReset(true)}>
                기록 초기화
              </Button>
            )}
          </div>
          {msg && <p className="text-[13.5px] font-medium text-ai-deep">{msg}</p>}
        </div>
      </details>
    </div>
  )
}
