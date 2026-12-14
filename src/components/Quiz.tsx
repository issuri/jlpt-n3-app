import { useCallback, useEffect, useRef, useState } from 'react'
import { Ruby, Sentence, useKanaMode } from '../lib/furigana'
import { QTYPE_LABEL, QTYPE_PROMPT, type Question } from '../lib/quiz'
import { WordDetail } from './WordDetail'
import { Button, FuriganaSwitch } from './ui'

export interface QuizProps {
  label: string
  questions: Question[]
  onAnswer: (q: Question, correct: boolean) => void
  onFinish: (picks: number[]) => void
  onExit: () => void
}

const KEYCAPS = ['1', '2', '3', '4']

export function Quiz({ label, questions, onAnswer, onFinish, onExit }: QuizProps) {
  const [index, setIndex] = useState(0)
  const [picks, setPicks] = useState<(number | null)[]>(() => questions.map(() => null))
  const [furi, setFuri] = useState(false)
  const kana = useKanaMode()
  const topRef = useRef<HTMLDivElement>(null)
  const nextRef = useRef<HTMLButtonElement>(null)

  const q = questions[index]
  const pick = picks[index]
  const answered = pick !== null
  const total = questions.length
  const score = picks.reduce<number>((n, p, i) => n + (p !== null && p === questions[i].answer ? 1 : 0), 0)
  const isLast = index === total - 1
  // 읽기 문제에서는 대상 단어의 히라가나가 곧 정답이므로 힌트를 끕니다.
  const targetFuriLocked = q.type === 'reading'

  const choose = useCallback(
    (i: number) => {
      if (answered) return
      setPicks((p) => p.map((v, k) => (k === index ? i : v)))
      onAnswer(q, i === q.answer)
      // 모바일: 해설과 다음 버튼이 보이도록 살짝 기다렸다가 포커스
      requestAnimationFrame(() => nextRef.current?.focus({ preventScroll: true }))
    },
    [answered, index, onAnswer, q],
  )

  const next = useCallback(() => {
    if (!answered) return
    if (isLast) {
      onFinish(picks as number[])
      return
    }
    setIndex((i) => i + 1)
    setFuri(false)
    topRef.current?.scrollIntoView({ block: 'start' })
    window.scrollTo({ top: 0 })
  }, [answered, isLast, onFinish, picks])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const t = e.target as HTMLElement
      if (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA') return
      const n = KEYCAPS.indexOf(e.key)
      if (n !== -1 && n < q.options.length && !answered) {
        e.preventDefault()
        choose(n)
      } else if ((e.key === 'Enter' || e.key === 'n' || e.key === 'N') && answered) {
        // 버튼에 포커스가 있을 때 Enter는 브라우저가 클릭으로 처리하므로 중복 이동 방지
        if (e.key === 'Enter' && t.tagName === 'BUTTON') return
        e.preventDefault()
        next()
      } else if ((e.key === 'f' || e.key === 'F') && !e.repeat) {
        setFuri((v) => !v)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [answered, choose, next, q.options.length])

  const correct = answered && pick === q.answer

  return (
    <div ref={topRef} className="mx-auto w-full max-w-2xl px-4 pb-36 sm:px-6 sm:pb-16">
      {/* 상단 상태 바 */}
      <header className="sticky top-0 z-20 -mx-4 bg-paper/95 px-4 pt-safe backdrop-blur sm:-mx-6 sm:px-6">
        <div className="flex h-14 items-center justify-between gap-3">
          <button
            type="button"
            onClick={onExit}
            className="-ml-2 inline-flex min-h-[44px] items-center rounded-lg px-2 text-[14px] font-medium text-mute hover:text-ink"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden className="mr-1">
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
            그만두기
          </button>
          <p className="text-[15px] font-bold text-ai-deep">{label}</p>
          <p className="text-[14px] text-mute" aria-live="polite">
            점수 <span className="font-bold tabular-nums text-ink">{score}</span>
          </p>
        </div>
        <div className="flex items-center gap-3 pb-3">
          <div
            className="h-1.5 flex-1 overflow-hidden rounded-full bg-paper-deep"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={total}
            aria-valuenow={index + (answered ? 1 : 0)}
          >
            <div
              className="h-full rounded-full bg-ai transition-[width] duration-300"
              style={{ width: `${((index + (answered ? 1 : 0)) / total) * 100}%` }}
            />
          </div>
          <p className="w-16 text-right text-[14px] font-semibold tabular-nums">
            {index + 1} <span className="font-normal text-faint">/ {total}</span>
          </p>
        </div>
      </header>

      {/* 문제 카드 */}
      <section key={index} className={`anim-in mt-2 rounded-2xl bg-card ring-1 ring-line ${furi ? '' : 'furi-off'}`}>
        <div className="flex items-center justify-between gap-2 border-b border-line py-2 pl-5 pr-3">
          <span className="inline-flex items-center gap-2 text-[13px] font-semibold text-ai-deep">
            <span className="font-jp text-[15px] text-faint">問{index + 1}</span>
            <span className="rounded-md bg-ai-soft px-2 py-0.5">{QTYPE_LABEL[q.type]}</span>
          </span>
          {kana ? (
            // 히라가나만 보기에서는 가릴 한자가 없으므로 힌트 스위치 대신 모드 표시
            <span className="mr-1 rounded-full bg-ai-soft px-2.5 py-1 text-[12px] font-bold text-ai-deep">히라가나만 보기</span>
          ) : (
            <FuriganaSwitch on={furi} onChange={setFuri} />
          )}
        </div>

        <div className="px-5 pb-6 pt-5 sm:px-8 sm:pb-8">
          <p className="text-[14px] text-mute">{QTYPE_PROMPT[q.type]}</p>
          {q.type === 'context' ? (
            <p className="mt-5 font-jp text-[19px] font-medium leading-[2.3] sm:text-[21px]">
              <Sentence src={q.word.example} target="blank" />
            </p>
          ) : (
            <p
              className={`mt-6 text-center font-jp text-[34px] font-bold leading-[1.7] tracking-wide sm:text-[40px] ${
                targetFuriLocked ? 'furi-off' : ''
              }`}
            >
              <Ruby src={q.word.ruby} />
            </p>
          )}
          {targetFuriLocked && furi && (
            <p className="mt-1 text-center text-[12.5px] text-faint">읽기 문제에서는 정답 단어의 히라가나를 숨겨요.</p>
          )}
        </div>
      </section>

      {/* 보기 */}
      <ol className={`mt-4 grid gap-2.5 sm:grid-cols-2 sm:gap-3 ${furi ? '' : 'furi-off'}`} aria-label="보기">
        {q.options.map((o, i) => {
          const isAnswer = i === q.answer
          const isPick = i === pick
          let tone = 'bg-card ring-line hover:ring-ai/50 hover:bg-ai-soft/40 active:bg-ai-soft'
          let cap = 'bg-paper text-mute'
          if (answered) {
            if (isAnswer) {
              tone = 'bg-ok-soft ring-ok ring-2'
              cap = 'bg-ok text-white'
            } else if (isPick) {
              tone = 'bg-ng-soft ring-ng ring-2'
              cap = 'bg-ng text-white'
            } else {
              tone = 'bg-card ring-line opacity-55'
            }
          }
          return (
            <li key={i}>
              <button
                type="button"
                disabled={answered}
                onClick={() => choose(i)}
                className={`flex min-h-[56px] w-full items-center gap-3.5 rounded-xl px-4 py-2.5 text-left ring-1 transition-colors ${tone}`}
              >
                <span
                  className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-[13px] font-bold tabular-nums ${cap}`}
                >
                  {i + 1}
                </span>
                <span
                  className={
                    o.jp ? 'font-jp text-[19px] font-medium leading-[1.9]' : 'text-[16px] font-medium leading-snug'
                  }
                >
                  {o.jp ? <Ruby src={o.text} /> : o.text}
                </span>
                {answered && (isAnswer || isPick) && (
                  <span className={`ml-auto shrink-0 text-[13px] font-bold ${isAnswer ? 'text-ok' : 'text-ng'}`}>
                    {isAnswer ? '정답' : '내 선택'}
                  </span>
                )}
              </button>
            </li>
          )
        })}
      </ol>

      {!answered && (
        <p className="mt-4 hidden text-center text-[13px] text-faint sm:block">
          숫자 키 1~4로 고르고, Enter 또는 N으로 다음 문제로 넘어가요.
        </p>
      )}

      {/* 해설 */}
      {answered && (
        <section className="anim-in mt-5 overflow-hidden rounded-2xl bg-card ring-1 ring-line" aria-live="polite">
          <div className={`flex items-center gap-2 px-5 py-3 text-[15px] font-bold ${correct ? 'bg-ok-soft text-ok' : 'bg-ng-soft text-ng'}`}>
            {correct ? (
              <>
                <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden>
                  <circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" strokeWidth="2.2" />
                </svg>
                정답이에요!
              </>
            ) : (
              <>
                <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden>
                  <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
                </svg>
                아쉬워요. 오답노트에 담았어요.
              </>
            )}
          </div>
          <div className="px-5 py-5 sm:px-7">
            <WordDetail w={q.word} />
          </div>
        </section>
      )}

      {/* 다음 버튼: 모바일은 하단 고정(엄지 동선), PC는 본문 아래 */}
      {answered && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-paper/95 px-4 pt-3 pb-[calc(env(safe-area-inset-bottom)+12px)] backdrop-blur sm:static sm:mt-6 sm:border-0 sm:bg-transparent sm:p-0 sm:backdrop-blur-none">
          <div className="mx-auto flex max-w-2xl items-center justify-end gap-4">
            <span className="hidden text-[13px] text-faint sm:inline">Enter / N</span>
            <Button ref={nextRef} onClick={next} className="w-full sm:w-auto sm:min-w-[11rem]">
              {isLast ? '결과 보기' : '다음 문제'}
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
