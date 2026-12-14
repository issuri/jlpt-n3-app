import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { Word } from '../data'
import { Ruby, useKanaMode } from '../lib/furigana'
import { shuffle } from '../lib/quiz'
import { WordDetail } from './WordDetail'
import { Button } from './ui'

export function Flashcards({
  words,
  dayPicker,
  inNotes,
  onToggleNote,
  onStartQuiz,
}: {
  words: Word[]
  dayPicker: React.ReactNode
  inNotes: (id: number) => boolean
  onToggleNote: (id: number) => void
  onStartQuiz: () => void
}) {
  const [shuffled, setShuffled] = useState(false)
  const [seed, setSeed] = useState(0)
  const deck = useMemo(() => (shuffled ? shuffle(words) : words), [words, shuffled, seed])
  const [i, setI] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const touch = useRef<{ x: number; y: number } | null>(null)
  const kana = useKanaMode()

  useEffect(() => {
    setI(0)
    setFlipped(false)
  }, [deck])

  const w = deck[Math.min(i, deck.length - 1)]
  const go = useCallback(
    (d: number) => {
      setI((v) => Math.max(0, Math.min(deck.length - 1, v + d)))
      setFlipped(false)
    },
    [deck.length],
  )

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key === 'ArrowRight') go(1)
      else if (e.key === 'ArrowLeft') go(-1)
      else if (e.key === ' ' && (e.target as HTMLElement).tagName !== 'BUTTON') {
        e.preventDefault()
        setFlipped((f) => !f)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [go])

  if (!w) return null
  const marked = inNotes(w.id)

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {dayPicker}
        <label className="inline-flex min-h-[40px] items-center gap-2 text-[14px] text-mute">
          <input
            type="checkbox"
            className="h-4 w-4 accent-[var(--color-ai)]"
            checked={shuffled}
            onChange={(e) => {
              setShuffled(e.target.checked)
              setSeed((s) => s + 1)
            }}
          />
          순서 섞기
        </label>
      </div>

      <div className="flex items-center gap-3">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-paper-deep">
          <div className="h-full rounded-full bg-ai/70" style={{ width: `${((i + 1) / deck.length) * 100}%` }} />
        </div>
        <p className="text-[14px] font-semibold tabular-nums">
          {i + 1} <span className="font-normal text-faint">/ {deck.length}</span>
        </p>
      </div>

      {/* 카드: 탭하면 뒤집기, 좌우 스와이프로 이동 */}
      <div
        role="button"
        tabIndex={0}
        aria-label={flipped ? '앞면 보기' : '뜻 보기'}
        onClick={() => setFlipped((f) => !f)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') setFlipped((f) => !f)
        }}
        onTouchStart={(e) => (touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY })}
        onTouchEnd={(e) => {
          const s = touch.current
          touch.current = null
          if (!s) return
          const dx = e.changedTouches[0].clientX - s.x
          const dy = e.changedTouches[0].clientY - s.y
          if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) {
            e.preventDefault()
            go(dx < 0 ? 1 : -1)
          }
        }}
        className="relative block min-h-[360px] w-full cursor-pointer select-none rounded-2xl bg-card text-left ring-1 ring-line transition-shadow hover:ring-ai/30 sm:min-h-[400px]"
      >
        <span className="absolute top-4 left-5 font-jp text-[14px] text-faint">No.{w.id}</span>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onToggleNote(w.id)
          }}
          className={`absolute top-2.5 right-3 inline-flex min-h-[36px] items-center gap-1 rounded-full px-3 text-[12.5px] font-semibold ring-1 ${
            marked ? 'bg-ng-soft text-ng ring-ng/30' : 'bg-card text-mute ring-line hover:text-ink'
          }`}
          aria-pressed={marked}
        >
          {marked ? '오답노트에 있음' : '헷갈려요'}
        </button>

        {!flipped ? (
          <div key="front" className="anim-in grid min-h-[360px] place-items-center px-6 pt-12 pb-10 sm:min-h-[400px]">
            <div className="text-center">
              <p className="furi-off font-jp text-[44px] font-bold leading-[1.6] sm:text-[52px]">
                <Ruby src={w.ruby} />
              </p>
              <p className="mt-6 text-[13.5px] text-faint">{kana ? '탭해서 뜻 보기' : '탭해서 읽기와 뜻 보기'}</p>
            </div>
          </div>
        ) : (
          <div key="back" className="anim-in px-5 pt-14 pb-6 sm:px-8">
            <WordDetail w={w} />
          </div>
        )}
      </div>

      <div className="grid grid-cols-[1fr_1.4fr_1fr] gap-2.5">
        <Button variant="secondary" onClick={() => go(-1)} disabled={i === 0} aria-label="이전 카드">
          이전
        </Button>
        <Button variant="secondary" onClick={() => setFlipped((f) => !f)}>
          {flipped ? '앞면' : '뒤집기'}
        </Button>
        <Button variant="secondary" onClick={() => go(1)} disabled={i === deck.length - 1} aria-label="다음 카드">
          다음
        </Button>
      </div>
      <p className="hidden text-center text-[13px] text-faint sm:block">← → 키로 넘기고, Space로 뒤집어요.</p>

      {i === deck.length - 1 && (
        <Button onClick={onStartQuiz} className="w-full">
          다 봤어요. 퀴즈 풀기
        </Button>
      )}
    </div>
  )
}
